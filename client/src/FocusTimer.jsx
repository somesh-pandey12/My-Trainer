import { useEffect, useState } from 'react';

const LENGTH = 25 * 60;

export default function FocusTimer() {
  const [end, setEnd] = useState(null);
  const [left, setLeft] = useState(LENGTH);

  useEffect(() => {
    if (!end) return;
    const tick = setInterval(() => {
      const seconds = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(seconds);
      if (!seconds) setEnd(null);
    }, 500);
    return () => clearInterval(tick);
  }, [end]);

  const toggle = () => {
    if (end) return setEnd(null);
    const seconds = left || LENGTH;
    setLeft(seconds);
    setEnd(Date.now() + seconds * 1000);
  };
  const clock = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;

  return (
    <button onClick={toggle} className="rounded-md border border-white/20 px-3 py-2 text-sm text-white">
      {left ? `${end ? 'Pause' : 'Focus'} ${clock}` : 'Break time! Restart'}
    </button>
  );
}
