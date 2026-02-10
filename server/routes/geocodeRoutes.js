const express = require('express');
const router = express.Router();
const {
  reverseGeocodeController,
  searchPlacesController,
  getProvincesController,
  getCitiesController,
  searchStreetsController
} = require('../controllers/geocodeController');

// Public routes - no auth required
router.post('/reverse', reverseGeocodeController);
router.get('/search', searchPlacesController);
router.get('/provinces', getProvincesController);
router.get('/cities/:province', getCitiesController);
router.get('/streets', searchStreetsController);

module.exports = router;
