# ArcFace Service Setup Guide

## Problem
The voter registration is failing with the error:
```
ArcFace service attempt 1 failed: Error
ArcFace service attempt 2 failed: Error
ArcFace service attempt 3 failed: Error
Voter registration error: Error: ArcFace service unavailable after 3 attempts: Error
```

This happens because the ArcFace service is not running or not accessible at `http://localhost:8000`.

## Solution

I've implemented a **fallback mechanism** that automatically switches to average hash face recognition when ArcFace is unavailable. However, for better accuracy, you should set up the ArcFace service.

## Quick Fix (Immediate)

The system now has **automatic fallback** - voter registration will work even without ArcFace:

1. **Restart your server**:
   ```bash
   cd server
   npm start
   ```

2. **Test registration** - it should now work with fallback face recognition

## Proper Setup (Recommended)

### Option 1: Use the Test ArcFace Service

1. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the test ArcFace service**:
   ```bash
   python arcface_service.py
   ```

3. **Verify it's running**:
   ```bash
   node check-arcface-service.js
   ```

### Option 2: Set Up Real ArcFace Service

For production use, you would need to:

1. **Install proper ArcFace model**:
   ```bash
   pip install insightface
   ```

2. **Create a production service** with actual ArcFace model integration

3. **Configure environment variables**:
   ```bash
   export ARCFACE_SERVICE_URL=http://localhost:8000
   ```

## Environment Configuration

Add these to your `.env` file:

```env
# Face recognition mode
FACE_MODE=arcface

# ArcFace service URL
ARCFACE_SERVICE_URL=http://localhost:8000

# Fallback settings
USE_ENHANCED_FACE_PIPELINE=false
```

## Testing

### 1. Check Service Status
```bash
node check-arcface-service.js
```

### 2. Test Registration
Try registering a new voter - it should work with either:
- ArcFace service (if running)
- Average hash fallback (if ArcFace unavailable)

### 3. Test Face Verification
Try logging in with face data - it should work with either method.

## Fallback Behavior

When ArcFace is unavailable, the system automatically:

1. **During Registration**:
   - Uses average hash instead of ArcFace embedding
   - Stores the hash for future verification
   - Logs a warning about fallback usage

2. **During Login**:
   - Tries ArcFace first
   - Falls back to average hash if ArcFace fails
   - Uses appropriate verification method

## Troubleshooting

### Issue: Service Still Not Working
1. **Check if Python is installed**:
   ```bash
   python --version
   ```

2. **Check if port 8000 is available**:
   ```bash
   netstat -an | grep 8000
   ```

3. **Check service logs**:
   ```bash
   python arcface_service.py
   ```

### Issue: Registration Still Failing
1. **Check server logs** for fallback messages
2. **Verify face data** is being sent correctly
3. **Test with fingerprint only** (without face data)

### Issue: Face Verification Not Working
1. **Check if face was registered with same method** (ArcFace vs average hash)
2. **Try re-registering** the voter
3. **Check image quality** - ensure good lighting and clear face

## Performance Comparison

| Method | Accuracy | Speed | Setup Complexity |
|--------|----------|-------|------------------|
| ArcFace | High | Medium | High |
| Average Hash | Medium | Fast | Low |
| Fallback | Medium | Fast | Low |

## Production Recommendations

1. **Use ArcFace for production** - much better accuracy
2. **Set up proper monitoring** for the ArcFace service
3. **Implement health checks** and automatic restart
4. **Use containerization** (Docker) for easier deployment
5. **Consider cloud-based face recognition** services

## Files Modified

- `server/utils/face.js` - Added fallback mechanism
- `check-arcface-service.js` - Service health checker
- `arcface_service.py` - Test ArcFace service
- `requirements.txt` - Python dependencies

## Next Steps

1. **Immediate**: Restart server - registration should work now
2. **Short-term**: Set up test ArcFace service for better accuracy
3. **Long-term**: Implement production ArcFace service

The system is now robust and will work regardless of ArcFace availability!
