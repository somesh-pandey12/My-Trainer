import { useEffect, useState } from 'react';
import { api } from './Answer.jsx';

export default function Quiz() {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('medium');
  const [quiz, setQuiz] = useState(null);
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { api('quizzes').then(setHistory).catch(() => {}); }, [result]);

  async function run(task) {
    setBusy(true);
    setError('');
    try { await task(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const start = (e) => {
    e.preventDefault();
    run(async () => {
      const data = await api('quizzes', { topic, level });
      setQuiz(data); setPicked(Array(data.questions.length).fill(-1)); setResult(null);
    });
  };
  const submit = () => run(async () => setResult(await api(`quizzes/${quiz.id}/submit`, { answers: picked })));

  return (
    <section>
      <h1 className="text-2xl font-semibold">Quiz</h1>
      <form onSubmit={start} className="mt-4 flex flex-wrap gap-2">
        <input required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic, for example SQL joins" aria-label="Topic" className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2" />
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level" className="rounded-md border border-slate-300 bg-white px-3">
          <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
        </select>
        <button disabled={busy} className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-60">{busy ? 'Please wait…' : 'Make quiz'}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {result && <p className="mt-6 text-xl font-semibold">You scored {result.score} out of {quiz.questions.length}</p>}
      {quiz?.questions.map((q, i) => (
        <fieldset key={`${quiz.id}-${i}`} disabled={!!result} className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
          <p className="font-medium">{i + 1}. {q.question}</p>
          {q.options.map((o, j) => (
            <label key={j} className={`mt-2 flex gap-2 rounded-md p-2 ${result?.review[i].answer === j ? 'bg-emerald-100' : result && picked[i] === j ? 'bg-red-100' : ''}`}>
              <input type="radio" name={`q${i}`} checked={picked[i] === j} onChange={() => setPicked(picked.map((p, k) => (k === i ? j : p)))} />{o}
            </label>
          ))}
          {result && <p className="mt-3 text-sm text-slate-600">{result.review[i].explanation}</p>}
        </fieldset>
      ))}
      {quiz && !result && <button onClick={submit} disabled={busy} className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-white">Submit answers</button>}
      {!!history.length && (
        <>
          <h2 className="mt-10 font-semibold">Past scores</h2>
          <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white text-sm">
            {history.map((h) => <li key={h._id} className="flex justify-between gap-3 p-3"><span className="truncate">{h.topic}</span><span>{h.score}/5</span></li>)}
          </ul>
        </>
      )}
    </section>
  );
}
