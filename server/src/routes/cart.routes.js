const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { cleanString } = require('../middleware/sanitize');
const { formatBookRow } = require('./books.routes');

const router = express.Router();

async function calculateCart(userId, couponCode = '') {
  const [rows] = await pool.query(
    `SELECT ci.id AS cart_item_id, b.*, c.name AS category_name, c.slug AS category_slug
     FROM cart_items ci
     JOIN books b ON ci.book_id = b.id
     LEFT JOIN categories c ON b.category_id = c.id
     WHERE ci.user_id = ? AND b.is_published = 1
     ORDER BY ci.created_at DESC`,
    [userId]
  );

  const items = rows.map(formatBookRow);
  const subtotal = Number(items.reduce((acc, item) => acc + item.final_price, 0).toFixed(2));
  let discountAmount = 0;
  let appliedCoupon = null;
  let couponError = null;

  if (couponCode) {
    const code = cleanString(couponCode, 40).toUpperCase();
    const [coupons] = await pool.query(
      'SELECT * FROM coupons WHERE code = ? AND is_active = 1 LIMIT 1',
      [code]
    );
    if (!coupons.length) {
      couponError = 'Invalid or inactive coupon code.';
    } else {
      const cp = coupons[0];
      if (cp.expires_at && new Date(cp.expires_at) < new Date()) {
        couponError = 'This coupon has expired.';
      } else if (cp.usage_limit && cp.used_count >= cp.usage_limit) {
        couponError = 'Coupon usage limit reached.';
      } else if (subtotal < Number(cp.min_order_amount)) {
        couponError = `Minimum order of ₹${cp.min_order_amount} required for ${cp.code}.`;
      } else {
        if (cp.discount_type === 'percent') {
          discountAmount = (subtotal * Number(cp.discount_value)) / 100;
          if (cp.max_discount) discountAmount = Math.min(discountAmount, Number(cp.max_discount));
        } else {
          discountAmount = Number(cp.discount_value);
        }
        discountAmount = Number(Math.min(subtotal, discountAmount).toFixed(2));
        appliedCoupon = cp.code;
      }
    }
  }

  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  return { items, subtotal, discountAmount, total, appliedCoupon, couponError };
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const coupon = cleanString(req.query.coupon || '', 40);
    const data = await calculateCart(req.user.id, coupon);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.body.bookId);
    if (!bookId) return res.status(400).json({ error: 'Book ID is required.' });

    const [owned] = await pool.query(
      'SELECT id FROM library WHERE user_id = ? AND book_id = ? LIMIT 1',
      [req.user.id, bookId]
    );
    if (owned.length) {
      return res.status(409).json({ error: 'You already own this eBook in My Library.' });
    }

    const [books] = await pool.query('SELECT id FROM books WHERE id = ? AND is_published = 1', [bookId]);
    if (!books.length) return res.status(404).json({ error: 'eBook not found.' });

    await pool.query(
      'INSERT IGNORE INTO cart_items (user_id, book_id) VALUES (?, ?)',
      [req.user.id, bookId]
    );

    const data = await calculateCart(req.user.id);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

router.delete('/:bookId', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    await pool.query('DELETE FROM cart_items WHERE user_id = ? AND book_id = ?', [req.user.id, bookId]);
    const data = await calculateCart(req.user.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = { router, calculateCart };
