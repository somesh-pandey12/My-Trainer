import { useEffect, useState } from 'react';
import { LayoutDashboard, MessageSquare, Camera, ListChecks, NotebookPen, LogOut, BookOpen, FileText, ScrollText, TrendingUp, FlaskConical, Layers, GraduationCap, Landmark, Target, Menu, X, CalendarCheck, Wrench, Settings as Gear, Users } from 'lucide-react';
import Brand from './Brand.jsx';
import FocusTimer from './FocusTimer.jsx';
import Home from './Home.jsx';
import Tutor from './Tutor.jsx';
import Solver from './Solver.jsx';
import Quiz from './Quiz.jsx';
import Notes from './Notes.jsx';
import Subjects from './Subjects.jsx';
import Summary from './Summary.jsx';
import Papers from './Papers.jsx';
import Progress from './Progress.jsx';
import Lab from './Lab.jsx';
import Cards from './Cards.jsx';
import Aktu from './Aktu.jsx';
import Exam from './Exam.jsx';
import Planner from './Planner.jsx';
import Tools from './Tools.jsx';
import Settings from './Settings.jsx';
import Community from './Community.jsx';
import ThemeButton from './ThemeButton.jsx';

const menu = [
  ['', [['home', 'Home', LayoutDashboard], ['planner', 'Planner', CalendarCheck], ['progress', 'Progress', TrendingUp], ['community', 'Discussions', Users]]],
  ['Learn', [['subjects', 'Library', BookOpen], ['tutor', 'Tutor', MessageSquare], ['solver', 'Photo Solver', Camera], ['summary', 'Summary', FileText], ['tools', 'Exam Tools', Wrench]]],
  ['Revise', [['notes', 'Notes', NotebookPen], ['cards', 'Flashcards', Layers], ['quiz', 'Quiz', ListChecks], ['lab', 'Revision Lab', FlaskConical]]],
  ['Exams', [['aktu', 'AKTU', GraduationCap], ['gate', 'GATE', Target], ['upsc', 'UPSC', Landmark], ['papers', 'Past Papers', ScrollText]]],
];
const current = () => window.location.hash.slice(1) || 'home';

export default function Dashboard({ user, onLogout, error }) {
  const [page, setPageState] = useState(current);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [track, setTrack] = useState('B.Tech CSE');
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);
  const go = (id) => { window.location.hash = id; setPageState(id); setOpen(false); window.scrollTo(0, 0); };

  useEffect(() => {
    const sync = () => setPageState(current());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (page !== 'home') return;
    setFailed(false);
    fetch('/api/v1/tutor').then((r) => (r.ok ? r.json() : Promise.reject())).then(setStats).catch(() => setFailed(true));
  }, [page]);

  const recent = stats?.messages.filter((m) => m.role === 'student').slice(-5).reverse() ?? [];
  const pages = {
    planner: <Planner />, community: <Community />, settings: <Settings />, tools: <Tools />, progress: <Progress />, subjects: <Subjects initialTrack={track} />, tutor: <Tutor draft={draft} />,
    solver: <Solver />, summary: <Summary />, notes: <Notes />, cards: <Cards />, quiz: <Quiz />, lab: <Lab />,
    aktu: <Aktu />, gate: <Exam key="gate" name="GATE" />, upsc: <Exam key="upsc" name="UPSC" />, papers: <Papers />,
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 lg:flex">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-teal-950 px-4 py-3 text-lg text-white lg:hidden">
        <Brand />
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </header>
      <aside className={`${open ? 'flex' : 'hidden'} flex-col gap-1 bg-teal-950 p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:overflow-y-auto`}>
        <p className="mb-2 hidden px-2 text-lg text-white lg:block"><Brand /></p>
        {menu.map(([group, items]) => (
          <nav key={group} aria-label={group || 'Main'} className="flex flex-col">
            {group && <p className="mt-4 px-3 pb-1 text-xs font-medium text-teal-300/70">{group}</p>}
            {items.map(([id, label, Icon]) => (
              <button key={id} onClick={() => { if (id === 'tutor') setDraft(''); go(id); }} aria-current={page === id ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${page === id ? 'bg-white/10 font-medium text-white' : 'text-stone-300 hover:bg-white/5 hover:text-white'}`}>
                <Icon size={17} aria-hidden="true" />{label}
              </button>
            ))}
          </nav>
        ))}
        <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
          <FocusTimer />
          <ThemeButton />
          <button onClick={() => go('settings')} className="flex items-center gap-3 px-3 py-2 text-sm text-stone-300"><Gear size={17} />Settings</button>
          <p className="truncate px-3 text-xs text-stone-400">{user.email}</p>
          <button onClick={onLogout} className="flex items-center gap-3 px-3 py-2 text-sm text-stone-300"><LogOut size={17} />Log out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-5xl">
          {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
          {pages[page] ?? <Home name={user.name} recent={recent} go={go} openTrack={(t) => { setTrack(t); go('subjects'); }}
            status={failed ? 'Could not load your progress. Refresh the page.' : !stats ? 'Loading your progress…' : `Questions asked so far: ${stats.asked}`} />}
        </div>
      </main>
    </div>
  );
}
