import { useEffect, useRef, useState } from 'react';
import Stepper from './Stepper.jsx';
import Photo from './Photo.jsx';
import { categories, rupees } from '../data/menu.js';
import { SHAPES } from '../lib/shapes.js';
import { gsap, useGSAP, ScrollTrigger, SplitText, MQ, mastH, glideTo, motionOK } from '../lib/motion.js';

// The whole menu, set like a printed carte: dotted leaders run from each dish
// to its price. Beside it a shop window, arched like the café's door, shows the
// section being read; resting on a dish that has its own photograph shows that.
const SHAPE = { croissants: 'crescent', pastries: 'wedge', tins: 'tin', bomboloni: 'round', cakes: 'dome', savouries: 'toast', hot: 'cup', cold: 'glass' };
const coverOf = (c) => c.photo || 'chocolate';
const shots = [...new Set([...categories.map(coverOf), ...categories.flatMap((c) => c.items.map((i) => i.photo).filter(Boolean))])];
const pad = (n) => String(n).padStart(2, '0');

function Shape({ name }) {
  return <svg className="shape" viewBox="0 0 24 24" aria-hidden="true"><path d={SHAPES[name]} /></svg>;
}

export default function Menu() {
  const ref = useRef(null);
  const [here, setHere] = useState(categories[0].id);
  const [peek, setPeek] = useState(null);
  const cat = categories.find((c) => c.id === here);
  const showing = peek || coverOf(cat);
  const last = useRef(showing);

  useGSAP(() => {
    const root = ref.current;
    categories.forEach((c) => ScrollTrigger.create({
      trigger: root.querySelector(`#cat-${c.id}`),
      start: () => `top ${mastH() + 160}`, end: () => `bottom ${mastH() + 160}`,
      onToggle: (self) => self.isActive && setHere(c.id),
    }));
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      const split = SplitText.create(root.querySelector('#menu-head'), { type: 'lines,words,chars', mask: 'lines' });
      gsap.from(split.chars, { yPercent: 115, duration: 0.9, stagger: 0.02, ease: 'power4.out', scrollTrigger: { trigger: root, start: 'top 75%' } });
      gsap.from(root.querySelector('.menu__window'), { clipPath: 'inset(100% 0% 0% 0% round 50% 50% 0 0)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: root, start: 'top 65%' } });
      root.querySelectorAll('.cat').forEach((c) => {
        gsap.from(c.querySelectorAll('.dish'), { opacity: 0, y: 22, duration: 0.7, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 82%' } });
        // the dotted leaders draw out from the name to the price
        gsap.from(c.querySelectorAll('.dish__dots'), { scaleX: 0, transformOrigin: '100% 50%', duration: 0.9, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 80%' } });
      });
      return () => split.revert();
    });
  }, { scope: ref });

  // the window wipes to a new photograph from the right
  useEffect(() => {
    if (last.current === showing) return;
    const win = ref.current.querySelector('.menu__window');
    const next = win.querySelector(`[data-shot="${showing}"]`);
    const prev = win.querySelector(`[data-shot="${last.current}"]`);
    last.current = showing;
    win.querySelectorAll('[data-shot]').forEach((s) => { s.style.zIndex = s === next ? 2 : s === prev ? 1 : 0; });
    if (!motionOK()) { gsap.set(next, { clipPath: 'inset(0% 0% 0% 0%)' }); return; }
    gsap.fromTo(next, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power3.inOut', overwrite: true });
    gsap.fromTo(next.querySelector('img'), { scale: 1.18, xPercent: 6 }, { scale: 1, xPercent: 0, duration: 1.1, ease: 'power3.out', overwrite: true });
  }, [showing]);

  // on phones the section bar scrolls sideways: keep the one being read in view
  useEffect(() => {
    const ul = ref.current.querySelector('.menu__chips');
    const a = ul.querySelector('[aria-current]');
    if (!a || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: motionOK() ? 'smooth' : 'auto' });
  }, [here]);

  const at = categories.indexOf(cat);

  return (
    <section className="menu" id="menu" aria-labelledby="menu-head" ref={ref}>
      <div className="container menu__top">
        <h2 id="menu-head">The whole menu</h2>
        <p className="menu__note">Prices include GST and follow the café&rsquo;s delivery menu. Add anything to your box</p>
      </div>
      <nav className="menu__bar" aria-label="Menu sections">
        <ul className="container menu__chips">
          {categories.map((c) => (
            <li key={c.id}>
              <a href={`#cat-${c.id}`} aria-current={here === c.id ? 'true' : undefined} onClick={(e) => { if (glideTo(`#cat-${c.id}`)) e.preventDefault(); }}>
                <Shape name={SHAPE[c.id]} /><span>{c.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="container menu__grid">
        <div className="menu__side" aria-hidden="true">
          <div className="menu__window">
            {shots.map((s) => (
              <Photo key={s} name={s} data-shot={s} className="menu__shot" sizes="(min-width: 60rem) 34vw, 1px" style={{ zIndex: s === showing ? 2 : 0, clipPath: s === coverOf(categories[0]) ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)' }} decorative />
            ))}
          </div>
          <div className="menu__caption">
            <span className="menu__at num">{pad(at + 1)}<small>/{pad(categories.length)}</small></span>
            <span className="menu__name">{cat.name}</span>
            <span className="menu__count">{cat.items.length} on the menu</span>
          </div>
        </div>
        <div className="menu__list">
          {categories.map((c, i) => (
            <section className="cat" id={`cat-${c.id}`} key={c.id} aria-labelledby={`cat-${c.id}-head`}>
              <div className="cat__head">
                <span className="cat__no num" aria-hidden="true">{pad(i + 1)}</span>
                <h3 id={`cat-${c.id}-head`}>{c.name}</h3>
                <Shape name={SHAPE[c.id]} />
              </div>
              <ul>
                {c.items.map((it) => (
                  <li className="dish" key={it.id} onPointerEnter={() => setPeek(it.photo || null)} onPointerLeave={() => setPeek(null)}>
                    <div className="dish__line">
                      <span className="dish__name">{it.name}</span>
                      <span className="dish__dots" aria-hidden="true" />
                      <span className="dish__price num">{rupees(it.price)}</span>
                    </div>
                    {it.desc && <p className="dish__desc">{it.desc}</p>}
                    <div className="dish__step"><Stepper item={it} compact /></div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
