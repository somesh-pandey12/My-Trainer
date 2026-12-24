import { useEffect, useState } from 'react';
import { api } from './Answer.jsx';

export default function Cards() {
  const [data, setData] = useState(null);
  const [topic, setTopic] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = () => api('cards').then(setData);
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  async function run(task) {
    setBusy(true); setError('');
    try { await task(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const make = (e) => {
    e.preventDefault();
    run(async () => { await api('cards', { topic }); setTopic(''); setFlipped(false); await load(); });
  };
  const rate = (rating) => run(async () => {
    await api(`cards/${data.due[0]._id}/review`, { rating });
    setFlipped(false);
    await load();
  });
  const card = data?.due[0];
  const face = 'col-start-1 row-start-1 flex min-h-[16rem] flex-col items-center justify-center rounded-2xl p-8 text-center font-serif text-2xl [backface-visibility:hidden]';

  return (
    <section>
      <h1>Flashcards</h1>
      <form onSubmit={make} className="mt-4 flex gap-2">
        <input required maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic for new cards" aria-label="Topic" className="min-w-0 flex-1 rounded-md border border-stone-300 px-3 py-2" />
        <button disabled={busy} className="rounded-md bg-teal-700 px-4 text-white disabled:opacity-60">{busy ? 'Please wait…' : 'Make 8 cards'}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {data && <p className="mt-6 text-sm text-stone-600">{data.due.length} to revise now, {data.total} cards in total</p>}
      {data && !card && <p className="mt-4 rounded-xl border border-stone-200 bg-white p-6">{data.total ? 'All done for now. Come back later for your next revision.' : 'Type a topic to make your first set.'}</p>}
      {card && (
        <div className="mx-auto mt-3 max-w-xl [perspective:1200px]">
          <button key={card._id} onClick={() => setFlipped(!flipped)} aria-label="Flip card"
            className={`grid w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
            <span aria-hidden={flipped} className={`${face} bg-teal-950 text-white`}>{card.front}<span className="mt-6 font-sans text-sm text-teal-200">Tap to see the answer</span></span>
            <span aria-hidden={!flipped} className={`${face} border-2 border-teal-800 bg-white [transform:rotateY(180deg)]`}>{card.back}</span>
          </button>
          {flipped && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[['again', 'bg-red-700'], ['hard', 'bg-amber-700'], ['good', 'bg-teal-700'], ['easy', 'bg-sky-700']].map(([r, color]) => (
                <button key={r} disabled={busy} onClick={() => rate(r)} className={`rounded-md py-2 capitalize text-white ${color}`}>{r}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
