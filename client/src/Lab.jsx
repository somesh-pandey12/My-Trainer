import { useEffect, useState } from 'react';
import { api, Answer, SaveNote } from './Answer.jsx';

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;

function TeachBack() {
  const [topic, setTopic] = useState('');
  const [explanation, setExplanation] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  function speak() {
    const mic = new Speech();
    mic.lang = 'en-IN';
    mic.onresult = (e) => setExplanation((old) => `${old} ${e.results[0][0].transcript}`.trim().slice(0, 5000));
    mic.onerror = () => setError('Could not hear you. Check microphone permission.');
    mic.onend = () => setListening(false);
    setError('');
    setListening(true);
    mic.start();
  }
  async function check(e) {
    e.preventDefault();
    setBusy(true); setError(''); setResult('');
    try {
      setResult((await api('teachback', { topic, explanation })).answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p className="mt-4 text-stone-600">Explain a topic as if you are teaching a friend. See what you really understand.</p>
      <form onSubmit={check} className="mt-4 space-y-3">
        <input required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic" aria-label="Topic" className="w-full rounded-md border border-stone-300 px-3 py-2" />
        <textarea required rows={6} maxLength={5000} value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Explain it in your own words" aria-label="Your explanation" className="w-full rounded-md border border-stone-300 p-3" />
        <div className="flex gap-3">
          {Speech && <button type="button" onClick={speak} disabled={listening} className="rounded-md border border-stone-300 bg-white px-4 py-2">{listening ? 'Listening…' : 'Speak'}</button>}
          <button disabled={busy} className="rounded-md bg-teal-700 px-5 py-2 text-white disabled:opacity-60">{busy ? 'Checking…' : 'Check my understanding'}</button>
        </div>
      </form>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {result && (
        <article className="mt-6 rounded-xl border border-stone-200 bg-white p-6 font-serif leading-8">
          <Answer text={result} />
          <SaveNote key={result} title={`Teach back: ${topic}`} body={result} />
        </article>
      )}
    </>
  );
}

function Mistakes() {
  const [items, setItems] = useState(null);
  const [picked, setPicked] = useState({});
  const [error, setError] = useState('');
  useEffect(() => { api('mistakes').then(setItems).catch((e) => setError(e.message)); }, []);

  if (error) return <p role="alert" className="mt-4 text-red-700">{error}</p>;
  if (!items) return <div className="mt-4 h-32 animate-pulse rounded-xl bg-stone-200" />;
  if (!items.length) return <p className="mt-4 text-stone-600">No mistakes saved yet. Questions you get wrong in new quizzes will show up here.</p>;
  return items.map((m) => (
    <article key={m.id} className="mt-4 rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-sm text-stone-500">{m.topic}</p>
      <p className="font-medium">{m.question}</p>
      {m.options.map((o, i) => (
        <button key={o} disabled={picked[m.id] !== undefined} onClick={() => setPicked({ ...picked, [m.id]: i })}
          className={`mt-2 block w-full rounded-md border p-2 text-left ${picked[m.id] === undefined ? 'border-stone-200' : i === m.answer ? 'border-emerald-600 bg-emerald-100' : picked[m.id] === i ? 'border-red-600 bg-red-100' : 'border-stone-200'}`}>{o}</button>
      ))}
      {picked[m.id] !== undefined && <p className="mt-3 text-sm text-stone-600">{m.explanation}</p>}
    </article>
  ));
}

export default function Lab() {
  const [tab, setTab] = useState('Teach it back');
  return (
    <section>
      <h1>Revision Lab</h1>
      <div className="mt-4 flex gap-6 border-b border-stone-200">
        {['Teach it back', 'Mistake book'].map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`pb-2 ${tab === t ? 'border-b-2 border-teal-700 font-semibold text-teal-800' : 'text-stone-600'}`}>{t}</button>
        ))}
      </div>
      {tab === 'Teach it back' ? <TeachBack /> : <Mistakes />}
    </section>
  );
}
