import { useRef, useState } from 'react';
import ReadingActions from './ReadingActions.jsx';
import { api, Answer, SaveNote } from './Answer.jsx';

// Fetches a lesson or summary and shows it as a comfortable reading page
export function useExplain() {
  const [page, setPage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function explain(title, body) {
    setBusy(true); setError(''); setPage(null);
    try {
      const { answer } = await api('explain', body);
      setPage({ title, answer });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return { page, busy, error, explain };
}

export function Reader({ page, busy, error }) {
  const [size, setSize] = useState(18);
  const content = useRef(null);
  if (busy) return (
    <div role="status" aria-label="Loading" className="mt-8 animate-pulse space-y-3">
      {['w-1/2', 'w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'].map((w, i) => <div key={i} className={`h-4 rounded bg-stone-200 ${w}`} />)}
    </div>
  );
  if (error) return <p role="alert" className="mt-8 text-red-700">{error}</p>;
  if (!page) return null;
  return (
    <article className="mt-8 rounded-xl border border-stone-200 bg-white px-5 py-8 sm:px-12">
      <div className="flex flex-wrap justify-end gap-3 text-sm text-stone-600">
        <button onClick={() => setSize(Math.max(15, size - 2))} aria-label="Smaller text">A−</button>
        <button onClick={() => setSize(Math.min(24, size + 2))} aria-label="Larger text">A+</button>
        <ReadingActions key={`read-${page.answer}`} target={content} />
        <SaveNote key={page.answer} title={page.title} body={page.answer} />
      </div>
      <div ref={content}>
      <h2 className="mb-6 font-serif text-3xl font-semibold">{page.title}</h2>
      <div className="mx-auto max-w-prose font-serif leading-8" style={{ fontSize: size }}><Answer text={page.answer} /></div>
      </div>
    </article>
  );
}

export function Choice({ label, value, onChange, options }) {
  return (
    <label className="text-sm text-stone-600">{label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded-md border border-stone-300 bg-white px-2 py-2 capitalize text-stone-900">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
