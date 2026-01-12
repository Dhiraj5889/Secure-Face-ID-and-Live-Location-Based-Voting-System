const mongoose = require('mongoose');
const Voter = require('../models/Voter');
require('dotenv').config();

const testVoterLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting');
    console.log('Connected to MongoDB');

    // Get all voters
    const voters = await Voter.find({});
    
    if (voters.length === 0) {
      console.log('❌ No voters found in database!');
      return;
    }

    console.log(`\n🔍 Testing login for ${voters.length} voters:`);
    console.log('=' .repeat(80));

    for (const voter of voters) {
      console.log(`\n📋 Testing voter: ${voter.voterId} (${voter.name})`);
      
      // Test the same query used in login
      const normalizedVoterId = String(voter.voterId).trim();
      const foundVoter = await Voter.findOne({
        voterId: { $regex: new RegExp(`^${normalizedVoterId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
      });

      if (!foundVoter) {
        console.log('   ❌ Voter not found with regex query');
        continue;
      }

      console.log('   ✅ Voter found with regex query');
      console.log(`   📊 Status: Verified=${foundVoter.isVerified}, Active=${foundVoter.isActive}`);
      
      if (!foundVoter.isVerified) {
        console.log('   ⚠️  ISSUE: Voter is not verified - this will cause login failure');
      }
      if (!foundVoter.isActive) {
        console.log('   ⚠️  ISSUE: Voter is inactive - this will cause login failure');
      }
      
      // Check if voter has biometric data
      const hasFaceData = foundVoter.faceTemplateHash ? 'Yes' : 'No';
      const hasFingerprintData = foundVoter.fingerprintHash ? 'Yes' : 'No';
      console.log(`   🔐 Biometric: Face=${hasFaceData}, Fingerprint=${hasFingerprintData}`);
      
      if (!foundVoter.faceTemplateHash && !foundVoter.fingerprintHash) {
        console.log('   ⚠️  ISSUE: No biometric data - voter cannot login without face/fingerprint');
      }
    }

    console.log('\n💡 Login Requirements:');
    console.log('1. Voter must exist in database ✅');
    console.log('2. Voter must be verified (isVerified: true)');
    console.log('3. Voter must be active (isActive: true)');
    console.log('4. Voter must have biometric data (face or fingerprint)');
    console.log('5. User must provide matching biometric data during login');

  } catch (error) {
    console.error('❌ Error testing voter login:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

testVoterLogin();
