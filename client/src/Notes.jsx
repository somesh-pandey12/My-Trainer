import { useEffect, useState } from 'react';
import { api, Answer } from './Answer.jsx';

export default function Notes() {
  const [notes, setNotes] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { api('notes').then(setNotes).catch((e) => setError(e.message)); }, []);

  const remove = (id) => {
    if (!window.confirm('Delete this note?')) return;
    api(`notes/${id}`, undefined, 'DELETE')
      .then(() => setNotes((all) => all.filter((n) => n._id !== id)))
      .catch((e) => setError(e.message));
  };
  const shown = notes?.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <h1 className="text-2xl font-semibold">Notes</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your notes" aria-label="Search notes" className="mt-4 w-full rounded-md border border-slate-300 px-3 py-2" />
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {shown && !shown.length && <p className="mt-4 text-slate-600">No notes found. Use “Save to notes” under any answer.</p>}
      {shown?.map((n) => (
        <details key={n._id} className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-medium">{n.title}</summary>
          <div className="mt-3"><Answer text={n.body} /></div>
          <button onClick={() => remove(n._id)} className="mt-3 text-sm text-red-700">Delete</button>
        </details>
      ))}
    </section>
  );
}
