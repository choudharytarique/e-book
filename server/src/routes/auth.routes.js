const express = require('express');
const { pool } = require('../config/db');
const { env } = require('../config/env');
const { hashPassword, verifyPassword, signJwt, generateSecureToken, sha256 } = require('../utils/crypto');
const { sendEmail } = require('../utils/email');
const { cleanString, isValidEmail } = require('../middleware/sanitize');
const { requireAuth, getSigningSecret } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: 30, message: 'Too many authentication attempts. Please wait 15 minutes.' });

function setAuthCookie(res, token) {
  res.cookie('bookora_token', token, {
    httpOnly: true,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    secure: env.cookieSecure,
    maxAge: env.jwtExpiresInSeconds * 1000,
    path: '/',
  });
}

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const fullName = cleanString(req.body.fullName, 120);
    const email = cleanString(req.body.email, 190).toLowerCase();
    const password = String(req.body.password || '');
    const phone = cleanString(req.body.phone || '', 20) || null;

    if (fullName.length < 2) return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) return res.status(409).json({ error: 'An account with this email already exists.' });

    const passwordHash = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, passwordHash, 'customer', phone]
    );

    const user = {
      id: result.insertId,
      full_name: fullName,
      email,
      role: 'customer',
      phone,
      subscription_tier: 'free',
    };

    const token = signJwt({ sub: user.id, role: user.role }, getSigningSecret(), env.jwtExpiresInSeconds);
    setAuthCookie(res, token);

    await pool.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [user.id, 'Welcome to BOOKORA!', 'Your digital library is ready. Explore free & premium eBooks anytime.', 'system']
    );

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const email = cleanString(req.body.email, 190).toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, password_hash, role, phone, avatar_url, bio, is_active, subscription_tier FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const found = rows[0];
    if (!found.is_active) {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    }

    const valid = await verifyPassword(password, found.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password_hash: _removed, ...user } = found;
    const token = signJwt({ sub: user.id, role: user.role }, getSigningSecret(), env.jwtExpiresInSeconds);
    setAuthCookie(res, token);

    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('bookora_token', { path: '/' });
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const fullName = cleanString(req.body.fullName, 120);
    const phone = cleanString(req.body.phone || '', 20) || null;
    const bio = cleanString(req.body.bio || '', 600) || null;

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }

    await pool.query(
      'UPDATE users SET full_name = ?, phone = ?, bio = ? WHERE id = ?',
      [fullName, phone, bio, req.user.id]
    );

    const [updated] = await pool.query(
      'SELECT id, full_name, email, role, phone, avatar_url, bio, is_active, subscription_tier, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({ user: updated[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/change-password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const valid = await verifyPassword(currentPassword, rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', authLimiter, async (req, res, next) => {
  try {
    const email = cleanString(req.body.email, 190).toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const [rows] = await pool.query('SELECT id, full_name FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length) {
      const rawToken = generateSecureToken(24);
      const tokenHash = sha256(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await pool.query(
        'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
        [rows[0].id, tokenHash, expiresAt]
      );

      const resetUrl = `${env.clientUrl}/auth?mode=reset&token=${rawToken}`;
      await sendEmail({
        to: email,
        subject: 'BOOKORA Password Reset',
        text: `Hi ${rows[0].full_name},\n\nReset your BOOKORA password using this link (valid for 30 minutes):\n${resetUrl}\n\nReset Token: ${rawToken}`,
        html: `<p>Hi ${rows[0].full_name},</p><p>Reset your BOOKORA password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    }

    // Always return generic message to prevent email enumeration
    res.json({ message: 'If an account exists for this email, a password reset link has been sent.' });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', authLimiter, async (req, res, next) => {
  try {
    const token = cleanString(req.body.token, 128);
    const newPassword = String(req.body.newPassword || '');
    if (!token || newPassword.length < 8) {
      return res.status(400).json({ error: 'Valid reset token and a new password (min 8 chars) are required.' });
    }

    const tokenHash = sha256(token);
    const [rows] = await pool.query(
      'SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ? LIMIT 1',
      [tokenHash]
    );

    if (!rows.length || rows[0].used_at || new Date(rows[0].expires_at) < new Date()) {
      return res.status(400).json({ error: 'Reset token is invalid or has expired.' });
    }

    const newHash = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, rows[0].user_id]);
    await pool.query('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [rows[0].id]);

    res.json({ message: 'Password reset successful. You can now sign in.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
