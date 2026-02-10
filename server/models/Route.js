const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Route name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  stations: [{
    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true
    },
    order: {
      type: Number,
      required: true
    }
  }],
  // Polyline coordinates for route visualization
  polyline: {
    type: {
      type: String,
      enum: ['LineString'],
      default: 'LineString'
    },
    coordinates: {
      type: [[Number]], // Array of [longitude, latitude] pairs
      default: []
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalDistance: {
    type: Number,
    default: 0 // in kilometers
  }
}, {
  timestamps: true
});

// Create index for polyline
routeSchema.index({ polyline: '2dsphere' });

module.exports = mongoose.model('Route', routeSchema);
