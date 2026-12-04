import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { A } from './Transition';
import { HoodIcon, Wordmark } from './Svg';
import { NAV } from '../data';
import useHouseLoop from '../lib/useHouseLoop';

export default function Header() {
  const { pathname } = useLocation();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [playing, toggleSound] = useHouseLoop();
  const lastY = useRef(0);

  // solid background after a little scroll; hide on scroll down, show on scroll up
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > 40);
      if (!document.body.classList.contains('menu-open')) setHidden(y > lastY.current && y > 120);
      lastY.current = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(run); };
    addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); };
  }, []);
  useEffect(() => { document.body.classList.toggle('menu-open', menu); }, [menu]);
  useEffect(() => setMenu(false), [pathname]);

  const active = pathname.split('/')[1];
  return (
    <>
      <header className={`header${solid ? ' is-solid' : ''}${hidden ? ' is-hidden' : ''}`}>
        <div className="header__inner">
          <A className="logo" to="/" aria-label="ALIAS Group home"><HoodIcon className="logo__icon" color="#fff" /><Wordmark className="logo__word" cursor={false} /></A>
          <nav className="nav" aria-label="Main">
            {NAV.map(([k, t]) => <A key={k} to={`/${k}`} className={k === active ? 'is-active' : ''}>{t}</A>)}
          </nav>
          <div className="header__cta">
            <button className={`sound${playing ? ' is-on' : ''}`} type="button" aria-label="Toggle sound" aria-pressed={playing} onClick={toggleSound}>
              <span className="bars"><i /><i /><i /><i /></span><span className="label sound__label">{playing ? 'Sound on' : 'Sound off'}</span>
            </button>
            <A className="btn btn--sm" to="/events">Get Tickets</A>
            <button className="burger" type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}><i /><i /></button>
          </div>
        </div>
      </header>
      <div className="mobile-menu">
        {NAV.map(([k, t]) => <A key={k} className="m" to={`/${k}`}>{t}</A>)}
        <p style={{ marginTop: 40 }}><A className="btn" to="/events">Get Tickets</A></p>
      </div>
    </>
  );
}
