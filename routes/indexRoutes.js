
async function loadDashboardQuizHistory(db, user) {
  try {
    const uid = user && (user.id || user.user_id);
    const sql = uid
      ? 'SELECT qr.*, COALESCE(c.title, CONCAT("Course #", COALESCE(qr.course_id, q.course_id, 1))) AS course_title FROM quiz_results qr LEFT JOIN quizzes q ON qr.quiz_id = q.id LEFT JOIN courses c ON c.id = COALESCE(qr.course_id, q.course_id) WHERE qr.user_id = ? ORDER BY qr.id DESC LIMIT 20'
      : 'SELECT qr.*, COALESCE(c.title, CONCAT("Course #", COALESCE(qr.course_id, q.course_id, 1))) AS course_title FROM quiz_results qr LEFT JOIN quizzes q ON qr.quiz_id = q.id LEFT JOIN courses c ON c.id = COALESCE(qr.course_id, q.course_id) ORDER BY qr.id DESC LIMIT 20';
    const [rows] = uid ? await db.query(sql, [uid]) : await db.query(sql);
    return rows || [];
  } catch (e) {
    return [];
  }
}

const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { ensureAuthenticated } = require('../middleware/authMiddleware');
const { performScan } = require('../controllers/scannerController');

router.get('/', (req, res) => {
  res.render('index', { title: 'Home', quickResult: null, error: null });
});

router.post('/quick-scan', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !url.trim()) {
      return res.render('index', { title: 'Home', quickResult: null, error: 'Please enter a URL first.' });
    }
    const userId = req.session && req.session.user ? req.session.user.id : null;
    const quickResult = await performScan(url, userId);
    res.render('index', { title: 'Home', quickResult, error: null });
  } catch (err) {
    console.error('Quick scan error:', err);
    res.render('index', { title: 'Home', quickResult: null, error: 'Could not scan URL right now.' });
  }
});

router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [[quizStats]] = await pool.query(
      'SELECT COUNT(*) AS attempts, COALESCE(ROUND(AVG(score)), 0) AS avgScore FROM quiz_results WHERE user_id = ?',
      [userId]
    );
    const [[scanStats]] = await pool.query(
      'SELECT COUNT(*) AS totalScans FROM url_scans WHERE user_id = ?',
      [userId]
    );
    const [recentScans] = await pool.query(
      'SELECT target_url, risk_score, scanned_at FROM url_scans WHERE user_id = ? ORDER BY scanned_at DESC LIMIT 5',
      [userId]
    );

    res.render('dashboard', {
      title: 'My Dashboard',
      quizStats,
      scanStats,
      recentScans
    ,
      quizHistory: await loadDashboardQuizHistory(pool, (req.session && (req.session.user || req.session.userId ? (req.session.user || { id: req.session.userId }) : null)) || req.user || null)
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).send('Error loading dashboard.');
  }
});


async function renderCertificateSafe(req, res, next) {
  try {
    const db = require('../config/db');
    const courseId = Number(req.params.id || req.query.courseId || 1);
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    const course = rows[0] || { id: courseId, title: 'Ethio Cyber Shield Course' };
    return res.render('certificate', { course, user: (req.session && req.session.user) || req.user || null });
  } catch (err) {
    return next(err);
  }
}
router.get(['/courses/:id/certificate', '/courses/:id/certificate/download', '/certificate/:id', '/certificate'], renderCertificateSafe);

module.exports = router;