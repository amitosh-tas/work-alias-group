import { useEffect, useRef } from 'react';
import { Duo } from './UI';
import { clamp, range } from '../lib/util';

/* About hero: the ALIAS hood drawn as particles that scatter as you scroll and push away from the cursor. */
export default function AboutHero() {
  const sec = useRef(null), cvRef = useRef(null), titleRef = useRef(null), bgRef = useRef(null), hintRef = useRef(null);
  useEffect(() => {
    // grab elements once: React nulls refs before effect cleanup runs, and a frame can land in between
    const ah = sec.current, cv = cvRef.current, ctx = cv.getContext('2d'), title = titleRef.current, bg = bgRef.current, hint = hintRef.current;
    let W, H, pts = [], eyeC = [], raf, on = true;
    const build = () => {
      const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      pts = [];
      // draw the hood logo (222 x 262 units) offscreen, then turn its pixels into particles
      const k = Math.min(H * .86 / 262, W * .9 / 222), ow = Math.ceil(222 * k + 40), oh = Math.ceil(262 * k + 40);
      const oc = document.createElement('canvas'); oc.width = ow; oc.height = oh; const o = oc.getContext('2d', { willReadFrequently: true });
      const layer = draw => { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ow, oh); o.setTransform(k, 0, 0, k, 20, 20); o.fillStyle = o.strokeStyle = '#fff'; o.lineCap = 'round'; draw(); return o.getImageData(0, 0, ow, oh).data; };
      const purple = layer(() => {
        const hood = new Path2D();
        hood.addPath(new Path2D('M81 257 C36 238 1 210 2 165 C3 98 62 12 111 2 C160 12 219 98 220 165 C221 210 186 238 138 257 Z'));
        hood.addPath(new Path2D('M81 257 C58 240 44 215 36 182 C31 152 33 132 40 121 C62 105 86 100 111 100 C136 100 160 105 182 121 C189 132 191 152 186 182 C178 215 164 240 138 257 Z'));
        hood.addPath(new Path2D('M64 89 C84 65 139 65 161 89 C140 80 85 80 64 89 Z'));
        o.fill(hood, 'evenodd');
        o.fill(new Path2D('M52 160 C74 162 96 161 111 165 C127 161 149 161 170 157 C168 188 147 228 111 237 C75 228 54 188 52 160 Z'));
      });
      const lime = layer(() => {
        [[76, 141, 15], [146, 141, -15]].forEach(([x, y, r]) => { o.save(); o.translate(x, y); o.rotate(r * Math.PI / 180); o.beginPath(); o.ellipse(0, 0, 18, 11, 0, 0, Math.PI * 2); o.fill(); o.restore(); });
      });
      const ox = W / 2 - ow / 2, oy = H * .53 - oh / 2, step = W < 700 ? 3.4 : 2.7;
      const sample = (data, e, dens) => {
        for (let y = 0; y < oh; y += step) for (let x = 0; x < ow; x += step) {
          const xi = Math.round(x + (Math.random() - .5) * step), yi = Math.round(y + (Math.random() - .5) * step);
          if (xi < 0 || yi < 0 || xi >= ow || yi >= oh || data[(yi * ow + xi) * 4 + 3] < 128 || Math.random() > dens) continue;
          const a = Math.random() * Math.PI * 2, sp = (Math.random() * .9 + .3) * Math.max(W, H) * .7;
          pts.push({ x: ox + xi, y: oy + yi, e, dx: Math.cos(a) * sp, dy: Math.sin(a) * sp - H * .15, s: Math.random() + 1.6, j: Math.random() * 6, ox: 0, oy: 0 });
        }
      };
      sample(purple, false, .62); sample(lime, true, .9);
      eyeC = [[76, 141], [146, 141]].map(([x, y]) => [ox + 20 + x * k, oy + 20 + y * k, 30 * k]);
    };
    build(); addEventListener('resize', build);
    let mx = -9999, my = -9999, t = 0;
    const move = e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const leave = () => { mx = my = -9999; };
    ah.addEventListener('mousemove', move); ah.addEventListener('mouseleave', leave);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); io.observe(ah);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!on) return;
      t++;
      const r = ah.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)), e = p * p;
      ctx.clearRect(0, 0, W, H);
      const hz = 1 - range(p, .3, .7);
      if (hz > 0) eyeC.forEach(([ex, ey, er]) => { const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, er); g.addColorStop(0, `rgba(200,235,70,${.13 * hz})`); g.addColorStop(1, 'rgba(200,235,70,0)'); ctx.fillStyle = g; ctx.fillRect(ex - er, ey - er, er * 2, er * 2); });
      const RR = Math.min(W, H) * .22, R2 = RR * RR, fadeP = range(p, .45, .85);
      pts.forEach(q => {
        let x = q.x + q.dx * e + Math.sin(t * .02 + q.j) * 1.2, y = q.y + q.dy * e + Math.cos(t * .017 + q.j) * 1.2;
        const ddx = x - mx, ddy = y - my, dd = ddx * ddx + ddy * ddy;
        let tx = 0, ty = 0;
        if (dd < R2) { const d1 = Math.sqrt(dd) + .001, f = Math.pow(1 - d1 / RR, 1.4) * RR * .55; tx = ddx / d1 * f + (Math.random() - .5) * 6; ty = ddy / d1 * f + (Math.random() - .5) * 6; }
        q.ox += (tx - q.ox) * (dd < R2 ? .18 : .06); q.oy += (ty - q.oy) * (dd < R2 ? .18 : .06);
        ctx.fillStyle = q.e ? `rgba(220,245,40,${1 - fadeP})` : `rgba(${118 + (q.j * 6 | 0)},${78 + (q.j * 5 | 0)},${200 + (q.j * 5 | 0)},${.85 - fadeP * .85})`;
        ctx.fillRect(x + q.ox, y + q.oy, q.s, q.s);
      });
      title.style.transform = `translateY(${(1 - range(p, .15, .7)) * 6}vh)`;
      title.style.opacity = range(p, .18, .7);
      bg.style.opacity = range(p, .05, .6);
      hint.style.opacity = 1 - range(p, 0, .12);
    };
    draw();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', build); ah.removeEventListener('mousemove', move); ah.removeEventListener('mouseleave', leave); };
  }, []);
  return (
    <section className="ahero" ref={sec}><div className="ahero__stage">
      <div className="ahero__bg" ref={bgRef}><Duo img="crowd2" alt="ALIAS crowd under lasers" /></div>
      <canvas className="ahero__particles" ref={cvRef} aria-hidden="true" />
      <h1 className="ahero__title" ref={titleRef}>Your other self<span>takes center stage</span></h1>
      <span className="ahero__hint label" ref={hintRef}>Scroll to unmask</span>
    </div></section>
  );
}
