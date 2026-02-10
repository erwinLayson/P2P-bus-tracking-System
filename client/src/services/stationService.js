import api from './authService';

/**
 * Get all stations
 */
export const getAllStations = async () => {
  const response = await api.get('/stations');
  return response.data;
};

/**
 * Get single station
 * @param {string} stationId - Station ID
 */
export const getStation = async (stationId) => {
  const response = await api.get(`/stations/${stationId}`);
  return response.data;
};

/**
 * Get nearby stations
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {number} radius - Radius in kilometers (default: 5)
 */
export const getNearbyStations = async (lat, lng, radius = 5) => {
  const response = await api.get('/stations/nearby', {
    params: { lat, lng, radius }
  });
  return response.data;
};

/**
 * Create a new station (Driver only)
 * @param {Object} stationData - { name, lat, lng, address }
 */
export const createStation = async (stationData) => {
  const response = await api.post('/stations', stationData);
  return response.data;
};

/**
 * Update a station (Driver only - owner)
 * @param {string} stationId - Station ID
 * @param {Object} stationData - { name, lat, lng, address }
 */
export const updateStation = async (stationId, stationData) => {
  const response = await api.put(`/stations/${stationId}`, stationData);
  return response.data;
};

/**
 * Delete a station (Driver only - owner)
 * @param {string} stationId - Station ID
 */
export const deleteStation = async (stationId) => {
  const response = await api.delete(`/stations/${stationId}`);
  return response.data;
};

/**
 * Create a station from location selection (Driver only)
 * @param {string} streetId - Street location ID
 * @param {string} customName - Optional custom station name
 */
export const createStationFromLocation = async (streetId, customName = '') => {
  const response = await api.post('/stations/from-location', { streetId, customName });
  return response.data;
};

/**
 * Create a station from GPS coordinates (Driver only)
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {string} name - Optional custom station name
 */
export const createStationFromGPS = async (lat, lng, name = '') => {
  const response = await api.post('/stations/from-gps', { lat, lng, name });
  return response.data;
};
