import React from 'react';

export default function Question({ q, idx, value, onChange }) {
  return (
    <div className="question">
      <p><strong>{idx}.</strong> {q.body}</p>
      <div className="choices">
        <label><input type="radio" name={q.id} checked={value === 'choice_a'} onChange={() => onChange('choice_a')} /> {q.choice_a}</label>
        <label><input type="radio" name={q.id} checked={value === 'choice_b'} onChange={() => onChange('choice_b')} /> {q.choice_b}</label>
        <label><input type="radio" name={q.id} checked={value === 'choice_c'} onChange={() => onChange('choice_c')} /> {q.choice_c}</label>
        <label><input type="radio" name={q.id} checked={value === 'choice_d'} onChange={() => onChange('choice_d')} /> {q.choice_d}</label>
      </div>
    </div>
  );
}