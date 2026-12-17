import { useRef, useState } from 'react';
import { gsap, useGSAP, motionOK, getLenis, introGo, ScrollTrigger } from '../lib/motion.js';

// First visit of a session: the page arrives as a box being tied. While the
// fonts and photographs load, the ribbon runs down and across the indigo lid
// and a count rolls up like an odometer. At 100 the seal is pressed on, the lid
// swings up on its hinge, and the hero's own box opens. Never for reduced motion.
const KEY = 'soirette-opened';
const DIGITS = [...'0123456789'];

export default function Loader() {
  const ref = useRef(null);
  const [on, setOn] = useState(() => {
    try { return motionOK() && !sessionStorage.getItem(KEY); } catch { return false; }
  });

  useGSAP(() => {
    if (!on) { introGo(); return; }
    const root = ref.current;
    const q = gsap.utils.selector(root);
    document.documentElement.classList.add('is-loading');
    requestAnimationFrame(() => getLenis()?.stop());

    const settled = Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
      new Promise((r) => setTimeout(r, 2800)),
    ]);

    // progress 0..1 drives the ribbon and the two rolling digit columns
    const tens = q('.odo__col')[0], ones = q('.odo__col')[1];
    const p = { v: 0 };
    const paint = () => {
      const n = p.v * 99;
      gsap.set(tens, { yPercent: -Math.floor(n / 10) * 10 });
      gsap.set(ones, { yPercent: -(n % 10) * 10 });
      gsap.set(q('.tie--v'), { scaleY: Math.min(1, p.v / 0.55) });
      gsap.set(q('.tie--h'), { scaleX: Math.max(0, (p.v - 0.4) / 0.6) });
    };
    const done = () => {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
      document.documentElement.classList.remove('is-loading');
      getLenis()?.start();
      setOn(false);
      ScrollTrigger.refresh();
    };
    const finish = gsap.timeline({ paused: true })
      .to(q('.odo, .loader__note'), { yPercent: 110, duration: 0.5, ease: 'power3.in' })
      .fromTo(q('.loader__seal'), { scale: 1.7, rotate: -14, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: 'power4.in' }, 0.1)
      .to(q('.loader__seal'), { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' })
      .to(q('.loader__lid'), { rotationX: 96, transformPerspective: 1700, transformOrigin: '50% 0%', duration: 1.15, ease: 'power3.inOut' }, '+=0.15')
      .add(() => introGo(), '<0.2')
      .add(done);
    const creep = gsap.to(p, { v: 0.82, duration: 1.5, ease: 'power2.out', onUpdate: paint });
    settled.then(() => {
      creep.kill();
      gsap.to(p, { v: 1, duration: 0.45, ease: 'power2.inOut', onUpdate: paint, onComplete: () => finish.play() });
    });
    return () => { document.documentElement.classList.remove('is-loading'); };
  }, { dependencies: [on], scope: ref });

  if (!on) return null;
  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="loader__lid">
        <span className="tie tie--v" /><span className="tie tie--h" />
        <span className="gift__seal loader__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
        <div className="loader__foot">
          <span className="odo num">
            <span className="odo__win"><span className="odo__col">{DIGITS.map((d) => <span key={d}>{d}</span>)}</span></span>
            <span className="odo__win"><span className="odo__col">{DIGITS.map((d) => <span key={d}>{d}</span>)}</span></span>
          </span>
          <span className="loader__note">Tying the ribbon</span>
        </div>
      </div>
    </div>
  );
}
