import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Question from './Question';

const API = 'http://localhost:4000/api';

export default function TestPage({ quiz, onExit }) {
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Start session
    axios.post(`${API}/quizzes/${quiz.id}/start`, { user_name: 'Guest' }).then(r => {
      setSession(r.data.sessionId);
      setQuestions(r.data.questions);
      setTimeLeft((r.data.quiz.duration_minutes || 30) * 60);
    });
  }, [quiz.id]);

  useEffect(() => {
    if (!timeLeft) return;
    const t = setInterval(() => setTimeLeft(prev => Math.max(prev - 1, 0)), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && session && !result) {
      submit();
    }
  }, [timeLeft]); // eslint-disable-line

  function setAnswer(qId, choice) {
    setAnswers(prev => ({ ...prev, [qId]: choice }));
  }

  function submit() {
    axios.post(`${API}/sessions/${session}/submit`, { answers }).then(r => {
      setResult(r.data);
    });
  }

  if (!session) return <div>Starting session...</div>;
  if (result) {
    return (
      <div>
        <h2>Result: {result.score}%</h2>
        <p>{result.correct}/{result.total} correct</p>
        <button onClick={onExit}>Back</button>
        <h3>Review</h3>
        {result.details.map(d => (
          <div key={d.id} className="review">
            <p><strong>Q:</strong> {d.body}</p>
            <p><strong>Answer:</strong> {d[`choice_${d.correct_choice.split('_')[1]}`] || d.correct_choice}</p>
            <p><strong>Explanation:</strong> {d.explanation}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <h2>{quiz.title}</h2>
      <div className="topbar">
        <div>Time left: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2, '0')}</div>
        <button onClick={submit}>Submit</button>
      </div>
      {questions.map((q, idx) => (
        <Question key={q.id} q={q} idx={idx+1} value={answers[q.id]} onChange={(c) => setAnswer(q.id, c)} />
      ))}
    </div>
  );
}