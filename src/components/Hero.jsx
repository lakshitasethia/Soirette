import { useRef } from 'react';
import Btn from './Btn.jsx';
import Glide from './Glide.jsx';
import Photo from './Photo.jsx';
import { useGiftBox, warm } from './GiftBox.jsx';
import { counter, rupees } from '../data/menu.js';
import { gsap, useGSAP, SplitText, MQ, mastH, intro, finePointer } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

// The hero is the box itself, open on the table. The headline is printed inside
// the lid; the six bakes sit in their liners in the tray. It arrives closed, the
// lid swings up on its hinge, and scrolling shuts it and sends it to the masthead.
// On phones it lies flat, lid above tray, seen from overhead.
const TILT = 46, OPEN = 134, RIM = 44;

export default function Hero() {
  const ref = useRef(null);
  const { href } = useOrder();
  const { show } = useGiftBox();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion, desk } }) => {
      if (!motion) return;
      const root = ref.current;
      const q = gsap.utils.selector(root);
      const abox = q('.abox')[0], lid = q('.abox__lid')[0];
      const split = SplitText.create(q('h1'), { type: 'lines,words,chars', mask: 'lines' });
      let offTilt = () => {};

      if (desk) {
        gsap.set(abox, { rotationX: TILT, transformOrigin: '50% 60%' });
        gsap.set(lid, { z: RIM, rotationX: OPEN, transformOrigin: '50% 0%' });
      }

      // arrival: the closed box slides up onto the table, the lid swings open,
      // the words rise off the inside of the lid, the bakes settle into the liners
      let live = true;
      intro.then((mode) => {
        if (!live) return;
        if (mode === 'handoff') {
          // the loader flies the bakes in: hide the liners, swing the lid open, raise the words
          gsap.set(q('.liner'), { opacity: 0 });
          const t = gsap.timeline({ defaults: { ease: 'power4.out' } });
          if (desk) t.fromTo(lid, { rotationX: 0 }, { rotationX: OPEN, duration: 1.25, ease: 'power3.inOut' }, 0.1);
          t.from(split.chars, { yPercent: 115, duration: 0.9, stagger: 0.018 }, desk ? 0.75 : 0.3)
            .from([q('.lead'), q('.hero__actions')], { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, desk ? 1.05 : 0.6);
          return;
        }
        // a returning visitor: the closed box slides up, the lid swings open, the bakes settle
        gsap.timeline({ defaults: { ease: 'power4.out' } })
          .from(abox, { y: desk ? '40vh' : 60, rotationX: desk ? TILT + 22 : 0, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0)
          .from(lid, desk ? { rotationX: 0, duration: 1.5, ease: 'power3.inOut' } : { opacity: 0, duration: 0.8 }, 0.55)
          .from(split.chars, { yPercent: 115, duration: 0.9, stagger: 0.018 }, desk ? 1.15 : 0.5)
          .from([q('.lead'), q('.hero__actions')], { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, desk ? 1.45 : 0.8)
          .fromTo(q('.liner'), { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, stagger: { each: 0.07, from: 'random' }, ease: 'back.out(1.7)', clearProps: 'transform,opacity' }, desk ? 1.2 : 0.6);
      });

      if (desk) {
        if (finePointer()) {
          // the box turns toward the pointer
          const ry = gsap.quickTo(abox, 'rotationY', { duration: 1, ease: 'power3' });
          const rx = gsap.quickTo(abox, 'rotationX', { duration: 1, ease: 'power3' });
          const move = (e) => {
            const r = root.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 12);
            rx(TILT - ((e.clientY - r.top) / r.height - 0.5) * 6);
          };
          const out = () => { ry(0); rx(TILT); };
          root.addEventListener('pointermove', move);
          root.addEventListener('pointerleave', out);
          offTilt = () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', out); };
        }

        // scrolling: the lid comes down over the headline, the closed box flies to the box bar
        const toBar = () => {
          const bar = document.querySelector('.boxbar__slots');
          if (!bar) return { x: 0, y: 0, s: 0.1 };
          const a = bar.getBoundingClientRect(), b = q('.abox__tray')[0].getBoundingClientRect();
          return { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), s: a.width / b.width };
        };
        let aim = toBar();
        gsap.timeline({
          scrollTrigger: {
            trigger: q('.hero__stage')[0], start: () => `top ${mastH()}`, end: '+=120%', pin: true, scrub: 1,
            invalidateOnRefresh: true, onRefresh: () => { aim = toBar(); },
          },
        })
          .to(lid, { rotationX: 0, ease: 'power2.inOut', duration: 0.45 }, 0)
          .to(abox, { x: () => aim.x, y: () => aim.y, scale: () => aim.s, ease: 'power2.in', duration: 0.45 }, 0.5)
          .to(abox, { opacity: 0, ease: 'none', duration: 0.08 }, 0.9)
          .fromTo('.boxbar__slots', { scale: 1 }, { scale: 1.25, ease: 'power2.out', duration: 0.05, yoyo: true, repeat: 1 }, 0.9);
      }
      return () => { live = false; offTilt(); split.revert(); };
    });
  }, { scope: ref });

  return (
    <section className="hero" aria-labelledby="hero-head" ref={ref}>
      <div className="container hero__stage">
        <div className="abox">
          <div className="abox__lid">
            <div className="alid__out" aria-hidden="true">
              <span className="ribbon ribbon--v" /><span className="ribbon ribbon--h" />
              <span className="gift__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
            </div>
            <div className="alid__in">
              <h1 id="hero-head">French pastry on Tilak Road</h1>
              <p className="lead">Patisserie, boulangerie and café near Khau Galli, Ghatkopar East</p>
              <div className="hero__actions">
                <Btn href={href}>Order on WhatsApp</Btn>
                <Glide className="link" href="#menu">See the whole menu</Glide>
              </div>
            </div>
          </div>
          <ul className="abox__tray" aria-label="Six bakes in the box">
            {counter.map((b) => (
              <li className="abox__cell" key={b.id}>
                <button
                  type="button" className="abox__pick" aria-haspopup="dialog"
                  onClick={(e) => show(b.id, e.currentTarget)}
                  onPointerEnter={() => warm(b.photo)} onFocus={() => warm(b.photo)}
                >
                  <span className="liner"><Photo name={b.photo} className="liner__treat" sizes="12rem" eager decorative /></span>
                  <span className="abox__tag"><span>{b.title}</span><span className="num">{rupees(b.price)}</span></span>
                  <span className="visually-hidden">Open {b.title.toLowerCase()}</span>
                </button>
              </li>
            ))}
          </ul>
          <span className="abox__wall abox__wall--front" aria-hidden="true" />
          <span className="abox__wall abox__wall--left" aria-hidden="true" />
          <span className="abox__wall abox__wall--right" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
