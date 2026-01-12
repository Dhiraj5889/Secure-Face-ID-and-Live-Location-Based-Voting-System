#!/usr/bin/env node

/**
 * Test script for Live Location Tracking System
 * 
 * This script demonstrates how to test the live location tracking system
 * by sending sample location data to the OwnTracks endpoint.
 */

const axios = require('axios');

const SERVER_URL = 'http://localhost:5000';
const API_ENDPOINT = `${SERVER_URL}/api/location/owntracks`;

// Sample location data (Pune, Maharashtra, India)
const sampleLocations = [
  {
    _type: 'location',
    lat: 17.6530276,
    lon: 75.2849094,
    acc: 300,
    tst: Math.floor(Date.now() / 1000),
    deviceId: 'voter1',
    userId: 'voter001',
    topic: 'owntracks/voter/voter001'
  },
  {
    _type: 'location',
    lat: 17.6531000,
    lon: 75.2850000,
    acc: 250,
    tst: Math.floor(Date.now() / 1000),
    deviceId: 'voter2',
    userId: 'voter002',
    topic: 'owntracks/voter/voter002'
  },
  {
    _type: 'location',
    lat: 17.6532000,
    lon: 75.2851000,
    acc: 200,
    tst: Math.floor(Date.now() / 1000),
    deviceId: 'voter3',
    userId: 'voter003',
    topic: 'owntracks/voter/voter003'
  }
];

// Test non-location message (should be ignored)
const nonLocationMessage = {
  _type: 'status',
  battery: 85,
  tst: Math.floor(Date.now() / 1000)
};

async function testLocationEndpoint() {
  console.log('🧪 Testing Live Location Tracking System\n');
  
  try {
    // Test 1: Send sample location data
    console.log('📍 Test 1: Sending sample location data...');
    for (let i = 0; i < sampleLocations.length; i++) {
      const location = sampleLocations[i];
      console.log(`   Sending location ${i + 1}: ${location.lat}, ${location.lon} (${location.acc}m accuracy)`);
      
      const response = await axios.post(API_ENDPOINT, location, {
        headers: {
          'Content-Type': 'application/json',
          'X-OwnTracks-User': location.userId,
          'X-OwnTracks-Device': location.deviceId
        }
      });
      
      console.log(`   ✅ Response: ${response.data.message}`);
      console.log(`   📍 Address: ${response.data.data?.address || 'Not available'}\n`);
      
      // Wait 2 seconds between requests
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // Test 2: Send non-location message (should be ignored)
    console.log('⚠️  Test 2: Sending non-location message...');
    const response2 = await axios.post(API_ENDPOINT, nonLocationMessage);
    console.log(`   Response: ${response2.data.message}\n`);
    
    // Test 3: Get latest location
    console.log('🔍 Test 3: Getting latest location...');
    const latestResponse = await axios.get(`${SERVER_URL}/api/location/latest`);
    console.log('   ✅ Latest location data:');
    console.log(`   📍 Coordinates: ${latestResponse.data.data.lat}, ${latestResponse.data.data.lon}`);
    console.log(`   🎯 Accuracy: ~${Math.round(latestResponse.data.data.acc)}m`);
    console.log(`   🏠 Address: ${latestResponse.data.data.address}`);
    console.log(`   👤 User: ${latestResponse.data.data.userId}`);
    console.log(`   📱 Device: ${latestResponse.data.data.deviceId}`);
    console.log(`   🕒 Timestamp: ${new Date(latestResponse.data.data.timestamp).toLocaleString()}\n`);
    
    console.log('🎉 All tests completed successfully!');
    console.log('\n📋 Next Steps:');
    console.log('1. Open your voting system website');
    console.log('2. Navigate to /dashboard or /admin');
    console.log('3. Look for the "📍 Live Location" section');
    console.log('4. The component should display the latest location data');
    console.log('5. It will automatically update every 5 seconds');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Response status:', error.response.status);
      console.error('   Response data:', error.response.data);
    }
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testLocationEndpoint();
}

module.exports = { testLocationEndpoint, sampleLocations };
