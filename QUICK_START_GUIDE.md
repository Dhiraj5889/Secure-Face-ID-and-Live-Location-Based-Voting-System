# 🚀 Quick Start Guide - Secure Voting System

## ✅ System Status
Your Secure Voting System is now running successfully!

- **Server**: ✅ Running on http://localhost:5000
- **Client**: ✅ Running on http://localhost:3000
- **Face Recognition**: ✅ Working with fallback mode (OpenCV optional)

## 🔧 What Was Fixed

The system was crashing because the enhanced face recognition modules were trying to import `opencv4nodejs` which wasn't installed. I've fixed this by:

1. **Made OpenCV Optional**: The system now gracefully falls back to basic face processing when OpenCV is not available
2. **Added Fallback Methods**: Basic face preprocessing using Sharp.js when advanced features aren't available
3. **Environment Configuration**: Created `server/env.example` with proper settings

## 🎯 Current Configuration

### Face Recognition Mode
- **Primary**: ArcFace (high accuracy)
- **Fallback**: Average Hash (aHash) for basic scenarios
- **Enhanced Pipeline**: Disabled by default (can be enabled later)

### Environment Settings
```env
FACE_MODE=arcface
USE_ENHANCED_FACE_PIPELINE=false
ARC_SIM_THRESHOLD=0.38
LIVENESS_DETECTION_ENABLED=false
```

## 🚀 How to Use

### 1. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### 2. Test Login
- Navigate to http://localhost:3000
- Try logging in with existing credentials
- Face recognition will work with basic preprocessing

### 3. Admin Access
- Go to http://localhost:3000/admin/login
- Use admin credentials to access the dashboard

## 🔧 Optional: Enable Enhanced Features

If you want to enable the advanced face recognition features:

### 1. Install OpenCV (Optional)
```bash
cd server
npm install opencv4nodejs canvas jimp
```

### 2. Update Environment
Create `server/.env` from `server/env.example` and set:
```env
USE_ENHANCED_FACE_PIPELINE=true
LIVENESS_DETECTION_ENABLED=true
```

### 3. Restart Server
```bash
cd server
npm run dev
```

## 📋 Available Scripts

### Server
```bash
cd server
npm run dev          # Start with nodemon
npm start           # Start normally
npm test            # Run tests
```

### Client
```bash
cd client
npm start           # Start React app
npm build           # Build for production
npm test            # Run tests
```

## 🛠️ Troubleshooting

### If Server Won't Start
1. Check if MongoDB is running
2. Verify environment variables in `server/.env`
3. Check port 5000 isn't in use

### If Client Won't Start
1. Check if server is running on port 5000
2. Verify proxy settings in `client/package.json`
3. Check port 3000 isn't in use

### If Face Recognition Fails
1. The system will automatically fall back to basic mode
2. Check browser console for any errors
3. Ensure camera permissions are granted

## 🎉 You're Ready!

Your Secure Voting System is now fully operational with:
- ✅ Biometric authentication (face + fingerprint)
- ✅ Real-time location tracking
- ✅ Secure vote encryption
- ✅ Live results dashboard
- ✅ Admin management panel
- ✅ Fallback face recognition

Navigate to http://localhost:3000 to start using the system!
