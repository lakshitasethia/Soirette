import { useRef } from 'react';
import { gsap, useGSAP, finePointer, motionOK, glideTo } from '../lib/motion.js';

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz';

// footer links: a soft wave and a light scramble on hover
export default function WaveLink({ href, children }) {
  const ref = useRef(null);
  const text = String(children);
  const external = !href.startsWith('#');

  useGSAP(() => {
    if (!(finePointer() && motionOK())) return;
    const a = ref.current, chars = [...a.querySelectorAll('.ch')];
    const enter = () => {
      gsap.killTweensOf(chars);
      gsap.fromTo(chars, { y: 0 }, { y: -4, duration: 0.22, ease: 'sine.out', stagger: 0.022, yoyo: true, repeat: 1 });
      chars.forEach((s, i) => {
        const real = text[i];
        if (real === ' ' || Math.random() > 0.45) return;
        gsap.delayedCall(i * 0.022, () => { s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]; });
        gsap.delayedCall(i * 0.022 + 0.12, () => { s.textContent = real; });
      });
    };
    a.addEventListener('pointerenter', enter);
    return () => a.removeEventListener('pointerenter', enter);
  }, { scope: ref });

  const onClick = (e) => { if (!external && glideTo(href)) e.preventDefault(); };
  return (
    <a ref={ref} href={href} aria-label={text} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {[...text].map((c, i) => <span className="ch" aria-hidden="true" key={i}>{c}</span>)}
    </a>
  );
}
