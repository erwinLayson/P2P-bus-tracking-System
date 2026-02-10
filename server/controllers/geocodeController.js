const {
  reverseGeocode,
  searchPlaces,
  getPhilippinesProvinces,
  searchCitiesInProvince,
  searchStreetsInCity
} = require('../services/geocodingService');

// Rate limiting - track last request time
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests (Nominatim policy)

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  lastRequestTime = Date.now();
};

/**
 * @desc    Reverse geocode coordinates to address
 * @route   POST /api/geocode/reverse
 * @access  Public
 */
const reverseGeocodeController = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      });
    }

    await waitForRateLimit();
    const result = await reverseGeocode(lat, lng);

    if (result) {
      res.json({
        success: true,
        data: result
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Could not find address for these coordinates'
      });
    }
  } catch (error) {
    console.error('Reverse geocode error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Search for places
 * @route   GET /api/geocode/search
 * @access  Public
 */
const searchPlacesController = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.length < 2) {
      return res.json({
        success: true,
        count: 0,
        data: []
      });
    }

    await waitForRateLimit();
    const results = await searchPlaces(q, parseInt(limit));

    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('Search places error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get all Philippines provinces
 * @route   GET /api/geocode/provinces
 * @access  Public
 */
const getProvincesController = async (req, res) => {
  try {
    const provinces = getPhilippinesProvinces();

    res.json({
      success: true,
      count: provinces.length,
      data: provinces // Return plain string array
    });
  } catch (error) {
    console.error('Get provinces error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Search cities in a province
 * @route   GET /api/geocode/cities/:province
 * @access  Public
 */
const getCitiesController = async (req, res) => {
  try {
    const { province } = req.params;

    if (!province) {
      return res.status(400).json({
        success: false,
        message: 'Province name is required'
      });
    }

    await waitForRateLimit();
    const cities = await searchCitiesInProvince(decodeURIComponent(province));

    res.json({
      success: true,
      count: cities.length,
      data: cities
    });
  } catch (error) {
    console.error('Get cities error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Search streets in a city
 * @route   GET /api/geocode/streets
 * @access  Public
 */
const searchStreetsController = async (req, res) => {
  try {
    const { query, city, province, limit = 20 } = req.query;

    if (!query || query.length < 2) {
      return res.json({
        success: true,
        count: 0,
        data: []
      });
    }

    await waitForRateLimit();
    const streets = await searchStreetsInCity(query, city || '', province || '', parseInt(limit));

    res.json({
      success: true,
      count: streets.length,
      data: streets
    });
  } catch (error) {
    console.error('Search streets error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  reverseGeocodeController,
  searchPlacesController,
  getProvincesController,
  getCitiesController,
  searchStreetsController
};
