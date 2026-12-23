import { useEffect, useState } from 'react';
import { LayoutDashboard, MessageSquare, Camera, ListChecks, NotebookPen, LogOut, BookOpen, FileText } from 'lucide-react';
import Tutor from './Tutor.jsx';
import Solver from './Solver.jsx';
import Quiz from './Quiz.jsx';
import Notes from './Notes.jsx';
import Subjects from './Subjects.jsx';
import Summary from './Summary.jsx';

const starters = [
  ['DBMS', 'Explain normalization with one example'],
  ['Operating systems', 'What is a deadlock and how can we prevent it?'],
  ['Data structures', 'How does binary search work? Show a dry run'],
  ['Networks', 'What happens when I open a website?'],
];

export default function Dashboard({ user, onLogout, error }) {
  // The page lives in the URL, so refresh and the back button work
  const [page, setPageState] = useState(window.location.hash.slice(1) || 'home');
  const setPage = (id) => { window.location.hash = id; setPageState(id); };
  useEffect(() => {
    const sync = () => setPageState(window.location.hash.slice(1) || 'home');
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const [draft, setDraft] = useState('');
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (page !== 'home') return;
    setFailed(false);
    fetch('/api/v1/tutor')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setFailed(true));
  }, [page]);

  const open = (text = '') => { setDraft(text); setPage('tutor'); };
  const recent = stats?.messages.filter((m) => m.role === 'student').slice(-5).reverse() ?? [];

  const link = (id, label, Icon, onClick) => (
    <button onClick={onClick} aria-current={page === id ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${page === id ? 'bg-white/10 text-white' : 'text-stone-300 hover:text-white'}`}>
      <Icon size={18} aria-hidden="true" />{label}
    </button>
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 md:flex">
      <aside className="flex flex-wrap items-center gap-2 bg-teal-950 p-4 md:sticky md:top-0 md:h-screen md:w-60 md:flex-col md:items-stretch">
        <p className="mr-auto text-lg font-bold text-white md:mb-6 md:mr-0 md:px-3">Trainer</p>
        {link('home', 'Dashboard', LayoutDashboard, () => setPage('home'))}
        {link('subjects', 'Subjects', BookOpen, () => setPage('subjects'))}
        {link('summary', 'Summary', FileText, () => setPage('summary'))}
        {link('tutor', 'AI Tutor', MessageSquare, () => open())}
        {link('solver', 'Photo Solver', Camera, () => setPage('solver'))}
        {link('quiz', 'Quiz', ListChecks, () => setPage('quiz'))}
        {link('notes', 'Notes', NotebookPen, () => setPage('notes'))}
        <div className="md:mt-auto md:border-t md:border-white/10 md:pt-3">
          <p className="hidden truncate px-3 pb-2 text-sm text-stone-400 md:block">{user.email}</p>
          {link('logout', 'Log out', LogOut, onLogout)}
        </div>
      </aside>

      <main className="mx-auto w-full max-w-4xl px-5 py-8 md:px-10">
        {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
        {page === 'subjects' ? <Subjects /> : page === 'summary' ? <Summary /> : page === 'quiz' ? <Quiz /> : page === 'notes' ? <Notes /> : page === 'solver' ? <Solver /> : page === 'tutor' ? <Tutor draft={draft} /> : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
                <p className="mt-1 text-stone-600">
                  {failed ? 'Could not load your progress. Refresh the page.' : !stats ? 'Loading your progress…' : `Questions asked so far: ${stats.asked}`}
                </p>
              </div>
              <button onClick={() => open()} className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white">Ask a question</button>
            </header>

            <h2 className="mt-10 font-semibold">Start with a topic</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {starters.map(([subject, text]) => (
                <button key={subject} onClick={() => open(text)} className="rounded-lg border border-stone-200 bg-white p-4 text-left hover:border-teal-500">
                  <span className="block font-medium">{subject}</span>
                  <span className="mt-1 block text-sm text-stone-600">{text}</span>
                </button>
              ))}
            </div>

            <h2 className="mt-10 font-semibold">Your recent questions</h2>
            <ul className="mt-3 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
              {recent.map((m) => (
                <li key={m._id} className="flex justify-between gap-4 p-4 text-sm">
                  <span className="min-w-0 truncate">{m.text}</span>
                  <time className="shrink-0 text-stone-500">{new Date(m.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</time>
                </li>
              ))}
              {stats && !recent.length && <li className="p-4 text-sm text-stone-600">Your questions will appear here after you ask the tutor.</li>}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
