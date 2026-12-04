import { useEffect, useRef, useState } from 'react';
import { A } from '../components/Transition';
import { PageHero } from '../components/UI';
import { Reveal, cx } from '../lib/reveal';
import { IMG, PAST } from '../data';
import { isFinePointer, lerp } from '../lib/util';
import usePageMeta from '../lib/usePageMeta';

/** Photo that trails the cursor while hovering an archive row. */
function HoverImage({ src }) {
  const box = useRef(null);
  useEffect(() => {
    if (!isFinePointer()) return;
    const el = box.current;
    let hx = 0, hy = 0, tx = 0, ty = 0, raf;
    const move = e => { tx = e.clientX; ty = e.clientY; };
    const loop = () => { hx = lerp(hx, tx, .12); hy = lerp(hy, ty, .12); el.style.left = hx + 'px'; el.style.top = hy + 'px'; raf = requestAnimationFrame(loop); };
    addEventListener('mousemove', move); loop();
    return () => { cancelAnimationFrame(raf); removeEventListener('mousemove', move); };
  }, []);
  return <div className={cx('hover-img', src && 'is-on')} ref={box} aria-hidden="true"><img alt="" src={src || undefined} /></div>;
}

export default function PastEvents() {
  usePageMeta('Past Events & Gallery — ALIAS Group Edmonton', 'Every room we filled. Every drop we felt together.');
  const [filter, setFilter] = useState('all');
  const [hover, setHover] = useState(null);
  const shown = PAST.filter(p => filter === 'all' || p.year === filter);
  return (
    <>
      <PageHero eyebrow="Archive" lines={['The night we', 'became our', 'aliases']} lead="Every room we filled. Every drop we felt together." />
      <section className="section" style={{ paddingTop: 10 }}><div className="wrap">
        <Reveal className="filters" style={{ border: 0, marginBottom: 20 }}>
          <div className="chips">{[['all', 'All'], ['2025', '2025'], ['2024', '2024']].map(([v, t]) =>
            <button key={v} type="button" className={cx('chip', filter === v && 'is-active')} aria-pressed={filter === v} onClick={() => setFilter(v)}>{t}</button>)}</div>
        </Reveal>
        <div className="archive">
          {shown.map((p, i) => (
            <Reveal as={A} key={filter + p.slug} className="prow arow-img" to={`/past-events/${p.slug}`} data-cursor="VIEW" delay={i * 0.1}
              onMouseEnter={() => setHover(IMG[p.cover])} onMouseLeave={() => setHover(null)}>
              <span className="label muted">{p.date.toUpperCase()}</span>
              <span className="prow__name">{p.artist}</span>
              <span className="prow__meta">{p.title} · {p.venue}</span>
              <span>{p.sold && <span className="status status--fast">Sold out</span>}</span>
            </Reveal>
          ))}
        </div>
      </div></section>
      <HoverImage src={hover} />
    </>
  );
}
