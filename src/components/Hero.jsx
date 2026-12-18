import { useRef } from 'react';
import Btn from './Btn.jsx';
import Glide from './Glide.jsx';
import Photo from './Photo.jsx';
import { useGiftBox, warm } from './GiftBox.jsx';
import { counter, rupees } from '../data/menu.js';
import { gsap, useGSAP, SplitText, MQ, mastH, intro, finePointer } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

// The hero is a big chunky headline over the box itself, open on the table, its
// wordmark printed inside the lid; the six bakes sit in their liners in the tray. It arrives closed, the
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
        // the loader has already shown the open box through its window and dives into it
        if (mode === 'reveal') return;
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
        // scrolling never leaves the screen empty: the headline slides off left as the lid
        // shuts, the box flies to the box bar, and an indigo curtain with a curved top
        // rises behind it carrying the opening hours, which grow toward you
        root.classList.add('hero--staged');
        const curtain = q('.hero__curtain')[0];
        gsap.set(curtain, { yPercent: 100, borderTopLeftRadius: '50% 26vh', borderTopRightRadius: '50% 26vh' });
        gsap.set(q('.hero__big > span'), { yPercent: 60, opacity: 0, scale: 0.82, transformOrigin: '0% 100%' });
        gsap.timeline({
          scrollTrigger: {
            trigger: q('.hero__stage')[0], start: () => `top ${mastH()}`, end: '+=150%', pin: true, scrub: 1,
            invalidateOnRefresh: true, onRefresh: () => { aim = toBar(); },
          },
        })
          .to(lid, { rotationX: 0, ease: 'power2.inOut', duration: 0.3 }, 0)
          .to(q('.hero__head h1'), { xPercent: -45, opacity: 0, ease: 'power2.in', duration: 0.3 }, 0.02)
          .to(q('.hero__row'), { xPercent: -30, opacity: 0, ease: 'power2.in', duration: 0.26 }, 0.06)
          .to(abox, { x: () => aim.x, y: () => aim.y, scale: () => aim.s, ease: 'power2.in', duration: 0.32 }, 0.24)
          .to(abox, { opacity: 0, ease: 'none', duration: 0.05 }, 0.52)
          .fromTo('.boxbar__slots', { scale: 1 }, { scale: 1.25, ease: 'power2.out', duration: 0.04, yoyo: true, repeat: 1 }, 0.54)
          .to(curtain, { yPercent: 0, borderTopLeftRadius: '50% 0vh', borderTopRightRadius: '50% 0vh', ease: 'power2.out', duration: 0.4 }, 0.16)
          .to(q('.hero__eyebrow'), { opacity: 1, y: 0, duration: 0.15 }, 0.45)
          .to(q('.hero__big > span'), { yPercent: 0, opacity: 1, scale: 1, ease: 'power3.out', duration: 0.3, stagger: 0.06 }, 0.42)
          .to(q('.hero__big'), { scale: 1.06, ease: 'none', duration: 0.28 }, 0.72);
        offTilt = ((off) => () => { off(); root.classList.remove('hero--staged'); })(offTilt);
      }
      return () => { live = false; offTilt(); split.revert(); };
    });
  }, { scope: ref });

  return (
    <section className="hero" aria-labelledby="hero-head" ref={ref}>
      <div className="container hero__stage">
        <div className="hero__head">
          <h1 id="hero-head"><span>French pastry,</span> <span className="hero__tone">on Tilak Road.</span></h1>
          <div className="hero__row">
            <p className="lead">Patisserie, boulangerie and café near Khau Galli, Ghatkopar East</p>
            <div className="hero__actions">
              <Btn href={href}>Order on WhatsApp</Btn>
              <Glide className="link" href="#menu">See the whole menu</Glide>
            </div>
          </div>
        </div>
        <div className="abox">
          <div className="abox__lid">
            <div className="alid__out" aria-hidden="true">
              <span className="ribbon ribbon--v" /><span className="ribbon ribbon--h" />
              <span className="gift__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
            </div>
            <div className="alid__in" aria-hidden="true">
              <span className="alid__mark">soirette</span>
              <span className="alid__sub">Pâtisserie · Boulangerie · Café</span>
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
        <div className="hero__curtain">
          <p className="hero__eyebrow">Tilak Road, Ghatkopar East · every day</p>
          <p className="hero__big"><span>Open noon</span> <span className="hero__late">till 1 am.</span></p>
        </div>
      </div>
    </section>
  );
}
