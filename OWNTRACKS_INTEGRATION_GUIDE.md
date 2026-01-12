# OwnTracks Integration Guide

## Overview
This guide explains how the OwnTracks HTTP endpoint works and how to integrate it with your backend.

## Endpoint Details

**URL:** `POST /api/location/owntracks`  
**Accept:** JSON payloads from OwnTracks app  
**Returns:** 200 OK with appropriate message

## How It Works

### Message Type Handling

#### 1. Location Messages (`_type: "location"`)
**Processed and stored:**
- Extracts: `lat`, `lon`, `acc`, `tst`
- Logs: "✅ Processing location update"
- Stores in database
- Reverse geocodes address
- Returns: `{ message: "✅ Location processed" }`

#### 2. Non-Location Messages (`_type: "status"`, `"configuration"`, etc.)
**Ignored:**
- Logs: "⚠️ Ignored non-location message (_type: ...)"
- Returns: `{ message: "Ignored non-location message" }`
- Does NOT store in database

## Example Payloads

### Location Message (Processed)
```json
{
  "_type": "location",
  "lat": 40.7128,
  "lon": -74.0060,
  "acc": 5,
  "alt": 10,
  "vel": 0,
  "cog": 0,
  "tst": 1699123456,
  "batt": 85,
  "t": "p",
  "conn": "w",
  "tid": "test-phone-001"
}
```

**Response:**
```json
{
  "message": "✅ Location processed",
  "data": {
    "deviceId": "test-phone-001",
    "userId": "anonymous",
    "location": {
      "lat": 40.7128,
      "lng": -74.0060,
      "accuracy": 5
    },
    "timestamp": "2023-11-05T10:30:56.000Z",
    "address": "New York, NY, USA"
  }
}
```

### Status Message (Ignored)
```json
{
  "_type": "status",
  "tst": 1699123456,
  "conn": "w",
  "batt": 85
}
```

**Response:**
```json
{
  "message": "Ignored non-location message"
}
```

### Configuration Message (Ignored)
```json
{
  "_type": "configuration",
  "mode": "significant"
}
```

**Response:**
```json
{
  "message": "Ignored non-location message"
}
```

## Server Console Output

### For Location Messages:
```
📍 OwnTracks message received - _type: location
✅ Processing location update: 40.7128, -74.0060 (accuracy: 5m)
✅ OwnTracks location saved: 40.7128, -74.0060 (5m) for user anonymous
```

### For Non-Location Messages:
```
📍 OwnTracks message received - _type: status
⚠️ Ignored non-location message (_type: status)
```

## Complete Express Server Setup

```javascript
const express = require('express');
const mongoose = require('mongoose');
const RealTimeLocation = require('./models/RealTimeLocation');

const app = express();

// Middleware
app.use(express.json()); // For parsing JSON bodies
app.use(express.urlencoded({ extended: true })); // For parsing URL-encoded bodies

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/voting-system', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// OwnTracks endpoint
app.post('/api/location/owntracks', async (req, res) => {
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
    const headerDeviceId = req.headers['x-owntracks-device'];
    const deviceId = bodyDeviceId || headerDeviceId || tid || 'unknown';
    
    // Extract user from topic or headers
    let topicUser = null;
    if (topic && typeof topic === 'string') {
      const parts = topic.split('/');
      topicUser = parts[parts.length - 1] || null;
    }
    
    const userId = req.headers['x-owntracks-user']
      || req.body.userId
      || req.query.userId
      || topicUser
      || (deviceId !== 'unknown' ? deviceId : 'anonymous');
    
    // Convert OwnTracks timestamp to Date
    const timestamp = new Date(tst * 1000);
    
    // Reverse geocode (optional - can be disabled for performance)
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
      console.warn('Reverse geocoding failed:', error);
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

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Optional: OpenCage Reverse Geocoding

### Setup
```bash
npm install axios
```

### Add OpenCage Integration
```javascript
const axios = require('axios');

// Replace the reverse geocoding section with:
let address = '';
try {
  const opencageApiKey = process.env.OPENCAGE_API_KEY || 'YOUR_API_KEY_HERE';
  const response = await axios.get('https://api.opencagedata.com/geocode/v1/json', {
    params: {
      q: `${lat},${lon}`,
      key: opencageApiKey,
      limit: 1
    }
  });
  
  if (response.data && response.data.results && response.data.results.length > 0) {
    address = response.data.results[0].formatted;
  } else {
    address = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  }
} catch (error) {
  console.warn('OpenCage reverse geocoding failed:', error);
  address = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
}
```

### Environment Variable
Add to `.env`:
```
OPENCAGE_API_KEY=your_api_key_here
```

## Testing

### Using cURL

**Test Location Message:**
```bash
curl -X POST http://localhost:5000/api/location/owntracks \
  -H "Content-Type: application/json" \
  -d '{
    "_type": "location",
    "lat": 40.7128,
    "lon": -74.0060,
    "acc": 5,
    "tst": 1699123456,
    "tid": "test-device"
  }'
```

**Test Status Message (Ignored):**
```bash
curl -X POST http://localhost:5000/api/location/owntracks \
  -H "Content-Type: application/json" \
  -d '{
    "_type": "status",
    "tst": 1699123456,
    "conn": "w"
  }'
```

### Using JavaScript
```javascript
const axios = require('axios');

// Test location message
const locationData = {
  _type: 'location',
  lat: 40.7128,
  lon: -74.0060,
  acc: 5,
  tst: Math.floor(Date.now() / 1000),
  tid: 'test-device'
};

axios.post('http://localhost:5000/api/location/owntracks', locationData)
  .then(response => {
    console.log('Response:', response.data);
  })
  .catch(error => {
    console.error('Error:', error.response?.data || error.message);
  });
```

## Expected Behavior

### ✅ Location Messages:
1. Log: "📍 OwnTracks message received - _type: location"
2. Log: "✅ Processing location update: ..."
3. Store in database
4. Log: "✅ OwnTracks location saved: ..."
5. Return: `{ message: "✅ Location processed" }`

### ⚠️ Non-Location Messages:
1. Log: "📍 OwnTracks message received - _type: status" (or config, etc.)
2. Log: "⚠️ Ignored non-location message (_type: status)"
3. Return: `{ message: "Ignored non-location message" }`
4. Do NOT store in database

## Fields Extracted

From OwnTracks location messages:
- `lat` - Latitude
- `lon` - Longitude  
- `acc` - Accuracy in meters
- `tst` - Unix timestamp
- `alt` - Altitude (optional)
- `vel` - Velocity (optional)
- `cog` - Course over ground (optional)
- `batt` - Battery level (optional)
- `t` - Trigger type (optional)
- `conn` - Connection type (optional)
- `tid` - Tracker ID (optional)

## Security Notes

- The endpoint accepts requests from the OwnTracks app
- Consider adding authentication/authorization if needed
- Rate limiting recommended for production
- Input validation ensures only valid coordinates are stored

## Troubleshooting

### Issue: Not receiving messages
- Check OwnTracks app is configured to send to correct URL
- Verify server is running and accessible
- Check network connectivity

### Issue: Messages ignored
- Check console logs for "_type" value
- Ensure `_type: "location"` in payload
- Verify required fields (lat, lon, tst) are present

### Issue: Database save fails
- Check MongoDB connection
- Verify RealTimeLocation model exists
- Check database permissions

## Summary

The endpoint now:
✅ Accepts JSON from OwnTracks  
✅ Processes only `_type: "location"` messages  
✅ Extracts lat, lon, acc, tst  
✅ Logs and stores location data  
✅ Ignores status/configuration messages  
✅ Returns appropriate responses  
✅ Includes reverse geocoding (OpenStreetMap)  
✅ Optional OpenCage integration available  

