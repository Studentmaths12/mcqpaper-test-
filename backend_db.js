const Database = require('better-sqlite3');
const db = new Database('data.db');

// Initialize tables if not exist
db.prepare(`
CREATE TABLE IF NOT EXISTS quizzes (
  id TEXT PRIMARY KEY,
  title TEXT,
  subject TEXT,
  duration_minutes INTEGER DEFAULT 30
)`).run();

db.prepare(`
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT,
  body TEXT,
  choice_a TEXT,
  choice_b TEXT,
  choice_c TEXT,
  choice_d TEXT,
  correct_choice TEXT,
  explanation TEXT,
  order_index INTEGER DEFAULT 0,
  FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
)`).run();

db.prepare(`
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT,
  user_name TEXT,
  started_at INTEGER,
  finished_at INTEGER,
  answers_json TEXT,
  score REAL,
  FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
)`).run();

module.exports = db;