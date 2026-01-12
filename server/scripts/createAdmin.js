const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const Admin = require('../models/Admin');

// Load .env from server directory
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const createAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure_voting';
    console.log('🔌 Connecting to MongoDB:', mongoUri.replace(/\/\/.*@/, '//***@')); // Hide credentials
    
    // Connect to MongoDB
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Admin account already exists!');
      console.log('📋 Existing Admin Details:');
      console.log('   Username: admin');
      console.log('   Admin ID:', existingAdmin.adminId);
      console.log('   Email:', existingAdmin.email);
      console.log('   Role:', existingAdmin.role);
      console.log('   Is Active:', existingAdmin.isActive);
      console.log('   Is Locked:', existingAdmin.isLocked);
      console.log('   Login Attempts:', existingAdmin.loginAttempts);
      
      if (existingAdmin.isLocked) {
        console.log('🔓 Unlocking admin account...');
        existingAdmin.lockUntil = undefined;
        existingAdmin.loginAttempts = 0;
        await existingAdmin.save();
        console.log('✅ Admin account unlocked');
      }
      
      console.log('\n💡 To reset password, delete the admin and run this script again:');
      console.log('   Or use MongoDB: db.admins.deleteOne({ username: "admin" })');
      console.log('\n📋 Try logging in with:');
      console.log('   Username: admin');
      console.log('   Password: (your current password)');
    } else {
      // Create new admin with plain password (will be hashed by pre-save hook)
      const admin = new Admin({
        adminId: 'ADMIN001',
        username: 'admin',
        email: 'admin@securevoting.com',
        password: 'admin123', // Plain password - will be hashed automatically
        role: 'super_admin',
        permissions: [
          'create_election',
          'manage_voters', 
          'view_results',
          'audit_votes',
          'manage_candidates'
        ],
        isActive: true,
        loginAttempts: 0
      });

      await admin.save();
      console.log('✅ Admin account created successfully!');
      console.log('\n📋 Login Credentials:');
      console.log('   Username: admin');
      console.log('   Password: admin123');
      console.log('   Email: admin@securevoting.com');
      console.log('\n⚠️  IMPORTANT: Change these credentials after first login!');
    }

  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    if (error.code === 11000) {
      console.error('   Duplicate key error - admin may already exist with different field');
    }
    console.error('   Full error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

createAdmin();
