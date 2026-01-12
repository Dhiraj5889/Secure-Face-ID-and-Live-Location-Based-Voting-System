const mongoose = require('mongoose');
const Voter = require('../models/Voter');
const faceService = require('../utils/face');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/voting_system', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function debugFaceRecognition() {
  try {
    console.log('🔍 Debugging Face Recognition System...\n');

    // Get all voters with face data
    const voters = await Voter.find({ 
      faceTemplateHash: { $exists: true, $ne: null },
      faceImage: { $exists: true, $ne: null }
    }).select('voterId name faceTemplateHash faceImage isVerified isActive');

    console.log(`📊 Found ${voters.length} voters with face data:`);
    
    voters.forEach((voter, index) => {
      console.log(`\n${index + 1}. Voter ID: ${voter.voterId}`);
      console.log(`   Name: ${voter.name}`);
      console.log(`   Has Face Template: ${!!voter.faceTemplateHash}`);
      console.log(`   Has Face Image: ${!!voter.faceImage}`);
      console.log(`   Is Verified: ${voter.isVerified}`);
      console.log(`   Is Active: ${voter.isActive}`);
      console.log(`   Face Template Length: ${voter.faceTemplateHash ? voter.faceTemplateHash.length : 0}`);
      console.log(`   Face Image Length: ${voter.faceImage ? voter.faceImage.length : 0}`);
    });

    // Test face verification for first voter if available
    if (voters.length > 0) {
      const testVoter = voters[0];
      console.log(`\n🧪 Testing face verification for voter: ${testVoter.voterId}`);
      
      if (testVoter.faceImage && testVoter.faceTemplateHash) {
        try {
          const result = await faceService.verifyFace(testVoter.faceImage, testVoter.faceTemplateHash);
          console.log(`✅ Face verification test result: ${result}`);
        } catch (error) {
          console.log(`❌ Face verification test failed: ${error.message}`);
        }
      }
    }

    // Check face recognition mode
    console.log(`\n⚙️ Face Recognition Mode: ${process.env.FACE_MODE || 'ahash'}`);
    console.log(`🎯 ArcFace Threshold: ${process.env.ARC_SIM_THRESHOLD || 0.5}`);
    console.log(`🔧 Hamming Distance Tolerance: 20 bits`);

    // Check for voters without face data
    const votersWithoutFace = await Voter.find({
      $or: [
        { faceTemplateHash: { $exists: false } },
        { faceTemplateHash: null },
        { faceImage: { $exists: false } },
        { faceImage: null }
      ]
    }).select('voterId name isVerified isActive');

    if (votersWithoutFace.length > 0) {
      console.log(`\n⚠️ Found ${votersWithoutFace.length} voters without face data:`);
      votersWithoutFace.forEach(voter => {
        console.log(`   - ${voter.voterId} (${voter.name}) - Verified: ${voter.isVerified}, Active: ${voter.isActive}`);
      });
    }

  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    mongoose.disconnect();
  }
}

debugFaceRecognition();
