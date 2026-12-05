const fs = require('fs');

const content = `const crypto = require('crypto');
const pool = require('../config/db');

let cachedUserCols = null;
async function getUserColumns() {
  if (cachedUserCols) return cachedUserCols;
  const [cols] = await pool.query('SHOW COLUMNS FROM users');
  cachedUserCols = cols;
  return cachedUserCols;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + derived;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const parts = stored.split(':');
  const keyBuf = Buffer.from(parts[1], 'hex');
  const derivedBuf = crypto.scryptSync(password, parts[0], 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function showLogin(req, res) {
  res.render('login', { title: 'Login', error: null });
}

function showRegister(req, res) {
  res.render('register', { title: 'Create Account', error: null });
}

async function registerUser(req, res) {
  try {
    const name = (req.body.name || req.body.full_name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!name || !email || !password) {
      return res.render('register', { title: 'Create Account', error: 'Please fill in your name, email, and password.' });
    }
    if (password.length < 6) {
      return res.render('register', { title: 'Create Account', error: 'Password must be at least 6 characters.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return res.render('register', { title: 'Create Account', error: 'An account with that email already exists.' });
    }

    const cols = await getUserColumns();
    const hashed = hashPassword(password);
    const fields = [];
    const values = [];

    for (const col of cols) {
      const f = col.Field;
      if (f === 'id' || f === 'created_at' || f === 'updated_at') continue;
      if (f === 'name' || f === 'full_name') { fields.push(f); values.push(name); }
      else if (f === 'email') { fields.push(f); values.push(email); }
      else if (f === 'password_hash' || f === 'password') { fields.push(f); values.push(hashed); }
      else if (f === 'role') { fields.push(f); values.push('user'); }
      else if (col.Null === 'NO' && col.Default === null) { fields.push(f); values.push(''); }
    }

    const placeholders = fields.map(() => '?').join(', ');
    const [result] = await pool.query(
      'INSERT INTO users (' + fields.join(', ') + ') VALUES (' + placeholders + ')',
      values
    );

    req.session.user = { id: result.insertId, name, email, role: 'user' };
    return req.session.save(() => res.redirect('/dashboard'));
  } catch (err) {
    console.error('Register error:', err);
    return res.render('register', { title: 'Create Account', error: 'Registration error: ' + err.message });
  }
}

async function loginUser(req, res) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    if (!email || !password) {
      return res.render('login', { title: 'Login', error: 'Please enter both email and password.' });
    }
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length === 0) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password.' });
    }
    const user = rows[0];
    const storedHash = user.password_hash || user.password || '';
    if (!verifyPassword(password, storedHash)) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password.' });
    }
    req.session.user = { id: user.id, name: user.name || user.full_name, email: user.email, role: user.role || 'user' };
    return req.session.save(() => res.redirect('/dashboard'));
  } catch (err) {
    console.error('Login error:', err);
    return res.render('login', { title: 'Login', error: 'Login error: ' + err.message });
  }
}

function logoutUser(req, res) {
  if (!req.session) return res.redirect('/');
  req.session.destroy(() => {
    res.clearCookie('ethio_cyber_sid');
    res.redirect('/');
  });
}

module.exports = { showLogin, showRegister, registerUser, loginUser, logoutUser };
`;

fs.writeFileSync('controllers/authController.js', content, 'utf8');
console.log('Wrote controllers/authController.js successfully');
`;

fs.writeFileSync('controllers/authController.js', content, 'utf8');
console.log('Wrote controllers/authController.js successfully');