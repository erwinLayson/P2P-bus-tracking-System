import api from './authService';

/**
 * Get all active buses
 * @param {string} routeId - Optional route ID to filter buses
 */
export const getAllBuses = async (routeId = null) => {
  const params = routeId ? { routeId } : {};
  const response = await api.get('/buses', { params });
  return response.data;
};

/**
 * Get single bus with ETAs
 * @param {string} busId - Bus ID
 */
export const getBus = async (busId) => {
  const response = await api.get(`/buses/${busId}`);
  return response.data;
};

/**
 * Create a new bus (Driver only)
 * @param {Object} busData - { plateNumber, name }
 */
export const createBus = async (busData) => {
  const response = await api.post('/buses', busData);
  return response.data;
};

/**
 * Update bus location (Driver only)
 * @param {string} busId - Bus ID
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 */
export const updateBusLocation = async (busId, lat, lng) => {
  const response = await api.put(`/buses/${busId}/location`, { lat, lng });
  return response.data;
};

/**
 * Set bus route (Driver only)
 * @param {string} busId - Bus ID
 * @param {string} routeId - Route ID (null to clear route)
 */
export const setBusRoute = async (busId, routeId) => {
  const response = await api.put(`/buses/${busId}/route`, { routeId });
  return response.data;
};

/**
 * Toggle bus active status (Driver only)
 * @param {string} busId - Bus ID
 */
export const toggleBusActive = async (busId) => {
  const response = await api.put(`/buses/${busId}/toggle`);
  return response.data;
};
