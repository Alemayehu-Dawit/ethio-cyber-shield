const pool = require('../config/db');
const { localizeCourse, localizeQuestion } = require('../utils/courseTranslations');

function currentLang(req) {
  return ['am', 'om'].includes(req.session && req.session.lang) ? req.session.lang : 'en';
}

async function listCourses(req, res, next) {
  try {
    const lang = currentLang(req);
    const [rows] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
    const courses = rows.map((c) => localizeCourse(c, lang));
    res.render('courses', {
      title: 'Cybersecurity Learning Hub',
      courses
    });
  } catch (err) {
    next(err);
  }
}

async function viewCourse(req, res, next) {
  try {
    const lang = currentLang(req);
    const courseId = Number(req.params.id);
    const [courses] = await pool.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (!courses || courses.length === 0) {
      return res.status(404).render('error', {
        title: 'Course Not Found',
        statusCode: 404,
        message: 'That cybersecurity lesson could not be found.'
      });
    }
    const [rawQuestions] = await pool.query('SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC', [courseId]);
    res.render('course-detail', {
      title: courses[0].title,
      course: localizeCourse(courses[0], lang),
      questions: rawQuestions.map((q) => localizeQuestion(q, lang)),
      quizResult: null
    ,
      quizResult: typeof quizResult !== 'undefined' ? quizResult : null,
      questionResults: typeof questionResults !== 'undefined' ? questionResults : {},
      submittedAnswers: typeof submittedAnswers !== 'undefined' ? submittedAnswers : {}
    });
  } catch (err) {
    next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const lang = currentLang(req);
    const courseId = Number(req.params.id);
    const [courseRows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!courseRows.length) {
      return res.status(404).render('404', { url: req.originalUrl });
    }
    const course = localizeCourse(courseRows[0], lang);
    const [rawQuestions] = await pool.query('SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC', [courseId]);
    const questions = rawQuestions.map((q) => localizeQuestion(q, lang));

    const submittedAnswers = {};
    const questionResults = {};
    let correctCount = 0;

    for (const q of questions) {
      const picked = (req.body['q_' + q.id] || req.body[String(q.id)] || '').toString().trim().toUpperCase();
      const expected = (q.correct_option || '').toString().trim().toUpperCase();
      const isCorrect = Boolean(picked && expected && picked === expected);
      submittedAnswers[q.id] = picked;
      questionResults[q.id] = {
        selected: picked,
        correctOption: expected,
        isCorrect
      };
      if (isCorrect) correctCount += 1;
    }

    const totalQuestions = questions.length;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const quizResult = { score, correctCount, totalQuestions };

    const userId = (req.session && req.session.user && req.session.user.id) || (req.user && req.user.id) || 1;
    const firstQuizId = questions.length > 0 ? questions[0].id : courseId;

    await pool.query(
      'INSERT INTO quiz_results (user_id, quiz_id, course_id, score) VALUES (?, ?, ?, ?)',
      [userId, firstQuizId, courseId, score]
    );

    return res.render('course-detail', {
      title: course.title,
      course,
      questions,
      quizResult,
      questionResults,
      submittedAnswers
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listCourses, viewCourse, submitQuiz };
