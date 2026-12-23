import { useEffect, useState } from 'react';
import Tutor from './Tutor.jsx';

export default function Dashboard({ user, onLogout }) {
  const [page, setPage] = useState('home');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (page !== 'home') return;
    fetch('/api/v1/tutor').then((r) => (r.ok ? r.json() : null)).then(setStats).catch(() => {});
  }, [page]);

  const tab = (id, label) => (
    <button onClick={() => setPage(id)} className={page === id ? 'font-semibold text-indigo-700' : 'text-slate-600'}>{label}</button>
  );

  return (
    <>
      <nav className="mt-4 flex gap-5 border-b border-slate-200 pb-3">
        {tab('home', 'Dashboard')}{tab('tutor', 'AI Tutor')}
        <button onClick={onLogout} className="ml-auto text-slate-600">Log out</button>
      </nav>
      <div className="mt-6">
        {page === 'tutor' ? <Tutor /> : (
          <>
            <h2 className="text-2xl font-semibold">Hi {user.name}</h2>
            <p className="mt-2 text-slate-600">
              {!stats ? 'Loading your progress…' : stats.asked ? `Questions asked so far: ${stats.asked}` : 'You have not asked anything yet.'}
            </p>
            <button onClick={() => setPage('tutor')} className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-white">Ask the tutor</button>
          </>
        )}
      </div>
    </>
  );
}
