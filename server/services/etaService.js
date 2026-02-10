/**
 * ETA Service - Calculate estimated time of arrival for buses at stations
 */

const { Bus, Route, Station } = require('../models');
const { calculateDistance, calculateRemainingDistance } = require('./geoService');
const { calculateAverageSpeed } = require('./speedService');

/**
 * Calculate ETA from bus to a specific station
 * @param {Object} busLocation - { lat, lon }
 * @param {Object} stationLocation - { lat, lon }
 * @param {number} averageSpeed - Average speed in km/h
 * @param {Array} routeCoordinates - Optional route polyline for accurate distance
 * @returns {Object} { distanceKm, etaMinutes }
 */

const calculateETAToStation = (busLocation, stationLocation, averageSpeed, routeCoordinates = null) => {
  let distanceKm;

  if (routeCoordinates && routeCoordinates.length > 1) {
    // Calculate distance along the route
    distanceKm = calculateRemainingDistance(
      routeCoordinates,
      busLocation.lat,
      busLocation.lon,
      stationLocation.lat,
      stationLocation.lon
    );
  } else {
    // Direct distance (as the crow flies)
    distanceKm = calculateDistance(
      busLocation.lat,
      busLocation.lon,
      stationLocation.lat,
      stationLocation.lon
    );
  }

  // Ensure minimum speed to avoid division by zero
  const speed = Math.max(averageSpeed, 5);
  
  // ETA in minutes
  const etaMinutes = (distanceKm / speed) * 60;

  return {
    distanceKm: Math.round(distanceKm * 100) / 100,
    etaMinutes: Math.round(etaMinutes)
  };
};

/**
 * Calculate ETAs for all upcoming stations on a bus's route
 * @param {string} busId - Bus ID
 * @returns {Array} Array of { stationId, stationName, distanceKm, etaMinutes }
 */
const calculateETAsForBus = async (busId) => {
  try {
    const bus = await Bus.findById(busId)
      .populate('currentRoute')
      .lean();

    if (!bus || !bus.currentRoute) {
      return [];
    }

    const route = await Route.findById(bus.currentRoute._id || bus.currentRoute)
      .populate('stations.station')
      .lean();

    if (!route || !route.stations || route.stations.length === 0) {
      return [];
    }

    const busLocation = {
      lat: bus.currentLocation.coordinates[1],
      lon: bus.currentLocation.coordinates[0]
    };

    const averageSpeed = bus.averageSpeed || await calculateAverageSpeed(busId);
    const routeCoordinates = route.polyline?.coordinates || [];

    const etas = [];

    // Sort stations by order
    const sortedStations = [...route.stations].sort((a, b) => a.order - b.order);

    for (const stationData of sortedStations) {
      const station = stationData.station;
      if (!station || !station.location) continue;

      const stationLocation = {
        lat: station.location.coordinates[1],
        lon: station.location.coordinates[0]
      };

      const { distanceKm, etaMinutes } = calculateETAToStation(
        busLocation,
        stationLocation,
        averageSpeed,
        routeCoordinates
      );

      // Only include stations ahead of the bus (positive ETA)
      if (distanceKm > 0.05) { // More than 50 meters away
        etas.push({
          stationId: station._id,
          stationName: station.name,
          distanceKm,
          etaMinutes,
          order: stationData.order
        });
      }
    }

    return etas;
  } catch (error) {
    console.error('Error calculating ETAs:', error);
    return [];
  }
};

/**
 * Calculate ETA for all buses on a specific route to a specific station
 * @param {string} routeId - Route ID
 * @param {string} stationId - Station ID
 * @returns {Array} Array of { busId, plateNumber, etaMinutes, distanceKm }
 */
const calculateETAsForStation = async (routeId, stationId) => {
  try {
    const buses = await Bus.find({
      currentRoute: routeId,
      isActive: true
    }).lean();

    const station = await Station.findById(stationId).lean();

    if (!station) {
      return [];
    }

    const route = await Route.findById(routeId).lean();
    const routeCoordinates = route?.polyline?.coordinates || [];

    const stationLocation = {
      lat: station.location.coordinates[1],
      lon: station.location.coordinates[0]
    };

    const etas = [];

    for (const bus of buses) {
      const busLocation = {
        lat: bus.currentLocation.coordinates[1],
        lon: bus.currentLocation.coordinates[0]
      };

      const averageSpeed = bus.averageSpeed || 30;

      const { distanceKm, etaMinutes } = calculateETAToStation(
        busLocation,
        stationLocation,
        averageSpeed,
        routeCoordinates
      );

      if (distanceKm > 0.05) {
        etas.push({
          busId: bus._id,
          plateNumber: bus.plateNumber,
          busName: bus.name,
          distanceKm,
          etaMinutes,
          currentSpeed: bus.currentSpeed
        });
      }
    }

    // Sort by ETA (closest first)
    etas.sort((a, b) => a.etaMinutes - b.etaMinutes);

    return etas;
  } catch (error) {
    console.error('Error calculating ETAs for station:', error);
    return [];
  }
};

module.exports = {
  calculateETAToStation,
  calculateETAsForBus,
  calculateETAsForStation
};
