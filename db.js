// db.js
// Sets up a MySQL2 connection pool (using the promise-based API).
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Indian@2040',
  database: process.env.DB_NAME || 'expense_tracker',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Quick sanity check at startup so connection errors are obvious immediately.
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Connected to MySQL database:', process.env.DB_NAME || 'expense_tracker');
    conn.release();
  } catch (err) {
    console.error('❌ Failed to connect to MySQL:', err.message);
  }
})();

module.exports = pool;
