import { useEffect, useRef, useState } from 'react';
import { LoaderArt } from './Svg';
import { clamp, prefersReduced } from '../lib/util';

/* First-visit preloader: the hood line art draws in while a counter runs to 100.
   Time-based (not tick-based) and written straight to the DOM, so it costs no React re-renders,
   and kept short because the hero headline can't appear until it leaves. */
const DURATION = 850;

export default function Loader() {
  const [show] = useState(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('alias-loaded') === '1'; } catch (e) { /* private mode */ }
    return !seen && !prefersReduced();
  });
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(!show);
  const art = useRef(null), count = useRef(null);

  useEffect(() => {
    const body = document.body;
    const ready = () => { body.classList.remove('is-loading'); body.classList.add('is-ready'); };
    if (!show) { const r = requestAnimationFrame(() => requestAnimationFrame(ready)); return () => cancelAnimationFrame(r); }
    body.classList.add('is-loading');
    const paths = [...art.current.querySelectorAll('[pathLength]')];
    const timers = [];
    let raf, t0 = 0;
    const step = now => {
      t0 = t0 || now;
      const lin = clamp((now - t0) / DURATION), p = 1 - Math.pow(1 - lin, 2);   // ease-out
      if (count.current) count.current.textContent = String(Math.round(p * 100)).padStart(3, '0');
      paths.forEach((el, i) => { const start = i / (paths.length + 1.5); el.style.strokeDashoffset = 1 - clamp((p - start) / (1 - start) * 1.6); });
      if (lin < 1) { raf = requestAnimationFrame(step); return; }
      setDone(true);
      try { sessionStorage.setItem('alias-loaded', '1'); } catch (e) { /* ignore */ }
      timers.push(setTimeout(() => { ready(); timers.push(setTimeout(() => setGone(true), 700)); }, 250));
    };
    // make sure the display font is in before the headline reveals (max 1.2s), then run
    const fonts = document.fonts?.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve();
    let cancelled = false;
    fonts.then(() => { if (!cancelled) raf = requestAnimationFrame(step); });
    return () => { cancelled = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [show]);

  if (gone) return null;
  return (
    <div className={`loader${done ? ' is-done' : ''}`} aria-hidden="true">
      <div className="loader__inner" ref={art}>
        <LoaderArt />
        <div className="loader__count" ref={count}>000</div>
        <div className="loader__label label">Unmask your night</div>
      </div>
    </div>
  );
}
