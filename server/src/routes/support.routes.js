const express = require('express');
const { pool } = require('../config/db');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const { cleanString, isValidEmail } = require('../middleware/sanitize');

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const name = cleanString(req.body.name || req.user?.full_name || '', 120);
    const email = cleanString(req.body.email || req.user?.email || '', 190).toLowerCase();
    const subject = cleanString(req.body.subject || '', 200);
    const message = cleanString(req.body.message || '', 2000);

    if (!name || !isValidEmail(email) || subject.length < 3 || message.length < 10) {
      return res.status(400).json({ error: 'Please fill out name, valid email, subject, and message (min 10 chars).' });
    }

    const [result] = await pool.query(
      'INSERT INTO support_tickets (user_id, name, email, subject, message) VALUES (?, ?, ?, ?, ?)',
      [req.user?.id || null, name, email, subject, message]
    );

    res.status(201).json({ id: result.insertId, message: 'Support ticket submitted. Our team will respond soon.' });
  } catch (err) {
    next(err);
  }
});

router.get('/my-tickets', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ tickets: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
