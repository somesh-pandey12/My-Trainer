import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

// Shrink big phone photos before upload
async function toJpeg(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export default function Solver() {
  const [image, setImage] = useState('');
  const [mode, setMode] = useState('steps');
  const [note, setNote] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(file) {
    if (!file || busy) return;
    setError('');
    setAnswer('');
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error();
      setImage(await toJpeg(file));
    } catch {
      setError('Use a JPG, PNG or WEBP photo.');
    }
  }

  useEffect(() => {
    const onPaste = (e) => pick(e.clipboardData?.files[0]);
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [busy]);

  async function solve() {
    setBusy(true);
    setError('');
    setAnswer('');
    try {
      const res = await fetch('/api/v1/solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, mode, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'The server is not responding.');
      setAnswer(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold">Photo Solver</h1>
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
        className="mt-5 block cursor-pointer rounded-lg border-2 border-dashed border-slate-300 bg-white p-6 text-center focus-within:border-indigo-600">
        {image ? <img src={image} alt="Your question" className="mx-auto max-h-80" /> : 'Choose a photo, drop it here, or paste a screenshot'}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pick(e.target.files[0])} />
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        <select aria-label="Answer style" value={mode} onChange={(e) => setMode(e.target.value)} className="rounded-md border border-slate-300 bg-white px-3 py-2">
          <option value="steps">Step by step</option>
          <option value="quick">Quick answer</option>
          <option value="hint">Hints only</option>
          <option value="simple">Explain simply</option>
        </select>
        <input aria-label="Note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Optional: solve question 2"
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2" />
        <button onClick={solve} disabled={!image || busy} className="rounded-md bg-indigo-600 px-5 py-2 text-white disabled:opacity-60">
          {busy ? 'Solving…' : 'Solve'}
        </button>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {answer && (
        <article className="mt-6 space-y-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-5 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
          <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{answer}</Markdown>
        </article>
      )}
    </section>
  );
}
