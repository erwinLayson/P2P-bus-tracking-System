/**
 * Speed Calculator - Client-side speed calculations
 */

import { calculateDistance } from './distanceUtils';

/**
 * Calculate speed from two GPS readings
 * @param {Object} prevLocation - { lat, lng, timestamp }
 * @param {Object} currentLocation - { lat, lng, timestamp }
 * @returns {number} Speed in km/h
 */
export const calculateSpeed = (prevLocation, currentLocation) => {
  const distance = calculateDistance(
    prevLocation.lat,
    prevLocation.lng,
    currentLocation.lat,
    currentLocation.lng
  ); // km

  const timeDiff = (currentLocation.timestamp - prevLocation.timestamp) / (1000 * 60 * 60); // hours

  if (timeDiff <= 0) {
    return 0;
  }

  const speed = distance / timeDiff;
  
  // Cap unrealistic speeds
  return Math.min(speed, 120);
};

/**
 * Calculate ETA based on distance and speed
 * @param {number} distanceKm - Distance in kilometers
 * @param {number} speedKmh - Speed in km/h
 * @returns {number} ETA in minutes
 */
export const calculateETA = (distanceKm, speedKmh) => {
  // Ensure minimum speed to avoid division by zero
  const speed = Math.max(speedKmh, 5);
  return (distanceKm / speed) * 60;
};

/**
 * Calculate weighted average of speeds
 * @param {Array} speeds - Array of speed values
 * @returns {number} Weighted average speed
 */
export const calculateWeightedAverageSpeed = (speeds) => {
  if (!speeds || speeds.length === 0) {
    return 30; // Default urban bus speed
  }

  let totalWeightedSpeed = 0;
  let totalWeight = 0;

  for (let i = 0; i < speeds.length; i++) {
    // More recent speeds have higher weight
    const weight = i + 1;
    totalWeightedSpeed += speeds[i] * weight;
    totalWeight += weight;
  }

  return totalWeightedSpeed / totalWeight;
};
