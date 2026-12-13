const express = require('express');
const { pool } = require('../config/db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.*, COUNT(b.id) AS book_count
      FROM categories c
      LEFT JOIN books b ON b.category_id = c.id AND b.is_published = 1
      GROUP BY c.id
      ORDER BY c.name ASC
    `);
    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
