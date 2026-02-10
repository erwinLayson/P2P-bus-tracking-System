const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { driverAuth } = require('../middleware');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', driverAuth, getMe);
router.put('/me', driverAuth, updateProfile);

module.exports = router;
