const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const {
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt,
  verifyRazorpaySignature,
} = require('../src/utils/crypto');
const { cleanString, isValidEmail, slugify } = require('../src/middleware/sanitize');

test('Password hashing and verification with scrypt', async () => {
  const hash = await hashPassword('Bookora@2026!');
  assert.ok(hash.includes(':'));
  assert.equal(await verifyPassword('Bookora@2026!', hash), true);
  assert.equal(await verifyPassword('WrongPassword', hash), false);
});

test('JWT signing, verification, and tamper rejection', () => {
  const secret = 'super_secret_test_key_at_least_32_characters';
  const token = signJwt({ sub: 42, role: 'customer' }, secret, 3600);
  const decoded = verifyJwt(token, secret);
  assert.equal(decoded.sub, 42);
  assert.equal(decoded.role, 'customer');

  const tampered = token.slice(0, -4) + 'AAAA';
  assert.equal(verifyJwt(tampered, secret), null);
  assert.equal(verifyJwt(token, 'wrong_secret_key_that_should_fail_32c'), null);
});

test('Razorpay HMAC-SHA256 payment signature verification', () => {
  const keySecret = 'rzp_test_secret_123456';
  const orderId = 'order_P9xAbCdEf123';
  const paymentId = 'pay_P9xXyZ987654';
  const validSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig,
      keySecret,
    }),
    true
  );

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: 'forged_signature',
      keySecret,
    }),
    false
  );
});

test('Input sanitization and validation helpers', () => {
  assert.equal(cleanString('  <script>Hello</script>  '), 'scriptHello/script');
  assert.equal(isValidEmail('reader@bookora.app'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(slugify('Neon Minds: Designing for 2030!'), 'neon-minds-designing-for-2030');
});

test('Generated sample PDFs exist and have valid %PDF header', () => {
  const ebookDir = path.resolve(__dirname, '../storage/ebooks');
  const files = fs.readdirSync(ebookDir).filter((f) => f.endsWith('.pdf'));
  assert.ok(files.length >= 8, `Expected at least 8 sample PDFs, found ${files.length}`);
  const header = fs.readFileSync(path.join(ebookDir, files[0])).subarray(0, 5).toString('utf8');
  assert.equal(header, '%PDF-');
});
