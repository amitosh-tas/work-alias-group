import Hero from '../hero/Hero';
import HomeGallery from '../components/HomeGallery';
import { A } from '../components/Transition';
import { Countdown, Duo, EventCard, Newsletter, PartnersBand, Stat, TickerBand } from '../components/UI';
import { Accordion, Feature, FillStatement, HScroll, Rotation } from '../components/Sections';
import { ImgIn, Reveal, Split } from '../lib/reveal';
import { EVENTS, PAST, STATEMENT, TRACKS, VALUES } from '../data';
import usePageMeta from '../lib/usePageMeta';

export default function Home() {
  usePageMeta('ALIAS Group — Unmask Your Night | Edmonton House Music', "Edmonton's home for house, bass house and tech house.");
  const next = EVENTS[1];
  return (
    <>
      <Hero next={next} />
      <TickerBand />

      <section className="section"><div className="wrap nextup">
        <div>
          <span className="eyebrow label">Next up</span>
          <Split className="display h-lg" lines={["The city's", 'pulse starts', 'here']} />
          <Reveal as="p">{next.blurb}</Reveal>
        </div>
        <Feature>
          <Duo img={next.img} alt={next.name} />
          <div className="feature__body">
            <div className="feature__meta label">{next.dow} {next.day} {next.mon} · {next.venue.toUpperCase()} · {next.genre.toUpperCase()}</div>
            <div className="feature__name">{next.name}</div>
            <div className="feature__row">
              <Countdown iso={next.iso} big />
              <div className="btns"><A className="btn" to={`/events/${next.slug}`}>Get Tickets ↗</A><A className="btn btn--ghost" to={`/events/${next.slug}`}>Event Info</A></div>
            </div>
          </div>
        </Feature>
      </div></section>

      <HScroll head={null}>
        <div className="hscroll__head">
          <span className="eyebrow label">Upcoming</span>
          <h2 className="display">Upcoming<br /><span className="outline">Shows</span></h2>
          <A className="btn btn--ghost btn--sm" to="/events">All events</A>
        </div>
        {EVENTS.map(ev => <EventCard key={ev.slug} ev={ev} />)}
      </HScroll>

      <FillStatement text={STATEMENT} highlight={['day,', 'alias.']} />

      <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
        <span className="eyebrow label">What we stand for</span>
        <Accordion items={VALUES} />
      </div></section>

      <section className="section legacy"><div className="wrap">
        <span className="eyebrow label">Legacy</span>
        <Split className="display h-lg" lines={['The night we', 'became our', 'aliases']} />
        <div className="legacy__imgs">
          <A className="hov" to={`/past-events/${PAST[0].slug}`} data-cursor="VIEW"><ImgIn><Duo img="crowd1" alt="Brandon DE at Starlite Room" /></ImgIn><span className="legacy__cap">Brandon DE · Canada Debut · Sold Out</span></A>
          <A className="hov" to={`/past-events/${PAST[1].slug}`} data-cursor="VIEW"><ImgIn><Duo img="dj1" alt="MARTA at Starlite Room" /></ImgIn><span className="legacy__cap">MARTA · Starlite Room</span></A>
        </div>
        <div className="stats">
          <Stat to={42} suffix="+" label="Shows produced" />
          <Stat to={28} suffix="K" label="Fans through the doors" delay={0.1} />
          <Stat to={65} suffix="+" label="Artists hosted" delay={0.2} />
        </div>
      </div></section>

      <section className="section"><Rotation tracks={TRACKS} /></section>

      <HomeGallery />

      <PartnersBand />
      <Newsletter />
    </>
  );
}
