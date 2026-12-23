import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';

const subjects = {
  'Data Structures': ['Arrays', 'Linked lists', 'Stacks and queues', 'Binary trees', 'Graphs', 'Dynamic programming'],
  DBMS: ['ER model', 'SQL joins', 'Normalization', 'Indexing', 'Transactions', 'Concurrency control'],
  'Operating Systems': ['Processes and threads', 'CPU scheduling', 'Synchronization', 'Deadlock', 'Paging', 'File systems'],
  'Computer Networks': ['OSI and TCP/IP', 'IP addressing', 'Routing', 'TCP and UDP', 'DNS', 'HTTP and HTTPS'],
  Mathematics: ['Matrices', 'Limits', 'Differentiation', 'Integration', 'Probability', 'Graph theory'],
  'Machine Learning': ['Linear regression', 'Logistic regression', 'Decision trees', 'Clustering', 'Neural networks', 'Model evaluation'],
};

export default function Subjects() {
  const [subject, setSubject] = useState('Data Structures');
  const [level, setLevel] = useState('beginner');
  const [language, setLanguage] = useState('English');
  const reader = useExplain();
  const open = (topic) => reader.explain(topic, { kind: 'lesson', input: `${subject}: ${topic}`, level, language });

  return (
    <section>
      <h1>Subjects</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {Object.keys(subjects).map((s) => (
          <button key={s} onClick={() => setSubject(s)} aria-pressed={s === subject}
            className={`rounded-full border px-4 py-2 text-sm ${s === subject ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>{s}</button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        <Choice label="Level" value={level} onChange={setLevel} options={['beginner', 'intermediate', 'advanced']} />
        <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
      </div>
      <ol className="mt-5 grid gap-x-8 sm:grid-cols-2">
        {subjects[subject].map((topic, i) => (
          <li key={topic} className="border-b border-stone-200">
            <button onClick={() => open(topic)} disabled={reader.busy} className="w-full py-3 text-left font-serif text-lg hover:text-teal-700">{i + 1}. {topic}</button>
          </li>
        ))}
      </ol>
      <Reader {...reader} />
    </section>
  );
}
