# Results Page Troubleshooting Guide

## Problem: "Election Not Found" Error

### What I Fixed

**Issue:** The Results page was showing "Election Not Found" instead of displaying actual election results.

**Root Cause:** The `/api/votes/live/:electionId` endpoint expects a MongoDB `_id` (ObjectId), but the frontend was passing a custom `electionId` string from the URL.

### Changes Made

1. **Enhanced Error Handling & Debugging:**
   - Added comprehensive console logging throughout the data fetching process
   - Added fallback logic to find elections from the list if direct fetch fails
   - Added debug information display in the UI when election is not found

2. **Fixed MongoDB ID Handling:**
   - Now properly extracts and uses MongoDB `_id` for the live votes endpoint
   - Handles both custom `electionId` strings and MongoDB ObjectIds
   - Properly maps election data from the API response

3. **Improved Data Flow:**
   ```
   URL electionId → Fetch election → Get MongoDB _id → Fetch live votes with _id
   ```

### How to Debug

1. **Open Browser Console (F12)**
2. **Navigate to Results Page**
3. **Look for these console messages:**
   - 🔍 Loading election with ID: [id]
   - 📡 Fetching election details for: [id]
   - 📦 Election data received: [data]
   - 📦 Election _id: [mongodb_id]
   - 📦 Election electionId: [custom_id]
   - 📊 Fetching live votes for MongoDB ID: [id]
   - 🗳️ Live votes response: [data]

### Common Issues & Solutions

#### Issue 1: No Elections in Database
**Symptoms:** Console shows "Found elections in list: 0"

**Solution:**
```bash
# Create test elections via admin panel or scripts
cd server
node scripts/createTestVoters.js
```

#### Issue 2: Authentication Token Missing
**Symptoms:** Console shows 401 Unauthorized errors

**Solution:**
- Make sure you're logged in
- Check that token exists: `localStorage.getItem('eci_token')`
- Try logging out and logging back in

#### Issue 3: API Endpoint Not Working
**Symptoms:** Console shows "Failed to fetch" or network errors

**Solution:**
- Verify server is running: `cd server && npm start`
- Check CORS settings in server
- Verify API routes are registered

#### Issue 4: Election ID Mismatch
**Symptoms:** Election found but live votes fail

**Solution:**
- The code now handles this automatically
- Check console logs to see which ID is being used
- Ensure the MongoDB `_id` is passed to live votes endpoint

### Testing the Fix

1. **Check Console Logs:**
   ```
   ✅ Look for: "Election data set"
   ✅ Look for: "Results set: X candidates"
   ```

2. **Check UI:**
   - Should see election title
   - Should see vote counts
   - Should see charts
   - Should see "Last updated" timestamp

3. **Verify Real-Time Updates:**
   - Cast a vote while on Results page
   - Should see instant update (check console for "📊 Received vote update")
   - OR wait 10 seconds for auto-refresh

### Expected Console Output

```
🔍 Loading election with ID: 507f1f77bcf86cd799439011
📡 Fetching election details for: 507f1f77bcf86cd799439011
📦 Election data received: { _id: '...', title: '...', ... }
📦 Election _id: 507f1f77bcf86cd799439011
📦 Election electionId: ELEC-2024-001
✅ Using election ID: 507f1f77bcf86cd799439011
📊 Fetching live votes for MongoDB ID: 507f1f77bcf86cd799439011
📊 Using MongoDB _id for live votes: 507f1f77bcf86cd799439011
🗳️ Live votes response: { candidateWise: [...], totalVotes: 0 }
✅ Results set: 3 candidates
✅ Election data set
```

### API Endpoints Used

1. **GET /api/elections** - List all elections
2. **GET /api/elections/:electionId** - Get single election details
3. **GET /api/votes/live/:electionId** - Get live vote counts (requires MongoDB _id)

### Important Notes

- The live votes endpoint (`/api/votes/live/:electionId`) expects MongoDB ObjectId
- Custom `electionId` strings cannot be used directly
- The code now handles conversion automatically
- Real-time updates via Socket.IO + polling fallback every 10 seconds

### If Still Not Working

1. Check browser console for specific error messages
2. Check server logs for API errors
3. Verify elections exist in database
4. Try accessing `/api/elections` directly in browser
5. Check network tab for failed requests

### Next Steps

1. **Open the Results page**
2. **Open browser console (F12)**
3. **Copy and share the console logs**
4. **Check what election ID you're trying to access**

The enhanced logging will help identify exactly where the issue is occurring.

