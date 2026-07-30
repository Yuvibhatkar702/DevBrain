import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

export const AuthContext = createContext<any>(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>({ id: 'local-1', name: 'Developer', email: 'dev@local' });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    // Automatically authenticated in local mode
  }, []);

  const checkAuth = async () => {
    // No-op
  };

  const login = async (credentials: any) => {
    const data: any = await api.post('/auth/login', credentials);
    setUser(data.data.user);
    setIsAuthenticated(true);
    return data.data;
  };

  const register = async (userData: any) => {
    const data: any = await api.post('/auth/register', userData);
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
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
