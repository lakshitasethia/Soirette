import { useEffect, useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MQ } from '../lib/motion.js';

// The Hairline engine and its figure stay plain scripts, unchanged, in public/hairline.
// The figure file hands itself to window.hairline; this component mounts it.
let ready = null;
function loadFigure() {
  if (ready) return ready;
  ready = new Promise((resolve, reject) => {
    window.hairline = (figure) => resolve(figure);
    const add = (src) => new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = bad;
      document.body.append(s);
    });
    const base = import.meta.env.BASE_URL;
    add(`${base}hairline/kernel.js`).then(() => add(`${base}hairline/boxes.js`)).catch(reject);
  });
  return ready;
}

export default function BoxFigure({ count }) {
  const stage = useRef(null);
  const play = useRef(() => {});
  const last = useRef(count);

  useEffect(() => {
    let figure = null, lap = null, gone = false;
    loadFigure().then((fig) => {
      if (gone || !stage.current) return;
      const { HL } = window;
      const el = stage.current;
      HL.inject(document);
      el.setAttribute('data-hairline', fig.name);
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', fig.means);
      const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el);
      figure = fig.mount({ stage: el, svg, read: { textContent: '' } }, fig.range[1]);
      // one lap of the unseen pointer across the boxes
      play.current = () => {
        if (lap || HL.reducedMotion()) return;
        lap = HL.tour(el, fig.tour, (i) => { if (i === fig.tour.length - 1) { const l = lap; setTimeout(() => l && l.stop(), 0); lap = null; } });
      };
    }).catch(() => {});
    return () => {
      gone = true;
      if (lap) lap.stop();
      if (figure) figure.destroy();
      stage.current?.replaceChildren();
    };
  }, []);

  // a lap whenever something goes into the box
  useEffect(() => { if (count > last.current) play.current(); last.current = count; }, [count]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      ScrollTrigger.create({ trigger: stage.current, start: 'top 70%', once: true, onEnter: () => play.current() });
      gsap.from(stage.current, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: stage.current, start: 'top 85%' } });
    });
  });

  return <div className="box__stage" ref={stage} />;
}
