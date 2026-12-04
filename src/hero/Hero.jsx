import { useEffect, useRef } from 'react';
import { A } from '../components/Transition';
import { HeroMaskSvg } from '../components/Svg';
import { Countdown } from '../components/UI';
import { clamp, isFinePointer, lerp, range } from '../lib/util';
import { startHeroFx } from './heroFx';

/* Pinned hero: lasers background, 3D hooded mask (three.js, lazy-loaded), headline, next-show bar.
   Scrolling dollies the camera through the mask's eyes. */
export default function Hero({ next }) {
  const hero = useRef(null), cv3d = useRef(null), fx = useRef(null);
  const maskWrap = useRef(null), mask = useRef(null), content = useRef(null), bar = useRef(null), cue = useRef(null);

  useEffect(() => {
    // grab elements once (refs are nulled before cleanup runs)
    const h = hero.current, contentEl = content.current, barEl = bar.current, cueEl = cue.current, wrapEl = maskWrap.current, maskEl = mask.current;
    let p = 0, has3d = false, stop3d = null, cancelled = false;
    const stopFx = startHeroFx(h, fx.current, () => p);

    // three.js (~530 kB) is code-split and only fetched once the page has painted and gone idle,
    // so it never competes with the first render. Data-saver / weak phones keep the light SVG mask.
    const nav = navigator, weak = nav.connection?.saveData || (innerWidth <= 900 && ((nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4));
    const boot = () => import('./mask3d').then(({ startMask3D }) => {
      if (cancelled) return;
      stop3d = startMask3D(h, cv3d.current, fx.current);
      has3d = !!stop3d;
    }).catch(() => { /* chunk failed to load (offline etc.) — the SVG mask stays */ });
    let idleId, timerId;
    const schedule = () => {
      if (weak) return;
      if ('requestIdleCallback' in window) idleId = requestIdleCallback(boot, { timeout: 2500 });
      else timerId = setTimeout(boot, 1200);
    };
    if (document.readyState === 'complete') schedule(); else addEventListener('load', schedule, { once: true });

    const onScroll = () => {
      const r = h.getBoundingClientRect();
      p = clamp(-r.top / (r.height - innerHeight));
      contentEl.style.opacity = 1 - range(p, .04, .22);
      contentEl.style.transform = `translateY(${-p * 60}px)`;
      barEl.style.opacity = 1 - range(p, .02, .12);
      cueEl.style.opacity = 1 - range(p, 0, .08);
      const z = range(p, .02, .72), ease = z * z * (3 - 2 * z);
      if (!has3d) { // SVG fallback when WebGL is unavailable
        wrapEl.style.transform = `translate(-50%,-47%) scale(${lerp(1, 9, ease * ease)})`;
        wrapEl.style.opacity = 1 - range(p, .62, .82);
      }
      h.style.setProperty('--glow', 1 + ease);
    };
    const tilt = e => {
      if (has3d) return;
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      maskEl.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    };
    let raf;
    const scrollHandler = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(onScroll); };
    addEventListener('scroll', scrollHandler, { passive: true }); onScroll();
    if (isFinePointer()) addEventListener('mousemove', tilt);
    return () => {
      cancelled = true; stopFx(); stop3d?.(); cancelAnimationFrame(raf);
      removeEventListener('load', schedule); if (idleId) cancelIdleCallback(idleId); clearTimeout(timerId);
      removeEventListener('scroll', scrollHandler); removeEventListener('mousemove', tilt);
    };
  }, []);

  return (
    <section className="hero" ref={hero}>
      <div className="hero__stage">
        <canvas className="hero__3d" ref={cv3d} />
        <canvas className="hero__fx" ref={fx} />
        <div className="mask-wrap" ref={maskWrap} style={{ transformOrigin: '50% 67%' }}><div className="mask" ref={mask}><HeroMaskSvg /></div></div>
        <div className="hero__content" ref={content}>
          <h1 className="hero__title"><span className="l"><span>Unmask</span></span><span className="l l2"><span>Your night</span></span></h1>
          <p className="hero__tag">Edmonton's home for house, bass house and tech house.</p>
        </div>
        <div className="hero__scroll" ref={cue}><b>SCROLL</b></div>
        <div className="next-bar" ref={bar}>
          <div className="next-bar__who"><small>Next show</small><b>{next.name}</b></div>
          <Countdown iso={next.iso} />
          <A className="btn btn--sm" to={`/events/${next.slug}`}>Get Tickets ↗</A>
        </div>
      </div>
    </section>
  );
}
