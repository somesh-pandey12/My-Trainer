import { useEffect, useState } from 'react';

const load = () => { try { return localStorage.getItem('theme') === 'dark'; } catch { return false; } };

export default function ThemeButton() {
  const [dark, setDark] = useState(load);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* storage is off */ }
  }, [dark]);
  return <button onClick={() => setDark(!dark)} className="rounded-md border border-white/20 px-3 py-2 text-sm text-white">{dark ? 'Light mode' : 'Dark mode'}</button>;
}
