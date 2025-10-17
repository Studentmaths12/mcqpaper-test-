import React, { useEffect, useState } from 'react';
import axios from 'axios';
import TestPage from './components/TestPage';

const API = 'http://localhost:4000/api';

export default function App() {
  const [quizzes, setQuizzes] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);

  useEffect(() => {
    axios.get(`${API}/quizzes`).then(r => setQuizzes(r.data));
  }, []);

  if (currentQuiz) {
    return <TestPage quiz={currentQuiz} onExit={() => setCurrentQuiz(null)} />;
  }

  return (
    <div className="container">
      <h1>A/L MCQ Test App</h1>
      <h2>Available Quizzes</h2>
      <ul>
        {quizzes.map(q => (
          <li key={q.id}>
            <strong>{q.title}</strong> — {q.subject} — {q.duration_minutes} mins
            <button onClick={() => setCurrentQuiz(q)}>Start</button>
          </li>
        ))}
      </ul>
      <p>To add sample questions, run the SQL in backend/sample_questions.sql</p>
    </div>
  );
}