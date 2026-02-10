const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/p2p-bus-tracking';

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@p2pbus.com' });
    
    if (existingAdmin) {
      console.log('Admin already exists:');
      console.log('Email: admin@p2pbus.com');
      console.log('(Password unchanged)');
    } else {
      // Create default admin
      const admin = new Admin({
        name: 'System Admin',
        email: 'admin@p2pbus.com',
        password: 'admin123',
        role: 'superadmin',
        isActive: true
      });

      await admin.save();
      
      console.log('Default admin created successfully!');
      console.log('================================');
      console.log('Email: admin@p2pbus.com');
      console.log('Password: admin123');
      console.log('================================');
      console.log('Please change the password after first login!');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
