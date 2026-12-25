import { useEffect, useState } from 'react';
import { api } from './Answer.jsx';
import Quiz from './Quiz.jsx';
import { Reader, Choice, useExplain } from './Reader.jsx';

export default function Today() {
  const [weak, setWeak] = useState(null);
  const [round, setRound] = useState(0);
  const [subject, setSubject] = useState('');
  const [hours, setHours] = useState('4 hours');
  const [error, setError] = useState('');
  const reader = useExplain();
  useEffect(() => { api('weak').then(setWeak).catch((e) => setError(e.message)); }, []);

  // Two rounds of five: your weakest topics first
  const topics = [weak?.[0]?.topic || 'General aptitude', weak?.[1]?.topic || weak?.[0]?.topic || 'Basic mathematics'];
  const plan = (e) => {
    e.preventDefault();
    reader.explain(`Night before: ${subject}`, { kind: 'nightplan', input: `Subject: ${subject}. Time left: ${hours}.`, level: 'intermediate', language: 'English' });
  };

  return (
    <section>
      <h1>Today</h1>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      <h2 className="mt-5 font-serif text-xl font-semibold">Weak topics</h2>
      {weak && !weak.length && <p className="mt-2 text-stone-600">No weak topics yet. Take a few quizzes and they will show up here.</p>}
      {weak?.map((w) => (
        <div key={w.topic} className="mt-2 rounded-xl border border-stone-200 bg-white p-3">
          <div className="flex justify-between gap-3 text-sm"><span className="truncate">{w.topic}</span><span>{w.accuracy}%</span></div>
          <div className="mt-2 h-2 rounded-full bg-stone-200"><div className="h-2 rounded-full bg-amber-500" style={{ width: `${w.accuracy}%` }} /></div>
        </div>
      ))}
      <h2 className="mt-8 font-serif text-xl font-semibold">Daily 10</h2>
      <div className="mt-2 flex gap-2">
        {[0, 1].map((n) => <button key={n} onClick={() => setRound(n)} aria-pressed={n === round} className={`rounded-full border px-4 py-2 text-sm ${n === round ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>Round {n + 1}</button>)}
      </div>
      {weak && [0, 1].map((n) => <div key={n} hidden={n !== round} className="mt-4"><Quiz initialTopic={topics[n]} /></div>)}
      <h2 className="mt-10 font-serif text-xl font-semibold">Night before the exam</h2>
      <form onSubmit={plan} className="mt-2 flex flex-wrap items-center gap-3">
        <input required maxLength={100} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject" className="min-w-0 flex-1 rounded-md border border-stone-300 px-3" />
        <Choice label="Time left" value={hours} onChange={setHours} options={['2 hours', '4 hours', '8 hours']} />
        <button disabled={reader.busy} className="rounded-md bg-teal-700 px-4 py-2 text-white disabled:opacity-60">Make my plan</button>
      </form>
      <Reader {...reader} />
    </section>
  );
}
