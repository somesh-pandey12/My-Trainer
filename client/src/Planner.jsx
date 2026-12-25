import { useState } from 'react';

const today = () => new Date().toLocaleDateString('en-CA');
const load = () => { try { return JSON.parse(localStorage.getItem('plan')) || []; } catch { return []; } };

export default function Planner() {
  const [tasks, setTasks] = useState(load);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today);
  const save = (next) => {
    setTasks(next);
    try { localStorage.setItem('plan', JSON.stringify(next)); } catch { /* storage is off */ }
  };
  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    save([...tasks, { id: Date.now(), title: title.trim(), date, done: false }]);
    setTitle('');
  };
  const done = tasks.filter((t) => t.done).length;
  const groups = [['Missed', (t) => !t.done && t.date < today()], ['Today', (t) => t.date === today()],
    ['Coming up', (t) => t.date > today()], ['Finished earlier', (t) => t.done && t.date < today()]];

  return (
    <section>
      <h1>Study planner</h1>
      <form onSubmit={add} className="mt-4 flex flex-wrap gap-2">
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="What will you study?" aria-label="Task" className="min-w-0 flex-1 rounded-md border border-stone-300 px-3" />
        <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" className="rounded-md border border-stone-300 px-3" />
        <button className="rounded-md bg-teal-700 px-5 py-2 text-white">Add</button>
      </form>
      {!!tasks.length && (
        <div className="mt-5">
          <p className="text-sm text-stone-600">{done} of {tasks.length} done</p>
          <div className="mt-1 h-2 rounded-full bg-stone-200"><div className="h-2 rounded-full bg-teal-600" style={{ width: `${(done / tasks.length) * 100}%` }} /></div>
        </div>
      )}
      {groups.map(([label, match]) => {
        const list = tasks.filter(match);
        return !!list.length && (
          <div key={label} className="mt-6">
            <h2 className="font-serif text-lg font-semibold">{label}</h2>
            {list.map((t) => (
              <div key={t.id} className="mt-2 flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3">
                <input type="checkbox" checked={t.done} aria-label={t.title} onChange={() => save(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="h-5 w-5" />
                <span className={`flex-1 ${t.done ? 'text-stone-400 line-through' : ''}`}>{t.title}</span>
                {label === 'Missed' && <button onClick={() => save(tasks.map((x) => (x.id === t.id ? { ...x, date: today() } : x)))} className="text-sm text-teal-700">Move to today</button>}
                <button onClick={() => save(tasks.filter((x) => x.id !== t.id))} className="text-sm text-red-700">Remove</button>
              </div>
            ))}
          </div>
        );
      })}
      {!tasks.length && <p className="mt-6 text-stone-600">Add your first task. Small daily targets work well.</p>}
    </section>
  );
}
