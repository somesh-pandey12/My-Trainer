import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';
import { tracks } from './catalog.js';
import { Book, Shelf } from './Shelf.jsx';

export default function Subjects({ initialTrack }) {
  const [track, setTrack] = useState(initialTrack);
  const [group, setGroup] = useState(Object.keys(tracks[initialTrack])[0]);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('beginner');
  const [language, setLanguage] = useState('English');
  const reader = useExplain();
  const context = `${track}, ${group}, ${subject}`;
  const ask = (kind, title, input) => reader.explain(title, { kind, input, level, language });
  const chip = (label, on, onClick) => (
    <button key={label} onClick={onClick} aria-pressed={on}
      className={`rounded-full border px-4 py-2 text-sm ${on ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>{label}</button>
  );

  return (
    <section>
      <h1>Library</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {Object.keys(tracks).map((t) => chip(t, t === track, () => { setTrack(t); setGroup(Object.keys(tracks[t])[0]); setSubject(''); }))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-200 pt-3">
        {Object.keys(tracks[track]).map((g) => chip(g, g === group, () => { setGroup(g); setSubject(''); }))}
      </div>
      <Shelf key={`${track}-${group}`} title={`${group} books`}>
        {tracks[track][group].map((s) => <Book key={s} title={s} selected={s === subject} onClick={() => setSubject(s)} />)}
      </Shelf>
      {subject && (
        <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); ask('lesson', topic, `${context}: ${topic}`); }}>
          <div className="flex flex-wrap gap-4">
            <Choice label="Level" value={level} onChange={setLevel} options={['beginner', 'intermediate', 'advanced']} />
            <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
            <button type="button" disabled={reader.busy} onClick={() => ask('syllabus', `${subject} topics`, context)} className="text-sm font-medium text-teal-700">Show topic list</button>
          </div>
          <div className="flex gap-2">
            <input required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic" placeholder={`Which topic in ${subject}?`} className="min-w-0 flex-1 rounded-md border border-stone-300 px-3 py-2" />
            <button disabled={reader.busy} className="rounded-md bg-teal-700 px-5 text-white disabled:opacity-60">Study</button>
          </div>
        </form>
      )}
      <Reader {...reader} />
    </section>
  );
}
