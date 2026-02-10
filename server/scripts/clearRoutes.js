const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('../config/db');
const { Route } = require('../models');

const clearRoutes = async () => {
  try {
    await connectDB();
    
    const result = await Route.deleteMany({});
    console.log(`Deleted ${result.deletedCount} routes`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error clearing routes:', error);
    process.exit(1);
  }
};

clearRoutes();
