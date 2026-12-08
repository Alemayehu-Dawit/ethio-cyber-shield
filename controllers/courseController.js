const pool = require('../config/db');

async function listCourses(req, res, next) {
  try {
    const [courses] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
    return res.render('courses', {
      courses
    });
  } catch (err) {
    return next(err);
  }
}

async function getCourseDetail(req, res, next) {
  try {
    const courseId = Number(req.params.id || req.params.courseId);
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!rows.length) {
      return res.status(404).render('error', {
        title: 'Course Not Found',
        statusCode: 404,
        message: 'The requested course could not be found.'
      });
    }

    const [quizzes] = await pool.query(
      'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC',
      [courseId]
    );
    return res.render('course-detail', {
      course: rows[0],
      quizzes
    });
  } catch (err) {
    return next(err);
  }
}

async function getQuiz(req, res, next) {
  try {
    const quizId = Number(req.params.quizId || req.params.id);
    const [quizzes] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [quizId]);
    if (!quizzes.length) {
      return res.status(404).render('error', {
        title: 'Quiz Not Found',
        statusCode: 404,
        message: 'The requested quiz could not be found.'
      });
    }

    const [questions] = await pool.query(
      'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
      [quizId]
    );

    return res.render('quiz', {
      quiz: quizzes[0],
      questions
    });
  } catch (err) {
    return next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const userId = req.session && req.session.user && req.session.user.id;
    if (!userId) {
      return res.redirect('/login');
    }

    const quizId = Number(req.params.quizId || req.params.id || req.body.quiz_id);
    if (!quizId) {
      return res.status(400).render('error', {
        title: 'Invalid Quiz',
        statusCode: 400,
        message: 'Missing or invalid quiz ID.'
      });
    }

    const [questions] = await pool.query(
      'SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
      [quizId]
    );

    if (!questions.length) {
      return res.status(404).render('error', {
        title: 'Quiz Not Found',
        statusCode: 404,
        message: 'No questions were found for this quiz.'
      });
    }

    const submittedAnswers =
      req.body && typeof req.body.answers === 'object' && req.body.answers !== null
        ? req.body.answers
        : req.body || {};

    let correctCount = 0;
    for (const q of questions) {
      const userAnswer = submittedAnswers[`q_${q.id}`] ?? submittedAnswers[q.id];
      if (
        userAnswer !== undefined &&
        String(userAnswer).trim() === String(q.correct_option).trim()
      ) {
        correctCount += 1;
      }
    }

    const score = Math.round((correctCount / questions.length) * 100);

    await pool.query(
      'INSERT INTO quiz_results (user_id, quiz_id, score) VALUES (?, ?, ?)',
      [userId, quizId, score]
    );

    return res.render('quiz-result', {
      quizId,
      score,
      correctCount,
      totalQuestions: questions.length
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listCourses,
  getCourseDetail,
  getQuiz,
  submitQuiz
};