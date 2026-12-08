const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const courseController = require('../controllers/courseController');

router.get('/', courseController.listCourses);
router.get('/:id', courseController.getCourseDetail);
router.get('/:id/quiz', courseController.getQuiz);
router.post('/:id/quiz', courseController.submitQuiz);

async function renderCertificateSafe(req, res, next) {
  try {
    const courseId = Number(req.params.id || req.query.courseId || 1);
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    const course = rows[0] || { id: courseId, title: 'Ethio Cyber Shield Course' };
    return res.render('certificate', {
      course,
      user: (req.session && req.session.user) || req.user || null
    });
  } catch (err) {
    return next(err);
  }
}

router.get(
  ['/:id/certificate', '/:id/certificate/download', '/certificate/:id', '/certificate'],
  renderCertificateSafe
);

module.exports = router;