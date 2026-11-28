import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { tokenStorage } from '../lib/api';

export const AuthContext = createContext<any>(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const data: any = await api.get('/auth/me');
      setUser(data.data);
      setIsAuthenticated(true);
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: any) => {
    const data: any = await api.post('/auth/login', credentials);
    tokenStorage.setTokens(data.data.accessToken, data.data.refreshToken);
    setUser(data.data.user);
    setIsAuthenticated(true);
    return data.data;
  };

  const register = async (userData: any) => {
    const data: any = await api.post('/auth/register', userData);
    tokenStorage.setTokens(data.data.accessToken, data.data.refreshToken);
    setUser(data.data.user);
    setIsAuthenticated(true);
    return data.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error(err);
    } finally {
      tokenStorage.clear();
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, isLoading, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
