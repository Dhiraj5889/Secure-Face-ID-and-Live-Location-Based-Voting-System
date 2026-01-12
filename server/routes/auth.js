const express = require('express');
const jwt = require('jsonwebtoken');
const Voter = require('../models/Voter');
const Admin = require('../models/Admin');
const fingerprintService = require('../utils/fingerprint');
const faceService = require('../utils/face');
const { authenticateToken, sensitiveOperationLimit } = require('../middleware/auth');
const { getBestLocationForUser, logLocationUsage } = require('../utils/owntracksLocation');

const router = express.Router();

// Voter registration
router.post('/register/voter', sensitiveOperationLimit(), async (req, res) => {
  try {
    const { voterId, name, email, phone, dob, address, fingerprintData, faceData } = req.body;

    // Validate required fields
    if (!voterId || !name || !email || !phone || !dob || !address || !address.village || !address.taluka || !address.district || (!fingerprintData && !faceData)) {
      return res.status(400).json({ message: 'Required fields missing; include dob and full address (village, taluka, district) plus fingerprintData or faceData' });
    }

    // Age >= 18 check
    const birth = new Date(dob);
    if (isNaN(birth.getTime())) {
      return res.status(400).json({ message: 'Invalid date of birth' });
    }
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    if (age < 18) {
      return res.status(400).json({ message: 'You must be at least 18 years old to register' });
    }

    // Check if voter already exists (voterId, email, or phone)
    const existingVoter = await Voter.findOne({
      $or: [
        { voterId: String(voterId).trim() },
        { email: String(email).trim().toLowerCase() },
        { phone: String(phone).trim() }
      ]
    });

    if (existingVoter) {
      let conflictField = '';
      if (existingVoter.voterId === String(voterId).trim()) conflictField = 'Voter ID';
      else if (existingVoter.email === String(email).trim().toLowerCase()) conflictField = 'Email';
      else if (existingVoter.phone === String(phone).trim()) conflictField = 'Phone number';
      
      return res.status(400).json({ 
        message: `A voter with this ${conflictField.toLowerCase()} already exists. Each person can only register once.` 
      });
    }

    // Generate biometric templates
    const fingerprintHash = fingerprintData ? fingerprintService.generateFingerprintHash(fingerprintData) : undefined;
    const faceTemplateHash = faceData ? await faceService.generateFaceTemplateHash(faceData) : undefined;

    // Check if fingerprint is already registered
    if (fingerprintHash) {
      const existingFingerprint = await Voter.findOne({ fingerprintHash });
      if (existingFingerprint) {
        return res.status(400).json({ message: 'Fingerprint already registered' });
      }
    }
    if (faceTemplateHash) {
      const existingFace = await Voter.findOne({ faceTemplateHash });
      if (existingFace) {
        return res.status(400).json({ message: 'Face already registered' });
      }
    }

    // Create new voter (omit undefined biometric fields to avoid null unique index conflicts)
    const voterData = {
      voterId: String(voterId).trim(),
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      dob: birth,
      address: {
        village: String(address.village).trim(),
        taluka: String(address.taluka).trim(),
        district: String(address.district).trim()
      },
      isVerified: false
    };
    if (fingerprintHash !== undefined) {
      voterData.fingerprintHash = fingerprintHash;
    }
    if (faceTemplateHash !== undefined) {
      voterData.faceTemplateHash = faceTemplateHash;
      // keep a small face thumbnail for UI (store as provided base64)
      voterData.faceImage = faceData;
    }

    // Strip any null/undefined biometric fields defensively
    Object.keys(voterData).forEach(k => {
      if (voterData[k] === null || voterData[k] === undefined) {
        delete voterData[k];
      }
    });
    const voter = new Voter(voterData);

    await voter.save();

    res.status(201).json({
      message: 'Voter registered successfully',
      voterId: voter.voterId,
      status: 'pending_verification'
    });
  } catch (error) {
    console.error('Voter registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Voter login with fingerprint
router.post('/login/voter', sensitiveOperationLimit(60 * 1000, 10), async (req, res) => {
  try {
    const { voterId, fingerprintData, faceData, location } = req.body;

    if (!voterId || (!fingerprintData && !faceData)) {
      return res.status(400).json({ message: 'Voter ID and biometric data (fingerprint or face) required' });
    }

    // Get the best available location (OwnTracks preferred, fallback to provided location)
    let finalLocation = null;
    try {
      const bestLocation = await getBestLocationForUser(voterId, location, 50); // 50m max accuracy for OwnTracks
      
      if (bestLocation && bestLocation.success !== false) {
        finalLocation = bestLocation;
        console.log(`📍 Using ${bestLocation.preferred ? 'OwnTracks' : 'fallback'} location for login: ${bestLocation.lat}, ${bestLocation.lng} (${Math.round(bestLocation.accuracy)}m)`);
      } else {
        // If no OwnTracks and no fallback location provided, require location
        if (!location) {
          return res.status(400).json({ 
            message: 'Location is required. Please enable location services or provide coordinates.' 
          });
        }
        
        // Validate provided location as fallback
        if (!location.lat || !location.lng) {
          return res.status(400).json({ message: 'Invalid location coordinates provided' });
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
        
        console.log(`📍 Using provided location for login: ${finalLocation.lat}, ${finalLocation.lng} (${Math.round(finalLocation.accuracy)}m)`);
      }
    } catch (error) {
      console.error('Error getting location for login:', error);
      return res.status(500).json({ 
        message: 'Error validating location. Please try again.' 
      });
    }

    // Normalize and find voter (case-insensitive match on voterId)
    const normalizedVoterId = String(voterId).trim();
    console.log('🔍 Searching for voter with ID:', normalizedVoterId);
    
    const voter = await Voter.findOne({
      voterId: { $regex: new RegExp(`^${normalizedVoterId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    
    if (!voter) {
      console.log('❌ Voter not found:', normalizedVoterId);
      // Check if any voters exist at all
      const totalVoters = await Voter.countDocuments();
      console.log('📊 Total voters in database:', totalVoters);
      if (totalVoters === 0) {
        return res.status(401).json({ 
          message: 'No voters found in database. Please create voters first.',
          debug: 'No voters exist in the system'
        });
      }
      return res.status(401).json({ 
        message: 'Invalid voter ID',
        debug: `Voter ID '${normalizedVoterId}' not found. Total voters: ${totalVoters}`
      });
    }
    
    console.log('✅ Voter found:', { 
      voterId: voter.voterId, 
      name: voter.name, 
      isVerified: voter.isVerified, 
      isActive: voter.isActive 
    });
    if (!voter.isActive) {
      return res.status(401).json({ message: 'Voter account inactive' });
    }

    // Verify biometric (fingerprint or face). Either method can succeed.
    let fingerprintAttempted = Boolean(fingerprintData);
    let faceAttempted = Boolean(faceData);
    let fingerprintMatched = false;
    let faceMatched = false;

    if (fingerprintAttempted && voter.fingerprintHash) {
      fingerprintMatched = fingerprintService.verifyFingerprint(fingerprintData, voter.fingerprintHash);
    }

    if (!fingerprintMatched && faceAttempted) {
      console.log('🔍 Face verification attempt:', { 
        hasStoredFace: !!voter.faceTemplateHash,
        faceDataLength: faceData ? faceData.length : 0 
      });
      
      if (!voter.faceTemplateHash) {
        // Enroll face on first successful login if not enrolled yet
        try {
          console.log('📝 Enrolling new face template...');
          voter.faceTemplateHash = await faceService.generateFaceTemplateHash(faceData);
          await voter.save();
          faceMatched = true;
          console.log('✅ Face enrolled successfully');
        } catch (e) {
          console.log('❌ Face enrollment failed:', e.message);
          faceMatched = false;
        }
      } else {
        try {
          console.log('🔍 Verifying face against stored template...');
          faceMatched = await faceService.verifyFace(faceData, voter.faceTemplateHash);
          console.log('🎯 Face verification result:', faceMatched);
        } catch (e) {
          console.log('❌ Face verification error:', e.message);
          faceMatched = false;
        }
      }
    }

    const biometricValid = fingerprintMatched || faceMatched;

    if (!biometricValid) {
      if (fingerprintAttempted && !faceAttempted) {
        return res.status(401).json({ message: 'Fingerprint verification failed' });
      }
      if (faceAttempted && !fingerprintAttempted) {
        return res.status(401).json({ message: 'Face not matched' });
      }
      return res.status(401).json({ message: 'Fingerprint and Face verification failed' });
    }

    // Check if voter is verified
    if (!voter.isVerified) {
      return res.status(401).json({ message: 'Voter not verified yet' });
    }

    // Update last login and location
    voter.lastLogin = new Date();
    if (finalLocation) {
      voter.lastLoginLocation = {
        lat: finalLocation.lat,
        lng: finalLocation.lng,
        accuracy: finalLocation.accuracy,
        address: finalLocation.address,
        timestamp: new Date(),
        source: finalLocation.source,
        preferred: finalLocation.preferred || false
      };
      console.log(`📍 Login location recorded: ${finalLocation.lat}, ${finalLocation.lng} (${finalLocation.address || 'No address'}) - Source: ${finalLocation.source}${finalLocation.preferred ? ' (OwnTracks)' : ''}`);
      
      // Log location usage for audit
      logLocationUsage(voterId, finalLocation, 'login');
    }
    await voter.save();

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
    const token = jwt.sign(
      { 
        voterId: voter.voterId,
        type: 'voter'
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      voter: {
        voterId: voter.voterId,
        name: voter.name,
        email: voter.email,
        hasVoted: voter.hasVoted,
        isVerified: voter.isVerified,
        faceImage: voter.faceImage,
        lastLoginLocation: voter.lastLoginLocation
      }
    });
  } catch (error) {
    console.error('Voter login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Admin login
router.post('/login/admin', sensitiveOperationLimit(60 * 1000, 10), async (req, res) => {
  try {
    console.log('🔐 Admin login attempt:', { username: req.body.username, hasPassword: !!req.body.password });
    
    const { username, password } = req.body;

    if (!username || !password) {
      console.log('❌ Missing credentials');
      return res.status(400).json({ message: 'Username and password required' });
    }

    // Find admin
    console.log('🔍 Searching for admin with username:', username);
    const admin = await Admin.findOne({ username, isActive: true });
    
    if (!admin) {
      console.log('❌ Admin not found or inactive');
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    console.log('✅ Admin found:', { adminId: admin.adminId, role: admin.role });

    // Check if account is locked
    if (admin.isLocked) {
      return res.status(401).json({ message: 'Account is locked' });
    }

    // Verify password
    console.log('🔐 Verifying password...');
    const isPasswordValid = await admin.comparePassword(password);
    console.log('🔐 Password validation result:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Invalid password');
      // Increment login attempts
      admin.loginAttempts += 1;
      
      // Lock account after 5 failed attempts
      if (admin.loginAttempts >= 5) {
        admin.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      }
      
      await admin.save();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Reset login attempts on successful login
    admin.loginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLogin = new Date();
    await admin.save();

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
    const token = jwt.sign(
      { 
        adminId: admin.adminId,
        type: 'admin',
        role: admin.role
      },
      jwtSecret,
      { expiresIn: '8h' }
    );

    console.log('✅ Admin login successful, generating token...');
    res.json({
      message: 'Login successful',
      token,
      admin: {
        adminId: admin.adminId,
        username: admin.username,
        role: admin.role,
        permissions: admin.permissions
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Verify token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    valid: true,
    userType: req.userType,
    user: {
      id: req.user.voterId || req.user.adminId,
      name: req.user.name || req.user.username,
      isVerified: req.user.isVerified
    }
  });
});

// Logout (client-side token removal)
router.post('/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Logout successful' });
});

// Refresh token
router.post('/refresh', authenticateToken, (req, res) => {
  try {
    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
    const token = jwt.sign(
      { 
        voterId: req.user.voterId || req.user.adminId,
        type: req.userType
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Token refreshed',
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Token refresh failed' });
  }
});

module.exports = router;
