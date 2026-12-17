import { useRef } from 'react';
import { gsap, useGSAP, finePointer, motionOK } from '../lib/motion.js';

// the flair button: a circle grows from where the pointer enters, and leaves where it exits
export default function Btn({ href, children, className = '', ...rest }) {
  const ref = useRef(null);
  const dot = useRef(null);

  useGSAP(() => {
    const btn = ref.current;
    if (!(finePointer() && motionOK())) return;
    document.documentElement.classList.add('flair-on');
    gsap.set(dot.current, { width: 100, height: 100, xPercent: -50, yPercent: -50, scale: 0 });
    const at = (e) => { const r = btn.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, s: (Math.hypot(r.width, r.height) * 2.1) / 100 }; };
    const enter = (e) => { const p = at(e); gsap.killTweensOf(dot.current); gsap.set(dot.current, { x: p.x, y: p.y }); gsap.to(dot.current, { scale: p.s, duration: 0.55, ease: 'power3.out' }); };
    const leave = (e) => { const p = at(e); gsap.killTweensOf(dot.current); gsap.to(dot.current, { x: p.x, y: p.y, scale: 0, duration: 0.45, ease: 'power3.inOut' }); };
    btn.addEventListener('pointerenter', enter);
    btn.addEventListener('pointerleave', leave);
    return () => { btn.removeEventListener('pointerenter', enter); btn.removeEventListener('pointerleave', leave); };
  }, { scope: ref });

  const inner = (
    <>
      <span className="btn__flair" aria-hidden="true"><span className="btn__dot" ref={dot} /></span>
      <span className="btn__label">{children}</span>
    </>
  );
  if (href) {
    return <a ref={ref} className={`btn ${className}`} href={href} target="_blank" rel="noopener" {...rest}>{inner}</a>;
  }
  return <button ref={ref} className={`btn ${className}`} type="button" {...rest}>{inner}</button>;
}
