const mongoose = require('mongoose');

const locationHistorySchema = new mongoose.Schema({
  bus: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  speed: {
    type: Number,
    default: 0 // km/h
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Create 2dsphere index for geospatial queries
locationHistorySchema.index({ location: '2dsphere' });

// TTL index - automatically delete records after 24 hours (86400 seconds)
locationHistorySchema.index({ timestamp: 1 }, { expireAfterSeconds: 86400 });

// Compound index for efficient queries by bus and time
locationHistorySchema.index({ bus: 1, timestamp: -1 });

module.exports = mongoose.model('LocationHistory', locationHistorySchema);
