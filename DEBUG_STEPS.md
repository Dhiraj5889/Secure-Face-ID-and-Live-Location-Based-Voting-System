# Debug Steps for 500 Error

## Issue Identified
You're getting a 500 error because the server needs to be restarted, AND the election ID is missing from the URL.

## Step 1: Check Server Console
Look at your **server terminal** (where you ran `npm start` for the server) and copy the full error message. You should see something like:

```
Live votes error: <actual error message>
```

Share that error message with me.

## Step 2: Ensure Server Was Restarted
The backend changes I made won't take effect until you restart the server:

1. **Go to your server terminal**
2. **Press Ctrl+C** to stop it
3. **Run:** `npm start` (or `node index.js`)
4. **Look for:** "Server running on port 5000"

## Step 3: Check Election ID in URL
Your browser console shows: "Election ID from URL: None"

This means you're accessing `/results/` without an election ID.

**Fix:** Navigate to Results page properly:
1. Go to Dashboard
2. Click "View Results" on an election card
3. Should navigate to `/results/:electionId`

## Step 4: Check Server Logs
After restarting, when you access the Results page, check the server console for:

```
📊 Live votes request for electionId: <id>
```

If you see errors after that, copy them.

## Common Issues

### Issue 1: Server Not Restarted
**Symptom:** Still getting 500 error after my fix
**Solution:** Restart the server (Ctrl+C, then npm start)

### Issue 2: Missing Election ID
**Symptom:** "Election ID from URL: None"
**Solution:** Access results via Dashboard → "View Results" button

### Issue 3: Database Issue
**Symptom:** Server logs show "Cannot populate path 'voterId'"
**Solution:** Database models might have issues - need to see the error

## What I Need From You

1. **Server console output** - Copy the error from where you run `npm start` for the server
2. **Confirm server was restarted** - Did you restart after I made the changes?
3. **URL being accessed** - What's the full URL in your browser?

## Quick Test

Try accessing the elections list first:
```
http://localhost:3000/api/elections
```

This should return a list of elections. If this works, the API is running fine.

