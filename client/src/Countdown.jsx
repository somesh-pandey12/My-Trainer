import { useState } from 'react';

const load = () => { try { return JSON.parse(localStorage.getItem('exam')) || {}; } catch { return {}; } };

export default function Countdown() {
  const [exam, setExam] = useState(load);
  const update = (change) => {
    const next = { ...exam, ...change };
    setExam(next);
    try { localStorage.setItem('exam', JSON.stringify(next)); } catch { /* storage is off */ }
  };
  const days = exam.date ? Math.ceil((new Date(`${exam.date}T00:00:00`) - new Date().setHours(0, 0, 0, 0)) / 86400000) : null;
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <p className="mr-auto font-serif text-lg font-semibold">
        {days === null ? 'When is your exam?' : days > 0 ? `${days} days left for ${exam.name || 'your exam'}` : days === 0 ? 'Your exam is today. All the best!' : 'That date has passed. Set your next one.'}
      </p>
      <input value={exam.name || ''} maxLength={40} onChange={(e) => update({ name: e.target.value })} placeholder="Exam name" aria-label="Exam name" className="rounded-md border border-stone-300 px-3" />
      <input type="date" value={exam.date || ''} onChange={(e) => update({ date: e.target.value })} aria-label="Exam date" className="rounded-md border border-stone-300 px-3" />
    </div>
  );
}
