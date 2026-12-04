import { useCallback, useEffect, useRef, useState } from 'react';

/* "Sound on": a tiny generated 124bpm house loop (kick + hat) with Web Audio — no audio files. */
export default function useHouseLoop() {
  const [playing, setPlaying] = useState(false);
  const s = useRef({ actx: null, timer: null, nextT: 0, beat: 0, on: false });

  const schedule = () => {
    const st = s.current, actx = st.actx, spb = 60 / 124 / 2;
    while (st.nextT < actx.currentTime + 0.2) {
      const t = st.nextT;
      if (st.beat % 2 === 0) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.36);
      } else {
        const len = actx.sampleRate * 0.05, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
        f.type = 'highpass'; f.frequency.value = 7000; g.gain.value = 0.1;
        src.buffer = buf; src.connect(f).connect(g).connect(actx.destination); src.start(t);
      }
      st.nextT += spb; st.beat++;
    }
  };

  const toggle = useCallback(() => {
    const st = s.current;
    st.actx = st.actx || new (window.AudioContext || window.webkitAudioContext)();
    st.on = !st.on; // side effects stay outside the state setter (StrictMode calls setters twice)
    if (st.on) { st.actx.resume(); st.nextT = st.actx.currentTime + 0.05; clearInterval(st.timer); st.timer = setInterval(schedule, 50); }
    else clearInterval(st.timer);
    setPlaying(st.on);
  }, []);

  useEffect(() => () => { clearInterval(s.current.timer); s.current.actx?.close(); }, []);
  return [playing, toggle];
}
