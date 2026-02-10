import api from './authService';

/**
 * Get all routes
 */
export const getAllRoutes = async () => {
  const response = await api.get('/routes');
  return response.data;
};

/**
 * Get routes created by the authenticated driver
 */
export const getMyRoutes = async () => {
  const response = await api.get('/routes/my-routes');
  return response.data;
};

/**
 * Get single route with full details
 * @param {string} routeId - Route ID
 */
export const getRoute = async (routeId) => {
  const response = await api.get(`/routes/${routeId}`);
  return response.data;
};

/**
 * Create a new route (Driver only)
 * @param {Object} routeData - { name, description, stations, polyline }
 */
export const createRoute = async (routeData) => {
  const response = await api.post('/routes', routeData);
  return response.data;
};

/**
 * Update a route (Driver only - owner)
 * @param {string} routeId - Route ID
 * @param {Object} routeData - { name, description, stations, polyline }
 */
export const updateRoute = async (routeId, routeData) => {
  const response = await api.put(`/routes/${routeId}`, routeData);
  return response.data;
};

/**
 * Update route stations order (Driver only - owner)
 * @param {string} routeId - Route ID
 * @param {Array} stations - Array of station IDs in order
 */
export const updateRouteStations = async (routeId, stations) => {
  const response = await api.put(`/routes/${routeId}/stations`, { stations });
  return response.data;
};

/**
 * Update route polyline (Driver only - owner)
 * @param {string} routeId - Route ID
 * @param {Array} coordinates - Array of [lng, lat] pairs
 */
export const updateRoutePolyline = async (routeId, coordinates) => {
  const response = await api.put(`/routes/${routeId}/polyline`, { coordinates });
  return response.data;
};

/**
 * Delete a route (Driver only - owner)
 * @param {string} routeId - Route ID
 */
export const deleteRoute = async (routeId) => {
  const response = await api.delete(`/routes/${routeId}`);
  return response.data;
};
