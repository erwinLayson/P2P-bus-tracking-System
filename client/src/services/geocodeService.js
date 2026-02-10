import api from './authService';

/**
 * Get all Philippines provinces (81 provinces)
 */
export const getProvinces = async () => {
  const response = await api.get('/geocode/provinces');
  return response.data;
};

/**
 * Get cities/municipalities in a province
 * @param {string} province - Province name
 */
export const getCitiesInProvince = async (province) => {
  const response = await api.get(`/geocode/cities/${encodeURIComponent(province)}`);
  return response.data;
};

/**
 * Search for streets/places in a city
 * @param {string} query - Street search query
 * @param {string} city - City name
 * @param {string} province - Province name
 */
export const searchStreets = async (query, city, province) => {
  const response = await api.get('/geocode/streets', {
    params: { query, city, province }
  });
  return response.data;
};

/**
 * Reverse geocode coordinates to address
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 */
export const reverseGeocode = async (lat, lng) => {
  const response = await api.post('/geocode/reverse', { lat, lng });
  return response.data;
};

/**
 * Search for places by query
 * @param {string} query - Search query
 */
export const searchPlaces = async (query) => {
  const response = await api.get('/geocode/search', {
    params: { query }
  });
  return response.data;
};

/**
 * Get current GPS position using browser geolocation
 * @returns {Promise<{lat: number, lng: number}>}
 */
export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        let message = 'Failed to get location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location permission denied. Please enable location access.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            message = 'Location request timed out';
            break;
        }
        reject(new Error(message));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};

/**
 * Watch position changes
 * @param {Function} onSuccess - Callback on position update
 * @param {Function} onError - Callback on error
 * @returns {number} Watch ID for clearing
 */
export const watchPosition = (onSuccess, onError) => {
  if (!navigator.geolocation) {
    onError(new Error('Geolocation is not supported by your browser'));
    return null;
  }

  return navigator.geolocation.watchPosition(
    (position) => {
      onSuccess({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy
      });
    },
    (error) => {
      onError(new Error('Failed to get location updates'));
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 5000
    }
  );
};

/**
 * Clear position watch
 * @param {number} watchId - Watch ID from watchPosition
 */
export const clearPositionWatch = (watchId) => {
  if (watchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
};
