const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');

const { env, validateEnv } = require('./config/env');
const { testConnection } = require('./config/db');
const { sanitizeBody } = require('./middleware/sanitize');
const { createRateLimiter } = require('./middleware/rateLimit');
const { COVER_DIR } = require('./middleware/upload');

const authRoutes = require('./routes/auth.routes');
const { router: booksRoutes } = require('./routes/books.routes');
const categoriesRoutes = require('./routes/categories.routes');
const { router: cartRoutes } = require('./routes/cart.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const ordersRoutes = require('./routes/orders.routes');
const libraryRoutes = require('./routes/library.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const supportRoutes = require('./routes/support.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Security & middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: env.clientUrl.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(sanitizeBody);
app.use('/api', createRateLimiter({ windowMs: 60_000, max: 180 }));

// Public cover images ONLY (paid eBooks in storage/ebooks are NEVER exposed statically)
app.use('/uploads/covers', express.static(COVER_DIR));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.json({ status: 'ok', service: 'BOOKORA API', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', service: 'BOOKORA API', database: err.message });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', booksRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve BOOKORA React frontend
const CLIENT_DIST = path.join(__dirname, '../../client/dist');

app.use(express.static(CLIENT_DIST));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

// Serve BOOKORA frontend
const CLIENT_DIST = path.join(__dirname, '../../client/dist');
app.use(express.static(CLIENT_DIST));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});
// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[BOOKORA Error]', err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Uploaded file exceeds the 50 MB limit.' });
  }
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected server error occurred.',
  });
});

if (require.main === module) {
  const warnings = validateEnv();
  warnings.forEach((w) => console.warn(`[BOOKORA Config Warning] ${w}`));

  app.listen(env.port, () => {
    console.log(`BOOKORA API running on http://localhost:${env.port}`);
  });
}

module.exports = app;


