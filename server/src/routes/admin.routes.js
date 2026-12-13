const express = require('express');
const { pool } = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { cleanString, slugify } = require('../middleware/sanitize');
const { uploadBookAssets } = require('../middleware/upload');
const { formatBookRow } = require('./books.routes');

const router = express.Router();

// Protect every admin route on the server
router.use(requireAuth, requireAdmin);

// Dashboard Statistics
router.get('/stats', async (_req, res, next) => {
  try {
    const [[revRow]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) AS total_revenue FROM orders WHERE status = 'paid'");
    const [[custRow]] = await pool.query("SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'");
    const [[bookRow]] = await pool.query('SELECT COUNT(*) AS total_books FROM books');
    const [[ordRow]] = await pool.query("SELECT COUNT(*) AS total_orders FROM orders WHERE status = 'paid'");

    const [recentOrders] = await pool.query(
      `SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at, u.full_name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 10`
    );

    const [bestSellers] = await pool.query(
      'SELECT id, title, author_name, price, discount_percent, is_free, sales_count, avg_rating FROM books ORDER BY sales_count DESC LIMIT 6'
    );

    res.json({
      stats: {
        totalRevenue: Number(revRow.total_revenue),
        totalCustomers: custRow.total_customers,
        totalBooks: bookRow.total_books,
        totalOrders: ordRow.total_orders,
      },
      recentOrders,
      bestSellers: bestSellers.map(formatBookRow),
    });
  } catch (err) {
    next(err);
  }
});

// List all books (including unpublished)
router.get('/books', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, c.name AS category_name
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       ORDER BY b.created_at DESC`
    );
    res.json({ books: rows.map(formatBookRow) });
  } catch (err) {
    next(err);
  }
});

// Add new eBook with PDF + Cover upload
router.post(
  '/books',
  uploadBookAssets.fields([
    { name: 'ebook', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const title = cleanString(req.body.title, 200);
      const authorName = cleanString(req.body.authorName, 140);
      const authorBio = cleanString(req.body.authorBio || '', 1000);
      const description = cleanString(req.body.description, 3000);
      const categoryId = req.body.categoryId ? Number(req.body.categoryId) : null;
      const isFree = req.body.isFree === 'true' || req.body.isFree === '1';
      const price = isFree ? 0 : Math.max(0, Number(req.body.price || 0));
      const discountPercent = Math.min(90, Math.max(0, Number(req.body.discountPercent || 0)));
      const pageCount = Math.max(1, Number(req.body.pageCount || 100));
      const allowDownload = req.body.allowDownload !== 'false' && req.body.allowDownload !== '0';
      const isFeatured = req.body.isFeatured === 'true' || req.body.isFeatured === '1';
      const isTrending = req.body.isTrending === 'true' || req.body.isTrending === '1';
      const isBestseller = req.body.isBestseller === 'true' || req.body.isBestseller === '1';
      const coverGradient = cleanString(req.body.coverGradient || 'from-violet-600 via-purple-700 to-cyan-500', 120);

      if (!title || !authorName || !description) {
        return res.status(400).json({ error: 'Title, author name, and description are required.' });
      }

      const ebookFile = req.files?.ebook?.[0];
      const coverFile = req.files?.cover?.[0];
      const filePath = ebookFile ? ebookFile.filename : cleanString(req.body.existingFilePath || 'bookora-starter-playbook.pdf', 255);
      const coverUrl = coverFile ? `/uploads/covers/${coverFile.filename}` : null;
      const slug = `${slugify(title)}-${Date.now().toString(36)}`;

      const [result] = await pool.query(
        `INSERT INTO books (
          title, slug, author_name, author_bio, category_id, description,
          price, discount_percent, is_free, format, file_path, cover_url, cover_gradient,
          page_count, allow_download, is_featured, is_trending, is_bestseller
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PDF', ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          title, slug, authorName, authorBio, categoryId, description,
          price, discountPercent, isFree ? 1 : 0, filePath, coverUrl, coverGradient,
          pageCount, allowDownload ? 1 : 0, isFeatured ? 1 : 0, isTrending ? 1 : 0, isBestseller ? 1 : 0,
        ]
      );

      res.status(201).json({ id: result.insertId, slug, message: 'eBook added successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

// Update eBook
router.put(
  '/books/:id',
  uploadBookAssets.fields([
    { name: 'ebook', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [existing] = await pool.query('SELECT * FROM books WHERE id = ? LIMIT 1', [id]);
      if (!existing.length) return res.status(404).json({ error: 'Book not found.' });

      const current = existing[0];
      const title = cleanString(req.body.title || current.title, 200);
      const authorName = cleanString(req.body.authorName || current.author_name, 140);
      const description = cleanString(req.body.description || current.description, 3000);
      const categoryId = req.body.categoryId !== undefined ? Number(req.body.categoryId) : current.category_id;
      const isFree = req.body.isFree !== undefined ? (req.body.isFree === 'true' || req.body.isFree === '1' || req.body.isFree === true) : Boolean(current.is_free);
      const price = isFree ? 0 : (req.body.price !== undefined ? Number(req.body.price) : Number(current.price));
      const discountPercent = req.body.discountPercent !== undefined ? Number(req.body.discountPercent) : current.discount_percent;
      const allowDownload = req.body.allowDownload !== undefined ? (req.body.allowDownload === 'true' || req.body.allowDownload === '1' || req.body.allowDownload === true) : Boolean(current.allow_download);
      const isFeatured = req.body.isFeatured !== undefined ? (req.body.isFeatured === 'true' || req.body.isFeatured === '1' || req.body.isFeatured === true) : Boolean(current.is_featured);
      const isTrending = req.body.isTrending !== undefined ? (req.body.isTrending === 'true' || req.body.isTrending === '1' || req.body.isTrending === true) : Boolean(current.is_trending);
      const isBestseller = req.body.isBestseller !== undefined ? (req.body.isBestseller === 'true' || req.body.isBestseller === '1' || req.body.isBestseller === true) : Boolean(current.is_bestseller);

      const filePath = req.files?.ebook?.[0]?.filename || current.file_path;
      const coverUrl = req.files?.cover?.[0] ? `/uploads/covers/${req.files.cover[0].filename}` : current.cover_url;

      await pool.query(
        `UPDATE books SET
          title = ?, author_name = ?, description = ?, category_id = ?,
          price = ?, discount_percent = ?, is_free = ?, file_path = ?, cover_url = ?,
          allow_download = ?, is_featured = ?, is_trending = ?, is_bestseller = ?
         WHERE id = ?`,
        [
          title, authorName, description, categoryId,
          price, discountPercent, isFree ? 1 : 0, filePath, coverUrl,
          allowDownload ? 1 : 0, isFeatured ? 1 : 0, isTrending ? 1 : 0, isBestseller ? 1 : 0,
          id,
        ]
      );

      res.json({ message: 'eBook updated successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/books/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM books WHERE id = ?', [id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Categories CRUD
router.post('/categories', async (req, res, next) => {
  try {
    const name = cleanString(req.body.name, 80);
    const description = cleanString(req.body.description || '', 255);
    const accentColor = cleanString(req.body.accentColor || '#9D4EDD', 20);
    if (!name) return res.status(400).json({ error: 'Category name is required.' });
    const slug = slugify(name);
    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description, accent_color) VALUES (?, ?, ?, ?)',
      [name, slug, description, accentColor]
    );
    res.status(201).json({ id: result.insertId, name, slug });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [Number(req.params.id)]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Coupons CRUD
router.get('/coupons', async (_req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({ coupons: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const code = cleanString(req.body.code, 40).toUpperCase();
    const discountType = req.body.discountType === 'flat' ? 'flat' : 'percent';
    const discountValue = Math.max(1, Number(req.body.discountValue || 10));
    const minOrderAmount = Math.max(0, Number(req.body.minOrderAmount || 0));
    if (!code) return res.status(400).json({ error: 'Coupon code is required.' });

    const [resIns] = await pool.query(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order_amount) VALUES (?, ?, ?, ?)',
      [code, discountType, discountValue, minOrderAmount]
    );
    res.status(201).json({ id: resIns.insertId, code });
  } catch (err) {
    next(err);
  }
});

router.put('/coupons/:id/toggle', async (req, res, next) => {
  try {
    await pool.query('UPDATE coupons SET is_active = NOT is_active WHERE id = ?', [Number(req.params.id)]);
    res.json({ updated: true });
  } catch (err) {
    next(err);
  }
});

// Customers management
router.get('/customers', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.phone, u.is_active, u.created_at,
              COUNT(DISTINCT o.id) AS order_count,
              COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.total_amount ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    res.json({ customers: rows });
  } catch (err) {
    next(err);
  }
});

router.put('/customers/:id/toggle', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id) return res.status(400).json({ error: 'Cannot suspend your own admin account.' });
    await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [id]);
    res.json({ updated: true });
  } catch (err) {
    next(err);
  }
});

// Orders & Payments
router.get('/orders', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email,
              p.razorpay_payment_id, p.gateway, p.status AS payment_status, p.failure_reason
       FROM orders o
       JOIN users u ON o.user_id = u.id
       LEFT JOIN payments p ON p.order_id = o.id
       ORDER BY o.created_at DESC
       LIMIT 100`
    );
    res.json({ orders: rows });
  } catch (err) {
    next(err);
  }
});

// Reviews moderation
router.get('/reviews', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, u.full_name AS reviewer_name, b.title AS book_title
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       JOIN books b ON r.book_id = b.id
       ORDER BY r.created_at DESC`
    );
    res.json({ reviews: rows });
  } catch (err) {
    next(err);
  }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ?', [Number(req.params.id)]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Broadcast Notification
router.post('/notifications', async (req, res, next) => {
  try {
    const title = cleanString(req.body.title, 160);
    const message = cleanString(req.body.message, 1000);
    const type = ['promo', 'order', 'system', 'release'].includes(req.body.type) ? req.body.type : 'promo';
    if (!title || !message) return res.status(400).json({ error: 'Title and message are required.' });

    await pool.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (NULL, ?, ?, ?)',
      [title, message, type]
    );
    res.status(201).json({ sent: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
