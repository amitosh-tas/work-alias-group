import { useState } from 'react';
import AboutHero from '../components/AboutHero';
import { HScroll } from '../components/Sections';
import { Duo, TickerBand } from '../components/UI';
import { ImgIn, Reveal, Split, cx } from '../lib/reveal';
import { CREW, LOGO, MILESTONES, MISSION_CARDS, VALUES } from '../data';
import usePageMeta from '../lib/usePageMeta';

/** Card that flips on hover (CSS) or tap/click. */
function MissionCard({ n, t, d, delay }) {
  const [flip, setFlip] = useState(false);
  return (
    <Reveal className={cx('mcard', flip && 'is-flip')} delay={delay} tabIndex={0} onClick={() => setFlip(f => !f)}
      onKeyDown={e => e.key === 'Enter' && setFlip(f => !f)}>
      <div className="mcard__f"><b>{n}</b><h3>{t}</h3></div>
      <div className="mcard__b"><img src={LOGO} alt="" /><p>{d}</p></div>
    </Reveal>
  );
}

export default function About() {
  usePageMeta('About ALIAS — Your Other Self Takes Center Stage', 'Your other self takes center stage.');
  return (
    <>
      <AboutHero />
      <section className="section"><div className="wrap story">
        <div><span className="eyebrow label">Our story</span></div>
        <Reveal>
          <p className="story__lead">Alias is where the night comes alive and your other self takes center stage.</p>
          <p>Born from the pulse of Edmonton's growing electronic music scene, we're redefining what nightlife can be: immersive, inclusive, and unapologetically expressive. By day, you play your part. By night, you become your alias, the truest version of yourself.</p>
          <p>We exist to spark connection, amplify culture, and bring together a community that thrives in the rhythm of sound and belonging. This is more than music. It's identity, energy, and transformation.</p>
        </Reveal>
      </div></section>

      <section className="section mission"><div className="wrap">
        <span className="eyebrow label">Mission</span>
        <Reveal as="p" className="mission__lead">To reinvent Edmonton's nightlife by creating immersive, high-energy experiences that connect people through music, culture, and self-expression.</Reveal>
        <Reveal as="p" className="mission__sub">Alias exists to spark belonging, break boundaries, and awaken the other side of who we are.</Reveal>
        <div className="mcards">{MISSION_CARDS.map(([n, t, d], i) => <MissionCard key={n} n={n} t={t} d={d} delay={i * 0.1} />)}</div>
      </div></section>

      <section className="section"><div className="wrap">
        <span className="eyebrow label">Values</span>
        <div className="vals">{VALUES.map(([n, t, d]) => <Reveal className="val" key={n}><div className="val__n">{n}</div><div><h3>{t}</h3><p>{d}</p></div></Reveal>)}</div>
      </div></section>

      <section className="section" style={{ paddingTop: 0 }}><div className="wrap">
        <span className="eyebrow label">The crew</span>
        <Split className="display h-lg" lines={['The faces', 'behind the mask']} />
        <div className="crew4">
          {CREW.map(([k, role], i) => (
            <Reveal as="figure" className="hov" key={role} delay={i * 0.1}>
              <ImgIn><Duo img={k} alt={`Placeholder Name, ${role}`} /></ImgIn>
              <figcaption><b>Placeholder Name</b><span className="label muted">{role}</span></figcaption>
            </Reveal>
          ))}
        </div>
      </div></section>

      <HScroll className="miles" head={<div className="miles__head"><span className="eyebrow label">Milestones</span><h2 className="display h-lg">How we got here</h2></div>}>
        {MILESTONES.map(([y, t, d]) => <div className="mile" key={t}><b>{y}</b><h4>{t}</h4><p>{d}</p></div>)}
      </HScroll>
      <TickerBand />
    </>
  );
}
