import { useRef, useState } from 'react';
import Photo from './Photo.jsx';
import { counter } from '../data/menu.js';
import { gsap, useGSAP, motionOK, getLenis, introGo, ScrollTrigger } from '../lib/motion.js';

// First visit of a session. While the fonts and photographs load, a plate rolls
// through the day's six bakes, right to left, each on its own colour, and a
// counter rolls up to 100. Then the colour lifts away like a curtain and all six
// bakes fly off the plate into their liners in the hero's box, as its lid swings
// open on the headline. Never shown to reduced motion.
const KEY = 'soirette-opened';
const COL = [...'01234567890'];          // a wheel: 0 to 9, then 0 again to roll over
const STEP = 100 / counter.length;

const roll = (n) => Math.min(1, Math.max(0, n));

export default function Loader() {
  const ref = useRef(null);
  const [on, setOn] = useState(() => {
    try { return motionOK() && !sessionStorage.getItem(KEY); } catch { return false; }
  });

  useGSAP(() => {
    if (!on) { introGo('plain'); return; }
    let live = true;
    const root = ref.current;
    const q = gsap.utils.selector(root);
    const bg = q('.loader__bg')[0];
    const plates = q('.lplate'), names = q('.loader__name');
    const [hund, tens, ones] = q('.odo__col');
    document.documentElement.classList.add('is-loading');
    requestAnimationFrame(() => getLenis()?.stop());

    gsap.set(plates, { xPercent: -50, yPercent: -50, x: () => innerWidth * 0.6, rotate: 240 });
    gsap.set(names, { yPercent: 110 });

    // the odometer: each wheel only turns while the one below it rolls over
    const paint = (v) => {
      const o = v % 10, t = Math.floor(v / 10) % 10;
      gsap.set(ones, { yPercent: -(o / 11) * 100 });
      gsap.set(tens, { yPercent: -((t + roll(o - 9)) / 11) * 100 });
      gsap.set(hund, { yPercent: -(roll(v - 99) / 2) * 100 });
    };

    let shown = -1;
    const next = (k) => {
      bg.dataset.tone = k + 1;
      gsap.to(plates[k], { x: 0, rotate: 0, duration: 0.8, ease: 'power3.out', overwrite: true });
      gsap.to(names[k], { yPercent: 0, duration: 0.55, ease: 'power3.out', delay: 0.1 });
      if (k > 0) {
        gsap.to(plates[k - 1], { x: () => -innerWidth * 0.6, rotate: -240, duration: 0.7, ease: 'power2.in', overwrite: true });
        gsap.to(names[k - 1], { yPercent: -110, duration: 0.4, ease: 'power2.in' });
      }
    };

    const p = { v: 0 };
    const tick = () => {
      paint(p.v);
      const k = Math.min(counter.length - 1, Math.floor(p.v / STEP));
      while (shown < k) next(++shown);
    };

    // at least long enough to see every bake roll past, at most 4.5 s
    const settled = Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, 2900)), new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
      new Promise((r) => setTimeout(r, 4500)),
    ]);
    const creep = gsap.to(p, { v: 88, duration: 3.4, ease: 'power1.inOut', onUpdate: tick });

    const done = () => {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
      document.documentElement.classList.remove('is-loading');
      getLenis()?.start();
      setOn(false);
      ScrollTrigger.refresh();
    };

    // the hand-off: the curtain lifts, the bakes fly into the hero's box
    const open = async () => {
      introGo('handoff');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const targets = [...document.querySelectorAll('.hero .abox .liner')];
      const size = plates[0].getBoundingClientRect().width || 1;
      const cx = innerWidth / 2, cy = innerHeight / 2;
      const last = counter.length - 1;
      plates.forEach((pl, i) => { if (i !== last) gsap.set(pl, { x: 0, rotate: gsap.utils.random(-40, 40), scale: 0.5, opacity: 0 }); });
      gsap.to(q('.loader__top, .loader__foot'), { opacity: 0, duration: 0.3 });
      gsap.timeline({ onComplete: () => { gsap.set(targets, { clearProps: 'opacity' }); done(); } })
        .to(bg, { yPercent: -100, borderBottomLeftRadius: '50% 18vh', borderBottomRightRadius: '50% 18vh', duration: 1.1, ease: 'power3.inOut' }, 0)
        .add(() => {
          plates.forEach((pl, i) => {
            const t = targets[i]?.getBoundingClientRect();
            if (!t) return gsap.to(pl, { opacity: 0, duration: 0.3 });
            const x = t.left + t.width / 2 - cx, y = t.top + t.height / 2 - cy;
            const tl = gsap.timeline({ delay: i === last ? 0 : 0.05 + 0.06 * i });
            tl.to(pl, { opacity: 1, scale: 0.9, duration: 0.2, ease: 'power2.out' }, 0)
              .to(pl, { x, duration: 1, ease: 'power3.inOut' }, 0)
              .to(pl, { y, duration: 1, ease: 'back.inOut(1.2)' }, 0)
              .to(pl, { scaleX: t.width / size, scaleY: t.height / size, rotate: 0, duration: 1, ease: 'power3.inOut' }, 0)
              .add(() => { gsap.set(targets[i], { opacity: 1 }); gsap.set(pl, { opacity: 0 }); });
          });
        }, 0.12)
        .to({}, { duration: 1.55 }, 0.12);
    };

    settled.then(() => {
      if (!live) return;
      creep.kill();
      gsap.to(p, { v: 100, duration: 0.9, ease: 'power2.inOut', onUpdate: tick, onComplete: () => gsap.delayedCall(0.35, open) });
    });
    return () => { live = false; document.documentElement.classList.remove('is-loading'); };
  }, { dependencies: [on], scope: ref });

  if (!on) return null;
  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="loader__bg" data-tone="1">
        <div className="loader__top container">
          <span className="loader__mark">Soirette</span>
          <span className="loader__place">Ghatkopar East, Mumbai</span>
        </div>
        <div className="loader__foot container">
          <span className="odo num">
            <span className="odo__win"><span className="odo__col">{['0', '1'].map((d) => <span key={d} className={d === '0' ? 'odo__blank' : undefined}>{d}</span>)}</span></span>
            <span className="odo__win"><span className="odo__col">{COL.map((d, i) => <span key={i}>{d}</span>)}</span></span>
            <span className="odo__win"><span className="odo__col">{COL.map((d, i) => <span key={i}>{d}</span>)}</span></span>
          </span>
          <span className="loader__now">
            <small>Filling the box</small>
            <span className="loader__names">{counter.map((b) => <span className="loader__name" key={b.id}>{b.title}</span>)}</span>
          </span>
        </div>
      </div>
      <div className="loader__plates">
        {counter.map((b) => (
          <span className="lplate" key={b.id}><span className="liner"><Photo name={b.photo} className="liner__treat" sizes="24rem" eager decorative /></span></span>
        ))}
      </div>
    </div>
  );
}
