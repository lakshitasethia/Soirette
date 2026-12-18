import { useRef } from 'react';
import Btn from './Btn.jsx';
import Box3D from './Box3D.jsx';
import Glide from './Glide.jsx';
import Photo from './Photo.jsx';
import { counter, rupees } from '../data/menu.js';
import { useOrder } from '../lib/order.jsx';
import { setOrigin } from '../lib/fly.js';
import { gsap, useGSAP, ScrollTrigger, MQ } from '../lib/motion.js';

// your box: the box itself in 3D, and the order as the café will read it
export default function Box() {
  const ref = useRef(null);
  const { lines, units, count, total, href, summary, clear, step, openCheckout } = useOrder();

  useGSAP(() => {
    // the order bar steps aside while the box is on screen; it would only repeat it
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top 60%', end: 'bottom 40%', toggleClass: { targets: document.documentElement, className: 'at-box' } });
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      gsap.from(ref.current.querySelectorAll('.box__send > *'), { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 65%' } });
    });
    return () => st.kill();
  }, { scope: ref });

  const add = (e, id) => { setOrigin(e.currentTarget.querySelector('.liner') || e.currentTarget); step(id, 1); };

  return (
    <section className="box band-ink" id="box" aria-labelledby="box-head" ref={ref}>
      <div className="container box__grid">
        <div className="box__scene"><Box3D units={units} count={count} /></div>
        <div className="box__send">
          <h2 className="box__count" id="box-head" role="status">{summary}</h2>
          {count ? (
            <div className="receipt">
              <ul className="slip">
                {lines.map((l) => (
                  <li key={l.item.id}><span className="num">{l.n}</span><span>{l.item.name}</span><span className="num">{rupees(l.sum)}</span></li>
                ))}
                <li className="slip__total"><span /><span>In all, about</span><span className="num">{rupees(total)}</span></li>
              </ul>
              <div className="box__actions">
                <Btn onClick={() => openCheckout()}>Pack my box</Btn>
                <button className="link" type="button" onClick={clear}>Empty the box</button>
              </div>
            </div>
          ) : (
            <p className="box__help">Six liners are waiting. Start with a favourite, or pick from the <Glide href="#menu">whole menu</Glide></p>
          )}
          <ul className="picks" aria-label="Quick add">
            {counter.map((b) => (
              <li key={b.id}>
                <button type="button" className="pick" onClick={(e) => add(e, b.id)} aria-label={`Add ${b.name.toLowerCase()}, ${rupees(b.price)}`}>
                  <span className="liner"><Photo name={b.photo} className="liner__treat" sizes="4rem" decorative /></span>
                  <span className="pick__name">{b.title}</span>
                  <span className="pick__price num">{rupees(b.price)}</span>
                </button>
              </li>
            ))}
          </ul>
          {!count && <div className="box__actions"><Btn href={href} className="btn--paper">Say hello on WhatsApp</Btn></div>}
        </div>
      </div>
    </section>
  );
}
