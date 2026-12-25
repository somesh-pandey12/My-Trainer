import { useState } from 'react';
import { Book, Shelf } from './Shelf.jsx';
import { tracks } from './catalog.js';
import Countdown from './Countdown.jsx';
import QuickTools from './QuickTools.jsx';

const slides = [
  ['Pick a book, start a chapter', 'Lessons from basics to advanced in English, Hindi or Hinglish.', 'Open library', 'subjects'],
  ['Stuck on a question?', 'Upload a photo and go through the solution step by step.', 'Solve from photo', 'solver'],
  ['Check what you remember', 'Take a five question quiz on any topic.', 'Start a quiz', 'quiz'],
];

export default function Home({ name, status, recent, go, openTrack }) {
  const [at, setAt] = useState(0);
  const [title, text, action, page] = slides[at];
  return (
    <>
      <h1>Welcome, {name}</h1>
      <p className="mt-1 text-stone-600">{status}</p>
      <Countdown />
      <QuickTools go={go} />
      <div className="mt-6 rounded-2xl bg-teal-950 p-7 text-white sm:p-10">
        <div className="min-h-[9rem]">
          <p className="font-serif text-2xl font-semibold sm:text-3xl">{title}</p>
          <p className="mt-2 text-teal-100">{text}</p>
          <button onClick={() => go(page)} className="mt-5 rounded-md bg-amber-400 px-4 py-2 font-semibold text-stone-900">{action}</button>
        </div>
        <div className="mt-4 flex gap-2">
          {slides.map((s, i) => <button key={s[0]} onClick={() => setAt(i)} aria-label={`Slide ${i + 1}`} aria-current={i === at} className={`h-2 rounded-full ${i === at ? 'w-8 bg-amber-400' : 'w-2 bg-white/40'}`} />)}
        </div>
      </div>
      <Shelf title="Choose your goal">
        {Object.keys(tracks).map((t) => <Book key={t} title={t} note={`${Object.keys(tracks[t]).length} section(s)`} onClick={() => openTrack(t)} />)}
      </Shelf>
      <h2 className="mt-6 font-serif text-xl font-semibold">Your recent questions</h2>
      <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
        {recent.map((m) => <li key={m._id} className="truncate p-4 text-sm">{m.text}</li>)}
        {!recent.length && <li className="p-4 text-sm text-stone-600">Questions you ask the tutor will appear here.</li>}
      </ul>
    </>
  );
}
