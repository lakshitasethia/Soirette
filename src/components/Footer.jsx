import { useRef } from 'react';
import Glide from './Glide.jsx';
import WaveLink from './WaveLink.jsx';
import { photos } from '../data/photos.js';
import { gsap, useGSAP, MQ } from '../lib/motion.js';
import { WA } from '../lib/site.js';

const credits = Object.values(photos);

export default function Footer() {
  const ref = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      // the wordmark rises out of the footer, letter by letter
      gsap.from(ref.current.querySelectorAll('.foot__mark .char'), { yPercent: 105, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: ref.current, start: 'top 92%', end: 'bottom bottom', scrub: 1 } });
    });
  }, { scope: ref });

  return (
    <footer className="foot" ref={ref}>
      <div className="container">
        <Glide className="foot__mark" href="#main" aria-label="Soirette, back to top">
          <span aria-hidden="true">{[...'Soirette'].map((c, i) => <span className="char" key={i}>{c}</span>)}</span>
        </Glide>
        <div className="foot__row">
          <p>Patisserie, Boulangerie &amp; Cafe, Ghatkopar East, Mumbai</p>
          <ul className="foot__links">
            <li><WaveLink href="#counter">The counter</WaveLink></li>
            <li><WaveLink href="#menu">The menu</WaveLink></li>
            <li><WaveLink href="#reserve">Reserve a table</WaveLink></li>
            <li><WaveLink href="#find">Find us</WaveLink></li>
            <li><WaveLink href={WA}>WhatsApp</WaveLink></li>
          </ul>
        </div>
        <p className="foot__credits">
          Photographs:{' '}
          {credits.map((p, i) => (
            <span key={p.page}><a href={p.page} target="_blank" rel="noopener">{p.credit}</a> ({p.licence}){i < credits.length - 1 ? ', ' : ''}</span>
          ))}
          , all via Wikimedia Commons, standing in for Soirette&rsquo;s own. Box drawing on the Hairline engine by Lucas Markes.
        </p>
      </div>
    </footer>
  );
}
