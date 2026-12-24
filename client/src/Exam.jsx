import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';
import { Book, Shelf } from './Shelf.jsx';
import Quiz from './Quiz.jsx';
import Interview from './Interview.jsx';
import { tracks } from './catalog.js';

const upsc = ['History', 'Geography', 'Indian Polity', 'Economy', 'Environment', 'Science and Technology', 'International Relations', 'Internal Security', 'Ethics', 'Indian Society', 'CSAT', 'Essay'];

export default function Exam({ name }) {
  const subjects = name === 'UPSC' ? upsc : tracks.GATE['CSE paper'];
  const tabs = name === 'UPSC' ? ['Study', 'Prelims', 'Mains', 'Interview'] : ['Study', 'Practice'];
  const [tab, setTab] = useState('Study');
  const [subject, setSubject] = useState(subjects[0]);
  const [topic, setTopic] = useState('');
  const [answer, setAnswer] = useState('');
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('English');
  const reader = useExplain();
  const run = (kind, title, input) => reader.explain(title, { kind, input, language, level: 'advanced' });
  const field = 'w-full rounded-md border border-stone-300 p-3';
  const button = 'rounded-md bg-teal-700 px-4 py-2 text-white disabled:opacity-50';

  return (
    <section>
      <h1>{name === 'UPSC' ? 'UPSC Civil Services' : 'GATE CSE'}</h1>
      <a href={name === 'UPSC' ? 'https://upsc.gov.in' : 'https://gate2027.iitm.ac.in/download'} target="_blank" rel="noreferrer" className="text-sm text-teal-700 underline">Official website</a>
      <div className="mt-4 flex gap-6 border-b border-stone-200">
        {tabs.map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={t === tab} className={`pb-2 ${t === tab ? 'border-b-2 border-teal-700 font-semibold' : 'text-stone-600'}`}>{t}</button>)}
      </div>
      {tab !== 'Interview' && <Shelf title="Subjects">{subjects.map((s) => <Book key={s} title={s} selected={s === subject} onClick={() => setSubject(s)} />)}</Shelf>}
      {tab === 'Study' && (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run('lesson', topic, `${name}, ${subject}: ${topic}`); }}>
          <input required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={`Topic in ${subject}`} aria-label="Topic" className={field} />
          <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
          <button disabled={reader.busy} className={`${button} ml-3`}>Study</button>
          <button type="button" disabled={reader.busy} onClick={() => run('syllabus', `${subject} topics`, `${name} ${subject}`)} className="ml-3 text-sm text-teal-700">Topic list</button>
        </form>
      )}
      {(tab === 'Prelims' || tab === 'Practice') && <Quiz key={subject} initialTopic={`${name} ${tab === 'Prelims' ? 'Prelims' : 'CSE'}: ${subject}`} />}
      {tab === 'Mains' && (
        <div className="space-y-3">
          <button disabled={reader.busy} onClick={() => run('mainsQuestion', `${subject} practice question`, subject)} className={button}>Give me a practice question</button>
          <input maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Question you are answering" aria-label="Question" className={field} />
          <textarea rows={10} maxLength={8000} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer" aria-label="Answer" className={field} />
          <button disabled={reader.busy || !question.trim() || !answer.trim()} onClick={() => run('mainsCheck', 'Answer evaluation', `Question: ${question}\nAnswer: ${answer}`)} className={button}>Check my answer</button>
        </div>
      )}
      {tab === 'Interview' && <Interview />}
      {(tab === 'Study' || tab === 'Mains') && <Reader {...reader} />}
    </section>
  );
}
