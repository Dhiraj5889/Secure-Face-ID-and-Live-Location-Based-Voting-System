const mongoose = require('mongoose');
const Voter = require('../models/Voter');
require('dotenv').config();

const debugVoters = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting');
    console.log('Connected to MongoDB');

    // Get all voters with detailed info
    const voters = await Voter.find({}).select('voterId name email isVerified isActive hasVoted wardId createdAt');
    
    console.log(`\n📊 Found ${voters.length} voters in database:`);
    console.log('=' .repeat(100));
    
    if (voters.length === 0) {
      console.log('❌ No voters found in database!');
      return;
    }

    let hasIssues = false;

    voters.forEach((voter, index) => {
      console.log(`\n${index + 1}. Voter ID: ${voter.voterId}`);
      console.log(`   Name: ${voter.name}`);
      console.log(`   Email: ${voter.email}`);
      console.log(`   Verified: ${voter.isVerified ? '✅ Yes' : '❌ No'}`);
      console.log(`   Active: ${voter.isActive ? '✅ Yes' : '❌ No'}`);
      console.log(`   Has Voted: ${voter.hasVoted ? '✅ Yes' : '❌ No'}`);
      console.log(`   Ward ID: ${voter.wardId || 'Not assigned'}`);
      console.log(`   Created: ${voter.createdAt.toLocaleDateString()}`);
      
      // Check for issues
      if (!voter.isVerified) {
        console.log('   ⚠️  ISSUE: Voter is not verified');
        hasIssues = true;
      }
      if (!voter.isActive) {
        console.log('   ⚠️  ISSUE: Voter is inactive');
        hasIssues = true;
      }
      if (!voter.wardId) {
        console.log('   ⚠️  ISSUE: Voter has no ward assigned');
        hasIssues = true;
      }
    });

    if (hasIssues) {
      console.log('\n🔧 Fixing voter issues...');
      
      // Fix verification and active status
      const updateResult = await Voter.updateMany(
        {},
        { 
          $set: { 
            isVerified: true,
            isActive: true 
          } 
        }
      );
      
      console.log(`✅ Updated ${updateResult.modifiedCount} voters to be verified and active`);
      
      // Show updated status
      const updatedVoters = await Voter.find({}).select('voterId name isVerified isActive');
      console.log('\n📋 Updated voter status:');
      updatedVoters.forEach(voter => {
        console.log(`   - ${voter.voterId}: ${voter.name} (Verified: ${voter.isVerified}, Active: ${voter.isActive})`);
      });
    } else {
      console.log('\n✅ All voters appear to be properly configured!');
    }

    console.log('\n🎯 Test Login Instructions:');
    console.log('1. Use one of these voter IDs:');
    voters.forEach(voter => {
      console.log(`   - ${voter.voterId} (${voter.name})`);
    });
    console.log('\n2. You still need to provide biometric data (face capture) to login');
    console.log('3. If you get "Voter not verified yet", the voter needs to be verified first');

  } catch (error) {
    console.error('❌ Error debugging voters:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

debugVoters();
