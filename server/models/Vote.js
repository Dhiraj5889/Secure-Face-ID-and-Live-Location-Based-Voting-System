const mongoose = require('mongoose');
const crypto = require('crypto');

const voteSchema = new mongoose.Schema({
  voteId: {
    type: String,
    required: true,
    unique: true,
    default: () => crypto.randomUUID()
  },
  voterId: {
    type: String,
    required: true,
    ref: 'Voter'
  },
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Election'
  },
  candidateId: {
    type: String,
    required: true,
    ref: 'Candidate'
  },
  boothId: {
    type: String,
    required: true,
    ref: 'Booth'
  },
  position: {
    type: String,
    required: true
  },
  // Encrypted vote data
  encryptedVote: {
    type: String,
    required: true
  },
  // Hash of the vote for integrity
  voteHash: {
    type: String,
    required: true
  },
  // Merkle tree proof (array of { hash, position })
  merkleProof: [
    new mongoose.Schema({
      hash: { type: String, required: true },
      position: { type: String, enum: ['left', 'right'], required: true }
    }, { _id: false })
  ],
  // Timestamp when vote was cast
  timestamp: {
    type: Date,
    default: Date.now
  },
  // IP address for audit trail
  ipAddress: {
    type: String,
    required: true
  },
  // User agent for audit trail
  userAgent: {
    type: String,
    required: true
  },
  // Live geolocation at time of voting (required for security)
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
    address: { type: String }, // Optional: reverse geocoded address
    source: { type: String, enum: ['owntracks', 'gps', 'network', 'passive', 'manual'], default: 'gps' },
    preferred: { type: Boolean, default: false } // True if OwnTracks location was preferred
  },
  // Vote verification status
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries - removed duplicate indexes
voteSchema.index({ electionId: 1 });
voteSchema.index({ candidateId: 1 });
voteSchema.index({ boothId: 1 });
voteSchema.index({ timestamp: 1 });
voteSchema.index({ voterId: 1, electionId: 1 }, { unique: true }); // Prevent duplicate votes
voteSchema.index({ 'location.lat': 1, 'location.lng': 1 }); // Location-based queries
voteSchema.index({ isVerified: 1 }); // Verification status queries

module.exports = mongoose.model('Vote', voteSchema);
