const express = require('express');
const Vote = require('../models/Vote');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const Voter = require('../models/Voter');
const Ward = require('../models/Ward');
const Village = require('../models/Village');
const Constituency = require('../models/Constituency');
const { authenticateToken, checkElectionActive, checkVotingStatus } = require('../middleware/auth');
const faceService = require('../utils/face');
const encryptionService = require('../utils/encryption');
const merkleTreeService = require('../utils/merkleTree');
const { getBestLocationForUser, logLocationUsage } = require('../utils/owntracksLocation');

const router = express.Router();

// Get live voting results for an election
router.get('/live/:electionId', authenticateToken, async (req, res) => {
  try {
    const { electionId } = req.params;
    const user = req.user;

    console.log('📊 Live votes request for electionId:', electionId);

    // Get election details - remove populate to avoid errors if fields don't exist
    const election = await Election.findById(electionId);

    if (!election) {
      console.log('❌ Election not found for ID:', electionId);
      return res.status(404).json({ message: 'Election not found' });
    }

    console.log('✅ Election found:', election.title, 'ID:', election._id);

    // Get all votes for this election using ObjectId
    console.log('📊 Fetching votes for election:', election._id);
    const votes = await Vote.find({ electionId: election._id })
      .populate('candidateId', 'name party candidateId');

    console.log('✅ Votes fetched:', votes.length);

    // Calculate total votes
    const totalVotes = votes.length;

    // Get candidates for this election using ObjectId
    console.log('🎯 Fetching candidates for election:', election._id);
    const candidates = await Candidate.find({ electionId: election._id })
      .select('name party candidateId voteCount');
    
    console.log('✅ Candidates fetched:', candidates.length);

    // Calculate candidate-wise votes
    const candidateWise = candidates.map(candidate => {
      const candidateVotes = votes.filter(vote => 
        vote.candidateId && vote.candidateId._id.toString() === candidate._id.toString()
      ).length;
      
      return {
        candidateId: candidate.candidateId,
        name: candidate.name,
        party: candidate.party,
        votes: candidateVotes
      };
    });

    // Determine if user is admin
    const isAdmin = user?.role === 'admin' || user?.role === 'super_admin' || user?.userType === 'admin';

    // Simplified version - ward/village/constituency breakdown skipped to avoid populate errors
    let wardWise = [];
    let villageWise = [];
    let constituencyWise = [];

    res.json({
      totalVotes,
      wardWise,
      villageWise,
      constituencyWise,
      candidateWise: isAdmin ? candidateWise : candidateWise.map(c => ({
        name: c.name,
        party: c.party,
        votes: c.votes
      }))
    });

  } catch (error) {
    console.error('❌ Live votes error:', error);
    console.error('❌ Error stack:', error.stack);
    console.error('❌ Error message:', error.message);
    res.status(500).json({ 
      message: 'Failed to fetch live votes',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Cast vote with live location validation
router.post('/cast/:electionId', authenticateToken, checkElectionActive, checkVotingStatus, async (req, res) => {
  try {
    const { electionId } = req.params;
    const { candidateId, position, boothId, faceData, location } = req.body;
    const voterId = req.user.voterId;

    // Validate required fields
    if (!candidateId || !position || !boothId || !faceData) {
      return res.status(400).json({ 
        message: 'Missing required fields: candidateId, position, boothId, and faceData are required' 
      });
    }

    // Get the best available location (OwnTracks preferred, fallback to provided location)
    let finalLocation = null;
    try {
      const bestLocation = await getBestLocationForUser(voterId, location, 30); // 30m max accuracy for voting
      
      if (bestLocation && bestLocation.success !== false) {
        finalLocation = bestLocation;
        console.log(`📍 Using ${bestLocation.preferred ? 'OwnTracks' : 'fallback'} location for voting: ${bestLocation.lat}, ${bestLocation.lng} (${Math.round(bestLocation.accuracy)}m)`);
      } else {
        // If no OwnTracks and no fallback location provided, require location
        if (!location) {
          return res.status(400).json({ 
            message: 'Location is required for voting. Please enable location services or provide coordinates.' 
          });
        }
        
        // Validate provided location as fallback
        if (!location.lat || !location.lng) {
          return res.status(400).json({ 
            message: 'Invalid location coordinates provided' 
          });
        }
        
        const maxAccuracy = location.source === 'manual' ? 1000 : 10000;
        if (location.accuracy && location.accuracy > maxAccuracy) {
          return res.status(400).json({ 
            message: `Location accuracy is ${Math.round(location.accuracy)}m (too low). Please move to a clearer area and try again.` 
          });
        }
        
        finalLocation = {
          ...location,
          source: location.source || 'gps',
          preferred: false
        };
        
        console.log(`📍 Using provided location for voting: ${finalLocation.lat}, ${finalLocation.lng} (${Math.round(finalLocation.accuracy)}m)`);
      }
    } catch (error) {
      console.error('Error getting location for voting:', error);
      return res.status(500).json({ 
        message: 'Error validating location. Please try again.' 
      });
    }

    // Get election details
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Check if election is active
    if (election.status !== 'active') {
      return res.status(400).json({ message: 'Election is not currently active' });
    }

    // Get voter details
    const voter = await Voter.findOne({ voterId });
    if (!voter) {
      return res.status(404).json({ message: 'Voter not found' });
    }

    if (!voter.isActive || !voter.isVerified) {
      return res.status(403).json({ message: 'Voter account is not active or verified' });
    }

    // Check if voter has already voted
    const existingVote = await Vote.findOne({ voterId, electionId });
    if (existingVote) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }

    // Verify candidate exists in this election (support Mongo _id or custom candidateId)
    let candidate = null;
    // Try ObjectId
    try {
      candidate = await Candidate.findById(candidateId);
      if (candidate && String(candidate.electionId) !== String(election._id)) {
        candidate = null; // wrong election
      }
    } catch (_) { /* ignore invalid ObjectId */ }

    // Try custom candidateId field scoped to election
    if (!candidate) {
      candidate = await Candidate.findOne({ candidateId: candidateId, electionId: election._id });
    }

    // Last resort: match by _id with election scope (in case first check failed)
    if (!candidate) {
      try {
        candidate = await Candidate.findOne({ _id: candidateId, electionId: election._id });
      } catch (_) { /* ignore */ }
    }
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found in this election' });
    }

    // Verify face data matches registered voter
    console.log('🔍 Verifying face for vote casting...');
    const isFaceMatch = await faceService.verifyFace(faceData, voter.faceTemplateHash);
    if (!isFaceMatch) {
      console.log('❌ Face verification failed for vote casting');
      return res.status(401).json({ 
        message: 'Face verification failed. Please ensure you are the registered voter.' 
      });
    }
    console.log('✅ Face verification successful for vote casting');

    // Location-based validation (optional - can be configured per election)
    const locationValidation = await validateVotingLocation(location, voter, election);
    if (!locationValidation.isValid) {
      return res.status(403).json({ 
        message: locationValidation.message || 'Voting from this location is not allowed' 
      });
    }

    // Encrypt vote data using election-scoped key
    const voteData = {
      candidateId: candidate._id.toString(),
      position,
      timestamp: new Date().toISOString(),
      voterId: voter.voterId,
      electionId: election._id.toString()
    };

    const electionKey = process.env.ELECTION_KEY || election.electionId || String(election._id);
    const { encryptedVote, voteHash } = encryptionService.encryptVote(voteData, electionKey);

    // Create vote record
    const vote = new Vote({
      voterId: voter.voterId,
      electionId: election._id,
      candidateId: candidate._id.toString(),
      boothId,
      position,
      encryptedVote,
      voteHash,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      location: {
        lat: finalLocation.lat,
        lng: finalLocation.lng,
        accuracy: finalLocation.accuracy,
        timestamp: new Date(),
        source: finalLocation.source,
        address: finalLocation.address,
        preferred: finalLocation.preferred || false
      },
      isVerified: true
    });

    await vote.save();

    // Update voter's voting status
    voter.hasVoted = true;
    await voter.save();

    // Update candidate vote count
    candidate.voteCount = (candidate.voteCount || 0) + 1;
    await candidate.save();

    // Update election total votes
    election.totalVotes = (election.totalVotes || 0) + 1;
    await election.save();

    // Emit real-time update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`election-${electionId}`).emit('vote-update', {
        electionId,
        candidateId: candidate.candidateId,
        candidateName: candidate.name,
        timestamp: new Date().toISOString(),
        location: {
          lat: finalLocation.lat,
          lng: finalLocation.lng,
          accuracy: finalLocation.accuracy,
          source: finalLocation.source
        }
      });
    }

    console.log(`✅ Vote cast successfully by ${voter.name} (${voter.voterId}) for ${candidate.name} at location: ${finalLocation.lat}, ${finalLocation.lng} - Source: ${finalLocation.source}${finalLocation.preferred ? ' (OwnTracks)' : ''}`);
    
    // Log location usage for audit
    logLocationUsage(voterId, finalLocation, 'vote');

    res.status(201).json({
      message: 'Vote cast successfully',
      voteId: vote.voteId,
      candidate: {
        name: candidate.name,
        party: candidate.party
      },
      location: finalLocation ? {
        lat: finalLocation.lat,
        lng: finalLocation.lng,
        accuracy: finalLocation.accuracy,
        source: finalLocation.source
      } : undefined,
      timestamp: vote.timestamp
    });

  } catch (error) {
    console.error('Vote casting error:', error);
    res.status(500).json({ message: 'Failed to cast vote' });
  }
});

// Get location-based voting analytics (admin only)
router.get('/analytics/location/:electionId', authenticateToken, async (req, res) => {
  try {
    const { electionId } = req.params;
    const user = req.user;

    // Check if user is admin
    const isAdmin = user?.role === 'admin' || user?.role === 'super_admin' || user?.userType === 'admin';
    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    // Get election details
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Get all votes with location data for this election
    const votes = await Vote.find({ 
      electionId: election._id,
      'location.lat': { $exists: true, $ne: null },
      'location.lng': { $exists: true, $ne: null }
    }).populate('candidateId', 'name party');

    // Analyze location data
    const locationStats = {
      totalVotesWithLocation: votes.length,
      averageAccuracy: 0,
      locationDistribution: {},
      accuracyDistribution: {
        high: 0,    // ≤ 10m
        medium: 0,  // 11-50m
        low: 0      // > 50m
      },
      topVotingAreas: []
    };

    if (votes.length > 0) {
      // Calculate average accuracy
      const totalAccuracy = votes.reduce((sum, vote) => sum + (vote.location.accuracy || 0), 0);
      locationStats.averageAccuracy = Math.round(totalAccuracy / votes.length);

      // Categorize by accuracy
      votes.forEach(vote => {
        const accuracy = vote.location.accuracy || 0;
        if (accuracy <= 10) {
          locationStats.accuracyDistribution.high++;
        } else if (accuracy <= 50) {
          locationStats.accuracyDistribution.medium++;
        } else {
          locationStats.accuracyDistribution.low++;
        }
      });

      // Group votes by approximate location (rounded to 3 decimal places for clustering)
      const locationGroups = {};
      votes.forEach(vote => {
        const lat = Math.round(vote.location.lat * 1000) / 1000;
        const lng = Math.round(vote.location.lng * 1000) / 1000;
        const key = `${lat},${lng}`;
        
        if (!locationGroups[key]) {
          locationGroups[key] = {
            lat,
            lng,
            count: 0,
            candidates: {}
          };
        }
        
        locationGroups[key].count++;
        const candidateName = vote.candidateId?.name || 'Unknown';
        locationGroups[key].candidates[candidateName] = (locationGroups[key].candidates[candidateName] || 0) + 1;
      });

      // Convert to array and sort by vote count
      locationStats.topVotingAreas = Object.values(locationGroups)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10); // Top 10 voting areas
    }

    res.json({
      election: {
        electionId: election.electionId,
        title: election.title,
        status: election.status
      },
      locationAnalytics: locationStats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Location analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch location analytics' });
  }
});

// Helper function to validate voting location
async function validateVotingLocation(location, voter, election) {
  try {
    // Basic location validation
    if (!location.lat || !location.lng) {
      return { isValid: false, message: 'Invalid location coordinates' };
    }

    // Check if location is within reasonable bounds (optional)
    // This can be customized based on election requirements
    const MIN_LAT = -90, MAX_LAT = 90;
    const MIN_LNG = -180, MAX_LNG = 180;
    
    if (location.lat < MIN_LAT || location.lat > MAX_LAT || 
        location.lng < MIN_LNG || location.lng > MAX_LNG) {
      return { isValid: false, message: 'Location coordinates are out of bounds' };
    }

    // Optional: Check if voter is voting from their registered constituency/ward
    // This is a basic implementation - can be enhanced with actual geographic boundaries
    if (election.requireLocationValidation) {
      // Add more sophisticated location validation here
      // For now, we'll just log the location for audit purposes
      console.log(`📍 Vote location validation: ${voter.name} voting at ${location.lat}, ${location.lng} (accuracy: ${location.accuracy}m)`);
    }

    return { isValid: true };
  } catch (error) {
    console.error('Location validation error:', error);
    return { isValid: false, message: 'Location validation failed' };
  }
}

module.exports = router;