import { useState } from 'react';
import { A } from '../components/Transition';
import { EventCard, PageHero, TickerBand } from '../components/UI';
import { Reveal, cx } from '../lib/reveal';
import { EVENTS, STATUS } from '../data';
import usePageMeta from '../lib/usePageMeta';

const FILTERS = [['all', 'All'], ['house', 'House'], ['bass', 'Bass House'], ['tech', 'Tech House'], ['month', 'This Month']];

function EventRow({ ev, delay }) {
  return (
    <Reveal as={A} className="erow" to={`/events/${ev.slug}`} delay={delay}>
      <div className="erow__date"><b>{ev.day}</b><small>{ev.mon}</small></div>
      <div><div className="erow__name">{ev.name}</div><div className="erow__sub">{ev.sub}</div></div>
      <div className="erow__venue"><b>{ev.venue}</b><small>{ev.genre}</small></div>
      <div className="erow__cta"><span className={`status status--${ev.status}`}>{STATUS[ev.status]}</span>
        {ev.status === 'sold' ? <span className="btn btn--sm btn--ghost">Waitlist</span> : <span className="btn btn--sm">Tickets</span>}</div>
    </Reveal>
  );
}

export default function Events() {
  usePageMeta('Upcoming Shows — ALIAS Group Edmonton', 'Find your night. Then become someone else in it.');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('grid');
  const shown = EVENTS.filter(ev => filter === 'all' || ev.tags.split(' ').includes(filter));
  return (
    <>
      <PageHero eyebrow="Edmonton · 2026" lines={['Upcoming', 'shows']} lead="Find your night. Then become someone else in it." />
      <section className="section" style={{ paddingTop: 20 }}><div className="wrap">
        <Reveal className="filters">
          <div className="chips">
            {FILTERS.map(([v, t]) => <button key={v} type="button" className={cx('chip', filter === v && 'is-active')} aria-pressed={filter === v} onClick={() => setFilter(v)}>{t}</button>)}
          </div>
          <div className="view-toggle">
            {['grid', 'list'].map(v => <button key={v} type="button" className={view === v ? 'is-active' : ''} onClick={() => setView(v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}
          </div>
        </Reveal>
        {/* keys include the filter so cards re-animate in when the filter changes */}
        <div className={cx('ev-wrap', view === 'list' && 'is-list')}>
          <div className="egrid">{shown.map((ev, i) => <EventCard key={filter + ev.slug} ev={ev} reveal delay={i * 0.07} />)}</div>
          <div className="elist">{shown.map((ev, i) => <EventRow key={filter + ev.slug} ev={ev} delay={i * 0.07} />)}</div>
        </div>
        <div className={cx('empty', !shown.length && 'is-on')}><p className="label">Nothing here yet. New nights are always coming.</p></div>
      </div></section>
      <TickerBand />
    </>
  );
}
