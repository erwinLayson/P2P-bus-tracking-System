const jwt = require('jsonwebtoken');
const { Driver } = require('../models');

const driverAuth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find driver
    const driver = await Driver.findById(decoded.id);

    if (!driver) {
      return res.status(401).json({
        success: false,
        message: 'Driver not found.'
      });
    }

    if (!driver.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Driver account is deactivated.'
      });
    }

    // Attach driver to request
    req.driver = driver;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

module.exports = driverAuth;
