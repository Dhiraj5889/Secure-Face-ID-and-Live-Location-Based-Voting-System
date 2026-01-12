const axios = require('axios');

// Test server connection
const testServer = async () => {
  console.log('🔍 Testing Server Connection');
  console.log('============================');
  
  const endpoints = [
    'http://localhost:5000/api/location/test',
    'http://192.168.43.49:5000/api/location/test',
    'http://127.0.0.1:5000/api/location/test'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`\n📡 Testing: ${endpoint}`);
      const response = await axios.get(endpoint, { timeout: 5000 });
      console.log(`✅ Success: ${response.status}`);
      console.log(`📋 Data: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
      console.log(`❌ Failed: ${error.message}`);
    }
  }
};

testServer().catch(console.error);
