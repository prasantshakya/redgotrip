const axios = require('axios');

const API_URL = 'https://www.redgotrips.com/backend/api';

async function testAPI() {
    try {
        // Test public packages endpoint
        console.log('Testing public packages endpoint...');
        const packages = await axios.get(`${API_URL}/packages`);
        console.log('✅ Packages endpoint working');
        console.log(`Found ${packages.data.length} packages\n`);

        // Test admin login
        console.log('Testing admin login...');
        const login = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@redgotrip.com',
            password: 'admin123'
        });
        
        if (login.data.token) {
            console.log('✅ Login successful');
            console.log(`Welcome ${login.data.user.username} (${login.data.user.role})\n`);
            
            // Test protected route with token
            const config = {
                headers: { 'x-auth-token': login.data.token }
            };
            
            console.log('Testing protected admin dashboard...');
            const dashboard = await axios.get(`${API_URL}/admin/dashboard`, config);
            console.log('✅ Dashboard access successful');
            console.log('Dashboard stats:', dashboard.data);
        }
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testAPI();