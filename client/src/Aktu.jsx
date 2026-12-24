import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';
import { Book, Shelf } from './Shelf.jsx';

// Only subjects that were checked are listed. Confirm codes with your college scheme.
const known = {
  3: ['Data Structure', 'Computer Organization and Architecture', 'Discrete Structures and Theory of Logic', 'Technical Communication', 'Python Programming', 'Cyber Security'],
  4: ['Operating System', 'Theory of Automata and Formal Languages', 'Universal Human Values', 'Mathematics IV'],
};
const official = 'https://fms.aktu.ac.in/Resources/aktu/pdf/syllabus/Syllabus2627/CSE_Stream_AKTU_UG_B_Tech__Course_Structure_Syllabus_Evaluation_Scheme_Hyperlinked.pdf';

const read = (key) => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };

export default function Aktu() {
  const [sem, setSem] = useState(3);
  const [subject, setSubject] = useState('');
  const [custom, setCustom] = useState('');
  const [unit, setUnit] = useState(1);
  const [syllabus, setSyllabus] = useState('');
  const [language, setLanguage] = useState('Hinglish');
  const reader = useExplain();
  const key = `aktu:${sem}:${subject}:${unit}`;

  const choose = (s, u = 1) => { setSubject(s); setUnit(u); setSyllabus(read(`aktu:${sem}:${s}:${u}`)); };
  const save = (value) => { setSyllabus(value); try { localStorage.setItem(key, value); } catch { /* storage is off */ } };
  const ask = (kind, label) => reader.explain(`${subject}, Unit ${unit}: ${label}`,
    { kind, language, level: 'intermediate', input: `AKTU B.Tech semester ${sem}, ${subject}, Unit ${unit}. Unit syllabus:\n${syllabus}` });

  return (
    <section>
      <h1>AKTU B.Tech</h1>
      <a href={official} target="_blank" rel="noreferrer" className="mt-1 block text-sm text-teal-700 underline">Official first year CSE syllabus, 2026-27</a>
      <div className="mt-4 flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <button key={n} onClick={() => { setSem(n); setSubject(''); }} aria-pressed={n === sem} className={`rounded-full border px-4 py-2 text-sm ${n === sem ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>Sem {n}</button>
        ))}
      </div>
      {known[sem] && <Shelf key={sem} title={`Semester ${sem}`}>{known[sem].map((s) => <Book key={s} title={s} selected={s === subject} onClick={() => choose(s)} />)}</Shelf>}
      <form onSubmit={(e) => { e.preventDefault(); choose(custom.trim()); }} className="mt-3 flex gap-2">
        <input required maxLength={100} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add your subject name" aria-label="Subject name" className="min-w-0 flex-1 rounded-md border border-stone-300 px-3 py-2" />
        <button className="rounded-md border border-teal-700 px-4 text-teal-800">Open</button>
      </form>
      {subject && (
        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-serif text-xl font-semibold">{subject}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((u) => <button key={u} onClick={() => choose(subject, u)} aria-pressed={u === unit} className={`rounded-md px-3 py-1 text-sm ${u === unit ? 'bg-amber-400 font-semibold' : 'bg-stone-100'}`}>Unit {u}</button>)}
          </div>
          <textarea rows={4} maxLength={3000} value={syllabus} onChange={(e) => save(e.target.value)} aria-label="Unit syllabus" placeholder={`Paste the Unit ${unit} topics from the official syllabus`} className="mt-3 w-full rounded-md border border-stone-300 p-3" />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
            {[['lesson', 'Learn'], ['summary', 'Revise'], ['exam', 'Practice questions']].map(([kind, label]) => (
              <button key={kind} disabled={!syllabus.trim() || reader.busy} onClick={() => ask(kind, label)} className="rounded-md bg-teal-700 px-4 py-2 text-white disabled:opacity-50">{label}</button>
            ))}
          </div>
        </div>
      )}
      <Reader {...reader} />
    </section>
  );
}
