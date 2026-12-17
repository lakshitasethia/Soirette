import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/motion.js';
import { REVIEWS } from '../lib/site.js';

export default function Rating() {
  const ref = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      // the figures count up to their real values
      ref.current.querySelectorAll('[data-tick]').forEach((el) => {
        const to = Number(el.dataset.tick), dec = Number(el.dataset.dec), o = { v: 0 };
        gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 75%' }, onUpdate: () => { el.textContent = o.v.toFixed(dec); }, onComplete: () => { el.textContent = to.toFixed(dec); } });
      });
      gsap.from(ref.current.querySelector('.rating'), { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 75%' } });
    });
  }, { scope: ref });

  return (
    <section className="band-ink" aria-labelledby="rating-head" ref={ref}>
      <div className="container rating">
        <h2 id="rating-head"><span className="num" data-tick="4.7" data-dec="1">4.7</span> stars on Google, across <span className="num" data-tick="204" data-dec="0">204</span> reviews</h2>
        <a className="link" href={REVIEWS} target="_blank" rel="noopener">Read them</a>
      </div>
    </section>
  );
}
