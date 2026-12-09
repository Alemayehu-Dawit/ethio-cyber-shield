async function submitQuiz(req, res, next) {
  try {
    const { lang, t } = resolveLangAndT(req, res);
    const rawId = Number(req.params.quizId || req.params.id || req.body.quiz_id || 1);
    const quizId = Number.isInteger(rawId) && rawId > 0 ? rawId : 1;

    let quizzes = [];
    try {
      const [byCourse] = await pool.query(
        'SELECT * FROM quizzes WHERE course_id = ? ORDER BY id ASC LIMIT 1',
        [quizId]
      );
      if (Array.isArray(byCourse) && byCourse.length > 0) {
        quizzes = byCourse;
      } else {
        const [byId] = await pool.query('SELECT * FROM quizzes WHERE id = ? LIMIT 1', [quizId]);
        quizzes = Array.isArray(byId) ? byId : [];
      }
    } catch (_) {
      // Fallback below
    }

    const quiz = quizzes[0] || {
      id: quizId,
      course_id: quizId,
      title: `Quiz #${quizId}`,
      description: '10 Questions'
    };

    let questions = [];
    try {
      const [qRows] = await pool.query(
        'SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC',
        [quizId]
      );
      if (Array.isArray(qRows) && qRows.length >= 10) {
        questions = qRows.slice(0, 10).map((row, idx) => ({
          id: row.id ?? idx + 1,
          questionText: row.question_text || row.question || row.prompt || row.title || '',
          normalizedOptions: normalizeOptions(row.options ?? row.options_json ?? row.choices ?? null, row),
          correctOption: String(row.correct_option ?? row.correct_answer ?? row.answer ?? 'A').trim(),
          explanation: row.explanation || ''
        }));
      }
    } catch (_) {
      // Fallback below
    }

    if (!questions.length) {
      questions = buildTenQuestionsForCourse(lang, quiz.course_id || quizId);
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
        String(userAnswer).trim().toUpperCase() === String(q.correctOption).trim().toUpperCase()
      ) {
        correctCount += 1;
      }
    }

    const score = Math.round((correctCount / questions.length) * 100);
    const userId = req.session && req.session.user && req.session.user.id;

    if (userId) {
      try {
        await pool.query(
          'INSERT INTO quiz_results (user_id, quiz_id, score) VALUES (?, ?, ?)',
          [userId, quizId, score]
        );
      } catch (insertErr) {
        console.warn('submitQuiz result insert warning:', insertErr.message);
      }
    }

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
      csrfToken,
      submittedResult: {
        quizId,
        courseId: quiz.course_id || quizId,
        score,
        correctCount,
        totalQuestions: questions.length
      }
    });
  } catch (err) {
    console.error('submitQuiz error:', err);
    return next(err);
  }
}