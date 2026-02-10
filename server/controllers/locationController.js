const { Location } = require('../models');

/**
 * @desc    Get all provinces
 * @route   GET /api/locations/provinces
 * @access  Public
 */
const getProvinces = async (req, res) => {
  try {
    const provinces = await Location.find({ 
      type: 'province',
      isActive: true 
    })
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      count: provinces.length,
      data: provinces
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
 * @desc    Get cities by province
 * @route   GET /api/locations/cities/:provinceId
 * @access  Public
 */
const getCitiesByProvince = async (req, res) => {
  try {
    const { provinceId } = req.params;

    const cities = await Location.find({ 
      type: 'city',
      parentId: provinceId,
      isActive: true 
    })
      .sort({ name: 1 })
      .lean();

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
 * @desc    Get streets by city
 * @route   GET /api/locations/streets/:cityId
 * @access  Public
 */
const getStreetsByCity = async (req, res) => {
  try {
    const { cityId } = req.params;

    const streets = await Location.find({ 
      type: 'street',
      parentId: cityId,
      isActive: true 
    })
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      count: streets.length,
      data: streets
    });
  } catch (error) {
    console.error('Get streets error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get location by ID with full path
 * @route   GET /api/locations/:id
 * @access  Public
 */
const getLocation = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id).lean();

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    // Build full path (street -> city -> province)
    let fullPath = [location];
    let current = location;

    while (current.parentId) {
      const parent = await Location.findById(current.parentId).lean();
      if (parent) {
        fullPath.push(parent);
        current = parent;
      } else {
        break;
      }
    }

    res.json({
      success: true,
      data: {
        location,
        path: fullPath.reverse() // province -> city -> street
      }
    });
  } catch (error) {
    console.error('Get location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Search locations by name
 * @route   GET /api/locations/search?q=query&type=province|city|street
 * @access  Public
 */
const searchLocations = async (req, res) => {
  try {
    const { q, type } = req.query;

    if (!q || q.length < 2) {
      return res.json({
        success: true,
        count: 0,
        data: []
      });
    }

    const query = {
      name: { $regex: q, $options: 'i' },
      isActive: true
    };

    if (type && ['province', 'city', 'street'].includes(type)) {
      query.type = type;
    }

    const locations = await Location.find(query)
      .limit(20)
      .sort({ type: 1, name: 1 })
      .lean();

    res.json({
      success: true,
      count: locations.length,
      data: locations
    });
  } catch (error) {
    console.error('Search locations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a new location (Admin only in future)
 * @route   POST /api/locations
 * @access  Private
 */
const createLocation = async (req, res) => {
  try {
    const { name, type, parentId, coordinates, psgcCode } = req.body;

    const location = new Location({
      name,
      type,
      parentId: parentId || null,
      psgcCode,
      coordinates: coordinates ? {
        type: 'Point',
        coordinates: [coordinates.lng, coordinates.lat]
      } : undefined
    });

    await location.save();

    res.status(201).json({
      success: true,
      message: 'Location created',
      data: location
    });
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

module.exports = {
  getProvinces,
  getCitiesByProvince,
  getStreetsByCity,
  getLocation,
  searchLocations,
  createLocation
};
