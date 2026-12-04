// SVG artwork shared across the site (logo, wordmark, loader line art, SVG fallback mask).
const WORDMARK_D = "M100 18 L108 13 L118 16 L130 10 L190 12 L210 210 L215 400 L205 410 L148 410 L140 400 L138 350 L130 340 L100 340 L85 345 L78 365 L75 395 L65 408 L8 408 L0 400 L48 212 L47 210 Z M127 158 L135 158 L136 275 L105 275 Z M287 18 L295 12 L360 10 L370 15 L368 25 L350 210 L348 212 L340 338 L420 338 L428 345 L428 400 L420 410 L258 410 L250 405 L265 212 Z M500 15 L510 12 L570 12 L575 18 L555 210 L553 212 L535 400 L530 410 L458 410 L452 400 L470 212 Z M665 18 L673 13 L683 16 L695 10 L755 12 L775 210 L780 400 L770 410 L713 410 L705 400 L703 350 L695 340 L665 340 L650 345 L643 365 L640 395 L630 408 L573 408 L565 400 L613 212 L612 210 Z M692 158 L700 158 L701 275 L670 275 Z M 827 120 C 823 50 875 5 940 5 C 1000 5 1025 40 1025 85 L 1025 105 C 1025 115 1017 118 1010 118 L 950 118 C 945 118 943 112 943 100 C 943 82 937 70 925 70 C 913 70 907 82 907 100 C 907 125 920 150 950 190 C 965 240 1000 270 1000 330 C 1000 390 955 420 895 420 C 835 420 803 385 803 345 L 803 312 C 803 302 810 298 820 298 L 868 298 C 875 298 878 303 878 312 L 878 325 C 878 342 885 350 898 350 C 910 350 917 340 917 322 C 917 295 900 270 870 235 C 855 190 827 165 827 120 Z";

export const LoaderArt = () => (
  <svg className="loader__art" viewBox="0 0 222 262" aria-hidden="true">
  <path pathLength="1" d="M86 258 C38 232 2 200 2 160 C2 96 62 14 111 2 C160 14 220 96 220 162 C220 202 186 232 138 258"/>
  <path pathLength="1" d="M60 90 C80 58 142 58 165 90 C130 78 95 78 60 90 Z"/>
  <path pathLength="1" d="M86 258 C40 228 16 196 16 168 C16 128 58 100 111 100 C164 100 207 128 207 168 C207 196 182 228 138 258"/>
  <ellipse pathLength="1" cx="78" cy="146" rx="18" ry="9" transform="rotate(10 78 146)"/>
  <ellipse pathLength="1" cx="145" cy="146" rx="18" ry="9" transform="rotate(-10 145 146)"/>
  <path pathLength="1" d="M54 166 C72 178 96 180 111 170 C126 180 150 178 170 166"/>
  <path pathLength="1" d="M54 168 C56 214 84 240 111 240 C138 240 166 214 170 168"/>
</svg>
);

export const HeroMaskSvg = () => (
  <svg viewBox="0 0 600 700" aria-hidden="true">
  <defs>
    <radialGradient id="faceGlow" cx="50%" cy="66%" r="60%"><stop offset="0" stopColor="#6b7a24"/><stop offset=".35" stopColor="#3b4019"/><stop offset=".75" stopColor="#1d1b20"/><stop offset="1" stopColor="#121016"/></radialGradient>
    <linearGradient id="tube" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b2733"/><stop offset=".5" stopColor="#121016"/><stop offset="1" stopColor="#1b1a1d"/></linearGradient>
    <linearGradient id="rimR" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stopColor="#b5dd34" stopOpacity="0"/><stop offset="1" stopColor="#c8f04a" stopOpacity=".95"/></linearGradient>
    <linearGradient id="rimL" x1="1" y1="0" x2="0" y2="0"><stop offset=".5" stopColor="#7a3cff" stopOpacity="0"/><stop offset="1" stopColor="#9a6bff" stopOpacity=".7"/></linearGradient>
    <filter id="eyeGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
  </defs>
  <ellipse cx="300" cy="470" rx="230" ry="160" fill="#b5dd34" opacity=".16" filter="url(#soft)"/>
  <path d="M300 160 C430 160 525 300 525 430 C525 565 420 655 300 655 C180 655 75 565 75 430 C75 300 170 160 300 160Z" fill="url(#faceGlow)"/>
  {/* outer hood tube */}
  <path d="M205 685 C95 640 30 545 30 430 C30 285 160 95 300 22 C440 95 570 285 570 430 C570 545 505 640 395 685" fill="none" stroke="url(#tube)" strokeWidth="44" strokeLinecap="round"/>
  <path d="M395 685 C505 640 570 545 570 430 C570 285 440 95 300 22" fill="none" stroke="url(#rimR)" strokeWidth="3" strokeLinecap="round" transform="translate(14 0)"/>
  <path d="M205 685 C95 640 30 545 30 430 C30 285 160 95 300 22" fill="none" stroke="url(#rimL)" strokeWidth="2.4" transform="translate(-14 0)"/>
  {/* inner ring */}
  <ellipse cx="300" cy="440" rx="200" ry="175" fill="none" stroke="#151318" strokeWidth="18" opacity=".85"/>
  <path d="M120 360 C170 270 430 270 480 360" fill="none" stroke="#d4d0da" strokeWidth="2" opacity=".35"/>
  {/* brow visor */}
  <path d="M170 255 C230 205 370 205 430 255" fill="none" stroke="#141217" strokeWidth="30" strokeLinecap="round"/>
  <path d="M215 205 C260 188 340 188 390 205" fill="none" stroke="#f1eef5" strokeWidth="3" opacity=".7" strokeLinecap="round"/>
  {/* eyes */}
  <g className="eye" style={{ transformOrigin: '225px 470px' }}><ellipse cx="225" cy="470" rx="70" ry="44" transform="rotate(8 225 470)" fill="#d9ff3a" filter="url(#eyeGlow)" opacity=".9"/><ellipse cx="225" cy="470" rx="62" ry="38" transform="rotate(8 225 470)" fill="#efff6a"/></g>
  <g className="eye" style={{ transformOrigin: '375px 470px' }}><ellipse cx="375" cy="470" rx="70" ry="44" transform="rotate(-8 375 470)" fill="#d9ff3a" filter="url(#eyeGlow)" opacity=".9"/><ellipse cx="375" cy="470" rx="62" ry="38" transform="rotate(-8 375 470)" fill="#efff6a"/></g>
  {/* lower mask band */}
  <path d="M135 528 C195 500 255 548 300 530 C345 548 405 500 465 528" fill="none" stroke="#141217" strokeWidth="26" strokeLinecap="round" opacity=".9"/>
</svg>
);

export const RoughFilter = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></svg>
);

export function HoodIcon({ className, color }) {
  return (
    <svg className={className} viewBox="0 0 222 262" aria-hidden="true" fill={color} stroke={color}>
      <path stroke="none" d="M86 258 C38 232 2 200 2 160 C2 96 62 14 111 2 C160 14 220 96 220 162 C220 202 186 232 138 258 C174 236 206 205 207 162 C207 102 176 62 111 60 C46 62 15 102 15 162 C16 205 48 236 86 258 Z" />
      <path fill="none" strokeWidth="18" d="M38 108 C72 84 150 82 184 106" />
      <path stroke="none" d="M55 137 C68 128 91 133 98 148 C88 157 65 154 55 137 Z M167 137 C154 128 131 133 124 148 C134 157 157 154 167 137 Z" />
      <path stroke="none" d="M50 164 C74 171 95 171 111 166 C127 171 148 171 172 163 C170 200 151 235 111 239 C71 235 52 200 50 164 Z" />
    </svg>
  );
}

// The ALIAS wordmark: drawn twice and clipped so the top half sits slightly offset (the "glitch" cut).
export function Wordmark({ className = 'wordmark', cursor = true }) {
  const uid = className.replace(/\s/g, '');
  return (
    <svg className={className} viewBox="0 0 1000 422" aria-hidden="true" data-cursor={cursor ? 'VIEW' : undefined}>
      <defs>
        <path id={`${uid}P`} d={WORDMARK_D} fillRule="evenodd" />
        <clipPath id={`${uid}T`}><rect x="-50" y="-20" width="1100" height="231" /></clipPath>
        <clipPath id={`${uid}B`}><rect x="-50" y="210" width="1100" height="240" /></clipPath>
      </defs>
      <g fill="currentColor" stroke="currentColor" strokeWidth="7" strokeLinejoin="round">
        <g clipPath={`url(#${uid}T)`}><use href={`#${uid}P`} transform="translate(-25 0)" /></g>
        <g clipPath={`url(#${uid}B)`}><use href={`#${uid}P`} /></g>
      </g>
    </svg>
  );
}
