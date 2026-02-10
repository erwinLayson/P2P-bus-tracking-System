import api from './authService';

/**
 * Get all provinces
 */
export const getProvinces = async () => {
  const response = await api.get('/locations/provinces');
  return response.data;
};

/**
 * Get cities by province ID
 * @param {string} provinceId - Province ID
 */
export const getCitiesByProvince = async (provinceId) => {
  const response = await api.get(`/locations/cities/${provinceId}`);
  return response.data;
};

/**
 * Get streets by city ID
 * @param {string} cityId - City ID
 */
export const getStreetsByCity = async (cityId) => {
  const response = await api.get(`/locations/streets/${cityId}`);
  return response.data;
};

/**
 * Get location by ID with full path
 * @param {string} locationId - Location ID
 */
export const getLocation = async (locationId) => {
  const response = await api.get(`/locations/${locationId}`);
  return response.data;
};

/**
 * Search locations by name
 * @param {string} query - Search query
 * @param {string} type - Optional: 'province', 'city', or 'street'
 */
export const searchLocations = async (query, type = '') => {
  const params = new URLSearchParams({ q: query });
  if (type) params.append('type', type);
  const response = await api.get(`/locations/search?${params.toString()}`);
  return response.data;
};

/**
 * Create a new location
 * @param {Object} locationData - { name, type, parentId, coordinates, psgcCode }
 */
export const createLocation = async (locationData) => {
  const response = await api.post('/locations', locationData);
  return response.data;
};
