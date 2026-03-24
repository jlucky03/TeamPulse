import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

const USER_KEY = 'user';
const TOKEN_KEY = 'token';

function loadSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    const user = raw ? JSON.parse(raw) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { token: t, user: u } = loadSession();
    if (t && u) {
      setToken(t);
      setUser(u);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    };
    window.addEventListener('auth-logout', handleLogout);
    return () => window.removeEventListener('auth-logout', handleLogout);
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const { data } = await api.post('/api/auth/login', { email, password });

      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        teamId: data.teamId,
      };

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));

      setToken(data.token);
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed';
      console.error('Login failed:', message);
      // Return a structured failure result instead of throwing to avoid "Uncaught (in promise)"
      return { success: false, message };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password });
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        teamId: data.teamId,
      };
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setToken(data.token);
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true, data };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed';
      console.error('Register failed:', message);
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
