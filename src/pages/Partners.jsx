import { DemoForm, Duo, PageHero, Stat } from '../components/UI';
import { Reveal, Split } from '../lib/reveal';
import { ACTIVATIONS, AGE_BARS, PARTNERS } from '../data';
import usePageMeta from '../lib/usePageMeta';

export default function Partners() {
  usePageMeta('Partners & Sponsors — ALIAS Group Edmonton', 'The brands, venues and communities that help us turn a room into a world.');
  const toInquiry = e => { e.preventDefault(); document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <>
      <PageHero eyebrow="Partners" lines={['Built with the', "city's best"]} lead="The brands, venues and communities that help us turn a room into a world.">
        <Reveal as="p" style={{ marginTop: 32 }}><a className="btn btn--ghost btn--sm" href="#inquiry" onClick={toInquiry}>Download sponsorship deck ↓</a></Reveal>
      </PageHero>

      <section className="section" style={{ paddingTop: 20 }}><div className="wrap">
        {Object.entries(PARTNERS).map(([tier, ps]) => (
          <div className="ptier" key={tier}><span className="label">{tier}</span>
            <div className="ptiles">{ps.map((p, i) => <Reveal className="ptile" key={p} delay={i * 0.1}>{p}</Reveal>)}</div>
          </div>
        ))}
      </div></section>

      <section className="section aud"><div className="wrap">
        <span className="eyebrow label">Why partner with Alias</span>
        <Split className="display h-lg" lines={['An audience', 'that shows up']} />
        <div className="stats">
          <Stat to={28} suffix="K" label="Annual attendees" />
          <Stat to={84} suffix="K" label="Monthly social reach" delay={0.1} />
          <Stat to={92} suffix="%" label="Aged 19–34" delay={0.2} />
          <Stat to={71} suffix="%" label="Repeat attendance" delay={0.3} />
        </div>
        <div className="aud__grid">
          <div>
            <span className="label muted" style={{ display: 'block', marginBottom: 22 }}>Audience demographics</span>
            <Reveal className="bars">{AGE_BARS.map(([a, p]) => <div className="bar" key={a}><span>{a}</span><span>{p}%</span><i style={{ '--v': `${p}%` }} /></div>)}</Reveal>
            <p className="muted" style={{ fontSize: 12, marginTop: 22 }}>Placeholder figures — replace with real audience data.</p>
          </div>
          <div className="acts">{ACTIVATIONS.map(([k, c], i) => <Reveal as="figure" className="hov" key={c} delay={i * 0.1}><Duo img={k} alt={c} /><figcaption>{c}</figcaption></Reveal>)}</div>
        </div>
      </div></section>

      <section className="section" id="inquiry"><div className="wrap inq">
        <div><span className="eyebrow label">Let's build something</span><Split className="display h-md" lines={['Partnership', 'inquiry']} /></div>
        <Reveal>
          <DemoForm className="bform" ok="Thanks. We'll be in touch within 48 hours.">
            <input placeholder="Your name" aria-label="Your name" required /><input placeholder="Company" aria-label="Company" />
            <input type="email" placeholder="Email" aria-label="Email" required />
            <label className="sel"><small>BUDGET RANGE</small>
              <select aria-label="Budget range" defaultValue="$5K – $15K"><option>Under $5K</option><option>$5K – $15K</option><option>$15K – $50K</option><option>$50K+</option></select></label>
            <textarea placeholder="Tell us about your brand" aria-label="Tell us about your brand" />
            <button className="btn btn--sm" type="submit">Send inquiry</button>
          </DemoForm>
        </Reveal>
      </div></section>
    </>
  );
}
