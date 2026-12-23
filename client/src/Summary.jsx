import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';

export default function Summary() {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('English');
  const reader = useExplain();
  const submit = (e) => {
    e.preventDefault();
    reader.explain(`Summary: ${input.trim().slice(0, 60)}`, { kind: 'summary', input, level: 'intermediate', language });
  };
  return (
    <section>
      <h1>Summary generator</h1>
      <form onSubmit={submit} className="mt-5">
        <textarea required maxLength={12000} rows={8} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Topic or text"
          placeholder="Type a topic, or paste your notes or a chapter" className="w-full rounded-xl border border-stone-300 p-4" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
          <button disabled={reader.busy} className="rounded-md bg-teal-700 px-5 py-2 text-white disabled:opacity-60">Make summary</button>
        </div>
      </form>
      <Reader {...reader} />
    </section>
  );
}
