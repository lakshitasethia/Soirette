import { useEffect, useRef, useState } from 'react';
import Stepper from './Stepper.jsx';
import { categories, rupees } from '../data/menu.js';
import { photos } from '../data/photos.js';
import { gsap, useGSAP, ScrollTrigger, SplitText, MQ, mastH, glideTo, finePointer, motionOK } from '../lib/motion.js';

// the whole menu: a category index that follows the reader, and a photograph
// that trails the pointer over any dish that has one
export default function Menu() {
  const ref = useRef(null);
  const peek = useRef(null);
  const [here, setHere] = useState(categories[0].id);
  const [shown, setShown] = useState(null);

  useGSAP(() => {
    const root = ref.current;
    // the index marks the category being read
    categories.forEach((c) => ScrollTrigger.create({
      trigger: root.querySelector(`#cat-${c.id}`),
      start: () => `top ${mastH() + 140}`, end: () => `bottom ${mastH() + 140}`,
      onToggle: (self) => self.isActive && setHere(c.id),
    }));

    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      const split = SplitText.create(root.querySelector('#menu-head'), { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: root, start: 'top 80%' } });
      root.querySelectorAll('.cat').forEach((cat) => {
        gsap.from(cat.querySelectorAll('.dish'), { opacity: 0, y: 18, duration: 0.6, stagger: 0.035, ease: 'power3.out', scrollTrigger: { trigger: cat, start: 'top 82%' } });
      });

      if (!finePointer()) return () => split.revert();
      // the trailing photograph
      const el = peek.current;
      gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0, rotate: -4 });
      const x = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' });
      const r = gsap.quickTo(el, 'rotate', { duration: 0.8, ease: 'power3.out' });
      let lastX = 0;
      const move = (e) => { x(e.clientX + 150); y(e.clientY); r(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6)); lastX = e.clientX; };
      const list = root.querySelector('.menu__list');
      list.addEventListener('pointermove', move);
      return () => { list.removeEventListener('pointermove', move); split.revert(); };
    });
  }, { scope: ref });

  // on phones the index is a sideways bar: keep the section being read in view
  useEffect(() => {
    const ul = ref.current.querySelector('.menu__index ul');
    const a = ul.querySelector('[aria-current]');
    if (!a || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: motionOK() ? 'smooth' : 'auto' });
  }, [here]);

  const show = (photo) => {
    if (!finePointer() || !peek.current) return;
    if (photo) setShown(photo);
    gsap.to(peek.current, { opacity: photo ? 1 : 0, scale: photo ? 1 : 0.6, duration: photo ? 0.45 : 0.3, ease: photo ? 'power3.out' : 'power2.in', overwrite: 'auto' });
  };

  const p = shown && photos[shown];

  return (
    <section className="menu" id="menu" aria-labelledby="menu-head" ref={ref}>
      <div className="container menu__grid">
        <div className="menu__side">
          <h2 id="menu-head">The whole menu</h2>
          <p className="small menu__note">Prices include GST and follow the café&rsquo;s delivery menu. Add anything to your box</p>
          <nav className="menu__index" aria-label="Menu sections">
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <a href={`#cat-${c.id}`} aria-current={here === c.id ? 'true' : undefined} onClick={(e) => { if (glideTo(`#cat-${c.id}`)) e.preventDefault(); }}>
                    <span>{c.name}</span><span className="menu__n">{c.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="menu__list" onPointerLeave={() => show(null)}>
          {categories.map((c) => (
            <section className="cat" id={`cat-${c.id}`} key={c.id} aria-labelledby={`cat-${c.id}-head`}>
              <h3 id={`cat-${c.id}-head`}>{c.name}</h3>
              <ul>
                {c.items.map((it) => (
                  <li className="dish" key={it.id} onPointerEnter={() => show(it.photo)}>
                    <div className="dish__name">
                      <span>{it.name}</span>
                      {it.desc && <span className="dish__desc">{it.desc}</span>}
                    </div>
                    <span className="dish__price num">{rupees(it.price)}</span>
                    <Stepper item={it} compact />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <div className="menu__peek" ref={peek} aria-hidden="true">
        {p && <img src={p.at(960)} alt="" style={p.pos ? { objectPosition: p.pos } : undefined} />}
      </div>
    </section>
  );
}
