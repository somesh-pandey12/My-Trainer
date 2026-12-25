import { useState } from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(`/api/v1/study/${path}`, {
    method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'The server is not responding.');
  return data;
}

// The AI often writes maths as \[ ... \] or \( ... \), but the renderer expects $ signs
export function fixMaths(text) {
  return text.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((part, i) => (i % 2 ? part : part
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, maths) => `\n$$\n${maths.trim()}\n$$\n`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, maths) => `$${maths.trim()}$`))).join('');
}

export function Answer({ text }) {
  return (
    <div className="space-y-3 overflow-x-auto [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-2 [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-stone-900 [&_pre]:p-3 [&_pre]:text-white [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>{fixMaths(text)}</Markdown>
    </div>
  );
}

export function SaveNote({ title, body }) {
  const [state, setState] = useState('Save to notes');
  const save = () => {
    setState('Saving…');
    api('notes', { title: title.slice(0, 120), body })
      .then(() => setState('Saved'))
      .catch(() => setState('Not saved, try again'));
  };
  const report = () => {
    const reason = window.prompt('What is wrong in this answer?');
    if (!reason?.trim()) return;
    fetch('/api/v1/account/feedback', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: `Wrong answer in “${title.slice(0, 100)}”: ${reason.slice(0, 500)}` }),
    }).then((r) => window.alert(r.ok ? 'Thank you, we will check it.' : 'Could not send. Try again.')).catch(() => window.alert('Could not send. Try again.'));
  };
  return <><button onClick={save} disabled={state === 'Saved' || state === 'Saving…'} className="text-sm font-medium text-teal-700">{state}</button> <button type="button" onClick={report} className="ml-3 text-sm text-stone-500 underline print:hidden">Report wrong answer</button></>;
}
