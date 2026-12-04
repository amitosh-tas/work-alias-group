import { A } from './Transition';
import { HoodIcon, RoughFilter, Wordmark } from './Svg';
import { NAV, SOCIALS } from '../data';

export default function Footer() {
  return (
    <footer className="footer">
      <RoughFilter />
      <div className="wrap">
        <div className="footer__top">
          <div><HoodIcon className="footer__logo" color="var(--lime)" /><p className="footer__tag">Where the night comes alive and your other self takes center stage.</p></div>
          <div><h5>EXPLORE</h5><ul>{NAV.map(([k, t]) => <li key={k}><A to={`/${k}`}>{t}</A></li>)}</ul></div>
          <div><h5>FOLLOW</h5><ul>{SOCIALS.map(([n, d]) => <li key={d}><a href={`https://${d}.com`} target="_blank" rel="noopener noreferrer">{n}</a></li>)}</ul></div>
          <div><h5>CONTACT</h5><ul><li><a className="mail" href="mailto:hello@aliasgroup.ca">hello@aliasgroup.ca</a></li><li className="muted">Edmonton, AB</li></ul></div>
        </div>
        <Wordmark />
        <div className="footer__bottom"><span>© {new Date().getFullYear()} ALIAS Group. All rights reserved.</span><span>Treaty 6 Territory · Edmonton, AB</span></div>
      </div>
    </footer>
  );
}
