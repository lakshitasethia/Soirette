import { useRef, useState } from 'react';
import { gsap, useGSAP, ScrollTrigger, MQ } from '../lib/motion.js';

const NAMES = ['Basque cheesecake', 'Bomboloni', 'Butter croissant', 'Matilda cake', 'Lotus Biscoff tiramisu', 'Spanish iced latte', 'Sweet koshari'];

// the strip: names off the menu, running right to left, faster while the page scrolls
export default function Strip() {
  const ref = useRef(null);
  const loop = useRef(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      setLive(true);
      const tw = gsap.to(ref.current.querySelector('.marquee__track'), { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
      loop.current = tw;
      ScrollTrigger.create({
        trigger: ref.current, start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          if (tw.paused()) return;
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 600, 4);
          gsap.to(tw, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => gsap.to(tw, { timeScale: 1, duration: 1.2, ease: 'sine.out' }) });
        },
      });
      return () => { setLive(false); loop.current = null; };
    });
  }, { scope: ref });

  const toggle = () => { if (!loop.current) return; const p = !loop.current.paused(); loop.current.paused(p); setPaused(p); };
  const run = NAMES.flatMap((n) => [<span key={n}>{n}</span>, <span key={`${n}-o`} className="orn">❦</span>]);

  return (
    <div className="marquee" ref={ref}>
      <div className="marquee__track" aria-hidden="true">
        {run}
        {run.map((el) => <span key={`b-${el.key}`} className={el.props.className}>{el.props.children}</span>)}
      </div>
      <button className="marquee__pause" type="button" aria-pressed={paused} hidden={!live} onClick={toggle}>{paused ? 'Play' : 'Pause'}</button>
    </div>
  );
}
