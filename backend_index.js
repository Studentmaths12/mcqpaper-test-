const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Create a quiz
app.post('/api/quizzes', (req, res) => {
  const { title, subject, duration_minutes } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO quizzes (id, title, subject, duration_minutes) VALUES (?, ?, ?, ?)').run(id, title, subject || '', duration_minutes || 30);
  res.json({ id, title, subject, duration_minutes });
});

// Add question
app.post('/api/quizzes/:quizId/questions', (req, res) => {
  const quizId = req.params.quizId;
  const { body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation } = req.body;
  const id = uuidv4();
  db.prepare(`INSERT INTO questions (id, quiz_id, body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, quizId, body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation || '');
  res.json({ id });
});

// Get quizzes
app.get('/api/quizzes', (req, res) => {
  const rows = db.prepare('SELECT id, title, subject, duration_minutes FROM quizzes').all();
  res.json(rows);
});

// Get quiz with questions (without correct_choice)
app.get('/api/quizzes/:quizId', (req, res) => {
  const quizId = req.params.quizId;
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(quizId);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const questions = db.prepare('SELECT id, body, choice_a, choice_b, choice_c, choice_d, order_index FROM questions WHERE quiz_id = ? ORDER BY order_index').all(quizId);
  res.json({ quiz, questions });
});

// Start session (returns session id and randomized questions)
app.post('/api/quizzes/:quizId/start', (req, res) => {
  const { user_name } = req.body;
  const quizId = req.params.quizId;
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(quizId);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const qRows = db.prepare('SELECT id, body, choice_a, choice_b, choice_c, choice_d FROM questions WHERE quiz_id = ?').all(quizId);
  // Simple randomization
  for (let i = qRows.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [qRows[i], qRows[j]] = [qRows[j], qRows[i]];
  }
  const sessionId = uuidv4();
  const startedAt = Date.now();
  db.prepare(`INSERT INTO sessions (id, quiz_id, user_name, started_at, answers_json, score) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(sessionId, quizId, user_name || 'Guest', startedAt, JSON.stringify({}), 0);
  // Return questions without correct_choice
  res.json({ sessionId, quiz: { id: quiz.id, title: quiz.title, duration_minutes: quiz.duration_minutes }, questions: qRows });
});

// Submit answer for session (client can send after finishing)
app.post('/api/sessions/:sessionId/submit', (req, res) => {
  const sessionId = req.params.sessionId;
  const { answers } = req.body; // { questionId: "choice_a", ...}
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  // Calculate score
  let correct = 0;
  let total = 0;
  const answersObj = answers || {};
  for (const qId of Object.keys(answersObj)) {
    const q = db.prepare('SELECT correct_choice FROM questions WHERE id = ?').get(qId);
    if (!q) continue;
    total++;
    if (q.correct_choice === answersObj[qId]) correct++;
  }
  const score = total === 0 ? 0 : Math.round((correct / total) * 100 * 100) / 100; // percent two decimals

  db.prepare('UPDATE sessions SET answers_json = ?, finished_at = ?, score = ? WHERE id = ?')
    .run(JSON.stringify(answersObj), Date.now(), score, sessionId);

  // Optionally include correct answers and explanations in response
  const details = [];
  for (const qId of Object.keys(answersObj)) {
    const q = db.prepare('SELECT id, body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation FROM questions WHERE id = ?').get(qId);
    if (q) details.push(q);
  }

  res.json({ sessionId, score, correct, total, details });
});

// Get session result
app.get('/api/sessions/:sessionId', (req, res) => {
  const sessionId = req.params.sessionId;
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on', PORT));