const mongoose = require('mongoose');
const Voter = require('../models/Voter');
const Ward = require('../models/Ward');
const Village = require('../models/Village');
const Constituency = require('../models/Constituency');
require('dotenv').config();

const fixVoters = async () => {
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

    console.log(`\n🔧 Fixing ${voters.length} voters...`);

    // Create test ward if needed
    let testWard = await Ward.findOne({ wardId: 'WARD001' });
    if (!testWard) {
      // Create constituency first
      let constituency = await Constituency.findOne({ constituencyId: 'CONST001' });
      if (!constituency) {
        constituency = await Constituency.create({
          constituencyId: 'CONST001',
          name: 'Test Constituency',
          code: 'TC001',
          state: 'Test State'
        });
        console.log('✅ Created test constituency');
      }

      // Create village
      let village = await Village.findOne({ villageId: 'VILL001' });
      if (!village) {
        village = await Village.create({
          villageId: 'VILL001',
          name: 'Test Village',
          constituencyId: constituency._id
        });
        console.log('✅ Created test village');
      }

      // Create ward
      testWard = await Ward.create({
        wardId: 'WARD001',
        name: 'Test Ward',
        villageId: village._id,
        constituencyId: constituency._id
      });
      console.log('✅ Created test ward');
    }

    let fixedCount = 0;

    for (const voter of voters) {
      const updates = {};
      let needsUpdate = false;

      // Fix verification status
      if (!voter.isVerified) {
        updates.isVerified = true;
        needsUpdate = true;
        console.log(`   🔧 Fixing verification for ${voter.voterId}`);
      }

      // Fix active status
      if (!voter.isActive) {
        updates.isActive = true;
        needsUpdate = true;
        console.log(`   🔧 Fixing active status for ${voter.voterId}`);
      }

      // Fix ward assignment
      if (!voter.wardId) {
        updates.wardId = testWard._id;
        needsUpdate = true;
        console.log(`   🔧 Assigning ward to ${voter.voterId}`);
      }

      if (needsUpdate) {
        await Voter.findByIdAndUpdate(voter._id, updates);
        fixedCount++;
      }
    }

    console.log(`\n✅ Fixed ${fixedCount} voters`);

    // Show final status
    const updatedVoters = await Voter.find({}).select('voterId name isVerified isActive wardId');
    console.log('\n📋 Final voter status:');
    updatedVoters.forEach(voter => {
      console.log(`   - ${voter.voterId}: ${voter.name}`);
      console.log(`     Verified: ${voter.isVerified}, Active: ${voter.isActive}, Ward: ${voter.wardId ? 'Assigned' : 'Not assigned'}`);
    });

    console.log('\n🎯 Now you can try logging in with these voter IDs:');
    updatedVoters.forEach(voter => {
      console.log(`   - ${voter.voterId} (${voter.name})`);
    });

    console.log('\n⚠️  Note: You still need to provide biometric data (face capture) to login successfully.');

  } catch (error) {
    console.error('❌ Error fixing voters:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

fixVoters();
