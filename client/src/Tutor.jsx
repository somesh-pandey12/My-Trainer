import { useEffect, useState } from 'react';
import { Answer, SaveNote } from './Answer.jsx';

export default function Tutor({ draft = '' }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState(draft);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    fetch('/api/v1/tutor')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setMessages(d.messages))
      .catch(() => setError('Could not load your chat. Refresh the page.'))
      .finally(() => setBusy(false));
  }, []);

  async function ask(e) {
    e.preventDefault();
    const text = question.trim();
    if (!text) return;
    const before = messages;
    let answer = '';
    let finished = false;
    const show = () => setMessages([...before, { role: 'student', text }, { role: 'tutor', text: answer || 'Thinking…' }]);
    setBusy(true);
    setError('');
    setQuestion('');
    show();
    try {
      const res = await fetch('/api/v1/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const events = buffer.split('\n\n');
        buffer = events.pop();
        for (const event of events) {
          const data = JSON.parse(event.slice(6));
          if (data.error) throw new Error(data.error);
          if (data.done) finished = true;
          if (data.text) { answer += data.text; show(); }
        }
      }
      if (!finished) throw new Error('The answer was cut off. Please ask again.');
    } catch (err) {
      setError(err.message);
      setMessages(before);
      setQuestion(text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex min-h-[70vh] flex-col">
      <div className="flex-1 space-y-4">
        {!messages.length && !busy && <p className="text-slate-600">Ask your first question, for example “What is normalization in DBMS?”</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'student' ? 'ml-12 rounded-lg bg-indigo-600 p-3 text-white' : 'space-y-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-white [&_ul]:list-disc [&_ul]:pl-5'}>
            <Answer text={m.text} />
            {m.role === 'tutor' && !busy && <SaveNote title={messages[i - 1]?.text || 'Tutor answer'} body={m.text} />}
          </div>
        ))}
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      <form onSubmit={ask} className="sticky bottom-0 mt-6 flex gap-2 bg-slate-50 py-4">
        <input aria-label="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={4000}
          placeholder="Type your question" className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2" />
        <button disabled={busy} className="rounded-md bg-indigo-600 px-4 text-white disabled:opacity-60">Ask</button>
      </form>
    </section>
  );
}
