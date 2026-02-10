/**
 * Speed Service - Calculate and track bus speeds from GPS history
 */

const { LocationHistory, Bus } = require('../models');
const { calculateDistance } = require('./geoService');

/**
 * Calculate instantaneous speed between two GPS points
 * @param {Object} point1 - { coordinates: [lon, lat], timestamp }
 * @param {Object} point2 - { coordinates: [lon, lat], timestamp }
 * @returns {number} Speed in km/h
 */
const calculateInstantaneousSpeed = (point1, point2) => {
  const [lon1, lat1] = point1.coordinates;
  const [lon2, lat2] = point2.coordinates;
  
  const distance = calculateDistance(lat1, lon1, lat2, lon2); // km
  const timeDiff = (point2.timestamp - point1.timestamp) / (1000 * 60 * 60); // hours
  
  if (timeDiff <= 0) {
    return 0;
  }
  
  const speed = distance / timeDiff;
  
  // Cap unrealistic speeds (over 120 km/h for urban bus)
  return Math.min(speed, 120);
};

/**
 * Calculate weighted average speed from GPS history
 * More recent readings have higher weight
 * @param {string} busId - Bus ID
 * @param {number} numPoints - Number of recent points to consider (default: 20)
 * @returns {number} Average speed in km/h
 */
const calculateAverageSpeed = async (busId, numPoints = 20) => {
  try {
    const history = await LocationHistory.find({ bus: busId })
      .sort({ timestamp: -1 })
      .limit(numPoints)
      .lean();

    if (history.length < 2) {
      return 30; // Default urban bus speed
    }

    // Reverse to get chronological order
    history.reverse();

    let totalWeightedSpeed = 0;
    let totalWeight = 0;

    for (let i = 0; i < history.length - 1; i++) {
      const speed = calculateInstantaneousSpeed(
        { coordinates: history[i].location.coordinates, timestamp: history[i].timestamp },
        { coordinates: history[i + 1].location.coordinates, timestamp: history[i + 1].timestamp }
      );

      // Weight increases for more recent readings
      const weight = i + 1;
      totalWeightedSpeed += speed * weight;
      totalWeight += weight;
    }

    if (totalWeight === 0) {
      return 30;
    }

    const avgSpeed = totalWeightedSpeed / totalWeight;
    
    // Return at least 5 km/h to avoid division by zero in ETA
    return Math.max(avgSpeed, 5);
  } catch (error) {
    console.error('Error calculating average speed:', error);
    return 30; // Fallback
  }
};

/**
 * Record a new GPS location and calculate current speed
 * @param {string} busId - Bus ID
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Object} { currentSpeed, averageSpeed }
 */
const recordLocationAndCalculateSpeed = async (busId, lat, lon) => {
  try {
    // Get the last recorded location
    const lastLocation = await LocationHistory.findOne({ bus: busId })
      .sort({ timestamp: -1 })
      .lean();

    let currentSpeed = 0;

    if (lastLocation) {
      currentSpeed = calculateInstantaneousSpeed(
        { coordinates: lastLocation.location.coordinates, timestamp: lastLocation.timestamp },
        { coordinates: [lon, lat], timestamp: new Date() }
      );
    }

    // Record new location
    await LocationHistory.create({
      bus: busId,
      location: {
        type: 'Point',
        coordinates: [lon, lat]
      },
      speed: currentSpeed,
      timestamp: new Date()
    });

    // Calculate weighted average speed
    const averageSpeed = await calculateAverageSpeed(busId);

    // Update bus with current and average speed
    await Bus.findByIdAndUpdate(busId, {
      currentSpeed,
      averageSpeed,
      currentLocation: {
        type: 'Point',
        coordinates: [lon, lat]
      },
      lastUpdated: new Date()
    });

    return { currentSpeed, averageSpeed };
  } catch (error) {
    console.error('Error recording location:', error);
    throw error;
  }
};

module.exports = {
  calculateInstantaneousSpeed,
  calculateAverageSpeed,
  recordLocationAndCalculateSpeed
};
