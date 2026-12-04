// Hero background: long laser lines with a red/violet fringe, twinkling stars, drifting squares.
// The 3D mask copies this canvas as its scene background; after the zoom it is shown directly.
import { range, prefersReduced } from '../lib/util';

export function startHeroFx(hero, cv, getProgress) {
  const ctx = cv.getContext('2d'), reduce = prefersReduced(), R = Math.random;
  let W, H, dpr, t = 0, heroOn = true, raf;
  const lasers = Array.from({ length: 11 }, (_, i) => ({
    x: R(), y: R(), ang: R() * Math.PI, drift: (R() - .5) * .06, rot: (R() - .5) * .05,
    wob: .08 + R() * .18, ph: R() * 6.28,
    col: i % 5 === 4 ? [120, 80, 230] : [150, 190, 60], w: .9 + R() * .7, alpha: .4 + R() * .22,
  }));
  const stars = Array.from({ length: 170 }, () => ({ x: R(), y: R(), s: R() * 1.5 + .6, t: R() * 6, v: R() * .00025 + .00005 }));
  const squares = Array.from({ length: 26 }, () => {
    const big = R() < .3;
    return { x: R(), y: R(), s: big ? 9 + R() * 9 : 3 + R() * 4, blur: big ? 1.5 + R() * 2.5 : 0,
      vx: (R() - .5) * .00012, vy: -(R() * .00018 + .00004), t: R() * 6, a: big ? .35 + R() * .3 : .5 + R() * .4 };
  });
  const size = () => { dpr = Math.min(1.25, devicePixelRatio || 1); /* soft beams don't need retina resolution */ W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(size, 120); }; /* debounce: resizing a canvas clears + reallocates it */
  addEventListener('resize', onResize, { passive: true });
  const io = new IntersectionObserver(es => { heroOn = es[0].isIntersecting; }); io.observe(hero);

  // blurred squares are pre-rendered once (canvas blur every frame is expensive)
  const sprite = (sz, blur) => {
    const pad = Math.ceil(blur * 3), c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1);
    c.width = c.height = Math.ceil((sz + pad * 2 + 4) * d); const g = c.getContext('2d'); g.scale(d, d); g.filter = `blur(${blur}px)`;
    g.fillStyle = 'rgba(255,80,110,.35)'; g.fillRect(pad + .5, pad + 2, sz, sz); g.fillStyle = 'rgba(80,120,255,.35)'; g.fillRect(pad + 3.5, pad + 2, sz, sz);
    g.fillStyle = 'rgb(190,200,235)'; g.fillRect(pad + 2, pad + 2, sz, sz);
    return { c, off: pad + 2, w: c.width / d };
  };
  squares.forEach(q => { if (q.blur) q.sp = sprite(q.s, q.blur); });
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

  const render = () => {
    if (!reduce) raf = requestAnimationFrame(render);
    const heroP = getProgress();
    if (!heroOn || heroP >= .999) return; // nothing to draw once the hero has scrolled away
    t += 1; ctx.clearRect(0, 0, W, H);
    const tt = performance.now() / 1000, zr = range(heroP, .02, .72), zoom = zr * zr * (3 - 2 * zr);
    const fadeAll = 1 - zoom * .3, zw = 1 + zoom * 2.4; // after the zoom the beams read thicker and softer
    ctx.globalCompositeOperation = 'lighter';
    stars.forEach(s => {
      s.y -= s.v * (1 + heroP * 8); if (s.y < 0) s.y = 1;
      const a = (.25 + .35 * Math.sin(t * .02 + s.t)) * fadeAll, x = s.x * W, y = s.y * H;
      if (s.s > 1.4) { // colour fringe only on the larger stars (tiny ones can't show it) — 40% fewer draw calls
        ctx.fillStyle = `rgba(255,70,90,${a * .5})`; ctx.fillRect(x - .8, y, s.s, s.s);
        ctx.fillStyle = `rgba(90,110,255,${a * .5})`; ctx.fillRect(x + .8, y, s.s, s.s);
      }
      ctx.fillStyle = `rgba(225,220,240,${a})`; ctx.fillRect(x, y, s.s, s.s);
    });
    const len = Math.hypot(W, H);
    ctx.lineCap = 'butt';
    lasers.forEach(l => {
      const ang = l.ang + tt * l.rot + Math.sin(tt * .35 + l.ph) * l.wob;
      const cx = ((l.x + Math.sin(tt * l.drift + l.ph) * .25) % 1) * W, cy = ((l.y + Math.cos(tt * l.drift * .8 + l.ph) * .25) % 1) * H;
      const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang);
      const a = l.alpha * fadeAll * (.85 + .15 * Math.sin(tt * 3.1 + l.ph * 3)), [r, g, b] = l.col;
      const x1 = cx - dx, y1 = cy - dy, x2 = cx + dx, y2 = cy + dy, o = 1.6 * zw;
      ctx.lineWidth = l.w * 7 * zw; ctx.strokeStyle = `rgba(${r},${g},${b},${a * .07})`; line(x1, y1, x2, y2);
      ctx.lineWidth = l.w * zw;
      ctx.strokeStyle = `rgba(255,50,90,${a * .22})`; line(x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o);
      ctx.strokeStyle = `rgba(110,70,255,${a * .35})`; line(x1 - nx * o, y1 - ny * o, x2 - nx * o, y2 - ny * o);
      ctx.strokeStyle = `rgba(${r},${g},${b},${a})`; line(x1, y1, x2, y2);
    });
    squares.forEach(q => {
      q.x += q.vx; q.y += q.vy * (1 + heroP * 6);
      if (q.y < -.05) { q.y = 1.05; q.x = R(); } if (q.x < -.05) q.x = 1.05; if (q.x > 1.05) q.x = -.05;
      const a = q.a * (.6 + .4 * Math.sin(tt * .8 + q.t)) * fadeAll, x = q.x * W, y = q.y * H;
      if (q.sp) { ctx.globalAlpha = a; ctx.drawImage(q.sp.c, x - q.sp.off, y - q.sp.off, q.sp.w, q.sp.w); ctx.globalAlpha = 1; return; }
      ctx.fillStyle = `rgba(255,80,110,${a * .35})`; ctx.fillRect(x - 1.5, y, q.s, q.s);
      ctx.fillStyle = `rgba(80,120,255,${a * .35})`; ctx.fillRect(x + 1.5, y, q.s, q.s);
      ctx.fillStyle = `rgba(190,200,235,${a})`; ctx.fillRect(x, y, q.s, q.s);
    });
    ctx.globalCompositeOperation = 'source-over';
  };
  render();
  return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', onResize); clearTimeout(rt); };
}
