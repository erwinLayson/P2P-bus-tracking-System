const express = require('express');
const router = express.Router();
const {
  getAllBuses,
  getBus,
  createBus,
  updateLocation,
  setRoute,
  toggleActive
} = require('../controllers/busController');
const { driverAuth } = require('../middleware');

// Public routes
router.get('/', getAllBuses);
router.get('/:id', getBus);

// Protected routes (Driver only)
router.post('/', driverAuth, createBus);
router.put('/:id/location', driverAuth, updateLocation);
router.put('/:id/route', driverAuth, setRoute);
router.put('/:id/toggle', driverAuth, toggleActive);

module.exports = router;
