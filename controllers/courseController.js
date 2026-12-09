const pool = require('../config/db');
const { getTranslations } = require('../utils/i18n');

const FALLBACK_TRANSLATIONS = {
  en: {
    brand: 'Ethio Cyber Shield',
    navHome: 'Home',
    navCourses: 'Courses',
    navUrlScan: 'URL Scan',
    navSmsCheck: 'SMS Check',
    navReports: 'Scam Reports',
    backToCourses: 'Back to Courses',
    courseDetails: 'Course Details',
    latestQuizScore: 'Latest Quiz Score:',
    retakeQuiz: 'Retake Quiz',
    quizzesTitle: 'Course Quizzes',
    noQuizzes: 'No quizzes available for this course yet.',
    startQuiz: 'Start Quiz',
    noQuestions: 'No questions found for this quiz yet.',
    yourAnswer: 'Type your answer',
    submitQuiz: 'Submit Quiz'
  },
  am: {
    brand: 'ኢትዮ ሳይበር ሺልድ',
    navHome: 'መነሻ',
    navCourses: 'ትምህርቶች',
    navUrlScan: 'ሊንክ ፍተሻ',
    navSmsCheck: 'ኤስኤምኤስ ፍተሻ',
    navReports: 'የማጭበርበር ሪፖርት',
    backToCourses: 'ወደ ትምህርቶች ተመለስ',
    courseDetails: 'የትምህርት ዝርዝር',
    latestQuizScore: 'የቅርብ ጊዜ የጥያቄ ውጤት:',
    retakeQuiz: 'ጥያቄውን እንደገና ስራ',
    quizzesTitle: 'የትምህርት ጥያቄዎች',
    noQuizzes: 'ለዚህ ትምህርት እስካሁን ጥያቄዎች አልተዘጋጁም።',
    startQuiz: 'ጥያቄ ጀምር',
    noQuestions: 'ለዚህ ጥያቄ እስካሁን ጥያቄዎች አልተገኙም።',
    yourAnswer: 'መልስዎን ያስገቡ',
    submitQuiz: 'ጥያቄውን አስገባ'
  },
  om: {
    brand: 'Ityoo Saayiber Shiildi',
    navHome: 'Mana',
    navCourses: 'Koorsiiwwan',
    navUrlScan: 'Qorannoo Liinkii',
    navSmsCheck: 'Qorannoo SMS',
    navReports: 'Gabaasa Gowwoomsaa',
    backToCourses: 'Gara Koorsiiwwaniitti Deebi’i',
    courseDetails: 'Bal’ina Koorsii',
    latestQuizScore: 'Bu’aa Qormaata Dhihoo:',
    retakeQuiz: 'Qormaata Irra Deebi’i',
    quizzesTitle: 'Qormaata Koorsii',
    noQuizzes: 'Koorsii kanaaf qormaanni hin qophoofne.',
    startQuiz: 'Qormaata Jalqabi',
    noQuestions: 'Qormaata kanaaf gaaffiin hin argamne.',
    yourAnswer: 'Deebii keessan barreessaa',
    submitQuiz: 'Qormaata Galchi'
  }
};

function resolveLangAndT(req, res) {
  const allowed = ['en', 'am', 'om'];
  let lang = 'en';

  if (req.query && typeof req.query.lang === 'string') {
    const qLang = req.query.lang.trim().toLowerCase();
    if (allowed.includes(qLang)) {
      lang = qLang;
      if (req.session) req.session.lang = lang;
    }
  } else if (req.session && allowed.includes(String(req.session.lang || '').toLowerCase())) {
    lang = String(req.session.lang).toLowerCase();
  } else if (res.locals && allowed.includes(String(res.locals.lang || '').toLowerCase())) {
    lang = String(res.locals.lang).toLowerCase();
  }

  let baseT = {};
  try {
    baseT = typeof getTranslations === 'function' ? getTranslations(lang) : {};
  } catch (_) {
    baseT = {};
  }

  const t = {
    ...(FALLBACK_TRANSLATIONS[lang] || FALLBACK_TRANSLATIONS.en),
    ...(baseT && typeof baseT === 'object' ? baseT : {}),
    ...(res.locals && res.locals.t && typeof res.locals.t === 'object' ? res.locals.t : {})
  };

  res.locals.lang = lang;
  res.locals.t = t;
  return { lang, t };
}

function normalizeOptions(rawOptions, row) {
  if (Array.isArray(rawOptions)) {
    return rawOptions.map((item, idx) => ({
      key:
        typeof item === 'object' && item !== null
          ? item.key || item.id || String.fromCharCode(65 + idx)
          : String.fromCharCode(65 + idx),
      label:
        typeof item === 'object' && item !== null
          ? item.label || item.text || ''
          : String(item)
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
      // Fall through to flat column check
    }
  }

  const candidates = [
    { key: 'A', label: row.option_a ?? row.optionA ?? row.choice_a },
    { key: 'B', label: row.option_b ?? row.optionB ?? row.choice_b },
    { key: 'C', label: row.option_c ?? row.optionC ?? row.choice_c },
    { key: 'D', label: row.option_d ?? row.optionD ?? row.choice_d }
  ];

  return candidates.filter(
    (opt) => opt.label !== undefined && opt.label !== null && String(opt.label).trim() !== ''
  );
}

function deduplicateCourses(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  return rows.filter((course) => {
    const key = String(course.title || course.id || '')
      .trim()
      .toLowerCase();
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function listCourses(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const [rows] = await pool.query('SELECT * FROM courses ORDER BY id ASC');
    const courses = deduplicateCourses(rows);
    return res.render('courses', {
      title: t.navCourses || 'Courses',
      lang,
      t,
      courses
    });
  } catch (err) {
    console.error('listCourses error:', err);
    return next(err);
  }
}

async function getCourseDetail(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const courseId = Number(req.params.id || req.params.courseId);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Course',
        statusCode: 400,
        message: 'Invalid course ID.',
        lang,
        t
      });
    }

    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!rows.length) {
      return res.status(404).render('error', {
        title: 'Course Not Found',
        statusCode: 404,
        message: 'The requested course could not be found.',
        lang,
        t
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
      title: course.title || t.courseDetails || 'Course Details',
      lang,
      t,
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
    const { lang, t } = resolveLangAndT(req, res);
    const paramId = Number(req.params.quizId || req.params.id);
    if (!Number.isInteger(paramId) || paramId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Quiz',
        statusCode: 400,
        message: 'Invalid quiz ID.',
        lang,
        t
      });
    }

    let quizzes = [];
    try {
      const [byCourse] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC LIMIT 1',
        [paramId]
      );
      if (Array.isArray(byCourse) && byCourse.length > 0) {
        quizzes = byCourse;
      } else {
        const [byId] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [paramId]);
        quizzes = Array.isArray(byId) ? byId : [];
      }
    } catch (quizErr) {
      console.warn('getQuiz quizzes lookup warning:', quizErr.message);
    }

    const quiz = quizzes[0] || {
      id: paramId,
      course_id: paramId,
      title: 'Course Quiz',
      description: ''
    };

    const candidateQuizIds = Array.from(
      new Set([quiz.id, quiz.course_id, paramId].filter((n) => Number.isInteger(Number(n)) && Number(n) > 0))
    );

    let rawQuestions = [];
    for (const qid of candidateQuizIds) {
      try {
        const [qRows] = await pool.query(
          'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
          [qid]
        );
        if (Array.isArray(qRows) && qRows.length > 0) {
          rawQuestions = qRows;
          break;
        }
      } catch (_) {
        try {
          const [qRowsByCourse] = await pool.query(
            'SELECT * FROM quiz_questions WHERE course_id = ? ORDER BY id ASC',
            [qid]
          );
          if (Array.isArray(qRowsByCourse) && qRowsByCourse.length > 0) {
            rawQuestions = qRowsByCourse;
            break;
          }
        } catch (innerErr) {
          console.warn('getQuiz questions query warning:', innerErr.message);
        }
      }
    }

    const questions = rawQuestions.map((row, idx) => ({
      id: row.id ?? idx + 1,
      ...row,
      questionText: row.question_text || row.question || row.prompt || row.title || '',
      normalizedOptions: normalizeOptions(row.options ?? row.options_json ?? row.choices ?? null, row)
    }));

    const csrfToken =
      typeof req.csrfToken === 'function'
        ? req.csrfToken()
        : (res.locals && res.locals.csrfToken) || '';

    return res.render('quiz', {
      title: quiz.title || 'Quiz',
      lang,
      t,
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
    const { lang, t } = resolveLangAndT(req, res);
    const userId = req.session && req.session.user && req.session.user.id;
    if (!userId) {
      return res.redirect('/login');
    }

    const rawId = Number(req.params.quizId || req.params.id || req.body.quiz_id);
    if (!Number.isInteger(rawId) || rawId <= 0) {
      return res.status(400).render('error', {
        title: 'Invalid Quiz',
        statusCode: 400,
        message: 'Missing or invalid quiz ID.',
        lang,
        t
      });
    }

    let quizId = rawId;
    try {
      const [byCourse] = await pool.query(
        'SELECT id FROM quizzes WHERE course_id = ? ORDER BY id ASC LIMIT 1',
        [rawId]
      );
      if (byCourse.length > 0 && req.originalUrl && req.originalUrl.includes('/courses/') && !req.originalUrl.includes('/quiz/')) {
        quizId = byCourse[0].id;
      }
    } catch (_) {
      // Keep rawId
    }

    const [questions] = await pool.query(
      'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
      [quizId]
    );

    if (!questions.length) {
      return res.status(404).render('error', {
        title: 'Quiz Not Found',
        statusCode: 404,
        message: 'No questions were found for this quiz.',
        lang,
        t
      });
    }

    const submittedAnswers =
      req.body && typeof req.body.answers === 'object' && req.body.answers !== null
        ? req.body.answers
        : req.body || {};

    let correctCount = 0;
    for (const q of questions) {
      const userAnswer = submittedAnswers[`q_${q.id}`] ?? submittedAnswers[q.id];
      const expected = q.correct_option ?? q.correct_answer ?? q.answer ?? '';
      if (
        userAnswer !== undefined &&
        String(expected).trim() !== '' &&
        String(userAnswer).trim() === String(expected).trim()
      ) {
        correctCount += 1;
      }
    }

    const score = Math.round((correctCount / questions.length) * 100);

    try {
      await pool.query(
        'INSERT INTO quiz_results (user_id, quiz_id, score) VALUES (?, ?, ?)',
        [userId, quizId, score]
      );
    } catch (insertErr) {
      console.warn('submitQuiz result insert warning:', insertErr.message);
    }

    return res.render('quiz-result', {
      title: 'Quiz Result',
      lang,
      t,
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