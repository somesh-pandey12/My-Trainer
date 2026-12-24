import { useEffect, useState } from 'react';
import { LayoutDashboard, MessageSquare, Camera, ListChecks, NotebookPen, LogOut, BookOpen, FileText, ScrollText, TrendingUp, FlaskConical, GraduationCap, Landmark, Target, Layers } from 'lucide-react';
import Tutor from './Tutor.jsx';
import Solver from './Solver.jsx';
import Quiz from './Quiz.jsx';
import Notes from './Notes.jsx';
import Subjects from './Subjects.jsx';
import Summary from './Summary.jsx';
import Papers from './Papers.jsx';
import Home from './Home.jsx';
import Brand from './Brand.jsx';
import FocusTimer from './FocusTimer.jsx';
import Progress from './Progress.jsx';
import Lab from './Lab.jsx';
import Aktu from './Aktu.jsx';
import Exam from './Exam.jsx';
import Cards from './Cards.jsx';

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
  const [track, setTrack] = useState('B.Tech CSE');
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
      <aside className="flex flex-wrap items-center gap-2 bg-teal-950 p-4 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:w-60 md:flex-col md:items-stretch">
        <p className="mr-auto text-lg font-bold text-white md:mb-6 md:mr-0 md:px-3"><Brand /></p>
        {link('home', 'Dashboard', LayoutDashboard, () => setPage('home'))}
        {link('upsc', 'UPSC', Landmark, () => setPage('upsc'))}
        {link('gate', 'GATE', Target, () => setPage('gate'))}
        {link('aktu', 'AKTU', GraduationCap, () => setPage('aktu'))}
        {link('lab', 'Revision Lab', FlaskConical, () => setPage('lab'))}
        {link('cards', 'Flashcards', Layers, () => setPage('cards'))}
        {link('progress', 'Progress', TrendingUp, () => setPage('progress'))}
        {link('papers', 'PYQ Papers', ScrollText, () => setPage('papers'))}
        {link('subjects', 'Library', BookOpen, () => setPage('subjects'))}
        {link('summary', 'Summary', FileText, () => setPage('summary'))}
        {link('tutor', 'AI Tutor', MessageSquare, () => open())}
        {link('solver', 'Photo Solver', Camera, () => setPage('solver'))}
        {link('quiz', 'Quiz', ListChecks, () => setPage('quiz'))}
        {link('notes', 'Notes', NotebookPen, () => setPage('notes'))}
        <FocusTimer />
        <div className="md:mt-auto md:border-t md:border-white/10 md:pt-3">
          <p className="hidden truncate px-3 pb-2 text-sm text-stone-400 md:block">{user.email}</p>
          {link('logout', 'Log out', LogOut, onLogout)}
        </div>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-5xl px-5 py-8 md:px-10">
        {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
        {page === 'upsc' ? <Exam key="upsc" name="UPSC" /> : page === 'gate' ? <Exam key="gate" name="GATE" /> : page === 'aktu' ? <Aktu /> : page === 'cards' ? <Cards /> : page === 'lab' ? <Lab /> : page === 'progress' ? <Progress /> : page === 'papers' ? <Papers /> : page === 'subjects' ? <Subjects initialTrack={track} /> : page === 'summary' ? <Summary /> : page === 'quiz' ? <Quiz /> : page === 'notes' ? <Notes /> : page === 'solver' ? <Solver /> : page === 'tutor' ? <Tutor draft={draft} /> : (
          <Home name={user.name} recent={recent} go={setPage}
            openTrack={(t) => { setTrack(t); setPage('subjects'); }}
            status={failed ? 'Could not load your progress. Refresh the page.' : !stats ? 'Loading your progress…' : `Questions asked so far: ${stats.asked}`} />
        )}
      </main>
    </div>
  );
}
