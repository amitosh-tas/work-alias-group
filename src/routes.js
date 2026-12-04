import { lazy } from 'react';

/* Every page except Home is its own chunk, so the first visit only downloads what it needs.
   `prefetch(path)` warms a page's chunk on hover / touch / focus of a link, so the click feels instant. */
const loaders = {
  events: () => import('./pages/Events'),
  'events/:slug': () => import('./pages/EventDetail'),
  'past-events': () => import('./pages/PastEvents'),
  'past-events/:slug': () => import('./pages/PastDetail'),
  about: () => import('./pages/About'),
  partners: () => import('./pages/Partners'),
  '*': () => import('./pages/NotFound'),
};

export const pages = Object.fromEntries(Object.entries(loaders).map(([k, f]) => [k, lazy(f)]));

const seen = new Set();
export function prefetch(to) {
  if (typeof to !== 'string') return;
  const [a, b] = to.replace(/^\//, '').split(/[?#]/)[0].split('/');
  const key = b ? `${a}/:slug` : a;
  if (!a || seen.has(key) || !loaders[key]) return;
  seen.add(key);
  loaders[key]().catch(() => seen.delete(key));
}
