import { useEffect, useState } from 'react';
import Dashboard from './Dashboard.jsx';
import Brand, { NAME } from './Brand.jsx';
import GoogleButton from './GoogleButton.jsx';

async function api(path, body) {
  const res = await fetch(`/api/v1/auth/${path}`, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'The server is not responding.');
  return data;
}

const field = 'w-full rounded-md border border-stone-300 px-3 py-2 focus:outline-teal-600';

export default function App() {
  const [user, setUser] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('me').then((d) => setUser(d.user)).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const form = Object.fromEntries(new FormData(e.target));
      setUser((await api(isNew ? 'register' : 'login', form)).user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin(credential) {
    setError('');
    try {
      setUser((await api('google', { credential })).user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function logout() {
    try {
      await api('logout', {});
      setUser(null);
    } catch (err) {
      setError(err.message);
    }
  }

  if (user) return <Dashboard user={user} onLogout={logout} error={error} />;

  return (
    <main className="grid min-h-screen bg-white text-stone-900 lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-teal-950 p-8 text-white lg:p-14">
        <p className="text-xl"><Brand /></p>
        <div className="max-w-md">
          <h1 className="text-4xl leading-tight">Learn it. Practise it. Keep it.</h1>
          <p className="mt-4 text-teal-100">{NAME} is a study space for school, B.Tech, GATE and UPSC students, in English, Hindi or Hinglish.</p>
          <ul className="mt-6 space-y-3 text-sm text-teal-50">
            <li><b>Learn:</b> topic-wise lessons and help with questions from a photo.</li>
            <li><b>Practise:</b> quizzes, answer writing and mock interviews.</li>
            <li><b>Revise:</b> notes, flashcards and your own mistake book.</li>
          </ul>
        </div>
        <p className="text-xs text-teal-300">Explanations are generated with AI. Check important facts with your textbook.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="font-serif text-2xl font-semibold">{isNew ? 'Create your account' : 'Welcome back'}</h2>
          <GoogleButton onCredential={googleLogin} />
          <form key={String(isNew)} onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isNew && <label className="block">Name<input name="name" required className={field} /></label>}
            <label className="block">Email<input name="email" type="email" required className={field} /></label>
            <label className="block">Password<input name="password" type="password" minLength={8} required className={field} /></label>
            <button disabled={busy} className="w-full rounded-md bg-teal-700 py-3 font-medium text-white hover:bg-teal-800 disabled:opacity-60">{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>
          </form>
          <button onClick={() => { setIsNew(!isNew); setError(''); }} className="mt-4 text-sm underline">{isNew ? 'I already have an account' : 'Create a new account'}</button>
          {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
        </div>
      </section>
    </main>
  );
}
