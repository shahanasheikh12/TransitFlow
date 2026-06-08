const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

// Helper function to make requests
function makeRequest(path, method, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}${path}`;
    const urlObj = new URL(url);
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = data ? JSON.parse(data) : {};
        } catch (e) {
          parsed = { text: data };
        }
        resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed });
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting API Integration Tests ---');
  let cookieHeader = '';

  try {
    // 1. Test Admin Login
    console.log('\nTest 1: Admin Login...');
    const loginRes = await makeRequest('/api/login', 'POST', {
      username: 'Admin',
      password: 'admin123',
      role: 'admin'
    });
    
    if (loginRes.statusCode !== 200 || !loginRes.body.success) {
      throw new Error(`Admin login failed: ${JSON.stringify(loginRes.body)}`);
    }
    console.log('✅ Admin Login Passed.');

    // Save session cookie
    const setCookie = loginRes.headers['set-cookie'];
    if (setCookie) {
      cookieHeader = setCookie[0].split(';')[0];
    }
    const authHeader = { 'Cookie': cookieHeader };

    // 2. Test Fetch Routes
    console.log('\nTest 2: Fetch Routes...');
    const routesRes = await makeRequest('/api/routes', 'GET');
    if (routesRes.statusCode !== 200 || !Array.isArray(routesRes.body)) {
      throw new Error(`Fetch routes failed: ${JSON.stringify(routesRes.body)}`);
    }
    console.log(`✅ Fetch Routes Passed. Found ${routesRes.body.length} routes.`);

    // 3. Test Create Route
    console.log('\nTest 3: Create Route...');
    const createRouteRes = await makeRequest('/api/routes', 'POST', {
      route_name: 'Test Route',
      start_location: 'Test Start',
      end_location: 'Test End'
    }, authHeader);
    
    if (createRouteRes.statusCode !== 201 || !createRouteRes.body.id) {
      throw new Error(`Create route failed: ${JSON.stringify(createRouteRes.body)}`);
    }
    const newRouteId = createRouteRes.body.id;
    console.log(`✅ Create Route Passed. New Route ID: ${newRouteId}`);

    // 4. Test Fetch Drivers
    console.log('\nTest 4: Fetch Drivers...');
    const driversRes = await makeRequest('/api/drivers', 'GET');
    if (driversRes.statusCode !== 200 || !Array.isArray(driversRes.body)) {
      throw new Error(`Fetch drivers failed: ${JSON.stringify(driversRes.body)}`);
    }
    console.log(`✅ Fetch Drivers Passed. Found ${driversRes.body.length} drivers.`);

    // 5. Test Driver Login
    console.log('\nTest 5: Driver Login...');
    const drLoginRes = await makeRequest('/api/login', 'POST', {
      username: '123-456-7890', // Michael Scott
      password: 'driver123',
      role: 'driver'
    });
    if (drLoginRes.statusCode !== 200 || !drLoginRes.body.success) {
      throw new Error(`Driver login failed: ${JSON.stringify(drLoginRes.body)}`);
    }
    console.log('✅ Driver Login Passed.');

    const drCookie = drLoginRes.headers['set-cookie'][0].split(';')[0];
    const drAuthHeader = { 'Cookie': drCookie };

    // Clean up any leftover active trip for this driver to ensure clean state
    await makeRequest('/api/trip/end', 'POST', { simulatedArrivalPunctuality: 'late' }, drAuthHeader);

    // 6. Test Active Trip Check (Should be inactive)
    console.log('\nTest 6: Active Trip Check (Initial)...');
    const activeCheckRes = await makeRequest('/api/trip/active', 'GET', null, drAuthHeader);
    if (activeCheckRes.statusCode !== 200 || activeCheckRes.body.active) {
      throw new Error(`Active trip check failed: ${JSON.stringify(activeCheckRes.body)}`);
    }
    console.log('✅ Active Trip Check Passed (No active trip).');

    // 7. Test Start Active Trip (On-Time)
    console.log('\nTest 7: Start Active Trip...');
    const startTripRes = await makeRequest('/api/trip/start', 'POST', {
      timetableId: 1,
      simulatedPunctuality: 'on-time'
    }, drAuthHeader);
    if (startTripRes.statusCode !== 200 || !startTripRes.body.success) {
      throw new Error(`Start trip failed: ${JSON.stringify(startTripRes.body)}`);
    }
    console.log('✅ Start Trip Passed.');

    // 8. Test GPS Tracking Update
    console.log('\nTest 8: Push Coordinates...');
    const gpsRes = await makeRequest('/api/tracking/update', 'POST', {
      latitude: 40.7580,
      longitude: -73.9855
    }, drAuthHeader);
    if (gpsRes.statusCode !== 200 || !gpsRes.body.success) {
      throw new Error(`GPS update failed: ${JSON.stringify(gpsRes.body)}`);
    }
    console.log('✅ Push Coordinates Passed.');

    // 9. Test Checkpoint Progress with delay penalty
    console.log('\nTest 9: Cross Checkpoint (with delay)...');
    const cpRes = await makeRequest('/api/trip/checkpoint', 'POST', {
      stopIndex: 1,
      simulatedDelay: 15 // >10 mins, should apply penalty
    }, drAuthHeader);
    if (cpRes.statusCode !== 200 || !cpRes.body.success) {
      throw new Error(`Checkpoint update failed: ${JSON.stringify(cpRes.body)}`);
    }
    console.log(`✅ Checkpoint Passed. Penalty applied: ${cpRes.body.penaltyApplied}`);

    // 10. Test End Active Trip
    console.log('\nTest 10: End Active Trip...');
    const endRes = await makeRequest('/api/trip/end', 'POST', {
      simulatedArrivalPunctuality: 'on-time'
    }, drAuthHeader);
    if (endRes.statusCode !== 200 || !endRes.body.success) {
      throw new Error(`End trip failed: ${JSON.stringify(endRes.body)}`);
    }
    console.log(`✅ End Trip Passed. Summary: ${JSON.stringify(endRes.body.summary)}`);

    // Cleanup: Delete Route
    console.log('\nCleanup: Delete Test Route...');
    const delRouteRes = await makeRequest(`/api/routes/${newRouteId}`, 'DELETE', null, authHeader);
    if (delRouteRes.statusCode !== 200) {
      throw new Error(`Delete route cleanup failed: ${JSON.stringify(delRouteRes.body)}`);
    }
    console.log('✅ Cleanup Passed.');

    console.log('\n🎉 ALL 10 TESTS PASSED SUCCESSFULLY! The application is fully functional.');

  } catch (error) {
    console.error('\n❌ Test Suite Failed:', error.message);
    process.exit(1);
  }
}

runTests();
