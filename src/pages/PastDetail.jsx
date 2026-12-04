import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { A } from '../components/Transition';
import { Duo } from '../components/UI';
import { Reveal, Split, cx } from '../lib/reveal';
import { CYCLE, IMG, PAST } from '../data';
import usePageMeta from '../lib/usePageMeta';
import NotFound from './NotFound';

function Lightbox({ photos, index, onClose, onStep }) {
  const open = index >= 0;
  useEffect(() => {
    if (!open) return;
    const key = e => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowLeft') onStep(-1); if (e.key === 'ArrowRight') onStep(1); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, onClose, onStep]);
  const p = photos[Math.max(0, index)];
  return (
    <div className={cx('lightbox', open && 'is-open')} role="dialog" aria-label="Photo viewer" aria-hidden={!open}>
      <img alt={p?.alt || ''} src={open ? p.src : undefined} />
      <button className="lb-close" aria-label="Close" onClick={onClose}>✕</button>
      <button className="lb-prev" aria-label="Previous" onClick={() => onStep(-1)}>←</button>
      <button className="lb-next" aria-label="Next" onClick={() => onStep(1)}>→</button>
      <span className="lb-count label">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
    </div>
  );
}

export default function PastDetail() {
  const { slug } = useParams();
  const p = PAST.find(x => x.slug === slug);
  usePageMeta(p ? `${p.artist} — ${p.title} · Gallery — ALIAS Group` : 'Not found — ALIAS Group', p && `Photos from ${p.artist} at ${p.venue}, Edmonton.`);
  const [idx, setIdx] = useState(-1);
  const count = p?.count || 0;
  const step = useCallback(d => setIdx(i => (i + d + count) % count), [count]);
  const close = useCallback(() => setIdx(-1), []);
  if (!p) return <NotFound />;

  const photos = Array.from({ length: p.count }, (_, i) => {
    const k = CYCLE[(p.start + i) % 5];
    return { k, src: IMG[k], alt: `${p.artist} at ${p.venue} — photo ${i + 1}` };
  });
  return (
    <>
      <section className="page-hero"><div className="wrap">
        <A className="label lime" to="/past-events">← All past shows</A>
        <Split as="h1" className="display h-xl" style={{ marginTop: 28 }} lines={[p.artist, { outline: p.title }]} />
        <Reveal className="detail-meta label">
          <span>Date <b>{p.date.toUpperCase()}</b></span><span>Venue <b>{p.venue.toUpperCase()}</b></span><span>City <b>EDMONTON, AB</b></span>
          {p.sold && <span className="status status--fast" style={{ position: 'static' }}>SOLD OUT</span>}
        </Reveal>
      </div></section>
      <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
        {p.video && <Reveal className="video" variant="scale"><iframe src={`https://www.youtube.com/embed/${p.video}`} title={`${p.artist} — ${p.title}`} loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></Reveal>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 30 }}>
          <Split className="display h-md" lines={['Gallery']} /><span className="label muted">{p.count} photos</span>
        </div>
        <div className="masonry">
          {photos.map((ph, i) => (
            <Reveal as="a" key={i} className="hov" href={ph.src} data-cursor="VIEW" onClick={e => { e.preventDefault(); setIdx(i); }}>
              <Duo img={ph.k} alt={ph.alt} />
            </Reveal>
          ))}
        </div>
      </div></section>
      <section className="next-cta"><div className="wrap"><A to="/events"><span className="label lime">Don't miss it twice</span><h2 className="display h-lg">Catch the<br />next one →</h2></A></div></section>
      <Lightbox photos={photos} index={idx} onClose={close} onStep={step} />
    </>
  );
}
