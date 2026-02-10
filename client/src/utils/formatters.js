/**
 * Formatters - Utility functions for formatting display values
 */

/**
 * Format distance for display
 * @param {number} distanceKm - Distance in kilometers
 * @returns {string} Formatted distance string
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
};

/**
 * Format ETA for display
 * @param {number} etaMinutes - ETA in minutes
 * @returns {string} Formatted ETA string
 */
export const formatETA = (etaMinutes) => {
  if (etaMinutes < 1) {
    return 'Arriving';
  }
  if (etaMinutes < 60) {
    return `${Math.round(etaMinutes)} min`;
  }
  const hours = Math.floor(etaMinutes / 60);
  const mins = Math.round(etaMinutes % 60);
  return `${hours}h ${mins}m`;
};

/**
 * Format speed for display
 * @param {number} speedKmh - Speed in km/h
 * @returns {string} Formatted speed string
 */
export const formatSpeed = (speedKmh) => {
  return `${Math.round(speedKmh)} km/h`;
};

/**
 * Format timestamp to readable time
 * @param {Date|string} timestamp - Timestamp to format
 * @returns {string} Formatted time string
 */
export const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Format timestamp to relative time (e.g., "2 minutes ago")
 * @param {Date|string} timestamp - Timestamp to format
 * @returns {string} Relative time string
 */
export const formatRelativeTime = (timestamp) => {
  const now = new Date();
  const date = new Date(timestamp);
  const diffSeconds = Math.floor((now - date) / 1000);

  if (diffSeconds < 10) {
    return 'Just now';
  }
  if (diffSeconds < 60) {
    return `${diffSeconds}s ago`;
  }
  if (diffSeconds < 3600) {
    const mins = Math.floor(diffSeconds / 60);
    return `${mins} min${mins > 1 ? 's' : ''} ago`;
  }
  if (diffSeconds < 86400) {
    const hours = Math.floor(diffSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  return formatTime(timestamp);
};

/**
 * Format coordinates for display
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {string} Formatted coordinates
 */
export const formatCoordinates = (lat, lng) => {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
};

/**
 * Format plate number (ensure uppercase)
 * @param {string} plate - Plate number
 * @returns {string} Formatted plate number
 */
export const formatPlateNumber = (plate) => {
  return plate?.toUpperCase() || '';
};
