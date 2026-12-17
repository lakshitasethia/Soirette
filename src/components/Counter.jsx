import { useRef } from 'react';
import { useGiftBox, warm } from './GiftBox.jsx';
import Photo from './Photo.jsx';
import Stepper from './Stepper.jsx';
import { counter, rupees } from '../data/menu.js';
import { gsap, useGSAP, SplitText, MQ, mastH } from '../lib/motion.js';


export default function Counter() {
  const ref = useRef(null);
  const { show, openId } = useGiftBox();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion, desk } }) => {
      if (!motion) return;
      const root = ref.current, rail = root.querySelector('.rail');
      const split = SplitText.create(root.querySelector('h2'), { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: root, start: 'top 85%' } });
      if (desk) {
        // pinned, the bakes travel right to left as the page scrolls
        root.classList.add('is-railed');
        const dist = () => Math.max(0, rail.scrollWidth - document.documentElement.clientWidth);
        gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: root.querySelector('.counter__pin'), start: () => `top ${mastH() + 24}`, end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true } });
      } else {
        gsap.from(root.querySelectorAll('.bake'), { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: rail, start: 'top 85%' } });
      }
      return () => { root.classList.remove('is-railed'); split.revert(); };
    });
  }, { scope: ref });

  return (
    <section className="counter" id="counter" aria-labelledby="counter-head" ref={ref}>
      <div className="counter__pin">
        <div className="container split-head">
          <h2 id="counter-head">From the counter</h2>
          <p className="lead">Open a bake, add what you would like, then send the list to the café on WhatsApp</p>
        </div>
        <ul className="rail" tabIndex={0} aria-label="Bakes on the counter">
          {counter.map((b) => (
            <li className="bake" key={b.id}>
              <div className="bake__frame">
                <Photo name={b.photo} className="bake__photo" sizes="(min-width: 60rem) 27vw, 80vw" data-flip-id={b.id} decorative />
              </div>
              <div className="bake__foot">
                <h3>{b.title}</h3>
                <p className="small">{rupees(b.price)}</p>
                <Stepper item={b} from={() => ref.current.querySelector(`[data-flip-id="${b.id}"]`)} />
              </div>
              <button className="bake__open" type="button" aria-haspopup="dialog" aria-expanded={openId === b.id} onClick={(e) => show(b.id, e.currentTarget)} onPointerEnter={() => warm(b.photo)} onFocus={() => warm(b.photo)}>
                <span className="visually-hidden">Open {b.title.toLowerCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
