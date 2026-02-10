const jwt = require('jsonwebtoken');
const { Driver, Bus } = require('../models');

/**
 * Generate JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

/**
 * @desc    Register a new driver
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if driver exists
    const existingDriver = await Driver.findOne({ email });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create driver
    const driver = await Driver.create({
      name,
      email,
      password
    });

    // Generate token
    const token = generateToken(driver._id);

    res.status(201).json({
      success: true,
      data: {
        _id: driver._id,
        name: driver.name,
        email: driver.email,
        token
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

/**
 * @desc    Login driver
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find driver with password
    const driver = await Driver.findOne({ email }).select('+password');

    if (!driver) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await driver.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!driver.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Get assigned bus info
    const bus = driver.assignedBus 
      ? await Bus.findById(driver.assignedBus).lean()
      : null;

    // Generate token
    const token = generateToken(driver._id);

    res.json({
      success: true,
      data: {
        _id: driver._id,
        name: driver.name,
        email: driver.email,
        assignedBus: bus,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * @desc    Get current driver profile
 * @route   GET /api/auth/me
 * @access  Private (Driver)
 */
const getMe = async (req, res) => {
  try {
    const driver = await Driver.findById(req.driver._id)
      .populate('assignedBus')
      .lean();

    res.json({
      success: true,
      data: driver
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update driver profile
 * @route   PUT /api/auth/me
 * @access  Private (Driver)
 */
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const driver = await Driver.findByIdAndUpdate(
      req.driver._id,
      { name, email },
      { new: true, runValidators: true }
    ).populate('assignedBus');

    res.json({
      success: true,
      data: driver
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile
};
