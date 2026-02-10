import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('driverToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('driverToken');
      localStorage.removeItem('driver');
      // Optionally redirect to login
      window.location.href = '/driver/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Register a new driver
 */
export const register = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password });
  if (response.data.success) {
    localStorage.setItem('driverToken', response.data.data.token);
    localStorage.setItem('driver', JSON.stringify(response.data.data));
  }
  return response.data;
};

/**
 * Login driver
 */
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.success) {
    localStorage.setItem('driverToken', response.data.data.token);
    localStorage.setItem('driver', JSON.stringify(response.data.data));
  }
  return response.data;
};

/**
 * Get current driver profile
 */
export const getProfile = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Update driver profile
 */
export const updateProfile = async (data) => {
  const response = await api.put('/auth/me', data);
  return response.data;
};

/**
 * Logout driver
 */
export const logout = () => {
  localStorage.removeItem('driverToken');
  localStorage.removeItem('driver');
};

/**
 * Check if driver is authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('driverToken');
};

/**
 * Get stored driver data
 */
export const getStoredDriver = () => {
  const driver = localStorage.getItem('driver');
  return driver ? JSON.parse(driver) : null;
};

export default api;
