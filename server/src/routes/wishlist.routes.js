const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { formatBookRow } = require('./books.routes');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, c.name AS category_name, c.slug AS category_slug
       FROM wishlist w
       JOIN books b ON w.book_id = b.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE w.user_id = ? AND b.is_published = 1
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ items: rows.map(formatBookRow) });
  } catch (err) {
    next(err);
  }
});

router.post('/toggle', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.body.bookId);
    if (!bookId) return res.status(400).json({ error: 'Book ID is required.' });

    const [existing] = await pool.query(
      'SELECT id FROM wishlist WHERE user_id = ? AND book_id = ? LIMIT 1',
      [req.user.id, bookId]
    );

    if (existing.length) {
      await pool.query('DELETE FROM wishlist WHERE id = ?', [existing[0].id]);
      return res.json({ wishlisted: false });
    }

    await pool.query('INSERT INTO wishlist (user_id, book_id) VALUES (?, ?)', [req.user.id, bookId]);
    res.status(201).json({ wishlisted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
