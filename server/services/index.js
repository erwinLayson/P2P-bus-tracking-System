const geoService = require('./geoService');
const speedService = require('./speedService');
const etaService = require('./etaService');
const geocodingService = require('./geocodingService');

module.exports = {
  ...geoService,
  ...speedService,
  ...etaService,
  ...geocodingService
};
