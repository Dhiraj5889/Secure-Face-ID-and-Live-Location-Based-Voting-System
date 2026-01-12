const RealTimeLocation = require('../models/RealTimeLocation');

/**
 * Get the latest OwnTracks location for a user
 * @param {string} userId - User ID to get location for
 * @param {number} maxAge - Maximum age of location in milliseconds (default: 5 minutes)
 * @returns {Object|null} Latest location data or null if not found/too old
 */
const getLatestOwnTracksLocation = async (userId, maxAge = 5 * 60 * 1000) => {
  try {
    const cutoffTime = new Date(Date.now() - maxAge);
    
    const location = await RealTimeLocation.findOne({
      userId,
      source: 'owntracks',
      isActive: true,
      timestamp: { $gte: cutoffTime }
    }).sort({ timestamp: -1 });

    if (!location) {
      console.log(`📍 No recent OwnTracks location found for user ${userId}`);
      return null;
    }

    const ageMinutes = Math.round((Date.now() - location.timestamp.getTime()) / (1000 * 60));
    console.log(`📍 Found OwnTracks location for ${userId}: ${location.location.lat}, ${location.location.lng} (${Math.round(location.location.accuracy)}m, ${ageMinutes}min old)`);

    return {
      lat: location.location.lat,
      lng: location.location.lng,
      accuracy: location.location.accuracy,
      address: location.address,
      timestamp: location.timestamp,
      source: 'owntracks',
      age: ageMinutes,
      deviceId: location.deviceId
    };
  } catch (error) {
    console.error('Error getting latest OwnTracks location:', error);
    return null;
  }
};

/**
 * Check if OwnTracks location meets accuracy requirements
 * @param {Object} location - Location data from OwnTracks
 * @param {number} maxAccuracy - Maximum allowed accuracy in meters (default: 50m)
 * @returns {Object} Validation result with success flag and message
 */
const validateOwnTracksAccuracy = (location, maxAccuracy = 50) => {
  if (!location) {
    return {
      success: false,
      message: 'No OwnTracks location data available'
    };
  }

  if (location.accuracy > maxAccuracy) {
    return {
      success: false,
      message: `OwnTracks location accuracy is ${Math.round(location.accuracy)}m (exceeds ${maxAccuracy}m limit)`
    };
  }

  if (location.age > 5) {
    return {
      success: false,
      message: `OwnTracks location is ${location.age} minutes old (exceeds 5 minute limit)`
    };
  }

  return {
    success: true,
    message: `OwnTracks location validated: ${Math.round(location.accuracy)}m accuracy, ${location.age}min old`
  };
};

/**
 * Get the best available location for a user (OwnTracks preferred, fallback to provided location)
 * @param {string} userId - User ID
 * @param {Object} fallbackLocation - Fallback location data
 * @param {number} maxAccuracy - Maximum allowed accuracy in meters
 * @returns {Object} Best location data with source information
 */
const getBestLocationForUser = async (userId, fallbackLocation = null, maxAccuracy = 50) => {
  try {
    // Try to get OwnTracks location first
    const ownTracksLocation = await getLatestOwnTracksLocation(userId);
    
    if (ownTracksLocation) {
      const validation = validateOwnTracksAccuracy(ownTracksLocation, maxAccuracy);
      
      if (validation.success) {
        console.log(`✅ Using OwnTracks location for ${userId}: ${validation.message}`);
        return {
          ...ownTracksLocation,
          preferred: true,
          validation
        };
      } else {
        console.log(`⚠️ OwnTracks location validation failed for ${userId}: ${validation.message}`);
        
        // If OwnTracks fails but we have a fallback, use it
        if (fallbackLocation) {
          console.log(`📍 Falling back to provided location for ${userId}`);
          return {
            ...fallbackLocation,
            source: fallbackLocation.source || 'gps',
            preferred: false,
            validation: { success: true, message: 'Using fallback location' }
          };
        }
      }
    }

    // No OwnTracks location or validation failed, use fallback if available
    if (fallbackLocation) {
      console.log(`📍 Using fallback location for ${userId}`);
      return {
        ...fallbackLocation,
        source: fallbackLocation.source || 'gps',
        preferred: false,
        validation: { success: true, message: 'Using fallback location' }
      };
    }

    // No location available
    return {
      success: false,
      message: 'No location data available (OwnTracks or fallback)'
    };

  } catch (error) {
    console.error('Error getting best location for user:', error);
    return {
      success: false,
      message: 'Error retrieving location data'
    };
  }
};

/**
 * Log location usage for audit purposes
 * @param {string} userId - User ID
 * @param {Object} location - Location data used
 * @param {string} action - Action being performed (login, vote, etc.)
 */
const logLocationUsage = (userId, location, action) => {
  const logData = {
    userId,
    action,
    location: {
      lat: location.lat,
      lng: location.lng,
      accuracy: location.accuracy,
      source: location.source
    },
    timestamp: new Date(),
    preferred: location.preferred || false
  };

  console.log(`📊 Location usage logged:`, logData);
  
  // You could also store this in a separate audit collection if needed
  // await LocationAudit.create(logData);
};

module.exports = {
  getLatestOwnTracksLocation,
  validateOwnTracksAccuracy,
  getBestLocationForUser,
  logLocationUsage
};
