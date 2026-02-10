const { Bus, Driver } = require('../models');
const { recordLocationAndCalculateSpeed, calculateETAsForBus } = require('../services');
const { getIO } = require('../config/socket');

/**
 * @desc    Get all active buses
 * @route   GET /api/buses
 * @access  Public
 */
const getAllBuses = async (req, res) => {
  try {
    const { routeId } = req.query;

    const query = { isActive: true };
    if (routeId) {
      query.currentRoute = routeId;
    }

    const buses = await Bus.find(query)
      .populate('currentRoute', 'name')
      .populate('driver', 'name')
      .lean();

    res.json({
      success: true,
      count: buses.length,
      data: buses
    });
  } catch (error) {
    console.error('Get buses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get single bus with ETAs
 * @route   GET /api/buses/:id
 * @access  Public
 */
const getBus = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id)
      .populate('currentRoute')
      .populate('driver', 'name')
      .lean();

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Calculate ETAs for all stations on the route
    const etas = await calculateETAsForBus(bus._id);

    res.json({
      success: true,
      data: {
        ...bus,
        etas
      }
    });
  } catch (error) {
    console.error('Get bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a new bus
 * @route   POST /api/buses
 * @access  Private (Driver)
 */
const createBus = async (req, res) => {
  try {
    const { plateNumber, name } = req.body;

    const existingBus = await Bus.findOne({ plateNumber: plateNumber.toUpperCase() });
    if (existingBus) {
      return res.status(400).json({
        success: false,
        message: 'Bus with this plate number already exists'
      });
    }

    const bus = await Bus.create({
      plateNumber: plateNumber.toUpperCase(),
      name,
      driver: req.driver._id
    });

    // Assign bus to driver
    await Driver.findByIdAndUpdate(req.driver._id, {
      assignedBus: bus._id
    });

    res.status(201).json({
      success: true,
      data: bus
    });
  } catch (error) {
    console.error('Create bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update bus location
 * @route   PUT /api/buses/:id/location
 * @access  Private (Driver)
 */
const updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const busId = req.params.id;

    // Validate coordinates
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      });
    }

    // Check bus exists and belongs to driver
    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    if (bus.driver?.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bus'
      });
    }

    // Record location and calculate speed
    const { currentSpeed, averageSpeed } = await recordLocationAndCalculateSpeed(busId, lat, lng);

    // Calculate ETAs for upcoming stations
    const etas = await calculateETAsForBus(busId);

    // Get updated bus
    const updatedBus = await Bus.findById(busId)
      .populate('currentRoute', 'name')
      .lean();

    // Broadcast location update via Socket.IO
    try {
      const io = getIO();
      io.to(`route:${bus.currentRoute}`).emit('bus:locationChanged', {
        busId,
        location: {
          lat,
          lng
        },
        currentSpeed,
        averageSpeed,
        etas,
        lastUpdated: new Date()
      });
    } catch (socketError) {
      console.log('Socket not available, skipping broadcast');
    }

    res.json({
      success: true,
      data: {
        ...updatedBus,
        etas
      }
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Set bus route
 * @route   PUT /api/buses/:id/route
 * @access  Private (Driver)
 */
const setRoute = async (req, res) => {
  try {
    const { routeId } = req.body;
    const busId = req.params.id;

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    if (bus.driver?.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bus'
      });
    }

    bus.currentRoute = routeId || null;
    bus.isActive = !!routeId;
    await bus.save();

    const updatedBus = await Bus.findById(busId)
      .populate('currentRoute')
      .lean();

    res.json({
      success: true,
      data: updatedBus
    });
  } catch (error) {
    console.error('Set route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Toggle bus active status
 * @route   PUT /api/buses/:id/toggle
 * @access  Private (Driver)
 */
const toggleActive = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    if (bus.driver?.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    bus.isActive = !bus.isActive;
    await bus.save();

    res.json({
      success: true,
      data: bus
    });
  } catch (error) {
    console.error('Toggle active error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getAllBuses,
  getBus,
  createBus,
  updateLocation,
  setRoute,
  toggleActive
};
