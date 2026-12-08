const mysql = require('mysql2/promise');

const useSsl =
  process.env.DB_SSL === 'true' ||
  process.env.DB_SSL === '1' ||
  process.env.NODE_ENV === 'production';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {})
});

pool.query('SELECT 1')
  .then(() => {
    console.log('MySQL connected successfully.');
  })
  .catch((err) => {
    console.error('Database connection failed. Check .env and MySQL service:', err.code || '', err.message);
  });

module.exports = pool;