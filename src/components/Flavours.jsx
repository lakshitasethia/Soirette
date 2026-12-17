import { useRef } from 'react';
import { useGiftBox, warm } from './GiftBox.jsx';
import Photo from './Photo.jsx';
import Stepper from './Stepper.jsx';
import { counter, rupees } from '../data/menu.js';
import { gsap, useGSAP, SplitText, MQ, mastH } from '../lib/motion.js';

// The counter, one bake to a screen. Each has its own colour, taken from the
// bake itself; on scroll the next colour sweeps in from the right and its plate
// rolls in after it, pushing the last one out to the left.
const pad = (n) => String(n).padStart(2, '0');

export default function Flavours() {
  const ref = useRef(null);
  const { show, openId } = useGiftBox();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion, desk } }) => {
      if (!motion) return;
      const root = ref.current;
      const slides = gsap.utils.toArray('.flav__slide', root);
      const splits = slides.map((s) => SplitText.create(s.querySelector('h3'), { type: 'lines,words,chars', mask: 'lines' }));

      if (!desk) {
        slides.forEach((s, i) => {
          gsap.from(s.querySelector('.flav__plate'), { xPercent: 60, rotate: 140, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 75%' } });
          gsap.from(splits[i].chars, { yPercent: 110, duration: 0.8, stagger: 0.02, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 60%' } });
        });
        return () => splits.forEach((s) => s.revert());
      }

      root.classList.add('is-pinned');
      const n = slides.length;
      const setActive = (k) => slides.forEach((s, i) => { s.inert = i !== k; s.classList.toggle('is-on', i === k); });
      setActive(0);
      let active = 0;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root, start: () => `top ${mastH()}`, end: () => `+=${(n - 1) * 100}%`, pin: true, scrub: 0.8,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, delay: 0.08, ease: 'power2.inOut' },
          onUpdate: (st) => { const k = Math.round(st.progress * (n - 1)); if (k !== active) { active = k; setActive(k); } },
        },
      });
      slides.forEach((s, i) => {
        if (!i) return;
        const prev = slides[i - 1], at = i - 1;
        gsap.set(s, { clipPath: 'inset(0% 0% 0% 100%)' });
        tl.to(s, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power2.inOut' }, at)
          .fromTo(s.querySelector('.flav__plate'), { xPercent: 90, rotate: 220 }, { xPercent: 0, rotate: 0, duration: 0.85, ease: 'power3.out' }, at + 0.1)
          .fromTo(s.querySelector('.flav__shadow'), { xPercent: 90, scaleX: 0.6, opacity: 0 }, { xPercent: 0, scaleX: 1, opacity: 1, duration: 0.85, ease: 'power3.out' }, at + 0.1)
          .to(prev.querySelector('.flav__plate'), { xPercent: -70, rotate: -160, duration: 0.7, ease: 'power2.in' }, at)
          .fromTo(splits[i].chars, { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.012, ease: 'power3.out' }, at + 0.35)
          .fromTo(s.querySelectorAll('.flav__line, .flav__actions, .flav__count'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }, at + 0.45);
      });
      tl.to({}, { duration: 0.15 });
      return () => {
        root.classList.remove('is-pinned');
        slides.forEach((s) => { s.inert = false; s.classList.remove('is-on'); });
        splits.forEach((s) => s.revert());
      };
    });
  }, { scope: ref });

  return (
    <section className="flav" id="counter" aria-labelledby="flav-head" ref={ref}>
      <h2 className="visually-hidden" id="flav-head">From the counter</h2>
      {counter.map((b, i) => (
        <article className="flav__slide" data-tone={i + 1} key={b.id} aria-labelledby={`flav-${i}`}>
          <div className="container flav__inner">
            <div className="flav__text">
              <p className="flav__count"><span className="num">{pad(i + 1)}</span><span className="num">/{pad(counter.length)}</span></p>
              <h3 id={`flav-${i}`}>{b.title}</h3>
              <p className="flav__line">{b.line}</p>
              <div className="flav__actions">
                <span className="flav__price num">{rupees(b.price)}</span>
                <Stepper item={b} from={() => ref.current.querySelectorAll('.flav__photo')[i]} />
              </div>
            </div>
            <div className="flav__stage">
              <span className="flav__shadow" aria-hidden="true" />
              <button
                type="button" className="flav__plate" aria-haspopup="dialog" aria-expanded={openId === b.id}
                onClick={(e) => show(b.id, e.currentTarget)} onPointerEnter={() => warm(b.photo)} onFocus={() => warm(b.photo)}
              >
                <Photo name={b.photo} className="flav__photo" sizes="(min-width: 60rem) 40vw, 80vw" decorative />
                <span className="visually-hidden">Open {b.title.toLowerCase()}</span>
              </button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
