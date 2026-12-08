async function submitQuiz(req, res, next) {
  try {
    const userId = req.session && req.session.user && req.session.user.id;
    if (!userId) {
      return res.redirect('/login');
    }

    const quizId = Number(req.params.quizId || req.params.id || req.body.quiz_id || 1);
    const [questions] = await pool.query(
      'SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ?',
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
      if (userAnswer !== undefined && String(userAnswer).trim() === String(q.correct_option).trim()) {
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