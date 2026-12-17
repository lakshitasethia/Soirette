import { useRef } from 'react';
import Btn from './Btn.jsx';
import Glide from './Glide.jsx';
import Photo from './Photo.jsx';
import { useGiftBox, warm } from './GiftBox.jsx';
import { counter, rupees } from '../data/menu.js';
import { gsap, useGSAP, SplitText, MQ, mastH, intro, finePointer } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

// The hero is an assorted box seen from above. The lid lifts off as the page
// arrives; scrolling puts it back on and sends the closed box up to the masthead.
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
      const split = SplitText.create(q('h1'), { type: 'lines', mask: 'lines' });

      // arrival: the words rise, the box settles, the lid comes off and rests behind it
      const arrive = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.15)
        .from([q('.lead'), q('.hero__actions'), q('.hero__facts')], { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.5)
        .from(q('.abox'), { y: 80, rotate: -12, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.1)
        .to(q('.abox__lid'), { y: -18, duration: 0.35, ease: 'power2.out' }, 0.9)
        .to(q('.abox__lid'), { xPercent: 26, yPercent: -24, rotate: 7, duration: 1.1, ease: 'power3.inOut' }, 1.2)
        .set(q('.abox__lid'), { zIndex: 0 }, 1.65)
        .from(q('.abox__cell'), { scale: 0.7, opacity: 0, duration: 0.8, stagger: { each: 0.06, from: 'random' }, ease: 'back.out(1.4)' }, 1.45);
      intro.then(() => arrive.play());
      let offTilt = () => {};

      if (desk && finePointer()) {
        // the box tilts toward the pointer; the bakes sit higher than the tray, so they shift more
        const tray = q('.abox__tray')[0], lid = q('.abox__lid')[0];
        gsap.set([tray, lid], { transformPerspective: 1100 });
        const tx = gsap.quickTo(tray, 'rotationY', { duration: 0.9, ease: 'power3' }), ty = gsap.quickTo(tray, 'rotationX', { duration: 0.9, ease: 'power3' });
        const lx = gsap.quickTo(lid, 'rotationY', { duration: 1.2, ease: 'power3' }), ly = gsap.quickTo(lid, 'rotationX', { duration: 1.2, ease: 'power3' });
        const move = (e) => {
          const r = root.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
          tx(nx * 16); ty(-ny * 12); lx(nx * 7); ly(-ny * 5);
        };
        const out = () => { tx(0); ty(0); lx(0); ly(0); };
        root.addEventListener('pointermove', move);
        root.addEventListener('pointerleave', out);
        offTilt = () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', out); };
      }

      if (desk) {
        // scrolling: the lid goes back on, the closed box flies up to the masthead's box bar
        const toBar = () => {
          const bar = document.querySelector('.boxbar__slots'), box = q('.abox')[0];
          if (!bar || !box) return { x: 0, y: 0, s: 0.2 };
          const a = bar.getBoundingClientRect(), b = box.getBoundingClientRect();
          return { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), s: a.width / b.width };
        };
        let aim = toBar();
        gsap.timeline({
          scrollTrigger: {
            trigger: q('.hero__stage')[0], start: () => `top ${mastH()}`, end: '+=110%', pin: true, scrub: 1,
            invalidateOnRefresh: true, onRefresh: () => { aim = toBar(); },
          },
        })
          .to(q('.hero__text'), { y: -80, opacity: 0, ease: 'none', duration: 0.4 }, 0)
          .set(q('.abox__lid'), { zIndex: 3 }, 0.12)
          .to(q('.abox__lid'), { xPercent: 0, yPercent: 0, y: 0, rotate: 0, ease: 'power2.inOut', duration: 0.35 }, 0.1)
          .to(q('.abox'), { x: () => aim.x, y: () => aim.y, scale: () => aim.s, rotate: 0, ease: 'power2.in', duration: 0.5 }, 0.5)
          .to(q('.abox'), { opacity: 0, ease: 'none', duration: 0.12 }, 0.88)
          .fromTo('.boxbar__slots', { scale: 1 }, { scale: 1.25, ease: 'power2.out', duration: 0.06, yoyo: true, repeat: 1 }, 0.88);
      }
      return () => { offTilt(); split.revert(); };
    });
  }, { scope: ref });

  return (
    <section className="hero" aria-labelledby="hero-head" ref={ref}>
      <div className="container hero__stage">
        <div className="hero__text">
          <h1 id="hero-head">French pastry on Tilak Road</h1>
          <p className="lead">Patisserie, boulangerie and café near Khau Galli, Ghatkopar East</p>
          <div className="hero__actions">
            <Btn href={href}>Order on WhatsApp</Btn>
            <Glide className="link" href="#menu">See the whole menu</Glide>
          </div>
          <dl className="hero__facts">
            <div><dt>Open</dt><dd>12 noon to 1 am</dd></div>
            <div><dt>On Google</dt><dd><span className="num">4.7</span> from <span className="num">204</span> reviews</dd></div>
          </dl>
        </div>
        <div className="hero__box">
          <div className="abox">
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
            <div className="abox__lid" aria-hidden="true">
              <span className="ribbon ribbon--v" /><span className="ribbon ribbon--h" />
              <span className="gift__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
