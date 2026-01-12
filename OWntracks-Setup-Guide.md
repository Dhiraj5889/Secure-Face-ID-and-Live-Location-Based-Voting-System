# OwnTracks Mobile App Setup Guide

This guide will help you configure the OwnTracks mobile app to send high-accuracy GPS coordinates to your voting system backend.

## 📱 **Step 1: Install OwnTracks**

### Android:
1. Download from [Google Play Store](https://play.google.com/store/apps/details?id=org.owntracks.android)
2. Or download APK from [GitHub Releases](https://github.com/owntracks/android/releases)

### iOS:
1. Download from [App Store](https://apps.apple.com/app/owntracks/id692424691)
2. Or download from [GitHub Releases](https://github.com/owntracks/ios/releases)

## ⚙️ **Step 2: Configure OwnTracks**

### **Connection Settings:**
1. Open OwnTracks app
2. Go to **Settings** → **Connection**
3. Set **Mode** to **HTTP**
4. Set **Host** to your server IP: `http://YOUR_SERVER_IP:5000`
5. Set **URL** to: `/api/location/owntracks`
6. Set **Username** to your voter ID (e.g., `V123456`)
7. Set **Device ID** to a unique identifier (e.g., `phone-001`)

### **Location Settings:**
1. Go to **Settings** → **Location**
2. Enable **High Accuracy Mode**
3. Set **Background Updates** to **ON**
4. Set **Update Interval** to **5-10 seconds** (recommended: 5 seconds)
5. Enable **Battery Optimization** bypass if available

### **Advanced Settings:**
1. Go to **Settings** → **Advanced**
2. Set **Location Accuracy** to **Best**
3. Enable **Report Location** to **Always**
4. Set **Minimum Distance** to **0 meters**
5. Enable **Report Battery** to **ON**

## 🔧 **Step 3: Server Configuration**

### **Backend Endpoint:**
```
POST http://YOUR_SERVER_IP:5000/api/location/owntracks
```

### **Expected Data Format:**
```json
{
  "_type": "location",
  "lat": 40.7128,
  "lon": -74.0060,
  "acc": 50,
  "alt": 10,
  "vel": 0,
  "cog": 0,
  "tst": 1640995200,
  "batt": 85,
  "t": "p",
  "conn": "w",
  "tid": "phone-001"
}
```

### **Headers (Optional):**
```
X-OwnTracks-User: V123456
X-OwnTracks-Device: phone-001
```

## 📊 **Step 4: Test the Integration**

### **1. Test OwnTracks Connection:**
```bash
# Test if OwnTracks can reach your server
curl -X POST http://YOUR_SERVER_IP:5000/api/location/owntracks \
  -H "Content-Type: application/json" \
  -d '{
    "_type": "location",
    "lat": 40.7128,
    "lon": -74.0060,
    "acc": 50,
    "tst": 1640995200,
    "tid": "test-device"
  }'
```

### **2. Check Location Data:**
```bash
# Get latest location for a user
curl http://YOUR_SERVER_IP:5000/api/location/live/V123456

# Get location history
curl http://YOUR_SERVER_IP:5000/api/location/history/V123456

# Get active devices
curl http://YOUR_SERVER_IP:5000/api/location/devices
```

## 🎯 **Step 5: Frontend Integration**

### **Add to Your React Component:**
```jsx
import RealTimeLocationMap from './components/RealTimeLocationMap';

// In your component
<RealTimeLocationMap 
  userId="V123456"
  updateInterval={5000}
  showHistory={true}
/>
```

## 🔍 **Step 6: Monitor Location Data**

### **Database Queries:**
```javascript
// Check recent locations
db.realtimelocations.find().sort({timestamp: -1}).limit(10)

// Check locations for specific user
db.realtimelocations.find({userId: "V123456"}).sort({timestamp: -1})

// Check active devices
db.realtimelocations.distinct("deviceId", {isActive: true})
```

## ⚠️ **Troubleshooting**

### **Common Issues:**

1. **No location data received:**
   - Check server logs for OwnTracks requests
   - Verify server IP and port are correct
   - Ensure OwnTracks has location permissions

2. **Poor accuracy:**
   - Enable High Accuracy Mode
   - Move to open area with clear sky view
   - Check GPS signal strength

3. **Battery drain:**
   - Increase update interval to 10-15 seconds
   - Enable battery optimization bypass
   - Use WiFi when possible

4. **Connection errors:**
   - Check network connectivity
   - Verify server is running and accessible
   - Check firewall settings

### **Debug Commands:**
```bash
# Check server status
curl http://YOUR_SERVER_IP:5000/api/location/test

# Check server logs
tail -f server/logs/app.log

# Test location validation
curl "http://YOUR_SERVER_IP:5000/api/location/validate?lat=40.7128&lng=-74.0060&accuracy=50&source=owntracks"
```

## 📱 **OwnTracks App Settings Summary**

| Setting | Value |
|---------|-------|
| Mode | HTTP |
| Host | `http://YOUR_SERVER_IP:5000` |
| URL | `/api/location/owntracks` |
| Username | Your Voter ID |
| Device ID | Unique identifier |
| Update Interval | 5-10 seconds |
| High Accuracy | ON |
| Background Updates | ON |
| Battery Optimization | Bypass if available |

## 🚀 **Benefits of OwnTracks Integration**

- **High Accuracy:** GPS coordinates with 1-5 meter accuracy
- **Real-Time Updates:** Live location tracking every 5-10 seconds
- **Battery Efficient:** Optimized for mobile devices
- **Reliable:** Works even in poor network conditions
- **Secure:** Encrypted communication with your server
- **Offline Support:** Queues location data when offline

Your voting system now has professional-grade location tracking! 🎉
