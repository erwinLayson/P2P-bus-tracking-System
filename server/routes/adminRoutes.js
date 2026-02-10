const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

// Public routes
router.post('/login', adminController.login);

// Protected routes (require admin authentication)
router.use(adminAuth);

// Admin profile
router.get('/profile', adminController.getProfile);

// Dashboard
router.get('/dashboard/stats', adminController.getDashboardStats);

// Driver management
router.get('/drivers', adminController.getAllDrivers);
router.get('/drivers/:id', adminController.getDriver);
router.post('/drivers', adminController.createDriver);
router.put('/drivers/:id', adminController.updateDriver);
router.delete('/drivers/:id', adminController.deleteDriver);
router.patch('/drivers/:id/toggle-status', adminController.toggleDriverStatus);
router.patch('/drivers/:id/reset-password', adminController.resetDriverPassword);

// Bus management
router.get('/buses', adminController.getAllBuses);
router.get('/buses/:id', adminController.getBus);
router.post('/buses', adminController.createBus);
router.put('/buses/:id', adminController.updateBus);
router.delete('/buses/:id', adminController.deleteBus);
router.patch('/buses/:id/toggle-status', adminController.toggleBusStatus);

// Bus routes monitoring
router.get('/bus-routes', adminController.getAllBusRoutes);
router.get('/available-buses', adminController.getAvailableBuses);

module.exports = router;
