const express = require('express');
const router = express.Router();
const {
  getAllRoutes,
  getMyRoutes,
  getRoute,
  createRoute,
  updateRoute,
  updateRouteStations,
  updateRoutePolyline,
  deleteRoute
} = require('../controllers/routeController');
const { driverAuth } = require('../middleware');

// Public routes
router.get('/', getAllRoutes);

// Driver-specific routes (must be before /:id to avoid conflict)
router.get('/my-routes', driverAuth, getMyRoutes);

router.get('/:id', getRoute);

// Protected routes (Driver only)
router.post('/', driverAuth, createRoute);
router.put('/:id', driverAuth, updateRoute);
router.put('/:id/stations', driverAuth, updateRouteStations);
router.put('/:id/polyline', driverAuth, updateRoutePolyline);
router.delete('/:id', driverAuth, deleteRoute);

module.exports = router;
