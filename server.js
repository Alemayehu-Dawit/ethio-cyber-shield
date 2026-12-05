const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
require('dotenv').config();

const pool = require('./config/db');
const { getTranslations } = require('./utils/i18n');
const indexRoutes = require('./routes/indexRoutes');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const scannerRoutes = require('./routes/scannerRoutes');
const smsRoutes = require('./routes/smsRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const express = require('express');
const app = express();

app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sessionStore = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 900000,
  expiration: 86400000
}, pool);

app.use(
  session({
    key: 'ethio_cyber_sid',
    secret: process.env.SESSION_SECRET || 'dev_session_secret',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

const scanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/scanner', scanLimiter);
app.use('/quick-scan', scanLimiter);
app.use('/sms-checker', scanLimiter);
app.use('/login', authLimiter);
app.use('/register', authLimiter);

// Session-backed Synchronizer CSRF token + template locals
app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }
  const lang = ['am', 'om'].includes(req.session.lang) ? req.session.lang : 'en';
  res.locals.csrfToken = req.session.csrfToken;
  res.locals.currentUser = req.session.user || null;
  res.locals.lang = lang;
  res.locals.t = getTranslations(lang);
  next();
});

// Verify CSRF token on state-changing requests
app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  const submittedToken = (req.body && req.body._csrf) || req.get('x-csrf-token');
  if (!submittedToken || submittedToken !== req.session.csrfToken) {
    return res.status(403).render('error', {
      title: 'Security Verification Failed',
      statusCode: 403,
      message: 'Invalid or expired security token. Please refresh the page and submit the form again.'
    });
  }
  return next();
});

app.get('/lang/:locale', (req, res) => {
  req.session.lang = ['am', 'om'].includes(req.params.locale) ? req.params.locale : 'en';
  const backUrl = req.get('Referer') || '/';
  res.redirect(backUrl);
});

app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/courses', courseRoutes);
app.use('/scanner', scannerRoutes);
app.use('/sms-checker', smsRoutes);
app.use('/report-scam', reportRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    statusCode: 404,
    message: 'The page you requested could not be found.'
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).render('error', {
    title: 'Server Error',
    statusCode: 500,
    message: 'Something went wrong while processing your request. Please try again.'
  });
});

pool.query('SELECT 1')
  .then(() => {
    console.log('MySQL connected successfully.');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed. Check .env and MySQL service:', err.message);
  });


app.get(['/courses/:id/certificate', '/certificate/:id', '/courses/:id/certificate/download'], async (req, res, next) => {
  try {
    const db = require('./config/db');
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [req.params.id]);
    const course = rows[0] || { id: req.params.id, title: 'Ethio Cyber Shield Course' };
    res.render('certificate', { course, user: req.session?.user || req.user || null });
  } catch (err) { next(err); }
});


async function renderCertificateSafe(req, res, next) {
  try {
    const db = require('./config/db');
    const courseId = Number(req.params.id || req.query.courseId || 1);
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    const course = rows[0] || { id: courseId, title: 'Ethio Cyber Shield Course' };
    return res.render('certificate', { course, user: (req.session && req.session.user) || req.user || null });
  } catch (err) {
    return next(err);
  }
}
app.get(['/courses/:id/certificate', '/courses/:id/certificate/download', '/certificate/:id', '/certificate'], renderCertificateSafe);
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-prod',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24
  }
}));
