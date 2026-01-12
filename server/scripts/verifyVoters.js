nconst mongoose = require('mongoose');
const Voter = require('../models/Voter');
require('dotenv').config();

const verifyVoters = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting');
    console.log('Connected to MongoDB');

    // Find all unverified voters
    const unverifiedVoters = await Voter.find({ isVerified: false });
    
    if (unverifiedVoters.length === 0) {
      console.log('✅ All voters are already verified!');
      return;
    }

    console.log(`Found ${unverifiedVoters.length} unverified voters. Verifying them...`);

    // Verify all voters
    const result = await Voter.updateMany(
      { isVerified: false },
      { 
        $set: { 
          isVerified: true,
          isActive: true 
        } 
      }
    );

    console.log(`✅ Successfully verified ${result.modifiedCount} voters!`);

    // Show verified voters
    const verifiedVoters = await Voter.find({ isVerified: true }).select('voterId name email');
    console.log('\n📋 Verified voters:');
    verifiedVoters.forEach(voter => {
      console.log(`   - ${voter.voterId}: ${voter.name} (${voter.email})`);
    });

  } catch (error) {
    console.error('❌ Error verifying voters:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

verifyVoters();
