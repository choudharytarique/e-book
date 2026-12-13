const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { pool } = require('../config/db');
const { env } = require('../config/env');
const { requireAuth } = require('../middleware/auth');
const { cleanString } = require('../middleware/sanitize');
const { verifyRazorpaySignature } = require('../utils/crypto');
const { createRateLimiter } = require('../middleware/rateLimit');
const { calculateCart } = require('./cart.routes');

const router = express.Router();
const paymentLimiter = createRateLimiter({ windowMs: 10 * 60_000, max: 30, message: 'Too many payment requests. Please wait.' });

function getRazorpayClient() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    return null;
  }
  return new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });
}

function generateOrderNumber() {
  return `BKR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

async function unlockBooksInLibrary(conn, userId, orderId, items, couponCode) {
  for (const item of items) {
    await conn.query(
      'INSERT IGNORE INTO library (user_id, book_id, order_id) VALUES (?, ?, ?)',
      [userId, item.id, orderId]
    );
    await conn.query('UPDATE books SET sales_count = sales_count + 1 WHERE id = ?', [item.id]);
    await conn.query('DELETE FROM wishlist WHERE user_id = ? AND book_id = ?', [userId, item.id]);
  }
  await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

  if (couponCode) {
    await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?', [couponCode]);
  }

  await conn.query(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [userId, 'eBooks Unlocked!', `${items.length} eBook(s) have been added to your My Library.`, 'order']
  );
}

// Create Checkout / Razorpay Order
router.post('/create-checkout', requireAuth, paymentLimiter, async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const couponCode = cleanString(req.body.couponCode || '', 40).toUpperCase();
    const cart = await calculateCart(req.user.id, couponCode);

    if (!cart.items.length) {
      return res.status(400).json({ error: 'Your shopping cart is empty.' });
    }

    // Prevent duplicate purchase of already owned books
    const bookIds = cart.items.map((b) => b.id);
    const [alreadyOwned] = await conn.query(
      `SELECT b.title FROM library l JOIN books b ON l.book_id = b.id WHERE l.user_id = ? AND l.book_id IN (${bookIds.map(() => '?').join(',')})`,
      [req.user.id, ...bookIds]
    );
    if (alreadyOwned.length) {
      return res.status(409).json({
        error: `You already own: ${alreadyOwned.map((r) => r.title).join(', ')}. Please remove owned books from cart.`,
      });
    }

    const orderNumber = generateOrderNumber();

    // Free order (₹0 total) — unlock immediately on server
    if (cart.total === 0) {
      await conn.beginTransaction();
      const [orderRes] = await conn.query(
        `INSERT INTO orders (order_number, user_id, subtotal_amount, discount_amount, total_amount, currency, coupon_code, status)
         VALUES (?, ?, ?, ?, 0.00, 'INR', ?, 'paid')`,
        [orderNumber, req.user.id, cart.subtotal, cart.discountAmount, cart.appliedCoupon]
      );
      const orderId = orderRes.insertId;

      for (const item of cart.items) {
        await conn.query(
          'INSERT INTO order_items (order_id, book_id, price_paid) VALUES (?, ?, ?)',
          [orderId, item.id, 0.0]
        );
      }

      await conn.query(
        `INSERT INTO payments (order_id, user_id, gateway, method, amount, currency, status)
         VALUES (?, ?, 'free', 'free_claim', 0.00, 'INR', 'captured')`,
        [orderId, req.user.id]
      );

      await unlockBooksInLibrary(conn, req.user.id, orderId, cart.items, cart.appliedCoupon);
      await conn.commit();

      return res.status(201).json({
        mode: 'free',
        orderId,
        orderNumber,
        amount: 0,
      });
    }

    // Paid order — requires Razorpay credentials
    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        error: 'Razorpay payment gateway is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.',
        code: 'GATEWAY_NOT_CONFIGURED',
      });
    }

    const amountPaise = Math.round(cart.total * 100);
    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        userId: String(req.user.id),
        email: req.user.email,
      },
    });

    await conn.beginTransaction();
    const [orderRes] = await conn.query(
      `INSERT INTO orders (order_number, user_id, subtotal_amount, discount_amount, total_amount, currency, coupon_code, status, razorpay_order_id)
       VALUES (?, ?, ?, ?, ?, 'INR', ?, 'pending', ?)`,
      [orderNumber, req.user.id, cart.subtotal, cart.discountAmount, cart.total, cart.appliedCoupon, rzpOrder.id]
    );
    const orderId = orderRes.insertId;

    for (const item of cart.items) {
      await conn.query(
        'INSERT INTO order_items (order_id, book_id, price_paid) VALUES (?, ?, ?)',
        [orderId, item.id, item.final_price]
      );
    }

    await conn.query(
      `INSERT INTO payments (order_id, user_id, gateway, razorpay_order_id, amount, currency, status)
       VALUES (?, ?, 'razorpay', ?, ?, 'INR', 'created')`,
      [orderId, req.user.id, rzpOrder.id, cart.total]
    );

    await conn.commit();

    res.status(201).json({
      mode: 'razorpay',
      orderId,
      orderNumber,
      razorpayOrderId: rzpOrder.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: env.razorpay.keyId,
      prefill: {
        name: req.user.full_name,
        email: req.user.email,
        contact: req.user.phone || '',
      },
    });
  } catch (err) {
    try { await conn.rollback(); } catch {}
    next(err);
  } finally {
    conn.release();
  }
});

// Verify Razorpay Payment Signature on Backend (NEVER trust frontend success alone)
router.post('/verify-payment', requireAuth, paymentLimiter, async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const razorpayOrderId = cleanString(req.body.razorpay_order_id, 120);
    const razorpayPaymentId = cleanString(req.body.razorpay_payment_id, 120);
    const razorpaySignature = cleanString(req.body.razorpay_signature, 255);

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ error: 'Incomplete Razorpay payment verification payload.' });
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      keySecret: env.razorpay.keySecret,
    });

    if (!isValid) {
      await pool.query(
        `UPDATE orders SET status = 'failed' WHERE razorpay_order_id = ? AND user_id = ? AND status = 'pending'`,
        [razorpayOrderId, req.user.id]
      );
      await pool.query(
        `UPDATE payments SET status = 'failed', failure_reason = 'Invalid HMAC signature' WHERE razorpay_order_id = ? AND user_id = ?`,
        [razorpayOrderId, req.user.id]
      );
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    await conn.beginTransaction();

    // Lock order row to prevent duplicate concurrent verification
    const [orders] = await conn.query(
      'SELECT * FROM orders WHERE razorpay_order_id = ? AND user_id = ? FOR UPDATE',
      [razorpayOrderId, req.user.id]
    );

    if (!orders.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Order not found for this user.' });
    }

    const order = orders[0];
    if (order.status === 'paid') {
      await conn.commit();
      return res.json({ verified: true, orderId: order.id, orderNumber: order.order_number, alreadyProcessed: true });
    }

    // Prevent duplicate payment ID reuse
    const [dupPay] = await conn.query(
      'SELECT id FROM payments WHERE razorpay_payment_id = ? AND status = "captured" LIMIT 1',
      [razorpayPaymentId]
    );
    if (dupPay.length) {
      await conn.rollback();
      return res.status(409).json({ error: 'Duplicate payment ID detected.' });
    }

    await conn.query('UPDATE orders SET status = "paid" WHERE id = ?', [order.id]);
    await conn.query(
      `UPDATE payments
       SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'captured', method = 'razorpay'
       WHERE order_id = ?`,
      [razorpayPaymentId, razorpaySignature, order.id]
    );

    const [items] = await conn.query(
      'SELECT book_id AS id FROM order_items WHERE order_id = ?',
      [order.id]
    );

    await unlockBooksInLibrary(conn, req.user.id, order.id, items, order.coupon_code);
    await conn.commit();

    res.json({
      verified: true,
      orderId: order.id,
      orderNumber: order.order_number,
      paymentId: razorpayPaymentId,
    });
  } catch (err) {
    try { await conn.rollback(); } catch {}
    next(err);
  } finally {
    conn.release();
  }
});

// Log Payment Failure Safely
router.post('/payment-failed', requireAuth, async (req, res, next) => {
  try {
    const razorpayOrderId = cleanString(req.body.razorpay_order_id || '', 120);
    const reason = cleanString(req.body.reason || 'Payment cancelled or failed at gateway', 250);

    if (razorpayOrderId) {
      await pool.query(
        `UPDATE orders SET status = 'failed' WHERE razorpay_order_id = ? AND user_id = ? AND status = 'pending'`,
        [razorpayOrderId, req.user.id]
      );
      await pool.query(
        `UPDATE payments SET status = 'failed', failure_reason = ? WHERE razorpay_order_id = ? AND user_id = ?`,
        [reason, razorpayOrderId, req.user.id]
      );
    }

    res.json({ recorded: true });
  } catch (err) {
    next(err);
  }
});

// Customer Order History
router.get('/my-orders', requireAuth, async (req, res, next) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, p.razorpay_payment_id, p.gateway, p.method, p.status AS payment_status
       FROM orders o
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT oi.price_paid, b.id AS book_id, b.title, b.slug, b.author_name, b.cover_gradient, b.cover_url
         FROM order_items oi
         JOIN books b ON oi.book_id = b.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
