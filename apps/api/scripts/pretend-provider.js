// TEST ONLY: plays the payment provider
const { createHmac } = require('node:crypto');
const { resolve } = require('node:path');

process.loadEnvFile(resolve(__dirname, '../../../.env'));

const [providerRef, amountMinor, status = 'SUCCEEDED'] = process.argv.slice(2);
const body = JSON.stringify({ providerRef, amountMinor: Number(amountMinor), status });
const signature = createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET)
  .update(body)
  .digest('hex');

fetch('http://localhost:3001/payments/test-webhook', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-test-signature': signature },
  body,
}).then(async (res) => console.log(res.status, await res.text()));
