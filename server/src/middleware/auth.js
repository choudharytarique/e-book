const { env } = require('../config/env');
const { pool } = require('../config/db');
const { verifyJwt } = require('../utils/crypto');

function extractToken(req) {
  if (req.cookies && req.cookies.bookora_token) {
    return req.cookies.bookora_token;
  }
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function getSigningSecret() {
  return env.jwtSecret || 'dev_fallback_secret_change_in_env_32chars';
}

async function resolveUser(req) {
  const token = extractToken(req);
  if (!token) return null;
  const decoded = verifyJwt(token, getSigningSecret());
  if (!decoded || !decoded.sub) return null;

  const [rows] = await pool.query(
    'SELECT id, full_name, email, role, phone, avatar_url, bio, is_active, subscription_tier, created_at FROM users WHERE id = ? LIMIT 1',
    [decoded.sub]
  );
  if (!rows.length || !rows[0].is_active) return null;
  return rows[0];
}

async function requireAuth(req, res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

async function optionalAuth(req, _res, next) {
  try {
    req.user = await resolveUser(req);
    next();
  } catch {
    req.user = null;
    next();
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator privileges required.' });
  }
  next();
}

module.exports = { requireAuth, optionalAuth, requireAdmin, getSigningSecret };
