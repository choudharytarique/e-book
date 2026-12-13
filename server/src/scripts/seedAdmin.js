const { pool } = require('../config/db');
const { hashPassword } = require('../utils/crypto');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@bookora.app').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe@Bookora2026';
  const name = process.env.ADMIN_NAME || 'BOOKORA Admin';

  const hash = await hashPassword(password);
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);

  if (existing.length) {
    await pool.query('UPDATE users SET password_hash = ?, role = "admin", full_name = ? WHERE id = ?', [
      hash,
      name,
      existing[0].id,
    ]);
    console.log(`Updated existing admin user: ${email}`);
  } else {
    await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, "admin")',
      [name, email, hash]
    );
    console.log(`Created admin user: ${email}`);
  }

  // Also seed a demo customer account for testing
  const demoEmail = 'reader@bookora.app';
  const demoHash = await hashPassword('Reader@2026');
  await pool.query(
    `INSERT IGNORE INTO users (full_name, email, password_hash, role) VALUES ('Aarav Reader', ?, ?, 'customer')`,
    [demoEmail, demoHash]
  );
  console.log(`Demo customer ready: ${demoEmail} / Reader@2026`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
