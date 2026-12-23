import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Atom, Calculator, FlaskConical, Leaf, Cpu, Database, Network, Globe, BookOpen } from 'lucide-react';

const looks = [
  [/math|algorithm|probability/i, Calculator, 'bg-indigo-700'],
  [/physics|electr/i, Atom, 'bg-sky-700'],
  [/chem/i, FlaskConical, 'bg-rose-700'],
  [/bio|botany|zoology|neet/i, Leaf, 'bg-emerald-700'],
  [/data|dbms/i, Database, 'bg-amber-700'],
  [/network|internet|cloud/i, Network, 'bg-violet-700'],
  [/comput|program|digital|learning|tech|gate/i, Cpu, 'bg-teal-700'],
  [/english|hindi|social|communication/i, Globe, 'bg-orange-700'],
];

// A small book cover: colour and icon depend on the subject
export function Book({ title, note, selected, onClick }) {
  const [, Icon, color] = looks.find(([match]) => match.test(title)) ?? [null, BookOpen, 'bg-stone-700'];
  return (
    <button onClick={onClick} aria-pressed={selected}
      className={`relative h-48 w-36 shrink-0 snap-start overflow-hidden rounded-l-sm rounded-r-xl border-l-8 border-black/30 p-3 text-left text-white transition hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none ${color} ${selected ? 'ring-4 ring-amber-400' : ''}`}>
      <Icon size={34} strokeWidth={1.5} aria-hidden="true" />
      <span className="absolute inset-x-3 bottom-3">
        <span className="block font-serif font-semibold leading-snug">{title}</span>
        {note && <span className="mt-1 block text-xs text-white/80">{note}</span>}
      </span>
    </button>
  );
}

export function Shelf({ title, children }) {
  const row = useRef(null);
  const move = (dir) => row.current.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="mt-8 min-w-0">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold">{title}</h2>
        <div className="flex gap-2">
          {[[-1, ChevronLeft, 'Slide left'], [1, ChevronRight, 'Slide right']].map(([dir, Icon, label]) => (
            <button key={dir} onClick={() => move(dir)} aria-label={label} className="rounded-full border border-stone-300 bg-white p-1.5"><Icon size={18} /></button>
          ))}
        </div>
      </div>
      <div ref={row} className="mt-3 flex snap-x gap-4 overflow-x-auto px-1 pb-4 pt-2">{children}</div>
    </div>
  );
}
