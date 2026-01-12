# Live Location Tracking System Guide

## Overview

This guide explains the complete live location tracking system that displays real-time location data from OwnTracks on your voting system website. The system automatically updates the frontend every 5 seconds to show the latest location information.

## System Architecture

### Backend Components

1. **OwnTracks Endpoint** (`/api/location/owntracks`)
   - Receives JSON payloads from OwnTracks app
   - Processes only `_type: "location"` messages
   - Extracts `lat`, `lon`, `acc`, and `tst` from payload
   - Stores location data in MongoDB
   - Ignores non-location messages with appropriate logging

2. **Latest Location Endpoint** (`/api/location/latest`)
   - Returns the most recently received location data
   - Provides coordinates, accuracy, address, and timestamp
   - Used by frontend for real-time updates

### Frontend Components

1. **LiveLocation Component** (`client/src/components/LiveLocation.js`)
   - React component that displays live location information
   - Automatically polls `/api/location/latest` every 5 seconds
   - Shows address, accuracy, device info, and last update time
   - Includes error handling and loading states

2. **Integration**
   - Added to Dashboard page (`/dashboard`)
   - Added to Admin Dashboard page (`/admin`)
   - Styled with ECI theme using global CSS

## API Endpoints

### POST /api/location/owntracks

**Purpose**: Receives location updates from OwnTracks app

**Request Body**:
```json
{
  "_type": "location",
  "lat": 17.6530276,
  "lon": 75.2849094,
  "acc": 300,
  "tst": 1640995200,
  "deviceId": "voter1",
  "userId": "voter001"
}
```

**Response** (Location Message):
```json
{
  "message": "✅ Location processed",
  "data": {
    "deviceId": "voter1",
    "userId": "voter001",
    "location": {
      "lat": 17.6530276,
      "lng": 75.2849094,
      "accuracy": 300
    },
    "timestamp": "2024-01-01T12:00:00.000Z",
    "address": "Kavade Wasti, Pune, Maharashtra, India"
  }
}
```

**Response** (Non-Location Message):
```json
{
  "message": "Ignored non-location message"
}
```

### GET /api/location/latest

**Purpose**: Returns the most recently received location data

**Response**:
```json
{
  "success": true,
  "data": {
    "lat": 17.6530276,
    "lon": 75.2849094,
    "acc": 300,
    "address": "Kavade Wasti, Pune, Maharashtra, India",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "userId": "voter001",
    "deviceId": "voter1",
    "source": "owntracks"
  }
}
```

## Frontend Implementation

### LiveLocation Component Features

1. **Real-time Updates**
   - Polls `/api/location/latest` every 5 seconds
   - Automatically updates when new location data is available
   - Shows live status indicator

2. **Display Information**
   - 🏠 Address: Reverse-geocoded human-readable address
   - 🎯 Accuracy: GPS accuracy in meters (e.g., ~300m)
   - 📱 Device: Device ID from OwnTracks
   - 👤 User: User ID associated with the location
   - 🕒 Last Updated: Time since last location update

3. **Interactive Features**
   - Refresh button to manually update location
   - "View Map" button to open coordinates in Google Maps
   - Error handling with retry functionality

4. **Status States**
   - **Loading**: Initial data fetch
   - **Live**: Successfully displaying location data
   - **Error**: Connection or API errors
   - **No Data**: No location data available

### CSS Styling

The component uses ECI theme colors and styling:
- Consistent with the overall voting system design
- Responsive design for mobile and desktop
- Status indicators with appropriate colors
- Smooth animations and transitions

## Setup Instructions

### 1. Backend Setup

The backend endpoints are already implemented in `server/routes/location.js`:

```javascript
// GET /api/location/latest - Get most recent location
router.get('/latest', async (req, res) => {
  // Implementation already added
});

// POST /api/location/owntracks - Receive OwnTracks data
router.post('/owntracks', async (req, res) => {
  // Implementation already updated
});
```

### 2. Frontend Setup

The LiveLocation component is already integrated:

1. **Component Created**: `client/src/components/LiveLocation.js`
2. **Styles Added**: Added to `client/src/styles/global.css`
3. **Integration**: Added to Dashboard and AdminDashboard pages

### 3. OwnTracks App Configuration

Configure your OwnTracks app to send data to your server:

1. **HTTP Mode**: Set OwnTracks to use HTTP instead of MQTT
2. **Endpoint URL**: `http://your-server.com/api/location/owntracks`
3. **Headers**: Add custom headers if needed:
   - `X-OwnTracks-User`: User identifier
   - `X-OwnTracks-Device`: Device identifier

## Usage Examples

### Testing the System

1. **Send Test Location**:
```bash
curl -X POST http://localhost:5000/api/location/owntracks \
  -H "Content-Type: application/json" \
  -d '{
    "_type": "location",
    "lat": 17.6530276,
    "lon": 75.2849094,
    "acc": 300,
    "tst": 1640995200,
    "deviceId": "test-device",
    "userId": "test-user"
  }'
```

2. **Get Latest Location**:
```bash
curl http://localhost:5000/api/location/latest
```

### Frontend Testing

1. Open your voting system website
2. Navigate to `/dashboard` or `/admin`
3. Look for the "📍 Live Location" section
4. The component will automatically start polling for updates
5. Test by sending new location data via the API

## Troubleshooting

### Common Issues

1. **No Location Data Displayed**
   - Check if OwnTracks is sending data to the correct endpoint
   - Verify the backend is receiving and storing location data
   - Check browser console for API errors

2. **Location Not Updating**
   - Ensure the polling interval is working (5 seconds)
   - Check network connectivity
   - Verify the `/api/location/latest` endpoint is returning data

3. **Address Not Showing**
   - The system uses OpenStreetMap Nominatim for reverse geocoding
   - Check if the coordinates are valid
   - Verify internet connectivity for geocoding service

### Debug Steps

1. **Check Backend Logs**:
   ```bash
   # Look for OwnTracks messages
   grep "OwnTracks" server/logs/app.log
   ```

2. **Test API Endpoints**:
   ```bash
   # Test latest location endpoint
   curl http://localhost:5000/api/location/latest
   
   # Test OwnTracks endpoint
   curl -X POST http://localhost:5000/api/location/owntracks \
     -H "Content-Type: application/json" \
     -d '{"_type": "location", "lat": 17.6530276, "lon": 75.2849094, "acc": 300, "tst": 1640995200}'
   ```

3. **Check Frontend Console**:
   - Open browser developer tools
   - Look for network requests to `/api/location/latest`
   - Check for any JavaScript errors

## Security Considerations

1. **API Rate Limiting**: The system includes rate limiting to prevent abuse
2. **Input Validation**: All location data is validated before storage
3. **Authentication**: Consider adding authentication to the endpoints if needed
4. **Data Privacy**: Location data is stored temporarily (7 days TTL)

## Performance Optimization

1. **Polling Interval**: Currently set to 5 seconds, adjust based on needs
2. **Data Cleanup**: Old location data is automatically cleaned up after 7 days
3. **Caching**: Consider implementing caching for frequently accessed data
4. **Compression**: Enable gzip compression for API responses

## Future Enhancements

1. **WebSocket Integration**: Replace polling with WebSocket for real-time updates
2. **Location History**: Add ability to view location history
3. **Geofencing**: Add geofencing capabilities for location-based restrictions
4. **Multiple Devices**: Support for multiple devices per user
5. **Location Analytics**: Add analytics and reporting for location data

## Support

For issues or questions about the live location tracking system:

1. Check this guide first
2. Review the console logs for errors
3. Test the API endpoints manually
4. Verify OwnTracks configuration
5. Check network connectivity

The system is designed to be robust and handle various edge cases, but proper configuration of OwnTracks and network connectivity are essential for optimal performance.
