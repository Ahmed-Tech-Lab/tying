// Quick test script to POST a sample appointment to the send-appointment function endpoint.
// Run this while your dev server / Netlify dev is running on port 8888: node test_send_appointment.js

const fetch = require('node-fetch');

const BODY = {
  Name: 'Test Patient',
  Phone: '1234567890',
  Doctor: 'Dr. Tester',
  Price: '100.00',
  Date: new Date().toLocaleString(),
};

(async () => {
  try {
    const resp = await fetch('http://localhost:8888/.netlify/functions/send-appointment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(BODY),
    });
    const text = await resp.text();
    console.log('Status:', resp.status);
    console.log('Body:', text);
  } catch (err) {
    console.error('Request failed', err);
  }
})();
