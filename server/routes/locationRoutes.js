const express = require('express');
const router = express.Router();
const {
  getProvinces,
  getCitiesByProvince,
  getStreetsByCity,
  getLocation,
  searchLocations,
  createLocation
} = require('../controllers/locationController');
const { driverAuth } = require('../middleware');

// Public routes
router.get('/provinces', getProvinces);
router.get('/cities/:provinceId', getCitiesByProvince);
router.get('/streets/:cityId', getStreetsByCity);
router.get('/search', searchLocations);
router.get('/:id', getLocation);

// Protected routes
router.post('/', driverAuth, createLocation);

module.exports = router;
