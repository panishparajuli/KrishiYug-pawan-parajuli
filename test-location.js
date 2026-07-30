// Simple test script to check location detection
const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testLocationService() {
    try {
        console.log('Testing location service...');
        
        // Test 1: Check if location service is available
        console.log('\n1. Testing location service availability...');
        const testResponse = await axios.get(`${API_URL}/location/test`);
        console.log('✅ Location service test:', testResponse.data);
        
        // Test 2: Test reverse geocoding with Kathmandu coordinates
        console.log('\n2. Testing reverse geocoding...');
        const kathmandu = { lat: 27.7172, lng: 85.3240 };
        const geocodeResponse = await axios.post(`${API_URL}/location/reverse-geocode`, kathmandu);
        console.log('✅ Reverse geocoding result:', geocodeResponse.data);
        
        // Test 3: Test with different coordinates (Pokhara)
        console.log('\n3. Testing with Pokhara coordinates...');
        const pokhara = { lat: 28.2096, lng: 83.9856 };
        const pokharaResponse = await axios.post(`${API_URL}/location/reverse-geocode`, pokhara);
        console.log('✅ Pokhara geocoding result:', pokharaResponse.data);
        
    } catch (error) {
        console.error('❌ Error testing location service:');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.response?.data?.message || error.message);
        console.error('Full error:', error.response?.data);
    }
}

testLocationService();