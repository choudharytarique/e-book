const express = require('express');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { cleanString } = require('../middleware/sanitize');
const { EBOOK_DIR } = require('../middleware/upload');

const router = express.Router();

// Get user's personal digital library
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const shelf = cleanString(req.query.shelf || '', 60);
    const params = [req.user.id];
    let shelfSql = '';
    if (shelf && shelf !== 'All Books') {
      shelfSql = ' AND l.shelf_name = ?';
      params.push(shelf);
    }

    const [rows] = await pool.query(
      `SELECT l.id AS library_id, l.shelf_name, l.last_page, l.total_pages_read, l.progress_percent, l.last_read_at, l.acquired_at,
              b.id, b.title, b.slug, b.author_name, b.format, b.page_count, b.allow_download, b.cover_url, b.cover_gradient,
              c.name AS category_name
       FROM library l
       JOIN books b ON l.book_id = b.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE l.user_id = ?${shelfSql}
       ORDER BY COALESCE(l.last_read_at, l.acquired_at) DESC`,
      params
    );

    const [shelves] = await pool.query(
      'SELECT DISTINCT shelf_name FROM library WHERE user_id = ? ORDER BY shelf_name ASC',
      [req.user.id]
    );

    res.json({
      books: rows.map((r) => ({ ...r, allow_download: Boolean(r.allow_download) })),
      shelves: ['All Books', ...shelves.map((s) => s.shelf_name).filter((s) => s !== 'All Books')],
    });
  } catch (err) {
    next(err);
  }
});

// Stream protected PDF for in-app reader (checks ownership in library)
router.get('/:bookId/stream', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const [rows] = await pool.query(
      `SELECT l.id, b.file_path, b.title
       FROM library l
       JOIN books b ON l.book_id = b.id
       WHERE l.user_id = ? AND l.book_id = ?
       LIMIT 1`,
      [req.user.id, bookId]
    );

    if (!rows.length) {
      return res.status(403).json({ error: 'Access denied. Purchase or claim this eBook to read it.' });
    }

    const safeName = path.basename(rows[0].file_path);
    const fullPath = path.join(EBOOK_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'eBook PDF file not found on server.' });
    }

    const stat = fs.statSync(fullPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'private, no-store');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
      });
      fs.createReadStream(fullPath, { start, end }).pipe(res);
    } else {
      res.setHeader('Content-Length', fileSize);
      fs.createReadStream(fullPath).pipe(res);
    }
  } catch (err) {
    next(err);
  }
});

// Download purchased PDF (only if admin enabled allow_download)
router.get('/:bookId/download', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const [rows] = await pool.query(
      `SELECT b.file_path, b.slug, b.allow_download
       FROM library l
       JOIN books b ON l.book_id = b.id
       WHERE l.user_id = ? AND l.book_id = ?
       LIMIT 1`,
      [req.user.id, bookId]
    );

    if (!rows.length) {
      return res.status(403).json({ error: 'You do not own this eBook.' });
    }
    if (!rows[0].allow_download) {
      return res.status(403).json({ error: 'Offline download is disabled for this title by the administrator. Please read in-app.' });
    }

    const safeName = path.basename(rows[0].file_path);
    const fullPath = path.join(EBOOK_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'eBook file not found.' });
    }

    res.download(fullPath, `${rows[0].slug}.pdf`);
  } catch (err) {
    next(err);
  }
});

// Save reading progress
router.put('/:bookId/progress', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const lastPage = Math.max(1, Number(req.body.lastPage || 1));
    const totalPages = Math.max(1, Number(req.body.totalPages || 1));
    const progressPercent = Math.min(100, Math.max(0, Math.round((lastPage / totalPages) * 100)));

    await pool.query(
      `UPDATE library
       SET last_page = ?, total_pages_read = GREATEST(total_pages_read, ?), progress_percent = ?, last_read_at = NOW()
       WHERE user_id = ? AND book_id = ?`,
      [lastPage, lastPage, progressPercent, req.user.id, bookId]
    );

    res.json({ lastPage, progressPercent });
  } catch (err) {
    next(err);
  }
});

// Organize book into a custom shelf
router.put('/:bookId/shelf', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const shelfName = cleanString(req.body.shelfName || 'All Books', 60) || 'All Books';
    await pool.query(
      'UPDATE library SET shelf_name = ? WHERE user_id = ? AND book_id = ?',
      [shelfName, req.user.id, bookId]
    );
    res.json({ shelfName });
  } catch (err) {
    next(err);
  }
});

// Bookmarks CRUD
router.get('/:bookId/bookmarks', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const [rows] = await pool.query(
      'SELECT * FROM bookmarks WHERE user_id = ? AND book_id = ? ORDER BY page_number ASC',
      [req.user.id, bookId]
    );
    res.json({ bookmarks: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/:bookId/bookmarks', requireAuth, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    const pageNumber = Math.max(1, Number(req.body.pageNumber || 1));
    const note = cleanString(req.body.note || '', 255) || `Page ${pageNumber}`;

    const [resInsert] = await pool.query(
      'INSERT INTO bookmarks (user_id, book_id, page_number, note) VALUES (?, ?, ?, ?)',
      [req.user.id, bookId, pageNumber, note]
    );
    res.status(201).json({ id: resInsert.insertId, page_number: pageNumber, note });
  } catch (err) {
    next(err);
  }
});

router.delete('/:bookId/bookmarks/:bookmarkId', requireAuth, async (req, res, next) => {
  try {
    const bookmarkId = Number(req.params.bookmarkId);
    await pool.query('DELETE FROM bookmarks WHERE id = ? AND user_id = ?', [bookmarkId, req.user.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
