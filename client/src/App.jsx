import { useEffect, useState } from 'react';
import Dashboard from './Dashboard.jsx';
import Brand from './Brand.jsx';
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
      <section className="hidden flex-col justify-between bg-teal-950 p-14 text-white lg:flex">
        <p className="text-xl"><Brand /></p>
        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-tight">Understand it today, remember it on exam day.</h1>
          <p className="mt-4 max-w-md text-stone-300">Ask a question and get a clear explanation with an example.</p>
        </div>
        <p className="text-sm text-stone-400">Built for students.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold">{isNew ? 'Create your account' : 'Log in to My Trainer'}</h2>
          <GoogleButton onCredential={googleLogin} />
          <form key={String(isNew)} onSubmit={handleSubmit} className="mt-8 space-y-4">
            {isNew && <label className="block">Name<input name="name" required className={field} /></label>}
            <label className="block">Email<input name="email" type="email" required className={field} /></label>
            <label className="block">Password<input name="password" type="password" minLength={8} required className={field} /></label>
            <button disabled={busy} className="w-full rounded-md bg-teal-600 py-2 font-medium text-white disabled:opacity-60">
              {busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}
            </button>
          </form>
          <button onClick={() => { setIsNew(!isNew); setError(''); }} className="mt-4 text-sm underline">
            {isNew ? 'I already have an account' : 'Create a new account'}
          </button>
          {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
        </div>
      </section>
    </main>
  );
}
