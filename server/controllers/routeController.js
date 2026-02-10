const { Route, Station } = require('../models');
const { calculateRouteDistance } = require('../services');

/**
 * @desc    Get all routes
 * @route   GET /api/routes
 * @access  Public
 */
const getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true })
      .populate('stations.station')
      .populate('createdBy', 'name')
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      count: routes.length,
      data: routes
    });
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get routes created by the authenticated driver
 * @route   GET /api/routes/my-routes
 * @access  Private (Driver)
 */
const getMyRoutes = async (req, res) => {
  try {
    const routes = await Route.find({ 
      isActive: true,
      createdBy: req.driver._id 
    })
      .populate('stations.station')
      .populate('createdBy', 'name')
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      count: routes.length,
      data: routes
    });
  } catch (error) {
    console.error('Get my routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get single route with full details
 * @route   GET /api/routes/:id
 * @access  Public
 */
const getRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('stations.station')
      .populate('createdBy', 'name')
      .lean();

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a new route
 * @route   POST /api/routes
 * @access  Private (Driver)
 */
const createRoute = async (req, res) => {
  try {
    const { name, description, stations, polyline } = req.body;

    // Validate stations array
    if (!stations || !Array.isArray(stations) || stations.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'At least 2 stations are required for a route'
      });
    }

    // Format stations with order
    const formattedStations = stations.map((stationId, index) => ({
      station: stationId,
      order: index + 1
    }));

    // Calculate total distance if polyline provided
    let totalDistance = 0;
    if (polyline && polyline.coordinates && polyline.coordinates.length > 1) {
      totalDistance = calculateRouteDistance(polyline.coordinates);
    }

    const route = await Route.create({
      name,
      description,
      stations: formattedStations,
      polyline: polyline || { type: 'LineString', coordinates: [] },
      createdBy: req.driver._id,
      totalDistance
    });

    const populatedRoute = await Route.findById(route._id)
      .populate('stations.station')
      .lean();

    res.status(201).json({
      success: true,
      data: populatedRoute
    });
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update a route
 * @route   PUT /api/routes/:id
 * @access  Private (Driver - owner only)
 */
const updateRoute = async (req, res) => {
  try {
    const { name, description, stations, polyline } = req.body;

    let route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check ownership
    if (route.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this route'
      });
    }

    const updateData = { name, description };

    // Update stations if provided
    if (stations && Array.isArray(stations)) {
      updateData.stations = stations.map((stationId, index) => ({
        station: stationId,
        order: index + 1
      }));
    }

    // Update polyline if provided
    if (polyline && polyline.coordinates) {
      updateData.polyline = polyline;
      updateData.totalDistance = calculateRouteDistance(polyline.coordinates);
    }

    route = await Route.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('stations.station');

    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error('Update route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update route stations order
 * @route   PUT /api/routes/:id/stations
 * @access  Private (Driver - owner only)
 */
const updateRouteStations = async (req, res) => {
  try {
    const { stations } = req.body;

    let route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check ownership
    if (route.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this route'
      });
    }

    if (!stations || !Array.isArray(stations)) {
      return res.status(400).json({
        success: false,
        message: 'Stations array is required'
      });
    }

    route.stations = stations.map((stationId, index) => ({
      station: stationId,
      order: index + 1
    }));

    await route.save();

    const populatedRoute = await Route.findById(route._id)
      .populate('stations.station')
      .lean();

    res.json({
      success: true,
      data: populatedRoute
    });
  } catch (error) {
    console.error('Update route stations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update route polyline
 * @route   PUT /api/routes/:id/polyline
 * @access  Private (Driver - owner only)
 */
const updateRoutePolyline = async (req, res) => {
  try {
    const { coordinates } = req.body;

    let route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check ownership
    if (route.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this route'
      });
    }

    if (!coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({
        success: false,
        message: 'Coordinates array is required'
      });
    }

    route.polyline = {
      type: 'LineString',
      coordinates
    };
    route.totalDistance = calculateRouteDistance(coordinates);

    await route.save();

    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error('Update route polyline error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Delete a route
 * @route   DELETE /api/routes/:id
 * @access  Private (Driver - owner only)
 */
const deleteRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check ownership
    if (route.createdBy.toString() !== req.driver._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this route'
      });
    }

    // Soft delete
    route.isActive = false;
    await route.save();

    res.json({
      success: true,
      message: 'Route deleted'
    });
  } catch (error) {
    console.error('Delete route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getAllRoutes,
  getMyRoutes,
  getRoute,
  createRoute,
  updateRoute,
  updateRouteStations,
  updateRoutePolyline,
  deleteRoute
};
