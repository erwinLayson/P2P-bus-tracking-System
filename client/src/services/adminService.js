import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance for admin
const adminApi = axios.create({
  baseURL: `${API_URL}/admin`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const adminLogin = async (email, password) => {
  const response = await adminApi.post('/login', { email, password });
  return response.data;
};

export const getAdminProfile = async () => {
  const response = await adminApi.get('/profile');
  return response.data;
};

// Dashboard
export const getDashboardStats = async () => {
  const response = await adminApi.get('/dashboard/stats');
  return response.data;
};

// Driver Management
export const getAllDrivers = async (params = {}) => {
  const response = await adminApi.get('/drivers', { params });
  return response.data;
};

export const getDriver = async (id) => {
  const response = await adminApi.get(`/drivers/${id}`);
  return response.data;
};

export const createDriver = async (driverData) => {
  const response = await adminApi.post('/drivers', driverData);
  return response.data;
};

export const updateDriver = async (id, driverData) => {
  const response = await adminApi.put(`/drivers/${id}`, driverData);
  return response.data;
};

export const deleteDriver = async (id) => {
  const response = await adminApi.delete(`/drivers/${id}`);
  return response.data;
};

export const toggleDriverStatus = async (id) => {
  const response = await adminApi.patch(`/drivers/${id}/toggle-status`);
  return response.data;
};

export const resetDriverPassword = async (id, newPassword) => {
  const response = await adminApi.patch(`/drivers/${id}/reset-password`, { newPassword });
  return response.data;
};

// Bus Routes
export const getAllBusRoutes = async () => {
  const response = await adminApi.get('/bus-routes');
  return response.data;
};

export const getAvailableBuses = async () => {
  const response = await adminApi.get('/available-buses');
  return response.data;
};

// Bus Management
export const getAllBuses = async (params = {}) => {
  const response = await adminApi.get('/buses', { params });
  return response.data;
};

export const getBus = async (id) => {
  const response = await adminApi.get(`/buses/${id}`);
  return response.data;
};

export const createBus = async (busData) => {
  const response = await adminApi.post('/buses', busData);
  return response.data;
};

export const updateBus = async (id, busData) => {
  const response = await adminApi.put(`/buses/${id}`, busData);
  return response.data;
};

export const deleteBus = async (id) => {
  const response = await adminApi.delete(`/buses/${id}`);
  return response.data;
};

export const toggleBusStatus = async (id) => {
  const response = await adminApi.patch(`/buses/${id}/toggle-status`);
  return response.data;
};

export default {
  adminLogin,
  getAdminProfile,
  getDashboardStats,
  getAllDrivers,
  getDriver,
  createDriver,
  updateDriver,
  deleteDriver,
  toggleDriverStatus,
  resetDriverPassword,
  getAllBusRoutes,
  getAvailableBuses,
  getAllBuses,
  getBus,
  createBus,
  updateBus,
  deleteBus,
  toggleBusStatus
};
