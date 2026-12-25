import { useEffect, useState } from 'react';

async function call(path, method = 'GET', body) {
  const res = await fetch(`/api/v1/account${path}`, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'The server is not responding.');
  return data;
}

export default function Settings() {
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState('');
  const [inbox, setInbox] = useState([]);
  useEffect(() => { call('/feedback').then(setInbox).catch(() => {}); }, []);

  const send = (e) => {
    e.preventDefault();
    call('/feedback', 'POST', { message }).then((d) => { setStatus(d.message); setMessage(''); }).catch((err) => setStatus(err.message));
  };
  const remove = () => call('', 'DELETE', { confirm })
    .then(() => { try { localStorage.clear(); } catch { /* storage is off */ } window.location.href = '/'; })
    .catch((err) => setStatus(err.message));
  const card = 'mt-5 rounded-xl border border-stone-200 bg-white p-5';

  return (
    <section>
      <h1>Settings</h1>
      {status && <p role="status" className="mt-3 text-teal-700">{status}</p>}
      <form onSubmit={send} className={card}>
        <h2 className="font-serif text-lg font-semibold">Send feedback</h2>
        <textarea required rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} aria-label="Feedback" placeholder="What did you like? What did not work?" className="mt-2 w-full rounded-md border border-stone-300 p-3" />
        <button className="mt-2 rounded-md bg-teal-700 px-4 py-2 text-white">Send</button>
      </form>
      {!!inbox.length && <div className={card}><h2 className="font-semibold">Feedback received</h2>{inbox.map((f) => <p key={f._id} className="mt-2 border-t border-stone-200 pt-2 text-sm">{f.message}</p>)}</div>}
      <div className={card}>
        <h2 className="font-serif text-lg font-semibold">Your privacy</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>We store your name, email, chats, notes, quizzes, flashcards, discussion posts and feedback in our database.</li>
          <li>Questions, pasted text and photos are sent to Groq, our AI provider, to create answers. We do not save your photos.</li>
          <li>Discussion posts show your first name to other students.</li>
          <li>Google sign-in shares your name and email with us.</li>
          <li>The planner and countdown stay in your browser. Voice input is handled by your browser and may use its online service.</li>
          <li>Please do not share personal or sensitive details in questions.</li>
        </ul>
      </div>
      <div className={card}>
        <h2 className="font-serif text-lg font-semibold text-red-700">Delete account</h2>
        <p className="mt-1 text-sm">This removes your account and saved study data. It cannot be undone.</p>
        <div className="mt-2 flex gap-2">
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type DELETE" aria-label="Type DELETE to confirm" className="rounded-md border border-stone-300 px-3" />
          <button onClick={remove} disabled={confirm !== 'DELETE'} className="rounded-md bg-red-700 px-4 py-2 text-white disabled:opacity-50">Delete</button>
        </div>
      </div>
    </section>
  );
}
