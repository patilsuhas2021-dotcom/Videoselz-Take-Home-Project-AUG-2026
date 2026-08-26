/**
 * Manual API test runner using standard Node.js fetch
 * Tests POST /api/events endpoint against live running server.
 */
async function runManualTests() {
  const BASE_URL = 'http://localhost:5000/api';
  console.log('====================================================');
  console.log('  Live API Manual Testing for POST /api/events      ');
  console.log('====================================================\n');

  // Test 1: Successful view event
  console.log('--- [Manual Test 1] Ingesting Valid View Event ---');
  const payload1 = { videoId: 1, eventType: 'view' };
  console.log('Request Payload:', JSON.stringify(payload1));
  const res1 = await fetch(`${BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload1)
  });
  const data1 = await res1.json();
  console.log(`Response Status: ${res1.status} ${res1.statusText}`);
  console.log('Response Body:', JSON.stringify(data1, null, 2));
  console.log('\n');

  // Test 2: Invalid event type
  console.log('--- [Manual Test 2] Ingesting Invalid Event Type ---');
  const payload2 = { videoId: 1, eventType: 'invalid_event_type' };
  console.log('Request Payload:', JSON.stringify(payload2));
  const res2 = await fetch(`${BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload2)
  });
  const data2 = await res2.json();
  console.log(`Response Status: ${res2.status} ${res2.statusText}`);
  console.log('Response Body:', JSON.stringify(data2, null, 2));
  console.log('\n');

  // Test 3: Nonexistent video
  console.log('--- [Manual Test 3] Ingesting Nonexistent Video ID ---');
  const payload3 = { videoId: 999999, eventType: 'view' };
  console.log('Request Payload:', JSON.stringify(payload3));
  const res3 = await fetch(`${BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload3)
  });
  const data3 = await res3.json();
  console.log(`Response Status: ${res3.status} ${res3.statusText}`);
  console.log('Response Body:', JSON.stringify(data3, null, 2));
  console.log('\n');

  // Test 4: Successful click event on video 8
  console.log('--- [Manual Test 4] Ingesting Valid Click Event on Video 8 ---');
  const payload4 = { videoId: 8, eventType: 'click' };
  console.log('Request Payload:', JSON.stringify(payload4));
  const res4 = await fetch(`${BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload4)
  });
  const data4 = await res4.json();
  console.log(`Response Status: ${res4.status} ${res4.statusText}`);
  console.log('Response Body:', JSON.stringify(data4, null, 2));
  console.log('\n====================================================');
}

runManualTests().catch(err => {
  console.error('Manual test execution error:', err.message);
});
