import { Fragment, createElement, useEffect, useRef, useState } from 'react';
import { A } from './Transition';
import { Reveal, Split, cx } from '../lib/reveal';
import { IMG, STATUS, TICKER, ALL_PARTNERS } from '../data';
import { clamp, lerp, pad2, prefersReduced } from '../lib/util';

/** Purple duotone photo; turns full colour on hover of a `.hov` parent (CSS). */
export const Duo = ({ img, alt = '', className, eager }) => (
  <div className={cx('duo', className)}><img src={IMG[img] || img} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>
);

const left = iso => {
  const s = Math.max(0, Math.floor((new Date(iso) - new Date()) / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
};
function useCountdown(iso) {
  const [v, setV] = useState(() => left(iso));
  useEffect(() => { setV(left(iso)); const t = setInterval(() => setV(left(iso)), 1000); return () => clearInterval(t); }, [iso]);
  return v;
}

/** DD : HH : MM : SS */
export function Countdown({ iso, big }) {
  const v = useCountdown(iso);
  return (
    <div className={cx('cd', big && 'cd--lg')}>
      {['DD', 'HH', 'MM', 'SS'].map((l, i) => (
        <Fragment key={l}>
          {i > 0 && <span className="cd__sep">:</span>}
          <span className="cd__u"><b>{pad2(v[i])}</b><small>{l}</small></span>
        </Fragment>
      ))}
    </div>
  );
}

/** Flip-clock digits for the event page; each digit re-flips when it changes. */
function FlipDigit({ d }) {
  const ref = useRef(null), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = ref.current; el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
  }, [d]);
  return <span className="fc__d" ref={ref}>{d}</span>;
}
export function FlipClock({ iso }) {
  const v = useCountdown(iso);
  v[0] = Math.min(99, v[0]);
  return (
    <div className="fc">
      {['Days', 'Hours', 'Minutes', 'Seconds'].map((lab, i) => {
        const s = pad2(v[i]);
        return <div className="fc__u" key={lab}><div className="fc__pair"><FlipDigit d={s[0]} /><FlipDigit d={s[1]} /></div><small>{lab}</small></div>;
      })}
    </div>
  );
}

/** Endless marquee that speeds up with scroll velocity and follows scroll direction. */
export function Ticker({ items, base = 1, className = 'ticker', as = 'div', render }) {
  const track = useRef(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const tr = track.current, host = tr.parentElement;
    let x = 0, w = 0, prev = scrollY, dir = 1, vel = 0, raf = 0, on = false;
    const loop = () => {
      const d = scrollY - prev; prev = scrollY;
      if (d) dir = d > 0 ? 1 : -1;
      vel = lerp(vel, Math.abs(d), 0.1);
      w = w || tr.scrollWidth / 2;
      x -= (base * 0.9 + vel * 0.25) * dir;
      if (x < -w) x += w; if (x > 0) x -= w;
      tr.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    // only animate while it is on screen
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; prev = scrollY; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
    });
    io.observe(host);
    const onResize = () => { w = 0; };
    addEventListener('resize', onResize);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
  }, [base]);
  // content is repeated 4x so the loop never shows a gap
  const all = [...items, ...items, ...items, ...items];
  return createElement(as, { className, 'aria-hidden': className === 'ticker' ? true : undefined },
    <div className="ticker__track" ref={track}>{all.map((t, i) => (render ? render(t, i) : <span key={i}>{t}</span>))}</div>);
}

export const TickerBand = () => (
  <Ticker as="section" base={1.2} items={TICKER} render={(t, i) => <span key={i} className={i % 2 ? 'o' : ''}>{t}</span>} />
);

/** Number that counts up when it scrolls into view. */
export function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current; let raf;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 2600;
      const step = t => { const p = Math.min(1, (t - t0) / dur); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <b ref={ref}>{n}{suffix}</b>;
}

export const Stat = ({ to, suffix, label, delay }) => (
  <Reveal className="stat" delay={delay}><Counter to={to} suffix={suffix} /><span>{label}</span></Reveal>
);

/** Upcoming-show card (home rail, events grid, "more shows"). */
export function EventCard({ ev, reveal, delay, style }) {
  const body = (
    <>
      <div className="ecard__img">
        <i className="ecard__line" aria-hidden="true" />
        <div className="datebox"><b>{ev.day}</b><small>{ev.mon}</small></div>
        <span className={`status status--${ev.status}`}>{STATUS[ev.status]}</span>
        <Duo img={ev.img} alt={ev.name} />
      </div>
      <div className="ecard__foot">
        <div><div className="ecard__meta">{ev.genre} · {ev.venue}</div><div className="ecard__name">{ev.name}</div><div className="ecard__price">{ev.price}</div></div>
        {ev.status === 'sold' ? <span className="btn btn--sm btn--off">Sold out</span> : <span className="btn btn--sm">Tickets</span>}
      </div>
    </>
  );
  const props = { className: 'ecard', to: `/events/${ev.slug}`, 'data-cursor': 'VIEW', style };
  if (!reveal) return <A {...props}>{body}</A>;
  return <Reveal as={A} {...props} delay={delay}>{body}</Reveal>;
}

/** Demo form: shows the thank-you line on submit (no backend). */
export function DemoForm({ className, children, ok }) {
  const [sent, setSent] = useState(false);
  return (
    <>
      <form className={cx(className, sent && 'is-sent')} onSubmit={e => { e.preventDefault(); setSent(true); e.currentTarget.reset(); }}>{children}</form>
      <p className="form-ok">{ok}</p>
    </>
  );
}

export function PartnersBand() {
  return (
    <section className="pband">
      <div className="wrap"><span className="pband__label label">In good company</span></div>
      <Ticker className="pmarq" base={0.8} items={ALL_PARTNERS} />
    </section>
  );
}

export function Newsletter() {
  const ig = ['crowd1', 'face1', 'dj1', 'crowd2', 'artist1', 'crowd1'];
  return (
    <section className="section"><div className="wrap news">
      <div>
        <span className="eyebrow label">Join the community</span>
        <Split className="display h-lg" lines={['Be the first', 'to know']} />
        <Reveal as="p">Be the first to know when tickets drop. No noise — just the nights worth showing up for.</Reveal>
        <Reveal><DemoForm ok="You're on the list. See you on the floor.">
          <input type="email" required placeholder="your@email.com" aria-label="Email" /><button className="btn" type="submit">Notify me</button>
        </DemoForm></Reveal>
      </div>
      <div>
        <div className="ig">
          {ig.map((k, i) => <Reveal as="a" key={i} href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hov" data-cursor="VIEW" delay={i * 0.1}><Duo img={k} alt="ALIAS on Instagram" /></Reveal>)}
        </div>
        <a className="btn btn--ghost btn--sm ig-link" href="https://instagram.com" target="_blank" rel="noopener noreferrer">@aliasgroup.yeg on Instagram ↗</a>
      </div>
    </div></section>
  );
}

/** Faint lasers + stars behind inner-page heroes. */
export function PageLasers() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'), reduce = prefersReduced();
    let W, H, raf, t = 0, on = true;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); io.observe(cv);
    const ls = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), a: (Math.random() - 0.5) * 1.4, ph: Math.random() * 6, col: i % 3 === 2 ? '122,60,255' : '170,200,60' }));
    const st = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.4 + 0.5, t: Math.random() * 6 }));
    const draw = () => {
      if (!reduce) raf = requestAnimationFrame(draw);
      if (!on) return;
      t++; ctx.clearRect(0, 0, W, H);
      st.forEach(p => { ctx.fillStyle = `rgba(220,215,235,${0.15 + 0.2 * Math.sin(t * 0.02 + p.t)})`; ctx.fillRect(p.x * W, p.y * H, p.s, p.s); });
      ls.forEach(l => {
        const a = l.a + Math.sin(t * 0.003 + l.ph) * 0.12, len = Math.hypot(W, H) * 1.5, cx2 = l.x * W, cy = H * 1.1;
        ctx.strokeStyle = `rgba(${l.col},.16)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx2, cy); ctx.lineTo(cx2 + Math.sin(a) * len, cy - Math.cos(a) * len); ctx.stroke();
      });
    };
    draw();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); };
  }, []);
  return <canvas className="page-lasers" ref={ref} />;
}

/** Inner page hero: eyebrow, big split title, lead line. */
export const PageHero = ({ eyebrow, lines, lead, children }) => (
  <section className="page-hero"><PageLasers /><div className="wrap">
    <span className="eyebrow label">{eyebrow}</span>
    <Split as="h1" className="display h-xl" lines={lines} />
    {lead && <Reveal as="p" className="lead">{lead}</Reveal>}
    {children}
  </div></section>
);

export { clamp };
