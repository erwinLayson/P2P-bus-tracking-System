/**
 * Geo Service - Utility functions for geospatial calculations
 */

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2  
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const earthRadius = 6371; // Earth's radius in kilometers
  const distanceLat = toRadians(lat2 - lat1);
  const distanceLan = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(distanceLat / 2) * Math.sin(distanceLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(distanceLan / 2) * Math.sin(distanceLan / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = earthRadius * c;
  
  return distance;
};

/**
 * Convert degrees to radians
 * @param {number} degrees
 * @returns {number} radians
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Calculate total distance along a route (sum of distances between consecutive points)
 * @param {Array} coordinates - Array of [longitude, latitude] pairs
 * @returns {number} Total distance in kilometers
 */
const calculateRouteDistance = (coordinates) => {
  if (!coordinates || coordinates.length < 2) {
    return 0;
  }

  let totalDistance = 0;
  for (let i = 0; i < coordinates.length - 1; i++) {
    const [lon1, lat1] = coordinates[i];
    const [lon2, lat2] = coordinates[i + 1];
    totalDistance += calculateDistance(lat1, lon1, lat2, lon2);
  }

  return totalDistance;
};

/**
 * Find the closest point on a route to a given location
 * @param {Array} routeCoordinates - Array of [longitude, latitude] pairs
 * @param {number} lat - Latitude of the point
 * @param {number} lon - Longitude of the point
 * @returns {Object} { index, distance }
 */
const findClosestPointOnRoute = (routeCoordinates, lat, lon) => {
  let minDistance = Infinity;
  let closestIndex = 0;

  for (let i = 0; i < routeCoordinates.length; i++) {
    const [routeLon, routeLat] = routeCoordinates[i];
    const distance = calculateDistance(lat, lon, routeLat, routeLon);
    
    if (distance < minDistance) {
      minDistance = distance;
      closestIndex = i;
    }
  }

  return { index: closestIndex, distance: minDistance };
};

/**
 * Calculate remaining distance from current position to a target station along the route
 * @param {Array} routeCoordinates - Array of [longitude, latitude] pairs
 * @param {number} currentLat - Current latitude
 * @param {number} currentLon - Current longitude
 * @param {number} targetLat - Target station latitude
 * @param {number} targetLon - Target station longitude
 * @returns {number} Remaining distance in kilometers
 */
const calculateRemainingDistance = (routeCoordinates, currentLat, currentLon, targetLat, targetLon) => {
  const currentPoint = findClosestPointOnRoute(routeCoordinates, currentLat, currentLon);
  const targetPoint = findClosestPointOnRoute(routeCoordinates, targetLat, targetLon);

  // If target is behind current position, return 0
  if (targetPoint.index <= currentPoint.index) {
    return 0;
  }

  // Calculate distance along route from current to target
  let distance = 0;
  for (let i = currentPoint.index; i < targetPoint.index; i++) {
    const [lon1, lat1] = routeCoordinates[i];
    const [lon2, lat2] = routeCoordinates[i + 1];
    distance += calculateDistance(lat1, lon1, lat2, lon2);
  }

  return distance;
};

module.exports = {
  calculateDistance,
  calculateRouteDistance,
  findClosestPointOnRoute,
  calculateRemainingDistance,
  toRadians
};
