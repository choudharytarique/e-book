const mysql = require('mysql2/promise');
const { env } = require('./env');

// Aiven requires TLS. Set DB_SSL=true in Render.
// For certificate verification, optionally set DB_SSL_CA to the PEM contents
// of the CA certificate downloaded from Aiven's Connection information page.
const ssl = env.db.ssl
  ? {
      rejectUnauthorized: true,
      ...(env.db.sslCa ? { ca: env.db.sslCa.replace(/\\n/g, '\n') } : {}),
    }
  : undefined;

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  ...(ssl ? { ssl } : {}),
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  charset: 'utf8mb4',
});

async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}

module.exports = { pool, testConnection };
