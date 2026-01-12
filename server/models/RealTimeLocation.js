const mongoose = require('mongoose');

const realTimeLocationSchema = new mongoose.Schema({
  // OwnTracks specific fields
  deviceId: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  
  // Location data
  location: {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    accuracy: {
      type: Number,
      required: true,
      min: 0
    },
    altitude: {
      type: Number,
      default: null
    },
    speed: {
      type: Number,
      default: null
    },
    heading: {
      type: Number,
      default: null
    }
  },
  
  // OwnTracks metadata
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  tst: {
    type: Number, // Unix timestamp from OwnTracks
    required: true
  },
  
  // Additional metadata
  battery: {
    type: Number,
    min: 0,
    max: 100
  },
  trigger: {
    type: String,
    enum: ['p', 'c', 'b', 'r', 'u', 't', 'v'], // OwnTracks trigger types
    default: 'p'
  },
  
  // Network information
  connection: {
    type: String,
    enum: ['w', 'o', 'm', 'c'], // wifi, offline, mobile, cellular
    default: 'w'
  },
  
  // Address (reverse geocoded)
  address: {
    type: String,
    default: ''
  },
  
  // Source information
  source: {
    type: String,
    enum: ['owntracks', 'gps', 'network', 'manual'],
    default: 'owntracks'
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  
  // Raw OwnTracks data for debugging
  rawData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
realTimeLocationSchema.index({ deviceId: 1, timestamp: -1 });
realTimeLocationSchema.index({ userId: 1, timestamp: -1 });
realTimeLocationSchema.index({ 'location.lat': 1, 'location.lng': 1 });
realTimeLocationSchema.index({ isActive: 1, timestamp: -1 });

// TTL index to automatically delete old records (keep last 7 days)
realTimeLocationSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

// Static method to get latest location for a user
realTimeLocationSchema.statics.getLatestLocation = function(userId) {
  return this.findOne({ userId, isActive: true })
    .sort({ timestamp: -1 })
    .select('location timestamp accuracy address source');
};

// Static method to get location history for a user
realTimeLocationSchema.statics.getLocationHistory = function(userId, limit = 100) {
  return this.find({ userId, isActive: true })
    .sort({ timestamp: -1 })
    .limit(limit)
    .select('location timestamp accuracy address source');
};

// Static method to get active devices
realTimeLocationSchema.statics.getActiveDevices = function() {
  return this.distinct('deviceId', { isActive: true });
};

module.exports = mongoose.model('RealTimeLocation', realTimeLocationSchema);
