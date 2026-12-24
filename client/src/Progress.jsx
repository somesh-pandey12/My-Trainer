import { useEffect, useState } from 'react';
import { api } from './Answer.jsx';

export default function Progress() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('progress').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p role="alert" className="text-red-700">{error}</p>;
  if (!data) return <div className="h-40 animate-pulse rounded-xl bg-stone-200" />;
  const max = Math.max(1, ...data.week.map((d) => d.count));
  const cards = [['Day streak', data.streak], ['Questions asked', data.questions], ['Quizzes done', data.quizzes],
    ['Quiz accuracy', data.accuracy === null ? 'No quiz yet' : `${data.accuracy}%`], ['Saved notes', data.notes]];

  return (
    <section>
      <h1>Your progress</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-sm text-stone-600">{label}</p>
            <p className="mt-1 font-serif text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-8 font-serif text-xl font-semibold">Last 7 days</h2>
      <div className="mt-3 flex h-48 items-end gap-3 rounded-xl border border-stone-200 bg-white p-4">
        {data.week.map((d) => (
          <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
            <span>{d.count}</span>
            <div className="w-full rounded-t bg-teal-700" style={{ height: `${(d.count / max) * 75}%` }} />
            <span>{new Date(d.day).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
