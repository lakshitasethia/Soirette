import { useRef } from 'react';
import Glide from './Glide.jsx';
import WaveLink from './WaveLink.jsx';
import Photo from './Photo.jsx';
import { photos } from '../data/photos.js';
import { counter } from '../data/menu.js';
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
      // the six plates tumble onto the top edge of the footer
      gsap.from(ref.current.querySelectorAll('.foot__plate'), { y: -160, rotate: (i) => (i % 2 ? 90 : -90), opacity: 0, ease: 'bounce.out', duration: 1.1, stagger: { each: 0.07, from: 'random' }, scrollTrigger: { trigger: ref.current, start: 'top 85%' } });
      gsap.from(ref.current.querySelectorAll('.foot__mark .char'), { yPercent: 105, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: ref.current, start: 'top 92%', end: 'bottom bottom', scrub: 1 } });
    });
  }, { scope: ref });

  return (
    <footer className="foot" ref={ref}>
      <div className="foot__pile" aria-hidden="true">
        {counter.map((b, i) => (
          <span className="foot__plate" style={{ '--i': i }} key={b.id}><span className="liner"><Photo name={b.photo} className="liner__treat" sizes="10rem" decorative /></span></span>
        ))}
      </div>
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
          , all via Wikimedia Commons, standing in for Soirette&rsquo;s own.
        </p>
      </div>
    </footer>
  );
}
