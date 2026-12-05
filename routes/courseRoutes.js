const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');

router.get('/', courseController.listCourses);
router.get('/:id', courseController.viewCourse);
router.post('/:id/quiz', courseController.submitQuiz);


router.get('/courses/:id/certificate', async (req, res, next) => {
  try {
    const db = require('../config/db');
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [req.params.id]);
    const course = rows[0] || { id: req.params.id, title: 'Cybersecurity Module' };
    res.render('certificate', { course, user: req.session?.user || req.user || null });
  } catch (err) { next(err); }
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
