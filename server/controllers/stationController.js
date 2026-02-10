const { Station, Location } = require('../models');

/**
 * @desc    Get all stations
 * @route   GET /api/stations
 * @access  Public
 */
const getAllStations = async (req, res) => {
  try {
    const stations = await Station.find({ isActive: true })
      .populate('createdBy', 'name')
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      count: stations.length,
      data: stations
    });
  } catch (error) {
    console.error('Get stations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get single station
 * @route   GET /api/stations/:id
 * @access  Public
 */
const getStation = async (req, res) => {
  try {
    const station = await Station.findById(req.params.id)
      .populate('createdBy', 'name')
      .lean();

    if (!station) {
      return res.status(404).json({
        success: false,
        message: 'Station not found'
      });
    }

    res.json({
      success: true,
      data: station
    });
  } catch (error) {
    console.error('Get station error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a new station
 * @route   POST /api/stations
 * @access  Private (Driver)
 */
const createStation = async (req, res) => {
  try {
    const { name, lat, lng, address } = req.body;

    // Validate coordinates
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      });
    }

    const station = await Station.create({
      name,
      location: {
        type: 'Point',
        coordinates: [lng, lat] // GeoJSON format: [longitude, latitude]
      },
      address,
      createdBy: req.driver._id
    });

    res.status(201).json({
      success: true,
      data: station
    });
  } catch (error) {
    console.error('Create station error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update a station
 * @route   PUT /api/stations/:id
 * @access  Private (Driver - owner only)
 */
const updateStation = async (req, res) => {
  try {
    const { name, lat, lng, address } = req.body;
    
    let station = await Station.findById(req.params.id);

    if (!station) {
      return res.status(404).json({
        success: false,
        message: 'Station not found'
      });
    }

    // Check ownership
    if (station.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this station'
      });
    }

    const updateData = { name, address };
    
    if (typeof lat === 'number' && typeof lng === 'number') {
      updateData.location = {
        type: 'Point',
        coordinates: [lng, lat]
      };
    }

    station = await Station.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: station
    });
  } catch (error) {
    console.error('Update station error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Delete a station
 * @route   DELETE /api/stations/:id
 * @access  Private (Driver - owner only)
 */
const deleteStation = async (req, res) => {
  try {
    const station = await Station.findById(req.params.id);

    if (!station) {
      return res.status(404).json({
        success: false,
        message: 'Station not found'
      });
    }

    // Check ownership
    if (station.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this station'
      });
    }

    // Soft delete - mark as inactive
    station.isActive = false;
    await station.save();

    res.json({
      success: true,
      message: 'Station deleted'
    });
  } catch (error) {
    console.error('Delete station error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Find stations near a location
 * @route   GET /api/stations/nearby
 * @access  Public
 */
const getNearbyStations = async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query; // radius in km

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const stations = await Station.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseFloat(radius) * 1000 // Convert km to meters
        }
      }
    }).lean();

    res.json({
      success: true,
      count: stations.length,
      data: stations
    });
  } catch (error) {
    console.error('Get nearby stations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a station from location selection (province -> city -> street)
 * @route   POST /api/stations/from-location
 * @access  Private (Driver)
 */
const createStationFromLocation = async (req, res) => {
  try {
    const { streetId, customName } = req.body;

    if (!streetId) {
      return res.status(400).json({
        success: false,
        message: 'Street ID is required'
      });
    }

    // Get street location
    const street = await Location.findById(streetId);
    if (!street || street.type !== 'street') {
      return res.status(404).json({
        success: false,
        message: 'Street not found'
      });
    }

    // Get city
    const city = await Location.findById(street.parentId);
    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    // Get province
    const province = await Location.findById(city.parentId);
    if (!province) {
      return res.status(404).json({
        success: false,
        message: 'Province not found'
      });
    }

    // Generate station name and address
    const stationName = customName || `${street.name}, ${city.name}`;
    const fullAddress = `${street.name}, ${city.name}, ${province.name}`;

    // Get coordinates from street location
    const coordinates = street.coordinates?.coordinates || [0, 0];

    // Check if station already exists at this location
    const existingStation = await Station.findOne({
      locationRef: streetId,
      isActive: true
    });

    if (existingStation) {
      return res.json({
        success: true,
        data: existingStation,
        message: 'Using existing station at this location'
      });
    }

    // Create station
    const station = await Station.create({
      name: stationName,
      location: {
        type: 'Point',
        coordinates: coordinates
      },
      address: fullAddress,
      province: province.name,
      city: city.name,
      street: street.name,
      locationRef: streetId,
      createdBy: req.driver._id
    });

    res.status(201).json({
      success: true,
      data: station
    });
  } catch (error) {
    console.error('Create station from location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create station from GPS coordinates (reverse geocode)
 * @route   POST /api/stations/from-gps
 * @access  Private (Driver)
 */
const createStationFromGPS = async (req, res) => {
  try {
    const { lat, lng, name } = req.body;

    // Validate coordinates
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      });
    }

    // Import geocoding service for reverse geocoding
    const { reverseGeocode } = require('../services/geocodingService');
    
    // Get address from coordinates
    let address = 'Current Location';
    let locationDetails = {};
    
    try {
      const geoResult = await reverseGeocode(lat, lng);
      if (geoResult) {
        address = geoResult.display_name || 'Current Location';
        locationDetails = {
          province: geoResult.address?.state || geoResult.address?.province || '',
          city: geoResult.address?.city || geoResult.address?.town || geoResult.address?.municipality || '',
          street: geoResult.address?.road || geoResult.address?.street || ''
        };
      }
    } catch (geoError) {
      console.warn('Reverse geocoding failed, using default address:', geoError.message);
    }

    // Create station
    const station = await Station.create({
      name: name || `Station at ${locationDetails.street || 'GPS Location'}`,
      location: {
        type: 'Point',
        coordinates: [lng, lat] // GeoJSON format: [longitude, latitude]
      },
      address,
      province: locationDetails.province,
      city: locationDetails.city,
      street: locationDetails.street,
      createdBy: req.driver._id,
      isGPSBased: true
    });

    res.status(201).json({
      success: true,
      data: station
    });
  } catch (error) {
    console.error('Create station from GPS error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getAllStations,
  getStation,
  createStation,
  updateStation,
  deleteStation,
  getNearbyStations,
  createStationFromLocation,
  createStationFromGPS
};
