/**
 * Manual API test runner for GET /api/analytics/videos
 */
async function runManualAnalyticsTests() {
  const BASE_URL = 'http://localhost:5000/api';
  console.log('================================================================');
  console.log('  Live API Manual Testing for GET /api/analytics/videos        ');
  console.log('================================================================\n');

  // Test 1: Default analytics list (page=1, limit=10)
  console.log('--- [Manual Test 1] GET /api/analytics/videos (Default) ---');
  const res1 = await fetch(`${BASE_URL}/analytics/videos`);
  const data1 = await res1.json();
  console.log(`Status: ${res1.status} ${res1.statusText}`);
  console.log('Pagination:', JSON.stringify(data1.pagination));
  console.log('First Video Record:', JSON.stringify(data1.data[0], null, 2));
  const zeroEventVideo = data1.data.find(v => v.id === 8);
  console.log('Zero-Event Video (ID 8):', JSON.stringify(zeroEventVideo, null, 2));
  console.log('\n');

  // Test 2: Paginated Page 1 (limit=3)
  console.log('--- [Manual Test 2] GET /api/analytics/videos?page=1&limit=3 ---');
  const res2 = await fetch(`${BASE_URL}/analytics/videos?page=1&limit=3`);
  const data2 = await res2.json();
  console.log(`Status: ${res2.status} ${res2.statusText}`);
  console.log('Pagination:', JSON.stringify(data2.pagination));
  console.log('Video IDs on Page 1:', data2.data.map(v => ({ id: v.id, title: v.title })));
  console.log('\n');

  // Test 3: Paginated Page 2 (limit=3)
  console.log('--- [Manual Test 3] GET /api/analytics/videos?page=2&limit=3 ---');
  const res3 = await fetch(`${BASE_URL}/analytics/videos?page=2&limit=3`);
  const data3 = await res3.json();
  console.log(`Status: ${res3.status} ${res3.statusText}`);
  console.log('Pagination:', JSON.stringify(data3.pagination));
  console.log('Video IDs on Page 2:', data3.data.map(v => ({ id: v.id, title: v.title })));
  console.log('\n');

  // Test 4: Invalid page query parameter (page=abc)
  console.log('--- [Manual Test 4] GET /api/analytics/videos?page=abc&limit=10 ---');
  const res4 = await fetch(`${BASE_URL}/analytics/videos?page=abc&limit=10`);
  const data4 = await res4.json();
  console.log(`Status: ${res4.status} ${res4.statusText}`);
  console.log('Response Body:', JSON.stringify(data4, null, 2));
  console.log('\n');

  // Test 5: Excessive limit (limit=10000)
  console.log('--- [Manual Test 5] GET /api/analytics/videos?page=1&limit=10000 ---');
  const res5 = await fetch(`${BASE_URL}/analytics/videos?page=1&limit=10000`);
  const data5 = await res5.json();
  console.log(`Status: ${res5.status} ${res5.statusText}`);
  console.log('Response Body:', JSON.stringify(data5, null, 2));
  console.log('\n================================================================');
}

runManualAnalyticsTests().catch(err => {
  console.error('Manual test execution error:', err.message);
});
