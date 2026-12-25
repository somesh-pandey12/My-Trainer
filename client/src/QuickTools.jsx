import { MessageSquare, Camera, Layers, ListChecks, CalendarCheck, FlaskConical } from 'lucide-react';

const tools = [
  ['tutor', 'Ask a doubt', MessageSquare], ['solver', 'Solve a photo', Camera], ['planner', 'Plan today', CalendarCheck],
  ['cards', 'Revise cards', Layers], ['quiz', 'Take a quiz', ListChecks], ['lab', 'Test yourself', FlaskConical],
];

export default function QuickTools({ go }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {tools.map(([id, label, Icon]) => (
        <button key={id} onClick={() => go(id)} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 text-left font-medium shadow-sm hover:border-teal-600">
          <span className="rounded-lg bg-teal-700 p-2 text-white"><Icon size={20} aria-hidden="true" /></span>{label}
        </button>
      ))}
    </div>
  );
}
