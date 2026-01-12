const mongoose = require('mongoose');
const Voter = require('../models/Voter');
require('dotenv').config();

const checkVoters = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting');
    console.log('Connected to MongoDB');

    // Get all voters
    const voters = await Voter.find({}).select('voterId name email isVerified isActive hasVoted createdAt');
    
    console.log(`\n📊 Found ${voters.length} voters in database:`);
    console.log('=' .repeat(80));
    
    if (voters.length === 0) {
      console.log('❌ No voters found in database!');
      console.log('💡 Run: node scripts/createTestVoters.js to create test voters');
      return;
    }

    voters.forEach((voter, index) => {
      console.log(`${index + 1}. Voter ID: ${voter.voterId}`);
      console.log(`   Name: ${voter.name}`);
      console.log(`   Email: ${voter.email}`);
      console.log(`   Verified: ${voter.isVerified ? '✅ Yes' : '❌ No'}`);
      console.log(`   Active: ${voter.isActive ? '✅ Yes' : '❌ No'}`);
      console.log(`   Has Voted: ${voter.hasVoted ? '✅ Yes' : '❌ No'}`);
      console.log(`   Created: ${voter.createdAt.toLocaleDateString()}`);
      console.log('-'.repeat(40));
    });

    // Check for unverified voters
    const unverifiedVoters = voters.filter(v => !v.isVerified);
    if (unverifiedVoters.length > 0) {
      console.log(`\n⚠️  Found ${unverifiedVoters.length} unverified voters:`);
      unverifiedVoters.forEach(voter => {
        console.log(`   - ${voter.voterId} (${voter.name})`);
      });
      console.log('\n💡 To verify voters, run: node scripts/verifyVoters.js');
    }

    // Check for inactive voters
    const inactiveVoters = voters.filter(v => !v.isActive);
    if (inactiveVoters.length > 0) {
      console.log(`\n⚠️  Found ${inactiveVoters.length} inactive voters:`);
      inactiveVoters.forEach(voter => {
        console.log(`   - ${voter.voterId} (${voter.name})`);
      });
    }

  } catch (error) {
    console.error('❌ Error checking voters:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

checkVoters();
