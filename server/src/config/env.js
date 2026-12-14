const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bookora_db',
    ssl: process.env.DB_SSL === 'true',
    sslCa: process.env.DB_SSL_CA || '',
  },
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 24 * 7),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'BOOKORA <no-reply@bookora.app>',
  },
};

function validateEnv() {
  const warnings = [];
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    if (env.nodeEnv === 'production') {
      throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
    }
    warnings.push('JWT_SECRET is missing or short (<32 chars). Set a strong JWT_SECRET in server/.env.');
  }
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    warnings.push('RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not configured. Paid Razorpay checkouts will return configuration error until keys are set.');
  }
  return warnings;
}

module.exports = { env, validateEnv };
