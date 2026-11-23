import { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './auth-context';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [authError, setAuthError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state if custom logout event is dispatched from api interceptor
  useEffect(() => {
    const handleLogoutEvent = () => {
      setUser(null);
    };

    window.addEventListener('productx:logout', handleLogoutEvent);
    return () => {
      window.removeEventListener('productx:logout', handleLogoutEvent);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      setIsSubmitting(true);
      setAuthError(null);
      const data = await authService.login(email, password);
      setUser(data.user);
      return data;
    } catch (err) {
      setAuthError(err.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user && tokenStorage.getAccessToken()),
    login,
    logout,
    authError,
    isSubmitting,
    clearError: () => setAuthError(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
