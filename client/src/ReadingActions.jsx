import { useEffect, useRef, useState } from 'react';

export default function ReadingActions({ target }) {
  const [speaking, setSpeaking] = useState(false);
  const run = useRef(0);
  useEffect(() => () => { run.current++; window.speechSynthesis?.cancel(); }, []);

  function listen() {
    const id = ++run.current;
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const words = target.current.innerText;
    // Long text is read in small pieces, because some browsers stop halfway
    const parts = words.match(/[^.!?।\n]{1,180}[.!?।\n]?/g) || [];
    const lang = /[\u0900-\u097F]/.test(words) ? 'hi-IN' : 'en-IN';
    parts.forEach((part, i) => {
      const voice = new SpeechSynthesisUtterance(part);
      voice.lang = lang;
      if (i === parts.length - 1) voice.onend = () => run.current === id && setSpeaking(false);
      window.speechSynthesis.speak(voice);
    });
    setSpeaking(true);
  }

  function print() {
    target.current.classList.add('printable');
    window.addEventListener('afterprint', () => target.current?.classList.remove('printable'), { once: true });
    window.print();
  }

  return (
    <span className="inline-flex gap-3 font-sans text-sm font-medium text-teal-700 print:hidden">
      {window.speechSynthesis && <button type="button" onClick={listen}>{speaking ? 'Stop' : 'Listen'}</button>}
      <button type="button" onClick={print}>Save as PDF</button>
    </span>
  );
}
