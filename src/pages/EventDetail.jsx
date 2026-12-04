import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { A } from '../components/Transition';
import { Duo, EventCard, FlipClock } from '../components/UI';
import { ImgIn, Reveal, Split } from '../lib/reveal';
import { EVENTS, FAQS, IMG, STATUS } from '../data';
import usePageMeta from '../lib/usePageMeta';
import NotFound from './NotFound';

/* Builds an .ics file for the event (5-hour slot) and downloads it. */
function downloadIcs(ev) {
  const d = new Date(ev.iso), end = new Date(d.getTime() + 5 * 3600e3);
  const f = x => x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ALIAS Group//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@aliasgroup`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:${ev.name} — ALIAS`, `LOCATION:${ev.venue}, Edmonton`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'alias-event.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function EventDetail() {
  const { slug } = useParams();
  const ev = EVENTS.find(e => e.slug === slug);
  usePageMeta(ev ? `${ev.name} · ${ev.day} ${ev.mon} · ${ev.venue} — ALIAS Group` : 'Not found — ALIAS Group', ev?.bio);
  const [shareLabel, setShareLabel] = useState('Share');
  if (!ev) return <NotFound />;

  const sold = ev.status === 'sold';
  const share = () => {
    const url = location.href;
    if (navigator.share) navigator.share({ title: document.title, url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => { setShareLabel('Link copied'); setTimeout(() => setShareLabel('Share'), 1800); });
  };
  const facts = [['Genre', ev.genre], ['Hometown', ev.home], ['Doors', ev.doors], ['Entry', ev.price]];
  const addrKnown = !ev.addr.startsWith('Location');
  const mapq = encodeURIComponent(addrKnown ? `${ev.venue}, ${ev.addr}, Edmonton, AB` : 'Edmonton, AB');

  return (
    <>
      <section className="evh">
        <div className="evh__bg"><Duo img={ev.img} alt={ev.name} eager /></div>
        <div className="wrap evh__in">
          <Reveal className="evh__tags"><span className={`status status--${ev.status}`}>{STATUS[ev.status]}</span><span className="label">{ev.genre.toUpperCase()} · {ev.age}</span></Reveal>
          <Split as="h1" className="display evh__name" lines={ev.name.split(' ')} />
          <Reveal as="p" className="evh__meta">{ev.long} · {ev.venue} · Doors {ev.doors}</Reveal>
        </div>
      </section>

      <section className="section"><div className="wrap">
        <span className="eyebrow label">Show day in</span>
        <FlipClock iso={ev.iso} />
        <Reveal className="ev-ctas">
          {sold ? <span className="btn btn--off">Join waitlist</span> : <a className="btn btn--glow" href="#tickets" onClick={e => e.preventDefault()}>Get Tickets ↗</a>}
          <a className="btn btn--ghost" href="#calendar" onClick={e => { e.preventDefault(); downloadIcs(ev); }}>Add to calendar</a>
          <button className="btn btn--ghost" type="button" onClick={share}>{shareLabel}</button>
        </Reveal>
      </div></section>

      <section className="section"><div className="wrap dj">
        <ImgIn className="dj__img"><Duo img={ev.img} alt={ev.name} /></ImgIn>
        <div>
          <span className="eyebrow label">About the DJ</span>
          <Split className="display h-lg" lines={[ev.name]} />
          <Reveal as="p" className="dj__bio">{ev.bio}</Reveal>
          <Reveal className="dj__facts">{facts.map(([k, v]) => <div key={k}><span className="label muted">{k}</span><b>{v}</b></div>)}</Reveal>
        </div>
      </div></section>

      <section className="section legacy"><div className="wrap">
        <span className="eyebrow label">Latest releases</span>
        <Split className="display h-lg" lines={['Press play']} />
        <Reveal className="release hov"><div className="duo"><img src={IMG[ev.img]} alt="" loading="lazy" /></div>
          <div className="release__cap"><b>{ev.release}</b><span className="label muted">{ev.name} · {ev.rel_year}</span></div></Reveal>
        <Reveal className="spotify"><iframe title="Spotify playlist" loading="lazy" src="https://open.spotify.com/embed/playlist/37i9dQZF1DX4WYpdgoIcn6?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" /></Reveal>
      </div></section>

      <section className="section"><div className="wrap">
        <span className="eyebrow label">Lineup &amp; set times</span>
        <Split className="display h-lg" lines={['The night, hour by hour']} />
        <div className="sets">{ev.sets.map(([t, role, who]) => <Reveal className="set" key={t + who}><span className="label lime">{t} · {role}</span><h3 className="display">{who}</h3></Reveal>)}</div>
      </div></section>

      <section className="section"><div className="wrap venue">
        <div>
          <span className="eyebrow label">Venue</span>
          <Split className="display h-lg" lines={[ev.venue]} />
          <Reveal as="p" className="venue__addr">{ev.addr}<br />Edmonton, AB</Reveal>
          <span className="idpill">{ev.age} · Valid ID required</span>
          <div className="faqs">{FAQS.map(([q, a]) => <details className="faq" key={q}><summary>{q}<span>⌄</span></summary><p>{a}</p></details>)}</div>
        </div>
        <Reveal className="map"><iframe title={`Map of ${ev.venue}`} loading="lazy" src={`https://maps.google.com/maps?q=${mapq}&z=15&output=embed`} /></Reveal>
      </div></section>

      <section className="section more">
        <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
          <Split className="display h-lg" lines={['More shows']} /><A className="btn btn--ghost" to="/events">All events</A>
        </div>
        <div className="more__row">{EVENTS.filter(o => o !== ev).map(o => <EventCard key={o.slug} ev={o} />)}</div>
      </section>
    </>
  );
}
