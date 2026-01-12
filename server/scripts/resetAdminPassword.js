const mongoose = require('mongoose');
const path = require('path');
const Admin = require('../models/Admin');

// Load .env from server directory
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const resetAdminPassword = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting';
    console.log('🔌 Connecting to MongoDB...');
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB\n');

    // Find admin
    const admin = await Admin.findOne({ username: 'admin' });
    
    if (!admin) {
      console.log('❌ Admin account not found!');
      console.log('💡 Run: node scripts/createAdmin.js to create an admin account\n');
      return;
    }

    console.log('📋 Current Admin Details:');
    console.log('   Username:', admin.username);
    console.log('   Admin ID:', admin.adminId);
    console.log('   Email:', admin.email);
    console.log('   Is Active:', admin.isActive);
    console.log('   Is Locked:', admin.isLocked);
    console.log('   Login Attempts:', admin.loginAttempts);
    console.log('');

    // Reset password to default
    const newPassword = 'admin123';
    admin.password = newPassword; // Will be hashed by pre-save hook
    admin.loginAttempts = 0;
    admin.lockUntil = undefined;
    admin.isActive = true;
    
    await admin.save();
    
    console.log('✅ Admin password reset successfully!');
    console.log('\n📋 New Login Credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('\n⚠️  IMPORTANT: Change this password after first login!');

  } catch (error) {
    console.error('❌ Error resetting admin password:', error.message);
    console.error('   Full error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

resetAdminPassword();
