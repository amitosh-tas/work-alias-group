import { useEffect, useRef, useState } from 'react';
import { LoaderArt } from './Svg';
import { clamp, prefersReduced } from '../lib/util';

/* First-visit preloader: the hood line art draws in while a counter runs to 100. */
export default function Loader() {
  const [show] = useState(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('alias-loaded') === '1'; } catch (e) { /* private mode */ }
    return !seen && !prefersReduced();
  });
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(!show);
  const [n, setN] = useState(0);
  const art = useRef(null);

  useEffect(() => {
    const body = document.body;
    const ready = () => { body.classList.remove('is-loading'); body.classList.add('is-ready'); };
    if (!show) { const r = requestAnimationFrame(() => requestAnimationFrame(ready)); return () => cancelAnimationFrame(r); }
    body.classList.add('is-loading');
    const paths = [...art.current.querySelectorAll('[pathLength]')];
    let v = 0, timer;
    const tick = () => {
      v = Math.min(100, v + Math.max(1, Math.round(Math.random() * 3)));
      setN(v);
      const p = v / 100;
      paths.forEach((el, i) => { const start = i / (paths.length + 1.5); el.style.strokeDashoffset = 1 - clamp((p - start) / (1 - start) * 1.6); });
      if (v < 100) timer = setTimeout(tick, 22 + Math.random() * 30);
      else timer = setTimeout(() => {
        setDone(true);
        try { sessionStorage.setItem('alias-loaded', '1'); } catch (e) { /* ignore */ }
        timer = setTimeout(() => { ready(); setTimeout(() => setGone(true), 900); }, 450);
      }, 350);
    };
    tick();
    return () => clearTimeout(timer);
  }, [show]);

  if (gone) return null;
  return (
    <div className={`loader${done ? ' is-done' : ''}`} aria-hidden="true">
      <div className="loader__inner" ref={art}>
        <LoaderArt />
        <div className="loader__count">{String(n).padStart(3, '0')}</div>
        <div className="loader__label label">Unmask your night</div>
      </div>
    </div>
  );
}
