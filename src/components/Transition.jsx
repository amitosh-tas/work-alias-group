import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { prefersReduced } from '../lib/util';
import { prefetch } from '../routes';

/* Lime "wipe" page transition: cover the screen, swap the route, uncover. */
const Ctx = createContext({ go: () => {} });

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [phase, setPhase] = useState('');       // '' | 'is-in' | 'is-out'
  const pending = useRef(false);

  const go = useCallback(to => {
    if (prefersReduced()) { navigate(to); return; }
    setPhase('is-in'); pending.current = true;
    setTimeout(() => navigate(to), 560);
  }, [navigate]);

  // once the new route has rendered, play the wipe out
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pending.current) { pending.current = false; setPhase('is-out'); }
  }, [pathname]);

  return (
    <Ctx.Provider value={{ go }}>
      {children}
      <div className={`wipe ${phase}`} aria-hidden="true" />
    </Ctx.Provider>
  );
}

/** Internal link with the wipe transition. Use like <A to="/events">. */
export const A = forwardRef(function A({ to, onClick, noWipe, ...rest }, ref) {
  const { go } = useContext(Ctx);
  const { pathname } = useLocation();
  return (
    <Link ref={ref} to={to} {...rest}
      onMouseEnter={e => { prefetch(to); rest.onMouseEnter?.(e); }}
      onFocus={e => { prefetch(to); rest.onFocus?.(e); }}
      onTouchStart={e => { prefetch(to); rest.onTouchStart?.(e); }}
      onClick={e => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || noWipe || to === pathname) return;
      e.preventDefault(); go(to);
    }} />
  );
});
