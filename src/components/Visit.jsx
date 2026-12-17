import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MQ } from '../lib/motion.js';
import { MAPS, PHONE, PHONE_SHOWN, WA } from '../lib/site.js';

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
          <h2 id="find-head">Find us near Khau Galli</h2>
          <a className="link" href={MAPS} target="_blank" rel="noopener">Open in Google Maps</a>
        </div>
        <dl className="facts">
          <div><dt>Address</dt><dd>Shop 1, New Happy Homes CHS, Tilak Rd, Ghatkopar East, Mumbai</dd></div>
          <div><dt>Hours</dt><dd>12 noon to 1 am</dd></div>
          <div><dt>Order and reserve</dt><dd><a href={WA} target="_blank" rel="noopener">WhatsApp {PHONE_SHOWN}</a>, or <a href={`tel:+${PHONE}`}>call</a></dd></div>
        </dl>
      </div>
    </section>
  );
}
