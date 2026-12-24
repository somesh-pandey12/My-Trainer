import { useEffect, useRef } from 'react';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleButton({ onCredential }) {
  const box = useRef(null);
  const latest = useRef(onCredential);
  latest.current = onCredential;

  useEffect(() => {
    if (!clientId) return;
    const draw = () => {
      if (!box.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: (r) => latest.current(r.credential) });
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' });
    };
    if (window.google?.accounts) return draw();
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = draw;
    document.head.appendChild(script);
    return () => { script.onload = null; };
  }, []);

  if (!clientId) return null;
  return <div ref={box} className="mt-6" />;
}
