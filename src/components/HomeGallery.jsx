import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { CYCLE, IMG } from '../data';
import { Reveal, Split } from '../lib/reveal';
import { A } from './Transition';

// The 3D carousel (35 kB + its CSS + five large photos) only loads when the visitor scrolls near it.
const CircularCarousel = lazy(() => import('./CarouselWithStyles'));

const descriptions = {
  crowd1: 'Crowd under purple laser lights',
  dj1: 'DJ raising an arm behind the decks',
  crowd2: 'Packed dance floor under green lasers',
  face1: 'Close-up of a clubgoer under purple lights',
  artist1: 'Portrait of an artist in a dark hoodie',
};

const items = CYCLE.map(key => ({ src: IMG[key], alt: descriptions[key] }));

export default function HomeGallery() {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <section className="section" style={{ paddingBottom: 20 }}>
      <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <span className="eyebrow label">Gallery</span>
          <Split className="display h-lg" lines={["The city's pulse", 'starts here']} />
        </div>
        <Reveal as={A} className="btn btn--ghost" to="/past-events">View gallery</Reveal>
      </div>
      <div ref={box} className="home-gallery-carousel" style={{ width: '100%', height: '960px', position: 'relative' }}>
        {near && (
          <Suspense fallback={null}>
            <CircularCarousel
              items={items}
              preset="cylinder"
              intro="spin"
              cardWidth={550}
              aspectRatio={0.75}
              speed={0}
              spinOnScroll
              captions={false}
              gap={200}
              tilt={5}
              curve={1}
              perspective={3200}
              autoplay="drift"
              interval={3}
              direction="left"
              momentum={0.6}
              snap
              pauseOnHover
              focusOnClick
              draggable
              parallax={0.3}
              stretch={0.5}
              fadeColor="#000000"
              depthFade={0.55}
              innerShade={0.6}
              cornerRadius={12}
            />
          </Suspense>
        )}
      </div>
    </section>
  );
}
