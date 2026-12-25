import { useEffect, useRef, useState } from 'react';
import ReadingActions from './ReadingActions.jsx';
import { api, Answer } from './Answer.jsx';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('English');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const content = useRef(null);

  useEffect(() => {
    api('notes').then(setNotes).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  async function create(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    setBusy(true);
    setError('');
    try {
      const { answer } = await api('explain', { kind: 'summary', input: topic, level: 'intermediate', language });
      const note = await api('notes', { title: topic.trim().slice(0, 120), body: answer });
      setNotes((all) => [note, ...all]);
      setOpenId(note._id);
      setSearch('');
      setTopic('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const remove = (id) => {
    if (!window.confirm('Delete this note?')) return;
    api(`notes/${id}`, undefined, 'DELETE')
      .then(() => setNotes((all) => all.filter((n) => n._id !== id)))
      .catch((e) => setError(e.message));
  };
  const shown = notes.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <h1>Notes</h1>
      <form onSubmit={create} className="mt-5 rounded-2xl bg-teal-950 p-6 text-white">
        <label htmlFor="topic" className="font-serif text-xl font-semibold">Which topic do you want notes on?</label>
        <div className="mt-4 flex flex-wrap gap-2">
          <input id="topic" required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="For example, deadlock in operating systems" className="min-w-0 flex-1 rounded-md px-3 py-2 text-stone-900" />
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className="rounded-md px-2 text-stone-900">
            <option>English</option><option>Hindi</option><option>Hinglish</option>
          </select>
          <button disabled={busy} className="rounded-md bg-amber-400 px-4 py-2 font-semibold text-stone-900 disabled:opacity-60">{busy ? 'Writing…' : 'Make notes'}</button>
        </div>
      </form>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {busy && <div className="mt-4 animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-4 rounded bg-stone-200" />)}</div>}
      <h2 className="mt-8 font-serif text-xl font-semibold">Saved notes</h2>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your saved notes" aria-label="Search notes" className="mt-3 w-full rounded-md border border-stone-300 px-3 py-2" />
      {loading && <p className="mt-4 text-stone-600">Loading…</p>}
      {!loading && !shown.length && <p className="mt-4 text-stone-600">{notes.length ? 'No note matches your search.' : 'No notes yet. Type a topic in the box to make your first one.'}</p>}
      {shown.map((n) => (
        <article key={n._id} className="mt-3 rounded-xl border border-stone-200 bg-white p-4">
          <button onClick={() => setOpenId(openId === n._id ? '' : n._id)} aria-expanded={openId === n._id} className="w-full text-left font-serif text-lg font-semibold">{n.title}</button>
          {openId === n._id && (
            <div className="mt-3 font-serif leading-8">
              <div ref={content}><Answer text={n.body} /></div>
              <div className="mt-3"><ReadingActions target={content} /></div>
              <button onClick={() => remove(n._id)} className="mt-3 font-sans text-sm text-red-700">Delete</button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
