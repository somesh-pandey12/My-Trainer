import { useEffect, useState } from 'react';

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

const field = 'w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-indigo-600';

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

  async function logout() {
    try {
      await api('logout', {});
      setUser(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-sm">
        <h1 className="text-3xl font-bold text-indigo-700">Trainer</h1>
        {user ? (
          <>
            <p className="mt-6 text-lg">Hi {user.name}, you are logged in.</p>
            <button onClick={logout} className="mt-4 underline">Log out</button>
          </>
        ) : (
          <>
            <p className="mt-2 text-slate-600">Study a little every day, and actually understand it.</p>
            <form key={String(isNew)} onSubmit={handleSubmit} className="mt-8 space-y-4">
              {isNew && <label className="block">Name<input name="name" required className={field} /></label>}
              <label className="block">Email<input name="email" type="email" required className={field} /></label>
              <label className="block">Password<input name="password" type="password" minLength={8} required className={field} /></label>
              <button disabled={busy} className="w-full rounded-md bg-indigo-600 py-2 font-medium text-white disabled:opacity-60">
                {busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}
              </button>
            </form>
            <button onClick={() => { setIsNew(!isNew); setError(''); }} className="mt-4 text-sm underline">
              {isNew ? 'I already have an account' : 'Create a new account'}
            </button>
          </>
        )}
        {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      </div>
    </main>
  );
}
