const axios = require('axios');

// Test the specific API endpoint
const testLocationAPI = async () => {
  const baseURL = 'http://192.168.43.49:5000';
  const userId = 'voter1';
  
  console.log('🧪 Testing Enhanced Location API');
  console.log('================================');
  console.log(`📍 Testing endpoint: ${baseURL}/api/location/live/${userId}`);
  console.log('');

  try {
    // Test 1: Check if endpoint is accessible
    console.log('1️⃣ Testing API connectivity...');
    const response = await axios.get(`${baseURL}/api/location/live/${userId}`, {
      timeout: 10000
    });
    
    console.log('✅ API Response received');
    console.log('📊 Response Status:', response.status);
    console.log('📋 Response Data:', JSON.stringify(response.data, null, 2));
    
    if (response.data.success && response.data.data) {
      const location = response.data.data;
      console.log('');
      console.log('🎯 Location Details:');
      console.log(`   📍 Coordinates: ${location.location.lat}, ${location.location.lng}`);
      console.log(`   🎯 Accuracy: ${Math.round(location.location.accuracy)}m`);
      console.log(`   📡 Source: ${location.source}`);
      console.log(`   🏠 Address: ${location.address || 'N/A'}`);
      console.log(`   ⏰ Timestamp: ${new Date(location.timestamp).toLocaleString()}`);
      console.log(`   👤 User ID: ${location.userId}`);
      console.log(`   📱 Device ID: ${location.deviceId || 'N/A'}`);
      
      // Test accuracy color coding
      const accuracy = location.location.accuracy;
      let color = '🔴 Red (Poor)';
      if (accuracy <= 5) color = '🟢 Green (Excellent)';
      else if (accuracy <= 20) color = '🟡 Yellow (Good)';
      else if (accuracy <= 50) color = '🟠 Orange (Fair)';
      
      console.log(`   🎨 Accuracy Color: ${color}`);
      
    } else {
      console.log('⚠️ No location data found for this user');
    }
    
  } catch (error) {
    console.error('❌ API Test Failed:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || 'Unknown error'}`);
    } else if (error.request) {
      console.error('   Network Error: Could not reach the server');
      console.error('   Check if server is running on 192.168.43.49:5000');
    } else {
      console.error(`   Error: ${error.message}`);
    }
  }
};

// Test other location endpoints
const testAllLocationEndpoints = async () => {
  const baseURL = 'http://192.168.43.49:5000';
  const userId = 'voter1';
  
  console.log('');
  console.log('🔍 Testing All Location Endpoints');
  console.log('=================================');
  
  const endpoints = [
    { name: 'Live Location', url: `/api/location/live/${userId}` },
    { name: 'Location History', url: `/api/location/history/${userId}` },
    { name: 'Active Devices', url: '/api/location/devices' },
    { name: 'Location Test', url: '/api/location/test' }
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`\n📡 Testing ${endpoint.name}...`);
      const response = await axios.get(`${baseURL}${endpoint.url}`, {
        timeout: 5000
      });
      
      console.log(`✅ ${endpoint.name}: Success`);
      console.log(`   Status: ${response.status}`);
      if (response.data) {
        console.log(`   Data: ${JSON.stringify(response.data, null, 2)}`);
      }
      
    } catch (error) {
      console.log(`❌ ${endpoint.name}: Failed`);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Message: ${error.response.data?.message || 'Unknown error'}`);
      } else {
        console.log(`   Error: ${error.message}`);
      }
    }
  }
};

// Test OwnTracks endpoint
const testOwnTracksEndpoint = async () => {
  const baseURL = 'http://192.168.43.49:5000';
  
  console.log('');
  console.log('📱 Testing OwnTracks Endpoint');
  console.log('=============================');
  
  // Simulate OwnTracks data
  const ownTracksData = {
    _type: 'location',
    lat: 40.7128,
    lon: -74.0060,
    acc: 5,
    alt: 10,
    vel: 0,
    cog: 0,
    tst: Math.floor(Date.now() / 1000),
    batt: 85,
    t: 'p',
    conn: 'w',
    tid: 'test-phone-001'
  };
  
  try {
    console.log('📤 Sending OwnTracks test data...');
    const response = await axios.post(`${baseURL}/api/location/owntracks`, ownTracksData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ OwnTracks data sent successfully');
    console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ OwnTracks test failed:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || 'Unknown error'}`);
    } else {
      console.error(`   Error: ${error.message}`);
    }
  }
};

// Main test function
const runTests = async () => {
  console.log('🚀 Enhanced Location API Test Suite');
  console.log('====================================');
  console.log(`🌐 Server: http://192.168.43.49:5000`);
  console.log(`👤 User ID: voter1`);
  console.log(`⏰ Started: ${new Date().toLocaleString()}`);
  console.log('');
  
  await testLocationAPI();
  await testAllLocationEndpoints();
  await testOwnTracksEndpoint();
  
  console.log('');
  console.log('✅ Test Suite Complete');
  console.log('=====================');
  console.log('');
  console.log('🎯 Next Steps:');
  console.log('1. Start the client: cd client && npm start');
  console.log('2. Navigate to: http://localhost:3000/enhanced-tracking');
  console.log('3. Enter User ID: voter1');
  console.log('4. Click "Start Tracking"');
  console.log('5. Observe real-time accuracy display and movement trails');
};

// Run the tests
runTests().catch(error => {
  console.error('❌ Test execution failed:', error);
  process.exit(1);
});
