export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (p, a, b) => clamp((p - a) / (b - a));
export const mq = q => typeof window !== 'undefined' && window.matchMedia(q).matches;
export const prefersReduced = () => mq('(prefers-reduced-motion: reduce)');
export const isFinePointer = () => mq('(hover:hover)');
export const pad2 = n => String(n).padStart(2, '0');
