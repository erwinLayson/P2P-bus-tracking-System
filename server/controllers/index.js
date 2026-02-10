const authController = require('./authController');
const busController = require('./busController');
const stationController = require('./stationController');
const routeController = require('./routeController');
const locationController = require('./locationController');

module.exports = {
  ...authController,
  ...busController,
  ...stationController,
  ...routeController,
  ...locationController
};
