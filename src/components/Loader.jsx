import { useRef, useState } from 'react';
import { gsap, useGSAP, motionOK, getLenis, introGo, ScrollTrigger } from '../lib/motion.js';

// First visit of a session: the page arrives under the box's own lid.
// A count runs to 100 while the fonts and photographs settle, then the lid
// swings up on its hinge and the hero plays. Never shown to reduced motion.
const KEY = 'soirette-opened';
export default function Loader() {
  const ref = useRef(null);
  const [on, setOn] = useState(() => {
    try { return motionOK() && !sessionStorage.getItem(KEY); } catch { return false; }
  });

  useGSAP(() => {
    if (!on) { introGo(); return; }
    const root = ref.current, num = root.querySelector('.loader__num');
    document.documentElement.classList.add('is-loading');
    requestAnimationFrame(() => getLenis()?.stop());
    const settled = Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
      new Promise((r) => setTimeout(r, 2600)),
    ]);
    const o = { v: 0 };
    const tl = gsap.timeline({ paused: true })
      .to(root.querySelector('.loader__seal'), { scale: 0.92, duration: 0.35, ease: 'power2.in' })
      .to(root.querySelector('.loader__lid'), { rotationX: 100, transformPerspective: 1600, transformOrigin: '50% 0%', duration: 1.1, ease: 'power3.inOut' }, '>-0.05')
      .to(root.querySelector('.loader__foot'), { opacity: 0, duration: 0.3 }, '<')
      .add(() => introGo(), '<0.35')
      .add(() => {
        try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
        document.documentElement.classList.remove('is-loading');
        getLenis()?.start();
        setOn(false);
        ScrollTrigger.refresh();
      });
    const count = gsap.to(o, { v: 86, duration: 1.2, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(o.v)).padStart(2, '0'); } });
    settled.then(() => {
      count.kill();
      gsap.to(o, { v: 100, duration: 0.35, ease: 'power1.out', onUpdate: () => { num.textContent = String(Math.round(o.v)).padStart(2, '0'); }, onComplete: () => tl.play() });
    });
    return () => { document.documentElement.classList.remove('is-loading'); };
  }, { dependencies: [on], scope: ref });

  if (!on) return null;
  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="loader__lid">
        <span className="ribbon ribbon--v" /><span className="ribbon ribbon--h" />
        <span className="gift__seal loader__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
        <div className="loader__foot">
          <span className="loader__num num">00</span>
          <span className="loader__note">Opening the box</span>
        </div>
      </div>
    </div>
  );
}
