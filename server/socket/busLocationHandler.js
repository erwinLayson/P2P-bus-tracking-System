const { Bus } = require('../models');
const { recordLocationAndCalculateSpeed, calculateETAsForBus } = require('../services');

/**
 * Handle bus location updates from drivers
 * @param {Object} io - Socket.IO server instance
 * @param {Object} socket - Socket connection
 */
const busLocationHandler = (io, socket) => {
  /**
   * Driver updates bus location
   * Payload: { busId, lat, lng }
   */
  socket.on('bus:updateLocation', async (data) => {
    try {
      const { busId, lat, lng } = data;

      if (!busId || typeof lat !== 'number' || typeof lng !== 'number') {
        socket.emit('error', { message: 'Invalid location data' });
        return;
      }

      // Get the bus to check route
      const bus = await Bus.findById(busId);
      if (!bus) {
        socket.emit('error', { message: 'Bus not found' });
        return;
      }

      // Record location and calculate speed
      const { currentSpeed, averageSpeed } = await recordLocationAndCalculateSpeed(busId, lat, lng);

      // Calculate ETAs for upcoming stations
      const etas = await calculateETAsForBus(busId);

      // Broadcast to all passengers subscribed to this route
      if (bus.currentRoute) {
        io.to(`route:${bus.currentRoute}`).emit('bus:locationChanged', {
          busId,
          plateNumber: bus.plateNumber,
          location: { lat, lng },
          currentSpeed: Math.round(currentSpeed * 10) / 10,
          averageSpeed: Math.round(averageSpeed * 10) / 10,
          etas,
          lastUpdated: new Date()
        });
      }

      // Acknowledge to driver
      socket.emit('bus:locationUpdated', {
        success: true,
        currentSpeed,
        averageSpeed
      });

    } catch (error) {
      console.error('Bus location update error:', error);
      socket.emit('error', { message: 'Failed to update location' });
    }
  });

  /**
   * Driver starts sharing location (goes online)
   * Payload: { busId }
   */
  socket.on('bus:goOnline', async (data) => {
    try {
      const { busId } = data;

      const bus = await Bus.findByIdAndUpdate(
        busId,
        { isActive: true },
        { new: true }
      ).populate('currentRoute', 'name');

      if (bus && bus.currentRoute) {
        io.to(`route:${bus.currentRoute._id}`).emit('bus:online', {
          busId,
          plateNumber: bus.plateNumber,
          routeName: bus.currentRoute.name
        });
      }

      socket.emit('bus:statusChanged', { isActive: true });
    } catch (error) {
      console.error('Go online error:', error);
      socket.emit('error', { message: 'Failed to go online' });
    }
  });

  /**
   * Driver stops sharing location (goes offline)
   * Payload: { busId }
   */
  socket.on('bus:goOffline', async (data) => {
    try {
      const { busId } = data;

      const bus = await Bus.findByIdAndUpdate(
        busId,
        { isActive: false },
        { new: true }
      );

      if (bus && bus.currentRoute) {
        io.to(`route:${bus.currentRoute}`).emit('bus:offline', {
          busId
        });
      }

      socket.emit('bus:statusChanged', { isActive: false });
    } catch (error) {
      console.error('Go offline error:', error);
      socket.emit('error', { message: 'Failed to go offline' });
    }
  });
};

module.exports = busLocationHandler;
