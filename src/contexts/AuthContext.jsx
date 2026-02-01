// src/contexts/AuthContext.jsx
import { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/services';

export const AuthContext = createContext(null);

const USER_KEY = 'user';
const TOKEN_KEY = 'token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_KEY);
      const token = localStorage.getItem(TOKEN_KEY);
      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error('Error loading user:', err);
      setError('Failed to load user session');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.login(email, password);
      const { token, ...userData } = data;
      if (!token || !userData.id) {
        setError('Invalid response from server');
        setLoading(false);
        return false;
      }
      localStorage.setItem(TOKEN_KEY, token);
      const toStore = { id: userData.id, username: userData.username, email: userData.email, name: userData.username, role: userData.role };
      setUser(toStore);
      localStorage.setItem(USER_KEY, JSON.stringify(toStore));
      if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
      setLoading(false);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
      setLoading(false);
      return false;
    }
  }, [navigate]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    navigate('/');
  }, [navigate]);

  const register = useCallback(async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const username = userData.name?.trim() || userData.username || userData.email?.split('@')[0];
      const data = await authApi.register(username, userData.email, userData.password, userData.role || 'student');
      const { token, ...rest } = data;
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        const toStore = { id: rest.id, username: rest.username, email: rest.email, name: rest.username, role: rest.role };
        setUser(toStore);
        localStorage.setItem(USER_KEY, JSON.stringify(toStore));
      }
      setLoading(false);
      return true;
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
      setLoading(false);
      return false;
    }
  }, []);

  const updateProfile = useCallback((updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, [user]);

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    register,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isStudent: user?.role === 'student',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
