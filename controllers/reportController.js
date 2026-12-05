const pool = require('../config/db');
const { performScan } = require('./scannerController');

function extractFirstUrl(text) {
  const match = text.match(/(https?:\/\/[^\s]+|(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/i);
  return match ? match[0] : null;
}

async function showReportForm(req, res) {
  try {
    const [verifiedReports] = await pool.query(
      "SELECT title, description, scanned_url, risk_score, reported_at FROM threat_reports WHERE status = 'verified' ORDER BY reported_at DESC LIMIT 15"
    );
    res.render('report-scam', {
      title: 'Report a Scam',
      verifiedReports,
      scanSummary: null,
      message: null,
      error: null
    });
  } catch (err) {
    console.error('Report form error:', err);
    res.render('report-scam', {
      title: 'Report a Scam',
      verifiedReports: [],
      scanSummary: null,
      message: null,
      error: 'Could not load scam reports.'
    });
  }
}

async function submitReport(req, res) {
  try {
    const { title, description, suspicious_url } = req.body;
    const [verifiedReports] = await pool.query(
      "SELECT title, description, scanned_url, risk_score, reported_at FROM threat_reports WHERE status = 'verified' ORDER BY reported_at DESC LIMIT 15"
    );

    if (!title || !description) {
      return res.render('report-scam', {
        title: 'Report a Scam',
        verifiedReports,
        scanSummary: null,
        message: null,
        error: 'Please enter a short scam title and description.'
      });
    }

    const userId = req.session && req.session.user ? req.session.user.id : null;
    const detectedUrl = (suspicious_url && suspicious_url.trim()) || extractFirstUrl(description);

    let scanSummary = null;
    let scannedUrl = null;
    let riskScore = null;

    if (detectedUrl) {
      scanSummary = await performScan(detectedUrl, userId);
      scannedUrl = scanSummary.targetUrl;
      riskScore = scanSummary.riskScore;
    }

    await pool.query(
      'INSERT INTO threat_reports (user_id, title, description, scanned_url, risk_score, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, title.trim(), description.trim(), scannedUrl, riskScore, 'pending']
    );

    const [updatedReports] = await pool.query(
      "SELECT title, description, scanned_url, risk_score, reported_at FROM threat_reports WHERE status = 'verified' ORDER BY reported_at DESC LIMIT 15"
    );

    return res.render('report-scam', {
      title: 'Report a Scam',
      verifiedReports: updatedReports,
      scanSummary,
      message: 'Thank you! Your report has been submitted for administrator review.',
      error: null
    });
  } catch (err) {
    console.error('Submit report error:', err);
    return res.render('report-scam', {
      title: 'Report a Scam',
      verifiedReports: [],
      scanSummary: null,
      message: null,
      error: 'Failed to submit report.'
    });
  }
}

module.exports = { showReportForm, submitReport };
