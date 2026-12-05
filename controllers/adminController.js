const pool = require('../config/db');

async function showAdminDashboard(req, res) {
  try {
    const [[userCount]] = await pool.query('SELECT COUNT(*) AS count FROM users');
    const [[scanCount]] = await pool.query('SELECT COUNT(*) AS count FROM url_scans');
    const [[pendingReportsCount]] = await pool.query("SELECT COUNT(*) AS count FROM threat_reports WHERE status = 'pending'");
    const [reports] = await pool.query('SELECT * FROM threat_reports ORDER BY reported_at DESC LIMIT 25');
    const [courses] = await pool.query('SELECT * FROM courses ORDER BY id DESC');

    res.render('admin', {
      title: 'Admin Dashboard',
      stats: {
        users: userCount.count,
        scans: scanCount.count,
        pendingReports: pendingReportsCount.count
      },
      reports,
      courses,
      message: null
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).send('Error loading admin dashboard.');
  }
}

async function updateReportStatus(req, res) {
  try {
    const reportId = Number(req.params.id);
    const { status } = req.body;
    if (['verified', 'rejected', 'pending'].includes(status)) {
      await pool.query('UPDATE threat_reports SET status = ? WHERE id = ?', [status, reportId]);
    }
    res.redirect('/admin');
  } catch (err) {
    console.error('Update report status error:', err);
    res.status(500).send('Error updating report status.');
  }
}

async function createCourse(req, res) {
  try {
    const { title, category, content_body } = req.body;
    if (title && category && content_body) {
      await pool.query(
        'INSERT INTO courses (title, category, content_body) VALUES (?, ?, ?)',
        [title.trim(), category.trim(), content_body.trim()]
      );
    }
    res.redirect('/admin');
  } catch (err) {
    console.error('Create course error:', err);
    res.status(500).send('Error creating course.');
  }
}

async function createQuizQuestion(req, res) {
  try {
    const { course_id, question_text, option_a, option_b, option_c, option_d, correct_option } = req.body;
    const cleanCorrect = (correct_option || '').trim().toUpperCase();
    if (course_id && question_text && option_a && option_b && option_c && option_d && ['A', 'B', 'C', 'D'].includes(cleanCorrect)) {
      await pool.query(
        'INSERT INTO quizzes (course_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [Number(course_id), question_text.trim(), option_a.trim(), option_b.trim(), option_c.trim(), option_d.trim(), cleanCorrect]
      );
    }
    res.redirect('/admin');
  } catch (err) {
    console.error('Create quiz question error:', err);
    res.status(500).send('Error creating quiz question.');
  }
}

module.exports = { showAdminDashboard, updateReportStatus, createCourse, createQuizQuestion };
