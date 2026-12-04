import { Fragment, Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TransitionProvider } from './Transition';
import Loader from './Loader';
import Header from './Header';
import Footer from './Footer';
import Cursor from './Cursor';

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <TransitionProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Loader />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Header />
      {/* keyed by path so every page mounts fresh (animations, scroll effects) */}
      <main id="main"><Fragment key={pathname}><Suspense fallback={null}><Outlet /></Suspense></Fragment></main>
      <Footer />
    </TransitionProvider>
  );
}
