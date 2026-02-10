import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as loginApi, register as registerApi, logout as logoutApi, getProfile, isAuthenticated, getStoredDriver } from '../services/authService';

const DriverAuthContext = createContext(null);

export const useDriverAuth = () => {
  const context = useContext(DriverAuthContext);
  if (!context) {
    throw new Error('useDriverAuth must be used within a DriverAuthProvider');
  }
  return context;
};

export const DriverAuthProvider = ({ children }) => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isAuthenticated()) {
        try {
          const storedDriver = getStoredDriver();
          if (storedDriver) {
            setDriver(storedDriver);
          }
          // Verify with server
          const response = await getProfile();
          if (response.success) {
            setDriver(response.data);
          }
        } catch (err) {
          console.error('Auth check failed:', err);
          logoutApi();
          setDriver(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Login
  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const response = await loginApi(email, password);
      if (response.success) {
        setDriver(response.data);
        return { success: true };
      }
      setError(response.message);
      return { success: false, message: response.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, message };
    }
  }, []);

  // Register
  const register = useCallback(async (name, email, password) => {
    setError(null);
    try {
      const response = await registerApi(name, email, password);
      if (response.success) {
        setDriver(response.data);
        return { success: true };
      }
      setError(response.message);
      return { success: false, message: response.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, message };
    }
  }, []);

  // Logout
  const logout = useCallback(() => {
    logoutApi();
    setDriver(null);
    setError(null);
  }, []);

  // Update driver data
  const updateDriver = useCallback((data) => {
    setDriver(prev => ({ ...prev, ...data }));
    // Update local storage
    const stored = getStoredDriver();
    if (stored) {
      localStorage.setItem('driver', JSON.stringify({ ...stored, ...data }));
    }
  }, []);

  const value = {
    driver,
    loading,
    error,
    isAuthenticated: !!driver,
    login,
    register,
    logout,
    updateDriver,
    clearError: () => setError(null)
  };

  return (
    <DriverAuthContext.Provider value={value}>
      {children}
    </DriverAuthContext.Provider>
  );
};

export default DriverAuthContext;
