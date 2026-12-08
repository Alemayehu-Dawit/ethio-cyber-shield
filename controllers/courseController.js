const pool = require('../config/db');

function normalizeOptions(rawOptions, row) {
  if (Array.isArray(rawOptions)) {
    return rawOptions.map((item, idx) => ({
      key: typeof item === 'object' && item !== null ? (item.key || item.id || String.fromCharCode(65 + idx)) : String.fromCharCode(65 + idx),
      label: typeof item === 'object' && item !== null ? (item.label || item.text || '') : String(item)
    }));
  }

  if (typeof rawOptions === 'string' && rawOptions.trim().length > 0) {
    try {
      const parsed = JSON.parse(rawOptions);
      if (Array.isArray(parsed)) {
        return normalizeOptions(parsed, row);
      }
      if (parsed && typeof parsed === 'object') {
        return Object.entries(parsed).map(([key, label]) => ({
          key,
          label: String(label ?? '')
        }));
      }
    } catch (_) {
      // Not valid JSON; fall back to column check below
    }
  }

  const candidates = [
    { key: 'A', label: row.option_a ?? row.optionA ?? row.choice_a },
    { key: 'B', label: row.option_b ?? row.optionB ?? row.choice_b },
    { key: 'C', label: row.option_c ?? row.optionC ?? row.choice_c },
    { key: 'D', label: row.option_d ?? row.optionD ?? row.choice_d }
  ];

  return candidates.filter((opt) => opt.label !== undefined && opt.label !== null && String(opt.label).trim() !== '');
}

async function listCourses(req, res, next) {
  try {
    const [courses] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
    return res.render('courses', {
      title: 'Courses',
      courses: Array.isArray(courses) ? courses : []
    });
  } catch (err) {
    console.error('listCourses error:', err);
    return next(err);
  }
}

async function getCourseDetail(req, res, next) {
  try {
    const courseId = Number(req.params.id || req.params.courseId);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Course',
        statusCode: 400,
        message: 'Invalid course ID.'
      });
    }

    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!rows.length) {
      return res.status(404).render('error', {
        title: 'Course Not Found',
        statusCode: 404,
        message: 'The requested course could not be found.'
      });
    }

    let quizzes = [];
    try {
      const [quizRows] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC',
        [courseId]
      );
      quizzes = Array.isArray(quizRows) ? quizRows : [];
    } catch (quizErr) {
      console.warn('getCourseDetail quizzes query skipped/failed:', quizErr.message);
    }

    let quizResult = null;
    try {
      const userId = req.session && req.session.user && req.session.user.id;
      if (userId && quizzes.length > 0) {
        const quizIds = quizzes.map((q) => q.id);
        const placeholders = quizIds.map(() => '?').join(', ');
        const [resultRows] = await pool.query(
          `SELECT * FROM quiz_results WHERE user_id = ? AND quiz_id IN (${placeholders}) ORDER BY id DESC LIMIT 1`,
          [userId, ...quizIds]
        );
        if (resultRows && resultRows.length > 0) {
          quizResult = resultRows[0];
        }
      }
    } catch (resultErr) {
      console.warn('getCourseDetail quizResult lookup skipped/failed:', resultErr.message);
    }

    const course = rows[0];
    return res.render('course-detail', {
      title: course.title || 'Course Details',
      course,
      quizzes,
      quizResult
    });
  } catch (err) {
    console.error('getCourseDetail error:', err);
    return next(err);
  }
}

async function getQuiz(req, res, next) {
  try {
    const quizId = Number(req.params.quizId || req.params.id);
    if (!Number.isInteger(quizId) || quizId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Quiz',
        statusCode: 400,
        message: 'Invalid quiz ID.'
      });
    }

    const [quizzes] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [quizId]);
    if (!quizzes.length) {
      return res.status(404).render('error', {
        title: 'Quiz Not Found',
        statusCode: 404,
        message: 'The requested quiz could not be found.'
      });
    }

    let rawQuestions = [];
    try {
      const [qRows] = await pool.query(
        'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
        [quizId]
      );
      rawQuestions = Array.isArray(qRows) ? qRows : [];
    } catch (qErr) {
      console.error('getQuiz questions query failed:', qErr);
      return next(qErr);
    }

    const questions = rawQuestions.map((row) => {
      const questionText =
        row.question_text || row.question || row.prompt || row.title || '';
      const rawOpts = row.options ?? row.options_json ?? row.choices ?? null;
      return {
        ...row,
        questionText,
        normalizedOptions: normalizeOptions(rawOpts, row)
      };
    });

    const quiz = quizzes[0];
    const csrfToken =
      typeof req.csrfToken === 'function' ? req.csrfToken() : (res.locals.csrfToken || '');

    return res.render('quiz', {
      title: quiz.title || 'Quiz',
      quiz,
      questions,
      csrfToken
    });
  } catch (err) {
    console.error('getQuiz error:', err);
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
    if (!Number.isInteger(quizId) || quizId <= 0) {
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
      title: 'Quiz Result',
      quizId,
      score,
      correctCount,
      totalQuestions: questions.length
    });
  } catch (err) {
    console.error('submitQuiz error:', err);
    return next(err);
  }
}

module.exports = {
  listCourses,
  getCourseDetail,
  getQuiz,
  submitQuiz
};