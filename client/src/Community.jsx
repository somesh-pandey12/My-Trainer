import { useEffect, useState } from 'react';

async function call(path, body) {
  const res = await fetch(`/api/v1/community${path}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'The server is not responding.');
  return data;
}

export default function Community() {
  const [room, setRoom] = useState('General');
  const [data, setData] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    let timer;
    // Ask for new messages every 4 seconds while this page is open
    const load = async () => {
      try {
        const next = document.hidden ? null : await call(`?room=${encodeURIComponent(room)}`);
        if (active && next) setData(next);
      } catch (err) {
        if (active) setError(err.message);
      }
      if (active) timer = setTimeout(load, 4000);
    };
    load();
    return () => { active = false; clearTimeout(timer); };
  }, [room, version]);

  const run = async (path, body = {}) => {
    setError('');
    try { await call(path, body); setVersion((v) => v + 1); return true; } catch (err) { setError(err.message); return false; }
  };
  const send = async (e) => {
    e.preventDefault();
    if (text.trim() && await run('', { room, text })) setText('');
  };
  const act = (post, action, question) => window.confirm(question) && run(`/${post.id}/${action}`);
  const link = 'text-xs underline text-stone-500';

  return (
    <section>
      <h1>Discussions</h1>
      <p className="mt-1 text-sm text-stone-600">Ask, help and be kind. Never share your phone number, address or passwords.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {['General', 'School', 'B.Tech', 'GATE', 'UPSC'].map((r) => <button key={r} onClick={() => { setRoom(r); setData(null); }} aria-pressed={r === room} className={`rounded-full border px-4 py-2 text-sm ${r === room ? 'border-teal-800 bg-teal-800 text-white' : 'border-stone-300 bg-white'}`}>{r}</button>)}
      </div>
      <div className="mt-4 space-y-3">
        {!data && <div className="h-32 animate-pulse rounded-xl bg-stone-200" />}
        {data && !data.posts.length && <p className="text-stone-600">No messages yet. Start the discussion.</p>}
        {data?.posts.map((p) => (
          <article key={p.id} className="rounded-xl border border-stone-200 bg-white p-3">
            <p className="text-sm font-semibold text-teal-700">{p.mine ? 'You' : p.name} <span className="font-normal text-stone-500">{new Date(p.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></p>
            <p className="mt-1 whitespace-pre-wrap break-words">{p.text}</p>
            <div className="mt-2 flex gap-4">
              {!p.mine && <button className={link} onClick={() => act(p, 'report', 'Report this message?')}>Report</button>}
              {!p.mine && <button className={link} onClick={() => act(p, 'block', `Block ${p.name}? You will not see their messages.`)}>Block</button>}
              {(p.mine || data.admin) && <button className={link} onClick={() => act(p, 'delete', 'Delete this message?')}>Delete</button>}
              {data.admin && !p.mine && <button className={link} onClick={() => act(p, 'ban', 'Ban this user and delete their messages?')}>Ban ({p.reports} reports)</button>}
            </div>
          </article>
        ))}
      </div>
      {data?.blocked > 0 && <button onClick={() => run('/unblock')} className={`${link} mt-3`}>Unblock everyone ({data.blocked})</button>}
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      <form onSubmit={send} className="sticky bottom-0 mt-4 flex gap-2 bg-stone-50 py-3">
        <input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder={`Message in ${room}`} className="min-w-0 flex-1 rounded-md border border-stone-300 px-3" />
        <button className="rounded-md bg-teal-700 px-4 py-2 text-white">Send</button>
      </form>
    </section>
  );
}
