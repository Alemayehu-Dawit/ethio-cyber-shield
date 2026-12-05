const express = require('express');
const router = express.Router();
const scannerController = require('../controllers/scannerController');

const fallbackGet = (req, res) => {
  res.render('scanner', {
    title: 'URL Threat Scanner',
    result: null,
    error: null,
    recentScans: []
  });
};

const fallbackPost = (req, res) => {
  res.render('scanner', {
    title: 'URL Threat Scanner',
    result: null,
    error: 'Scanner handler unavailable.',
    recentScans: []
  });
};

const getHandler =
  typeof scannerController.showScanner === 'function'
    ? scannerController.showScanner
    : typeof scannerController.index === 'function'
      ? scannerController.index
      : fallbackGet;

const postHandler =
  typeof scannerController.handleScan === 'function'
    ? scannerController.handleScan
    : typeof scannerController.scanUrl === 'function'
      ? scannerController.scanUrl
      : fallbackPost;

router.get('/', getHandler);
router.post('/', postHandler);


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
