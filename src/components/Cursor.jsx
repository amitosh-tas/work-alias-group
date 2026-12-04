import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { isFinePointer, lerp } from '../lib/util';

/* Lime ring cursor that follows with lag; shows a label (VIEW / DRAG / PLAY) over [data-cursor] elements.
   Also adds the "magnetic" pull on buttons. Both use event delegation, so new routes just work. */
export default function Cursor() {
  const cur = useRef(null), lab = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isFinePointer()) return;
    const el = cur.current, labEl = lab.current;
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, raf;
    const move = e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(follow); };
    const follow = () => {
      cx = lerp(cx, mx, 0.2); cy = lerp(cy, my, 0.2);
      el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      // idle once the ring has settled — no per-frame work while the mouse is still
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.1 ? requestAnimationFrame(follow) : 0;
    };
    const over = e => {
      const lbl = e.target.closest?.('[data-cursor]');
      if (lbl) { labEl.textContent = lbl.dataset.cursor; el.classList.add('is-label'); el.classList.remove('is-hover'); return; }
      el.classList.remove('is-label');
      el.classList.toggle('is-hover', !!e.target.closest?.('a,button,.track,.acc__row,input,select,textarea'));
    };
    // magnetic buttons
    let mag = null;
    const release = b => { b.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; setTimeout(() => (b.style.transition = ''), 600); };
    const magnet = e => {
      const b = e.target.closest?.('.btn,.sound');
      if (mag && mag !== b) { release(mag); mag = null; }
      if (!b) return;
      mag = b; const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    addEventListener('mousemove', move, { passive: true }); document.addEventListener('mouseover', over, { passive: true }); document.addEventListener('mousemove', magnet, { passive: true });
    raf = requestAnimationFrame(follow);
    return () => { cancelAnimationFrame(raf); raf = 0; removeEventListener('mousemove', move); document.removeEventListener('mouseover', over); document.removeEventListener('mousemove', magnet); };
  }, []);

  // reset the label state when the page changes under the cursor
  useEffect(() => { cur.current?.classList.remove('is-label', 'is-hover'); }, [pathname]);

  return <div className="cursor" ref={cur} aria-hidden="true"><span ref={lab} /></div>;
}
