const Razorpay = require('razorpay');
const dotenv = require('dotenv');

dotenv.config();

const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

console.log('Testing local Razorpay credentials:');
console.log('RAZORPAY_KEY_ID:', keyId ? `${keyId.slice(0, 8)}...` : 'MISSING');
console.log('RAZORPAY_KEY_SECRET:', keySecret ? `${keySecret.slice(0, 4)}...` : 'MISSING');

if (!keyId || !keySecret) {
  console.error('Error: Credentials missing in .env file!');
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret
});

razorpay.orders.create({
  amount: 100, // ₹1
  currency: 'INR',
  receipt: 'test_receipt'
}).then(order => {
  console.log('\nSuccess! Created test order:', order.id);
  process.exit(0);
}).catch(err => {
  console.error('\nFailed to create order. Razorpay error:');
  console.error(err);
  process.exit(1);
});
