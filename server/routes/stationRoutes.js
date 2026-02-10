const express = require('express');
const router = express.Router();
const {
  getAllStations,
  getStation,
  createStation,
  updateStation,
  deleteStation,
  getNearbyStations,
  createStationFromLocation,
  createStationFromGPS
} = require('../controllers/stationController');
const { driverAuth } = require('../middleware');

// Public routes
router.get('/', getAllStations);
router.get('/nearby', getNearbyStations);
router.get('/:id', getStation);

// Protected routes (Driver only)
router.post('/', driverAuth, createStation);
router.post('/from-location', driverAuth, createStationFromLocation);
router.post('/from-gps', driverAuth, createStationFromGPS);
router.put('/:id', driverAuth, updateStation);
router.delete('/:id', driverAuth, deleteStation);

module.exports = router;
