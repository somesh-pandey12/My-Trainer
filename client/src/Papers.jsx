import { useEffect, useState } from 'react';
import { Choice, Reader, useExplain } from './Reader.jsx';

const official = { UPSC: 'https://upsc.gov.in', AKTU: 'https://aktu.ac.in', 'JEE Main': 'https://jeemain.nta.nic.in', NEET: 'https://neet.nta.nic.in', GATE: 'https://gate2027.iitm.ac.in/download' };

export default function Papers() {
  const [exam, setExam] = useState('GATE');
  const [subject, setSubject] = useState('');
  const [year, setYear] = useState('All');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [version, setVersion] = useState(0);
  const solver = useExplain();

  useEffect(() => {
    let current = true;
    setData(null);
    fetch(`/api/v1/papers?${new URLSearchParams({ exam, year: year === 'All' ? '' : year, subject, page })}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => current && setData(d))
      .catch(() => current && setMessage('Could not load the papers.'));
    return () => { current = false; };
  }, [exam, year, subject, page, version]);

  async function upload(file) {
    if (!file) return;
    try {
      const res = await fetch('/api/v1/papers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: await file.text() });
      const out = await res.json();
      setMessage(res.ok ? `Saved ${out.saved} questions.` : out.message);
      setVersion((v) => v + 1);
    } catch {
      setMessage('Upload failed. Use a JSON file under 100 KB.');
    }
  }

  return (
    <section>
      <h1>Previous year papers</h1>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Choice label="Exam" value={exam} onChange={(v) => { setExam(v); setPage(1); }} options={Object.keys(official)} />
        <Choice label="Year" value={year} onChange={(v) => { setYear(v); setPage(1); }} options={['All', '2026', '2025', '2024', '2023', '2022']} />
        <input value={subject} onChange={(e) => { setSubject(e.target.value); setPage(1); }} placeholder="Filter by subject" aria-label="Subject" className="rounded-md border border-stone-300 px-3 py-2 text-sm" />
        <a href={official[exam]} target="_blank" rel="noreferrer" className="text-sm text-teal-700 underline">Official website</a>
      </div>
      {data?.canImport && <label className="mt-4 block text-sm">Admin: add questions (JSON)<input type="file" accept=".json" onChange={(e) => upload(e.target.files[0])} className="ml-2" /></label>}
      {message && <p role="status" className="mt-3 text-sm">{message}</p>}
      {!data && <div className="mt-5 animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-lg bg-stone-200" />)}</div>}
      {data && !data.items.length && <p className="mt-6 text-stone-600">No questions added yet. Download the paper from the official website.</p>}
      {data?.items.map((q) => (
        <article key={q._id} className="mt-4 rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">{q.exam} {q.year}, {q.subject}</p>
          <p className="mt-2 whitespace-pre-wrap font-serif text-lg">{q.question}</p>
          <ol className="mt-2 list-[upper-alpha] pl-6">{q.options.map((o) => <li key={o}>{o}</li>)}</ol>
          <details className="mt-3"><summary className="cursor-pointer text-teal-700">Show answer</summary><p>{q.answer}</p></details>
          <div className="mt-2 flex gap-4 text-sm">
            <button disabled={solver.busy} onClick={() => solver.explain('Solution', { kind: 'solve', input: `${q.question}\n${q.options.join('\n')}`, level: 'advanced', language: 'English' })} className="font-medium text-teal-700">Explain the solution</button>
            <a href={q.source} target="_blank" rel="noreferrer" className="underline">Source</a>
          </div>
        </article>
      ))}
      {data?.pages > 1 && <div className="mt-4 flex gap-4"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>{page} of {data.pages}</span><button disabled={page === data.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
      <Reader {...solver} />
    </section>
  );
}
