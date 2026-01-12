const mongoose = require('mongoose');
const path = require('path');
const Admin = require('../models/Admin');

// Load .env from server directory
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const checkAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting';
    console.log('🔌 Connecting to MongoDB...');
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB\n');

    // Check all admins
    const admins = await Admin.find({});
    
    if (admins.length === 0) {
      console.log('❌ No admin accounts found in database!');
      console.log('💡 Run: node scripts/createAdmin.js to create an admin account\n');
    } else {
      console.log(`📊 Found ${admins.length} admin account(s):\n`);
      
      admins.forEach((admin, index) => {
        console.log(`--- Admin ${index + 1} ---`);
        console.log('   Username:', admin.username);
        console.log('   Admin ID:', admin.adminId);
        console.log('   Email:', admin.email);
        console.log('   Role:', admin.role);
        console.log('   Is Active:', admin.isActive);
        console.log('   Is Locked:', admin.isLocked);
        console.log('   Login Attempts:', admin.loginAttempts);
        if (admin.lockUntil && admin.lockUntil > Date.now()) {
          const minutesLeft = Math.ceil((admin.lockUntil - Date.now()) / 60000);
          console.log('   ⚠️  Locked for', minutesLeft, 'more minutes');
        }
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ Error checking admin:', error.message);
    console.error('   Full error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

checkAdmin();
