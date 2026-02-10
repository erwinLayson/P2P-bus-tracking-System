const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Driver = require('../models/Driver');
const Bus = require('../models/Bus');
const Route = require('../models/Route');

// Generate JWT token for admin
const generateToken = (admin) => {
  return jwt.sign(
    { id: admin._id, type: 'admin', role: admin.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
};

// Admin login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    const token = generateToken(admin);

    res.json({
      success: true,
      data: {
        admin,
        token
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Get admin profile
exports.getProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.admin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalDrivers, activeDrivers, totalBuses, activeBuses, totalRoutes] = await Promise.all([
      Driver.countDocuments(),
      Driver.countDocuments({ isActive: true }),
      Bus.countDocuments(),
      Bus.countDocuments({ isActive: true }),
      Route.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        drivers: {
          total: totalDrivers,
          active: activeDrivers,
          inactive: totalDrivers - activeDrivers
        },
        buses: {
          total: totalBuses,
          active: activeBuses,
          inactive: totalBuses - activeBuses
        },
        routes: {
          total: totalRoutes
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics'
    });
  }
};

// Get all drivers
exports.getAllDrivers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { licenseNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [drivers, total] = await Promise.all([
      Driver.find(query)
        .select('-password')
        .populate('assignedBus', 'name plateNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Driver.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        drivers,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching drivers'
    });
  }
};

// Get single driver
exports.getDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .select('-password')
      .populate('assignedBus');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.json({
      success: true,
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching driver'
    });
  }
};

// Create new driver (admin registration)
exports.createDriver = async (req, res) => {
  try {
    const { name, email, password, phone, licenseNumber, assignedBus } = req.body;

    // Check if driver already exists
    const existingDriver = await Driver.findOne({
      $or: [{ email }, { licenseNumber }]
    });

    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: existingDriver.email === email 
          ? 'Email already registered' 
          : 'License number already registered'
      });
    }

    const driver = new Driver({
      name,
      email,
      password,
      phone,
      licenseNumber,
      assignedBus,
      isActive: true
    });

    await driver.save();

    // If bus is assigned, update the bus
    if (assignedBus) {
      await Bus.findByIdAndUpdate(assignedBus, { driver: driver._id });
    }

    const driverResponse = driver.toObject();
    delete driverResponse.password;

    res.status(201).json({
      success: true,
      message: 'Driver created successfully',
      data: driverResponse
    });
  } catch (error) {
    console.error('Create driver error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating driver'
    });
  }
};

// Update driver
exports.updateDriver = async (req, res) => {
  try {
    const { name, email, phone, licenseNumber, assignedBus, isActive } = req.body;
    const driverId = req.params.id;

    const driver = await Driver.findById(driverId);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Check for duplicate email or license
    if (email && email !== driver.email) {
      const existingEmail = await Driver.findOne({ email, _id: { $ne: driverId } });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    if (licenseNumber && licenseNumber !== driver.licenseNumber) {
      const existingLicense = await Driver.findOne({ licenseNumber, _id: { $ne: driverId } });
      if (existingLicense) {
        return res.status(400).json({
          success: false,
          message: 'License number already in use'
        });
      }
    }

    // Handle bus assignment changes
    if (assignedBus !== undefined && assignedBus !== driver.assignedBus?.toString()) {
      // Remove driver from old bus
      if (driver.assignedBus) {
        await Bus.findByIdAndUpdate(driver.assignedBus, { $unset: { driver: 1 } });
      }
      // Assign driver to new bus
      if (assignedBus) {
        await Bus.findByIdAndUpdate(assignedBus, { driver: driverId });
      }
    }

    // Update driver fields
    if (name) driver.name = name;
    if (email) driver.email = email;
    if (phone) driver.phone = phone;
    if (licenseNumber) driver.licenseNumber = licenseNumber;
    if (assignedBus !== undefined) driver.assignedBus = assignedBus || null;
    if (isActive !== undefined) driver.isActive = isActive;

    await driver.save();

    const updatedDriver = await Driver.findById(driverId)
      .select('-password')
      .populate('assignedBus', 'busNumber plateNumber');

    res.json({
      success: true,
      message: 'Driver updated successfully',
      data: updatedDriver
    });
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating driver'
    });
  }
};

// Delete driver
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Remove driver from assigned bus
    if (driver.assignedBus) {
      await Bus.findByIdAndUpdate(driver.assignedBus, { $unset: { driver: 1 } });
    }

    await Driver.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Driver deleted successfully'
    });
  } catch (error) {
    console.error('Delete driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting driver'
    });
  }
};

// Toggle driver active status
exports.toggleDriverStatus = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    driver.isActive = !driver.isActive;
    await driver.save();

    res.json({
      success: true,
      message: `Driver ${driver.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { isActive: driver.isActive }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error toggling driver status'
    });
  }
};

// Get all buses with their current routes
exports.getAllBusRoutes = async (req, res) => {
  try {
    const buses = await Bus.find({ isActive: true })
      .populate('driver', 'name phone')
      .populate({
        path: 'currentRoute',
        populate: {
          path: 'stations',
          model: 'Station'
        }
      });

    res.json({
      success: true,
      data: buses
    });
  } catch (error) {
    console.error('Get bus routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bus routes'
    });
  }
};

// Get available buses (not assigned to any driver)
exports.getAvailableBuses = async (req, res) => {
  try {
    const buses = await Bus.find({ 
      $or: [
        { driver: null },
        { driver: { $exists: false } }
      ]
    }).select('plateNumber name');

    res.json({
      success: true,
      data: buses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching available buses'
    });
  }
};

// ==================== BUS MANAGEMENT ====================

// Get all buses with pagination
exports.getAllBuses = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { plateNumber: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [buses, total] = await Promise.all([
      Bus.find(query)
        .populate('driver', 'name email phone')
        .populate('currentRoute', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Bus.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: buses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get all buses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching buses'
    });
  }
};

// Get single bus
exports.getBus = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id)
      .populate('driver', 'name email phone')
      .populate('currentRoute', 'name');

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    res.json({
      success: true,
      data: bus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bus'
    });
  }
};

// Create new bus
exports.createBus = async (req, res) => {
  try {
    const { plateNumber, name, driverId } = req.body;

    // Check if bus with plate number already exists
    const existingBus = await Bus.findOne({ plateNumber: plateNumber.toUpperCase() });
    if (existingBus) {
      return res.status(400).json({
        success: false,
        message: 'Bus with this plate number already exists'
      });
    }

    const busData = {
      plateNumber: plateNumber.toUpperCase(),
      name: name || '',
      isActive: false
    };

    // If driver ID is provided, assign the bus to the driver
    if (driverId) {
      const driver = await Driver.findById(driverId);
      if (!driver) {
        return res.status(404).json({
          success: false,
          message: 'Driver not found'
        });
      }
      busData.driver = driverId;

      // Update driver's assigned bus
      driver.assignedBus = null; // Will be updated after bus is created
      await driver.save();
    }

    const bus = await Bus.create(busData);

    // If driver was assigned, update their assignedBus field
    if (driverId) {
      await Driver.findByIdAndUpdate(driverId, { assignedBus: bus._id });
    }

    const populatedBus = await Bus.findById(bus._id)
      .populate('driver', 'name email phone')
      .populate('currentRoute', 'name');

    res.status(201).json({
      success: true,
      data: populatedBus
    });
  } catch (error) {
    console.error('Create bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating bus'
    });
  }
};

// Update bus
exports.updateBus = async (req, res) => {
  try {
    const { plateNumber, name, driverId } = req.body;
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Check if new plate number conflicts with another bus
    if (plateNumber && plateNumber.toUpperCase() !== bus.plateNumber) {
      const existingBus = await Bus.findOne({ plateNumber: plateNumber.toUpperCase() });
      if (existingBus) {
        return res.status(400).json({
          success: false,
          message: 'Bus with this plate number already exists'
        });
      }
      bus.plateNumber = plateNumber.toUpperCase();
    }

    if (name !== undefined) {
      bus.name = name;
    }

    // Handle driver assignment
    if (driverId !== undefined) {
      // Remove bus from previous driver if exists
      if (bus.driver) {
        await Driver.findByIdAndUpdate(bus.driver, { assignedBus: null });
      }

      if (driverId) {
        const driver = await Driver.findById(driverId);
        if (!driver) {
          return res.status(404).json({
            success: false,
            message: 'Driver not found'
          });
        }
        bus.driver = driverId;
        await Driver.findByIdAndUpdate(driverId, { assignedBus: bus._id });
      } else {
        bus.driver = null;
      }
    }

    await bus.save();

    const populatedBus = await Bus.findById(bus._id)
      .populate('driver', 'name email phone')
      .populate('currentRoute', 'name');

    res.json({
      success: true,
      data: populatedBus
    });
  } catch (error) {
    console.error('Update bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating bus'
    });
  }
};

// Delete bus
exports.deleteBus = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Remove bus from driver if assigned
    if (bus.driver) {
      await Driver.findByIdAndUpdate(bus.driver, { assignedBus: null });
    }

    await Bus.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Bus deleted successfully'
    });
  } catch (error) {
    console.error('Delete bus error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting bus'
    });
  }
};

// Toggle bus active status
exports.toggleBusStatus = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    bus.isActive = !bus.isActive;
    await bus.save();

    const populatedBus = await Bus.findById(bus._id)
      .populate('driver', 'name email phone')
      .populate('currentRoute', 'name');

    res.json({
      success: true,
      data: populatedBus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error toggling bus status'
    });
  }
};

// Reset driver password
exports.resetDriverPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    driver.password = newPassword;
    await driver.save();

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resetting password'
    });
  }
};
