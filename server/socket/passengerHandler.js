const { Bus, Route } = require('../models');
const { calculateETAsForStation } = require('../services');

/**
 * Handle passenger subscriptions and requests
 * @param {Object} io - Socket.IO server instance
 * @param {Object} socket - Socket connection
 */
const passengerHandler = (io, socket) => {
  /**
   * Passenger subscribes to a route to receive bus updates
   * Payload: { routeId }
   */
  socket.on('route:subscribe', async (data) => {
    try {
      const { routeId } = data;

      if (!routeId) {
        socket.emit('error', { message: 'Route ID is required' });
        return;
      }

      // Join the route room
      socket.join(`route:${routeId}`);

      // Get current buses on this route
      const buses = await Bus.find({
        currentRoute: routeId,
        isActive: true
      }).lean();

      // Get route details
      const route = await Route.findById(routeId)
        .populate('stations.station')
        .lean();

      // Send current state to the subscriber
      socket.emit('route:subscribed', {
        routeId,
        routeName: route?.name,
        buses: buses.map(bus => ({
          busId: bus._id,
          plateNumber: bus.plateNumber,
          name: bus.name,
          location: {
            lat: bus.currentLocation.coordinates[1],
            lng: bus.currentLocation.coordinates[0]
          },
          currentSpeed: bus.currentSpeed,
          averageSpeed: bus.averageSpeed,
          lastUpdated: bus.lastUpdated
        })),
        stations: route?.stations?.map(s => ({
          stationId: s.station._id,
          name: s.station.name,
          location: {
            lat: s.station.location.coordinates[1],
            lng: s.station.location.coordinates[0]
          },
          order: s.order
        })) || []
      });

    } catch (error) {
      console.error('Route subscribe error:', error);
      socket.emit('error', { message: 'Failed to subscribe to route' });
    }
  });

  /**
   * Passenger unsubscribes from a route
   * Payload: { routeId }
   */
  socket.on('route:unsubscribe', (data) => {
    const { routeId } = data;
    if (routeId) {
      socket.leave(`route:${routeId}`);
      socket.emit('route:unsubscribed', { routeId });
    }
  });

  /**
   * Passenger requests ETA for buses to a specific station
   * Payload: { routeId, stationId }
   */
  socket.on('station:getETA', async (data) => {
    try {
      const { routeId, stationId } = data;

      if (!routeId || !stationId) {
        socket.emit('error', { message: 'Route ID and Station ID are required' });
        return;
      }

      const etas = await calculateETAsForStation(routeId, stationId);

      socket.emit('station:eta', {
        routeId,
        stationId,
        buses: etas
      });

    } catch (error) {
      console.error('Get ETA error:', error);
      socket.emit('error', { message: 'Failed to get ETA' });
    }
  });

  /**
   * Get all active routes for browsing
   */
  socket.on('routes:getActive', async () => {
    try {
      const routes = await Route.find({ isActive: true })
        .select('name description totalDistance')
        .lean();

      socket.emit('routes:list', { routes });
    } catch (error) {
      console.error('Get routes error:', error);
      socket.emit('error', { message: 'Failed to get routes' });
    }
  });
};

module.exports = passengerHandler;
