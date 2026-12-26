import { useState } from 'react';
import type { QuizQuestion } from '../types';

export function Quiz({ questions, onScore }: { questions: QuizQuestion[]; onScore: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const check = (question: QuizQuestion) => {
    const answer = answers[question.id]?.trim();
    if (question.type === 'numeric' && typeof question.answer === 'number') {
      return Math.abs(Number(answer) - question.answer) <= (question.tolerance ?? 0);
    }
    return String(answer).toLowerCase() === String(question.answer).toLowerCase();
  };
  const score = submitted ? questions.filter(check).length : 0;

  const submit = () => {
    setSubmitted(true);
    const finalScore = questions.filter(check).length;
    onScore(finalScore);
  };

  return <div className="quiz-box">
    <div className="lesson-section-heading"><span>KECEK APAMAHAN</span><h2>Knowledge Check</h2></div>
    {questions.map((question, index) => {
      const correct = submitted && check(question);
      return <fieldset className={`quiz-question ${submitted ? correct ? 'quiz-correct' : 'quiz-wrong' : ''}`} key={question.id}>
        <legend><span>{String(index + 1).padStart(2,'0')}</span>{question.prompt}</legend>
        {question.hint && <p className="quiz-hint">Petunjuk: {question.hint}</p>}
        {question.type === 'multiple-choice' || question.type === 'true-false'
          ? <div className="quiz-choices">{(question.choices ?? (question.type === 'true-false' ? ['True','False'] : [])).map(choice =>
              <label key={choice}><input type="radio" name={question.id} value={choice} checked={answers[question.id] === choice} onChange={() => setAnswers({...answers,[question.id]:choice})} disabled={submitted}/><span>{choice}</span></label>)}</div>
          : <label className="numeric-answer">Jawaban numerik<input type="number" value={answers[question.id] ?? ''} onChange={(event) => setAnswers({...answers,[question.id]:event.target.value})} disabled={submitted}/></label>}
        {submitted && <div className="quiz-feedback" role="status"><strong>{correct ? 'Jawaban benar' : 'Belum tepat'}</strong><span>{question.explanation}</span></div>}
      </fieldset>;
    })}
    <div className="quiz-actions">
      {!submitted
        ? <button type="button" className="button button-primary" onClick={submit} disabled={questions.some(q => !answers[q.id])}>Periksa jawaban</button>
        : <><strong className="quiz-score">Skor: {score}/{questions.length}</strong><button type="button" className="button button-outline" onClick={() => { setSubmitted(false); setAnswers({}); }}>Coba lagi</button></>}
    </div>
  </div>;
}
