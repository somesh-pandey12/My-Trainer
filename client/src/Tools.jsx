import { useState } from 'react';
import { Reader, Choice, useExplain } from './Reader.jsx';

const tools = {
  'Exam answer': ['answer', 'Question, for example: Explain paging'],
  'Formula sheet': ['formulas', 'Chapter or topic'],
  'Viva questions': ['viva', 'Subject or lab topic'],
  Difference: ['compare', 'For example: TCP and UDP'],
};

export default function Tools() {
  const [tool, setTool] = useState('Exam answer');
  const [input, setInput] = useState('');
  const [marks, setMarks] = useState('5 marks');
  const [language, setLanguage] = useState('English');
  const reader = useExplain();
  const [kind, hint] = tools[tool];

  const submit = (e) => {
    e.preventDefault();
    reader.explain(`${tool}: ${input.slice(0, 60)}`, { kind, language, level: 'intermediate', input: kind === 'answer' ? `${input}\nMarks: ${marks}` : input });
  };

  return (
    <section>
      <h1>Exam tools</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {Object.keys(tools).map((t) => <button key={t} onClick={() => setTool(t)} aria-pressed={t === tool} className={`rounded-full border px-4 py-2 text-sm ${t === tool ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>{t}</button>)}
      </div>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input required maxLength={300} value={input} onChange={(e) => setInput(e.target.value)} placeholder={hint} aria-label={hint} className="w-full rounded-md border border-stone-300 px-3" />
        <div className="flex flex-wrap items-center gap-4">
          {kind === 'answer' && <Choice label="Length" value={marks} onChange={setMarks} options={['2 marks', '5 marks', '10 marks']} />}
          <Choice label="Language" value={language} onChange={setLanguage} options={['English', 'Hindi', 'Hinglish']} />
          <button disabled={reader.busy} className="rounded-md bg-teal-700 px-5 py-2 text-white disabled:opacity-60">Create</button>
        </div>
      </form>
      <Reader {...reader} />
    </section>
  );
}
