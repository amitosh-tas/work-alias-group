import { createElement, useEffect, useRef, useState } from 'react';

/* One shared IntersectionObserver for every scroll reveal on the page. */
const callbacks = new Map();
let io = null;
const getIO = () => {
  if (!io) io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const cb = callbacks.get(en.target);
    if (cb) { cb(); callbacks.delete(en.target); io.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  return io;
};

/** Returns [ref, isIn]; isIn flips to true once the element scrolls into view (once only). */
export function useReveal(target) {
  const ref = useRef(null);
  const [isIn, setIn] = useState(false);
  useEffect(() => {
    const el = target === 'parent' ? ref.current?.parentElement : ref.current;
    if (!el) return;
    const obs = getIO();
    callbacks.set(el, () => setIn(true));
    obs.observe(el);
    return () => { callbacks.delete(el); obs.unobserve(el); };
  }, [target]);
  return [ref, isIn];
}

const cx = (...c) => c.filter(Boolean).join(' ');

/** <Reveal as="p" className="lead" delay={0.1} variant="scale">…</Reveal> — fades/slides in on scroll. */
export function Reveal({ as = 'div', className, delay, variant, style, children, ...rest }) {
  const [ref, isIn] = useReveal();
  return createElement(as, {
    ref, className: cx(className, isIn && 'is-in') || undefined, 'data-reveal': variant || '',
    style: delay ? { ...style, transitionDelay: `${delay}s` } : style, ...rest,
  }, children);
}

/** Headline whose words rise in one after another. `lines` = array of strings (or nodes) per line. */
export function Split({ as = 'h2', className, lines, style }) {
  const [ref, isIn] = useReveal();
  let i = 0;
  const word = (w, k, outline) => (
    <span className="w" key={k}><span className={outline ? 'outline' : undefined} style={{ transitionDelay: `${(i++) * 0.06}s` }}>{w}</span></span>
  );
  return createElement(as, { ref, className: cx(className, 'split', isIn && 'is-in'), style },
    lines.map((line, li) => {
      const outline = typeof line === 'object' && line.outline;
      const text = outline ? line.outline : line;
      const parts = text.split(/(\s+)/).map((w, wi) => (w.trim() ? word(w, wi, outline) : w));
      return <span key={li}>{li > 0 && <br />}{parts}</span>;
    }));
}

/** Clip-path image reveal; watches its parent (clip-path hides the element itself from the observer). */
export function ImgIn({ className, children }) {
  const [ref, isIn] = useReveal('parent');
  useEffect(() => { if (isIn) ref.current?.parentElement?.classList.add('is-in'); }, [isIn, ref]);
  return <div ref={ref} className={cx('img-in', className, isIn && 'is-in')}>{children}</div>;
}

export { cx };
