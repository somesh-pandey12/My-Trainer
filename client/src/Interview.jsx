import { useRef, useState } from 'react';
import { api, Answer, SaveNote } from './Answer.jsx';

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
const TOTAL = 5;

export default function Interview() {
  const [about, setAbout] = useState('');
  const [language, setLanguage] = useState('English');
  const [turns, setTurns] = useState([]);
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState('');
  const [report, setReport] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const mic = useRef(null);
  const [listening, setListening] = useState(false);

  const say = (words) => {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(words.replace(/[#*_]/g, ''));
    voice.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
    speechSynthesis.speak(voice);
  };
  const ask = (kind, done) => api('explain', {
    kind, language, level: 'advanced',
    input: `Candidate background: ${about.slice(0, 1000)}\n${done.map((t) => `Question: ${t.q}\nAnswer: ${t.a.slice(0, 1800)}`).join('\n')}`,
  });

  async function next(done) {
    mic.current?.stop();
    window.speechSynthesis?.cancel();
    setBusy(true); setError('');
    try {
      if (done.length === TOTAL) {
        setReport((await ask('interviewReport', done)).answer);
        setQuestion('');
      } else {
        const { answer } = await ask('interviewQuestion', done);
        setQuestion(answer);
        say(answer);
      }
      setTurns(done);
      setReply('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function listen() {
    if (listening) return mic.current.stop();
    window.speechSynthesis?.cancel();
    const rec = new Speech();
    rec.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
    rec.continuous = true;
    rec.onresult = (e) => {
      const heard = Array.from(e.results).slice(e.resultIndex).map((r) => r[0].transcript).join(' ');
      setReply((old) => `${old} ${heard}`.trim());
    };
    rec.onerror = () => setError('Microphone did not work. You can type your answer.');
    rec.onend = () => setListening(false);
    mic.current = rec;
    rec.start();
    setListening(true);
  }

  const button = 'rounded-md bg-teal-700 px-4 py-2 text-white disabled:opacity-50';
  return (
    <div className="mt-5 space-y-3">
      {!question && !report && (
        <>
          <textarea rows={4} maxLength={1000} value={about} onChange={(e) => setAbout(e.target.value)} aria-label="About you" placeholder="Tell the panel about yourself: education, home state, hobbies, work" className="w-full rounded-md border border-stone-300 p-3" />
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className="rounded-md border border-stone-300 bg-white p-2"><option>English</option><option>Hindi</option><option>Hinglish</option></select>
          <button disabled={busy || !about.trim()} onClick={() => next([])} className={`${button} ml-3`}>{busy ? 'Please wait…' : 'Start interview'}</button>
        </>
      )}
      {question && (
        <div className="rounded-2xl bg-teal-950 p-6 text-white">
          <p className="text-sm text-teal-200">Question {turns.length + 1} of {TOTAL}</p>
          <p className="mt-2 font-serif text-xl">{question}</p>
          <button onClick={() => say(question)} className="mt-3 text-sm underline">Hear again</button>
          <textarea rows={5} maxLength={1800} value={reply} onChange={(e) => setReply(e.target.value)} aria-label="Your answer" placeholder="Speak or type your answer" className="mt-4 w-full rounded-md p-3 text-stone-900" />
          <div className="mt-3 flex gap-3">
            {Speech && <button onClick={listen} className="rounded-md bg-amber-400 px-4 py-2 font-semibold text-stone-900">{listening ? 'Stop mic' : 'Speak'}</button>}
            <button disabled={busy || !reply.trim()} onClick={() => next([...turns, { q: question, a: reply }])} className={button}>{busy ? 'Listening to you…' : 'Submit answer'}</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {report && (
        <article className="rounded-xl border border-stone-200 bg-white p-6 font-serif leading-8">
          <Answer text={report} /><SaveNote title="Mock interview report" body={report} />
          <button onClick={() => { setReport(''); setTurns([]); }} className="ml-4 font-sans text-sm underline">New interview</button>
        </article>
      )}
    </div>
  );
}
