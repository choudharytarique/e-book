const express = require('express');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const { cleanString } = require('../middleware/sanitize');
const { EBOOK_DIR } = require('../middleware/upload');

const router = express.Router();

function formatBookRow(row) {
  const price = Number(row.price);
  const discount = Number(row.discount_percent || 0);
  const finalPrice = row.is_free ? 0 : Math.max(0, Number((price * (1 - discount / 100)).toFixed(2)));
  return {
    ...row,
    price,
    discount_percent: discount,
    final_price: finalPrice,
    is_free: Boolean(row.is_free),
    allow_download: Boolean(row.allow_download),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_bestseller: Boolean(row.is_bestseller),
    avg_rating: Number(row.avg_rating || 0),
  };
}

router.get('/home', optionalAuth, async (_req, res, next) => {
  try {
    const baseSelect = `
      SELECT b.*, c.name AS category_name, c.slug AS category_slug, c.accent_color
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.is_published = 1
    `;

    const [featured] = await pool.query(`${baseSelect} AND b.is_featured = 1 ORDER BY b.created_at DESC LIMIT 8`);
    const [bestsellers] = await pool.query(`${baseSelect} AND b.is_bestseller = 1 ORDER BY b.sales_count DESC LIMIT 8`);
    const [trending] = await pool.query(`${baseSelect} AND b.is_trending = 1 ORDER BY b.avg_rating DESC LIMIT 8`);
    const [recent] = await pool.query(`${baseSelect} ORDER BY b.created_at DESC LIMIT 8`);
    const [discounts] = await pool.query(`${baseSelect} AND b.discount_percent > 0 AND b.is_free = 0 ORDER BY b.discount_percent DESC LIMIT 8`);
    const [categories] = await pool.query(`
      SELECT c.*, COUNT(b.id) AS book_count
      FROM categories c
      LEFT JOIN books b ON b.category_id = c.id AND b.is_published = 1
      GROUP BY c.id
      ORDER BY c.id ASC
    `);
    const [authors] = await pool.query(`
      SELECT author_name, MAX(author_bio) AS author_bio, COUNT(*) AS book_count, SUM(sales_count) AS total_sales
      FROM books WHERE is_published = 1
      GROUP BY author_name
      ORDER BY total_sales DESC
      LIMIT 6
    `);

    res.json({
      featured: featured.map(formatBookRow),
      bestsellers: bestsellers.map(formatBookRow),
      trending: trending.map(formatBookRow),
      recent: recent.map(formatBookRow),
      discounts: discounts.map(formatBookRow),
      categories,
      authors,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const q = cleanString(req.query.q || '', 120);
    const category = cleanString(req.query.category || '', 100);
    const priceType = cleanString(req.query.priceType || '', 20); // 'free' | 'paid'
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
    const minRating = req.query.minRating ? Number(req.query.minRating) : null;
    const sort = cleanString(req.query.sort || 'popular', 30);
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(40, Math.max(1, Number(req.query.limit || 20)));
    const offset = (page - 1) * limit;

    const where = ['b.is_published = 1'];
    const params = [];

    if (q) {
      where.push('(b.title LIKE ? OR b.author_name LIKE ? OR b.description LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category) {
      where.push('(c.slug = ? OR c.id = ?)');
      params.push(category, category);
    }
    if (priceType === 'free') {
      where.push('b.is_free = 1');
    } else if (priceType === 'paid') {
      where.push('b.is_free = 0');
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      where.push('(b.price * (1 - b.discount_percent / 100)) <= ?');
      params.push(maxPrice);
    }
    if (minRating !== null && !Number.isNaN(minRating)) {
      where.push('b.avg_rating >= ?');
      params.push(minRating);
    }

    let orderBy = 'b.sales_count DESC';
    if (sort === 'rating') orderBy = 'b.avg_rating DESC, b.review_count DESC';
    else if (sort === 'newest') orderBy = 'b.created_at DESC';
    else if (sort === 'price_asc') orderBy = '(b.price * (1 - b.discount_percent / 100)) ASC';
    else if (sort === 'price_desc') orderBy = '(b.price * (1 - b.discount_percent / 100)) DESC';

    const whereSql = where.join(' AND ');
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM books b LEFT JOIN categories c ON b.category_id = c.id WHERE ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT b.*, c.name AS category_name, c.slug AS category_slug, c.accent_color
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      books: rows.map(formatBookRow),
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:idOrSlug', optionalAuth, async (req, res, next) => {
  try {
    const key = cleanString(req.params.idOrSlug, 220);
    const [rows] = await pool.query(
      `SELECT b.*, c.name AS category_name, c.slug AS category_slug, c.accent_color
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE (b.id = ? OR b.slug = ?) AND b.is_published = 1
       LIMIT 1`,
      [key, key]
    );

    if (!rows.length) return res.status(404).json({ error: 'eBook not found.' });

    const book = formatBookRow(rows[0]);
    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.full_name AS reviewer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.book_id = ? AND r.is_approved = 1
       ORDER BY r.created_at DESC`,
      [book.id]
    );

    let isOwned = false;
    if (req.user) {
      const [lib] = await pool.query(
        'SELECT id FROM library WHERE user_id = ? AND book_id = ? LIMIT 1',
        [req.user.id, book.id]
      );
      isOwned = lib.length > 0;
    }

    const [related] = await pool.query(
      `SELECT b.*, c.name AS category_name, c.slug AS category_slug, c.accent_color
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.is_published = 1 AND b.id != ? AND b.category_id = ?
       LIMIT 4`,
      [book.id, book.category_id]
    );

    res.json({
      book,
      reviews,
      isOwned,
      related: related.map(formatBookRow),
    });
  } catch (err) {
    next(err);
  }
});

// Public free preview stream (returns sample/preview PDF without exposing full paid file path)
router.get('/:id/preview', async (req, res, next) => {
  try {
    const bookId = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, title, file_path, is_free, preview_pages FROM books WHERE id = ? AND is_published = 1 LIMIT 1',
      [bookId]
    );
    if (!rows.length) return res.status(404).json({ error: 'eBook not found.' });

    const safeName = path.basename(rows[0].file_path);
    const fullPath = path.join(EBOOK_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'Preview PDF not yet uploaded on server.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.setHeader('X-Preview-Limit', String(rows[0].preview_pages || 3));
    fs.createReadStream(fullPath).pipe(res);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/reviews', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.id);
    const rating = Math.min(5, Math.max(1, Number(req.body.rating || 5)));
    const comment = cleanString(req.body.comment, 1000);
    if (comment.length < 3) {
      return res.status(400).json({ error: 'Please write a short review (at least 3 characters).' });
    }

    await pool.query(
      `INSERT INTO reviews (user_id, book_id, rating, comment)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)`,
      [req.user.id, bookId, rating, comment]
    );

    await pool.query(
      `UPDATE books SET
        avg_rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE book_id = ? AND is_approved = 1),
        review_count = (SELECT COUNT(*) FROM reviews WHERE book_id = ? AND is_approved = 1)
       WHERE id = ?`,
      [bookId, bookId, bookId]
    );

    res.status(201).json({ message: 'Review saved successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = { router, formatBookRow };
