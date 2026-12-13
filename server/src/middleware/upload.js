const path = require('path');
const fs = require('fs');
const multer = require('multer');
const crypto = require('crypto');

const EBOOK_DIR = path.resolve(__dirname, '../../storage/ebooks');
const COVER_DIR = path.resolve(__dirname, '../../uploads/covers');

fs.mkdirSync(EBOOK_DIR, { recursive: true });
fs.mkdirSync(COVER_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'ebook') {
      cb(null, EBOOK_DIR);
    } else {
      cb(null, COVER_DIR);
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

function fileFilter(_req, file, cb) {
  if (file.fieldname === 'ebook') {
    const ok = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    return cb(ok ? null : new Error('Only PDF files are allowed for eBook uploads.'), ok);
  }
  if (file.fieldname === 'cover') {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const ok = allowed.includes(file.mimetype);
    return cb(ok ? null : new Error('Only JPG, PNG, or WEBP images are allowed for covers.'), ok);
  }
  cb(new Error('Unexpected upload field.'));
}

const uploadBookAssets = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB max
  },
});

module.exports = { uploadBookAssets, EBOOK_DIR, COVER_DIR };
