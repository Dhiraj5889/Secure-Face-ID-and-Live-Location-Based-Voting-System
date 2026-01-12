const express = require('express');
const router = express.Router();
const RealTimeLocation = require('../models/RealTimeLocation');

/**
 * Location Routes
 * Handles location-related operations
 */

// GET /api/location/validate - Validate location coordinates
router.get('/validate', (req, res) => {
  try {
    const { lat, lng, accuracy, source } = req.query;
    
    // Validate required parameters
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const locationAccuracy = accuracy ? parseFloat(accuracy) : null;

    // Validate coordinate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({
        success: false,
        message: 'Invalid latitude. Must be between -90 and 90'
      });
    }

    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid longitude. Must be between -180 and 180'
      });
    }

    // Validate accuracy if provided
    if (locationAccuracy !== null) {
      const maxAccuracy = source === 'manual' ? 1000 : 10000; // Very lenient for testing
      if (locationAccuracy > maxAccuracy) {
        return res.status(400).json({
          success: false,
          message: `Location accuracy is ${Math.round(locationAccuracy)}m (too low). Maximum allowed: ${maxAccuracy}m`
        });
      }
    }

    res.json({
      success: true,
      message: 'Location coordinates are valid',
      data: {
        lat: latitude,
        lng: longitude,
        accuracy: locationAccuracy,
        source: source || 'unknown',
        validatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Location validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during location validation'
    });
  }
});

// POST /api/location/reverse-geocode - Get address from coordinates
router.post('/reverse-geocode', async (req, res) => {
  try {
    const { lat, lng } = req.body;
    
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Validate coordinate ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates'
      });
    }

    // Use OpenStreetMap Nominatim for reverse geocoding
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    
    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status}`);
    }

    const data = await response.json();
    const address = data.display_name || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

    res.json({
      success: true,
      data: {
        lat: latitude,
        lng: longitude,
        address: address,
        rawData: data
      }
    });

  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get address from coordinates',
      error: error.message
    });
  }
});

// POST /api/location/check-accuracy - Check if location accuracy is acceptable
router.post('/check-accuracy', (req, res) => {
  try {
    const { accuracy, source, maxAccuracy } = req.body;
    
    if (accuracy === undefined || accuracy === null) {
      return res.status(400).json({
        success: false,
        message: 'Accuracy value is required'
      });
    }

    const locationAccuracy = parseFloat(accuracy);
    const sourceType = source || 'gps';
    const maxAllowedAccuracy = maxAccuracy || (sourceType === 'manual' ? 1000 : 10000);

    const isAcceptable = locationAccuracy <= maxAllowedAccuracy;

    res.json({
      success: true,
      data: {
        accuracy: locationAccuracy,
        source: sourceType,
        maxAllowed: maxAllowedAccuracy,
        isAcceptable: isAcceptable,
        message: isAcceptable 
          ? `Location accuracy of ${Math.round(locationAccuracy)}m is acceptable`
          : `Location accuracy of ${Math.round(locationAccuracy)}m is too low. Maximum allowed: ${maxAllowedAccuracy}m`
      }
    });

  } catch (error) {
    console.error('Accuracy check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during accuracy check'
    });
  }
});

// POST /api/location/owntracks - OwnTracks HTTP endpoint
router.post('/owntracks', async (req, res) => {
  try {
    const { _type, lat, lon, acc, alt, vel, cog, tst, batt, t, conn, tid, topic, deviceId: bodyDeviceId } = req.body;
    
    // Log all OwnTracks messages for debugging
    console.log('📍 OwnTracks message received - _type:', _type);
    
    // Handle only location messages, ignore all others
    if (_type !== 'location') {
      console.log(`⚠️ Ignored non-location message (_type: ${_type})`);
      return res.status(200).json({
        message: 'Ignored non-location message'
      });
    }
    
    // Validate required fields for location messages
    if (!lat || !lon || !tst) {
      console.log('❌ Missing required fields: lat, lon, or tst');
      return res.status(400).json({
        success: false,
        message: 'Invalid location data. Required: lat, lon, tst'
      });
    }
    
    console.log(`✅ Processing location update: ${lat}, ${lon} (accuracy: ${acc}m)`);

    // Extract device and user information
    // Prefer real deviceId over tracker id: body.deviceId -> header x-owntracks-device -> tid
    const headerDeviceId = req.headers['x-owntracks-device'];
    const deviceId = bodyDeviceId || headerDeviceId || tid || 'unknown';

    // Try to extract user from MQTT topic when provided: e.g., owntracks/user/voter1
    let topicUser = null;
    if (topic && typeof topic === 'string') {
      const parts = topic.split('/');
      topicUser = parts[parts.length - 1] || null;
    }

    // Accept userId from multiple sources in order of preference:
    // 1) Custom header (X-OwnTracks-User)
    // 2) Body field (userId)
    // 3) URL query (?userId=...)
    // 4) Topic tail (owntracks/.../<user>)
    // 5) Fallback to deviceId when it looks meaningful (not 'unknown')
    const userId = req.headers['x-owntracks-user']
      || req.body.userId
      || req.query.userId
      || topicUser
      || (deviceId !== 'unknown' ? deviceId : 'anonymous');
    
    // Convert OwnTracks timestamp to Date
    const timestamp = new Date(tst * 1000);
    
    // Get address from coordinates
    let address = '';
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`
      );
      if (response.ok) {
        const data = await response.json();
        address = data.display_name || `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
      }
    } catch (error) {
      console.warn('Reverse geocoding failed for OwnTracks:', error);
      address = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    }

    // Create location record
    const locationData = {
      deviceId,
      userId,
      location: {
        lat: parseFloat(lat),
        lng: parseFloat(lon),
        accuracy: acc ? parseFloat(acc) : 1000,
        altitude: alt ? parseFloat(alt) : null,
        speed: vel ? parseFloat(vel) : null,
        heading: cog ? parseFloat(cog) : null
      },
      timestamp,
      tst: parseInt(tst),
      battery: batt ? parseInt(batt) : null,
      trigger: t || 'p',
      connection: conn || 'w',
      address,
      source: 'owntracks',
      isActive: true,
      rawData: req.body
    };

    // Save to database
    const location = new RealTimeLocation(locationData);
    await location.save();

    console.log(`✅ OwnTracks location saved: ${lat}, ${lon} (${Math.round(acc || 1000)}m) for user ${userId}`);

    res.status(200).json({
      message: '✅ Location processed',
      data: {
        deviceId,
        userId,
        location: {
          lat: locationData.location.lat,
          lng: locationData.location.lng,
          accuracy: locationData.location.accuracy
        },
        timestamp: timestamp.toISOString(),
        address
      }
    });

  } catch (error) {
    console.error('OwnTracks endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process OwnTracks data',
      error: error.message
    });
  }
});

// GET /api/location/live/:userId - Get latest location for a user
router.get('/live/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const location = await RealTimeLocation.getLatestLocation(userId);
    
    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'No location data found for user'
      });
    }

    res.json({
      success: true,
      data: {
        userId,
        location: location.location,
        timestamp: location.timestamp,
        accuracy: location.accuracy,
        address: location.address,
        source: location.source
      }
    });

  } catch (error) {
    console.error('Get live location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get live location',
      error: error.message
    });
  }
});

// GET /api/location/history/:userId - Get location history for a user
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 100 } = req.query;
    
    const locations = await RealTimeLocation.getLocationHistory(userId, parseInt(limit));
    
    res.json({
      success: true,
      data: {
        userId,
        locations: locations.map(loc => ({
          location: loc.location,
          timestamp: loc.timestamp,
          accuracy: loc.accuracy,
          address: loc.address,
          source: loc.source
        })),
        count: locations.length
      }
    });

  } catch (error) {
    console.error('Get location history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get location history',
      error: error.message
    });
  }
});

// GET /api/location/devices - Get active devices
router.get('/devices', async (req, res) => {
  try {
    const devices = await RealTimeLocation.getActiveDevices();
    
    res.json({
      success: true,
      data: {
        devices,
        count: devices.length
      }
    });

  } catch (error) {
    console.error('Get active devices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active devices',
      error: error.message
    });
  }
});

// GET /api/location/latest - Get the most recently received location from OwnTracks
router.get('/latest', async (req, res) => {
  try {
    // Get the most recent location from any user (latest overall)
    const latestLocation = await RealTimeLocation.findOne({ isActive: true })
      .sort({ timestamp: -1 })
      .select('location timestamp accuracy address source userId deviceId');
    
    if (!latestLocation) {
      return res.status(404).json({
        success: false,
        message: 'No location data available'
      });
    }

    res.json({
      success: true,
      data: {
        lat: latestLocation.location.lat,
        lon: latestLocation.location.lng,
        acc: latestLocation.location.accuracy,
        address: latestLocation.address,
        timestamp: latestLocation.timestamp,
        userId: latestLocation.userId,
        deviceId: latestLocation.deviceId,
        source: latestLocation.source
      }
    });

  } catch (error) {
    console.error('Get latest location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get latest location',
      error: error.message
    });
  }
});

// GET /api/location/test - Test location service connectivity
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Location service is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      validate: 'GET /api/location/validate?lat=40.7128&lng=-74.0060&accuracy=50&source=gps',
      reverseGeocode: 'POST /api/location/reverse-geocode',
      checkAccuracy: 'POST /api/location/check-accuracy',
      owntracks: 'POST /api/location/owntracks',
      liveLocation: 'GET /api/location/live/:userId',
      locationHistory: 'GET /api/location/history/:userId',
      activeDevices: 'GET /api/location/devices',
      latest: 'GET /api/location/latest'
    }
  });
});

module.exports = router;
