import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MQ } from '../lib/motion.js';
import { OUTLETS, PHONE, PHONE_SHOWN, WA } from '../lib/site.js';

export default function Visit() {
  const ref = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      const split = SplitText.create(ref.current.querySelector('h2'), { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 80%' } });
      // the facts rule in, row by row
      gsap.from(ref.current.querySelectorAll('.facts > div'), { opacity: 0, y: 18, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: ref.current.querySelector('.facts'), start: 'top 80%' } });
      return () => split.revert();
    });
  }, { scope: ref });

  return (
    <section className="visit" id="find" aria-labelledby="find-head" ref={ref}>
      <div className="container visit__grid">
        <div className="visit__text">
          <h2 id="find-head">Find us in Ghatkopar and Goregaon</h2>
        </div>
        <dl className="facts">
          {OUTLETS.map((o) => (
            <div key={o.id}><dt>{o.name}</dt><dd>{o.address}<br /><a className="link" href={o.maps} target="_blank" rel="noopener">Open in Google Maps</a></dd></div>
          ))}
          <div><dt>Hours</dt><dd>12 noon to 1 am, both outlets</dd></div>
          <div><dt>Order and reserve</dt><dd><a href={WA} target="_blank" rel="noopener">WhatsApp {PHONE_SHOWN}</a>, or <a href={`tel:+${PHONE}`}>call</a></dd></div>
        </dl>
      </div>
    </section>
  );
}
