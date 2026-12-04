import { useEffect, useRef, useState } from 'react';
import { Reveal, Split, useReveal, cx } from '../lib/reveal';
import { clamp, isFinePointer, lerp, mq, prefersReduced } from '../lib/util';
import { IMG } from '../data';

/** Pinned section whose track slides sideways as you scroll down (desktop only). */
export function HScroll({ className, head, children }) {
  const sec = useRef(null), track = useRef(null);
  useEffect(() => {
    if (!mq('(min-width:901px)')) return;
    const hs = sec.current, tr = track.current;
    let dist = 0, raf;
    const setH = () => { dist = Math.max(0, tr.scrollWidth - innerWidth); hs.style.height = innerHeight + dist + 'px'; };
    const go = () => { const r = hs.getBoundingClientRect(); const p = clamp(-r.top / (hs.offsetHeight - innerHeight || 1)); tr.style.transform = `translate3d(${-p * dist}px,0,0)`; };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(go); };
    setH(); go();
    // images loading later change the track width
    const ro = new ResizeObserver(() => { setH(); go(); }); ro.observe(tr);
    addEventListener('resize', setH); addEventListener('scroll', onScroll, { passive: true });
    return () => { ro.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', setH); removeEventListener('scroll', onScroll); hs.style.height = ''; };
  }, []);
  return (
    <section className={cx('hscroll', className)} ref={sec}>
      <div className="hscroll__sticky">
        {head}
        <div className="hscroll__track" ref={track}>{children}</div>
      </div>
    </section>
  );
}

/** "By day, you play your part…" — each word fills in turn as you scroll through the pinned section. */
export function FillStatement({ text, highlight = [] }) {
  const sec = useRef(null), words = useRef([]);
  const list = text.split(' ');
  useEffect(() => {
    const f = sec.current, ws = words.current.filter(Boolean); let raf;
    const run = () => {
      const r = f.getBoundingClientRect();
      const p = clamp((innerHeight * .3 - r.top) / (r.height - innerHeight * .75));
      const pos = p * (list.length + 1);
      ws.forEach((w, i) => { const v = clamp(pos - i); w.style.setProperty('--f', v.toFixed(3)); w.classList.toggle('on', v > .5); });
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
    addEventListener('scroll', onScroll, { passive: true }); run();
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); };
  }, [list.length]);
  return (
    <section className="fill" ref={sec}><div className="fill__sticky"><p className="fill__text">
      {list.map((w, i) => (
        <span key={i}><span ref={el => (words.current[i] = el)} className={cx('fw', highlight.includes(w) && 'hl')}>{w}</span>{i < list.length - 1 ? ' ' : ''}</span>
      ))}
    </p></div></section>
  );
}

/** Values accordion — one row open at a time; opens on hover (mouse) or click/tap. */
export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  const fine = isFinePointer();
  return (
    <div className="acc">
      {items.map(([n, t, d], i) => (
        <Reveal key={n}>
          <div className={cx('acc__row', open === i && 'is-open')} onMouseEnter={() => fine && setOpen(i)} onClick={() => setOpen(i)}>
            <div className="acc__head" role="button" tabIndex={0} aria-expanded={open === i}
              onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(i))}>
              <span className="n">{n}</span><h3>{t}</h3><span className="plus" aria-hidden="true" />
            </div>
            <div className="acc__body"><div><p>{d}</p></div></div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Track list + spinning vinyl ("On rotation"). */
export function Rotation({ tracks }) {
  const [playing, setPlaying] = useState(0);
  const toggle = i => setPlaying(p => (p === i ? -1 : i));
  return (
    <div className="wrap rotation">
      <div className="vinyl-wrap" data-cursor="PLAY" onClick={() => toggle(playing >= 0 ? playing : 0)}>
        <div className={cx('vinyl', playing >= 0 && 'is-spinning')}><i /></div>
      </div>
      <div>
        <span className="eyebrow label">Latest releases</span>
        <Split className="display h-lg" lines={['On rotation']} />
        <ol className="tracks">
          {tracks.map(([t, b], i) => (
            <Reveal as="li" key={t} delay={i * 0.1} className={cx('track', playing === i && 'is-playing')} onClick={() => toggle(i)}>
              <span className="track__btn">{playing === i ? '❚❚' : '▶'}</span>
              <span><span className="track__name">{t}</span><span className="track__by">{b}</span></span>
              <span className="eqz"><i /><i /><i /></span>
            </Reveal>
          ))}
        </ol>
        <Reveal className="sc">
          <iframe title="SoundCloud player" loading="lazy" allow="autoplay" src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/defected/sets/defected-house-classics&color=%23b9d532&auto_play=false&hide_related=true&show_comments=false&show_user=true&visual=false" />
        </Reveal>
      </div>
    </div>
  );
}

/** Drag gallery: you stand inside a ring of prints; the one in front is in full colour with an RGB split. */
export function DragGallery({ images }) {
  const dg = useRef(null), track = useRef(null), items = useRef([]), offs = useRef([]);
  useEffect(() => {
    const el = dg.current, tr = track.current, fo = offs.current.slice(), list = items.current.filter(Boolean), n = list.length, step = 360 / n, reduce = prefersReduced();
    const depth = [1, 1.34, 1.06, 1.22, 1, 1.4, 1.04, 1.2, 1.02, 1.3];   // some prints sit further back
    const lift = [0, -30, 20, 40, -10, -40, 10, 50, -20, 30];
    const scl = [1, .58, .9, .62, 1, .55, .86, .66, .95, .6];            // mixed sizes, like a loose wall of prints
    let ang = step / 2, target = step / 2, down = false, sx = 0, sT = 0, v = 0, lastX = 0, R = 900, hovered = null, lastAb = 0, onScreen = true, raf;
    const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }); io.observe(el);
    const size = () => { R = clamp(el.clientWidth * .66, 700, 1000); tr.style.transform = 'translateZ(1000px)'; }; // ring centre = viewer
    size(); addEventListener('resize', size);
    const enter = e => { hovered = e.currentTarget; }, leave = e => { if (hovered === e.currentTarget) hovered = null; };
    list.forEach(it => { it.addEventListener('pointerenter', enter); it.addEventListener('pointerleave', leave); });
    const pd = e => { down = true; el.classList.add('is-drag'); sx = lastX = e.clientX; sT = target; };
    const pm = e => { if (!down) return; target = sT - (e.clientX - sx) * .09; v = e.clientX - lastX; lastX = e.clientX; };
    const pu = () => { if (!down) return; down = false; el.classList.remove('is-drag'); target -= v * .8; };
    el.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu);
    const wrapA = i => { let a = ((i * step - ang) % 360 + 360) % 360; if (a > 180) a -= 360; return a; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!onScreen) return;
      if (!down && !reduce) target += .025;
      const prev = ang; ang = lerp(ang, target, .06); const speed = ang - prev;
      const ab = Math.min(14, 3 + Math.abs(speed) * 40);       // RGB split grows while it spins
      if (Math.abs(ab - lastAb) > .6 && fo[0]) { lastAb = ab; fo[0].setAttribute('dx', ab.toFixed(1)); fo[1].setAttribute('dx', (-ab).toFixed(1)); }
      let front = null, best = 1e9;
      list.forEach((it, i) => { const a = Math.abs(wrapA(i)); if (a < best && scl[i % scl.length] > .8) { best = a; front = it; } });
      list.forEach((it, i) => {
        const a = wrapA(i), r = R * depth[i % depth.length], vis = Math.abs(a) < 62, on = it === front || it === hovered;
        it.style.transform = `translate(-50%,-50%) rotateY(${-a}deg) translateZ(${-r}px) translateY(${lift[i % lift.length]}px) scale(${scl[i % scl.length]})`;
        it.style.visibility = vis ? 'visible' : 'hidden';
        it.style.zIndex = Math.round(1000 - r / 2);
        it.style.opacity = vis ? (on ? 1 : clamp(1.1 - Math.abs(a) / 58, 0, 1) * .8) : 0;
        it.classList.toggle('is-on', on);
        it.style.filter = on ? 'url(#dgrgb)' : 'none';
      });
    };
    frame();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size);
      el.removeEventListener('pointerdown', pd); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu);
      list.forEach(it => { it.removeEventListener('pointerenter', enter); it.removeEventListener('pointerleave', leave); });
    };
  }, []);
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="dgrgb" x="-5%" y="0" width="110%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
          <feOffset ref={el => (offs.current[0] = el)} in="r" dx="4" result="ro" />
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
          <feOffset ref={el => (offs.current[1] = el)} in="b" dx="-4" result="bo" />
          <feBlend in="ro" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bo" mode="screen" />
        </filter>
      </svg>
      <div className="dg" ref={dg} data-cursor="DRAG">
        <div className="dg__track" ref={track}>
          {images.map((k, i) => (
            <div className="dg__item" key={i} ref={el => (items.current[i] = el)}><img src={IMG[k]} alt="ALIAS crowd" draggable="false" /></div>
          ))}
        </div>
      </div>
    </>
  );
}

/** Large "next up" feature card whose image settles in when scrolled to. */
export function Feature({ children }) {
  const [ref, isIn] = useReveal();
  return <div ref={ref} className={cx('feature', isIn && 'is-in')}>{children}</div>;
}
