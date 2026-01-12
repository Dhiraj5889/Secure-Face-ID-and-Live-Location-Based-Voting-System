const mongoose = require('mongoose');
const Voter = require('../models/Voter');
const Ward = require('../models/Ward');
const Village = require('../models/Village');
const Constituency = require('../models/Constituency');
require('dotenv').config();

const createTestVoters = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting');
    console.log('Connected to MongoDB');

    // Create test constituency, village, and ward if they don't exist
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

    let village = await Village.findOne({ villageId: 'VILL001' });
    if (!village) {
      village = await Village.create({
        villageId: 'VILL001',
        name: 'Test Village',
        constituencyId: constituency._id
      });
      console.log('✅ Created test village');
    }

    let ward = await Ward.findOne({ wardId: 'WARD001' });
    if (!ward) {
      ward = await Ward.create({
        wardId: 'WARD001',
        name: 'Test Ward',
        villageId: village._id,
        constituencyId: constituency._id
      });
      console.log('✅ Created test ward');
    }

    // Create test voters
    const testVoters = [
      {
        voterId: 'VOTER001',
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '1234567890',
        dob: new Date('1990-01-15'),
        address: {
          village: 'Test Village',
          taluka: 'Test Taluka',
          district: 'Test District'
        },
        wardId: ward._id,
        isVerified: true,
        isActive: true
      },
      {
        voterId: 'VOTER002',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '1234567891',
        dob: new Date('1985-05-20'),
        address: {
          village: 'Test Village',
          taluka: 'Test Taluka',
          district: 'Test District'
        },
        wardId: ward._id,
        isVerified: true,
        isActive: true
      },
      {
        voterId: 'VOTER003',
        name: 'Bob Johnson',
        email: 'bob.johnson@example.com',
        phone: '1234567892',
        dob: new Date('1992-12-10'),
        address: {
          village: 'Test Village',
          taluka: 'Test Taluka',
          district: 'Test District'
        },
        wardId: ward._id,
        isVerified: true,
        isActive: true
      }
    ];

    // Clear existing test voters
    await Voter.deleteMany({ voterId: { $in: ['VOTER001', 'VOTER002', 'VOTER003'] } });
    console.log('🧹 Cleared existing test voters');

    // Create new test voters
    for (const voterData of testVoters) {
      const voter = new Voter(voterData);
      await voter.save();
      console.log(`✅ Created voter: ${voterData.voterId} - ${voterData.name}`);
    }

    console.log('\n🎉 Test voters created successfully!');
    console.log('📋 Test Voter IDs:');
    console.log('   VOTER001 - John Doe');
    console.log('   VOTER002 - Jane Smith');
    console.log('   VOTER003 - Bob Johnson');
    console.log('\n⚠️  Note: These voters are verified and active, but you still need to provide biometric data (face/fingerprint) to login.');

  } catch (error) {
    console.error('❌ Error creating test voters:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createTestVoters();
