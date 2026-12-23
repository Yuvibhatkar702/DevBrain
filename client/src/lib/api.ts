import axios from 'axios';

const ACCESS_TOKEN_KEY = 'ys_access_token';
const REFRESH_TOKEN_KEY = 'ys_refresh_token';

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (accessToken?: string, refreshToken?: string) => {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

const getBaseUrl = () => {
  const url = import.meta.env.VITE_API_URL || '/api';
  const cleanUrl = url.replace(/\/+$/, '');
  return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
};

const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Browser inference is the default. Use a local adapter so feature callers keep
// the same response envelope and no model request is sent to a hosting service.
export const deviceMode = import.meta.env.VITE_DEVI_MODE !== 'server';
const activities = new Set(['/ai/study-tutor','/ai/practice','/ai/topic-quiz',
  '/ai/mock-interview','/ai/study-plan','/ai/pdf-smart-notes']);

// Attach Bearer token fallback for browsers/in-app webviews that block third-party cookies
api.interceptors.request.use((config) => {
  const path = config.url || '';
  const body = config.data;
  const extraction = body instanceof FormData && body.get('extractOnly')==='true';
  if(deviceMode && config.method==='post' && !extraction &&
      (activities.has(path) || /^\/topics\/[^/]+\/chat$/.test(path))) {
    config.transformRequest = [(data:unknown)=>data];
    config.adapter = async request=>{
      const {deviceRequest} = await import('./deviceAI');
      const data = await deviceRequest(path,body);
      return {config:request,status:200,statusText:'OK',headers:{},data:{success:true,data}};
    };
    return config;
  }
  const token = tokenStorage.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Track if we're currently refreshing to avoid infinite loops
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

const processQueue = (error: any) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(undefined);
    }
  });
  failedQueue = [];
};

// These GET endpoints return arrays inside the API envelope. Reject malformed
// responses before a shared query can cache them and break other screens.
const listEndpoints = new Set([
  '/dsa', '/gamification/leaderboard', '/interview', '/interview/stats',
  '/notes', '/resources', '/revisions', '/revisions/due', '/study-sessions',
  '/technologies', '/todos', '/topics/recent', '/topics/starred',
]);

api.interceptors.response.use(
  (response) => {
    const path = response.config.url?.split('?')[0] || '';
    if (response.config.method === 'get' && listEndpoints.has(path) && !Array.isArray(response.data?.data)) {
      throw new Error(`Expected a list from ${path}. Please retry.`);
    }
    return response.data;
  },
  async (error) => {
    // Worker cancellations and model failures are plain errors without Axios metadata.
    if (!error?.config) return Promise.reject(error);
    const originalRequest = error.config;

    const isAuthRoute = originalRequest.url?.includes('/auth/refresh') || originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/register');
    const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/register';

    // If we get a 401 and haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute && !isLoginPage) {
      if (isRefreshing) {
        // Queue this request to retry after refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefresh = tokenStorage.getRefreshToken();
        const refreshRes = await axios.post(
          `${getBaseUrl()}/auth/refresh`,
          storedRefresh ? { refreshToken: storedRefresh } : {},
          { withCredentials: true }
        );
        const refreshedData = refreshRes.data?.data;
        if (refreshedData?.accessToken) {
          tokenStorage.setTokens(refreshedData.accessToken, refreshedData.refreshToken);
        }
        processQueue(null);
        // Retry the original request with updated tokens/cookies
        if (originalRequest.headers) {
          delete originalRequest.headers.Authorization;
        }
        return api(originalRequest);
      } catch (refreshError) {
        tokenStorage.clear();
        processQueue(refreshError);
        // Redirect to login if refresh fails and we aren't already there
        if (!['/', '/try-code', '/forgot-password', '/login', '/register'].includes(window.location.pathname) && !window.location.pathname.startsWith('/reset-password/')) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default api;
