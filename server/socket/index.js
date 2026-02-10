const busLocationHandler = require('./busLocationHandler');
const passengerHandler = require('./passengerHandler');

/**
 * Initialize all socket handlers
 * @param {Object} io - Socket.IO server instance
 */
const initSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Initialize handlers
    busLocationHandler(io, socket);
    passengerHandler(io, socket);

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });
};

module.exports = { initSocketHandlers };
