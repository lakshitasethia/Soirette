import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Btn from './Btn.jsx';
import Photo from './Photo.jsx';
import Stepper from './Stepper.jsx';
import { counter, rupees } from '../data/menu.js';
import { photos, srcset } from '../data/photos.js';
import { gsap, useGSAP, Flip, SplitText, MQ, mastH, motionOK, getLenis } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

const canFlip = () => motionOK();
const SHEET_SIZES = '(min-width: 60rem) 60vw, 100vw';

// fetch the large photograph while the pointer is still deciding, so it is there when the sheet opens
const warm = (name) => { const p = photos[name]; if (!p || p.warm) return; const im = new Image(); im.sizes = SHEET_SIZES; im.srcset = srcset(p); p.warm = true; };

// a bake, opened: its photograph grows from the card into the sheet, and flies back on close
function Sheet({ bake, from, onClosed }) {
  const ref = useRef(null);
  const busy = useRef(false);
  const { href, count } = useOrder();

  useLayoutEffect(() => {
    const root = document.getElementById('root');
    const html = document.documentElement;
    root.inert = true;
    html.classList.add('sheet-open');
    getLenis()?.stop();
    const panel = ref.current.querySelector('.sheet__panel');
    panel.focus({ preventScroll: true });

    // the recorded card position is used once: a second effect run (React's strict mode) must not replay it
    const state = from.current;
    from.current = null;
    if (state) {
      busy.current = true;
      const q = gsap.utils.selector(ref);
      gsap.timeline({ onComplete: () => { busy.current = false; } })
        .fromTo(q('.sheet__veil'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .fromTo(q('.sheet__paper'), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.25)
        .add(Flip.from(state, { targets: q('.sheet__photo'), duration: 0.9, ease: 'power3.inOut', absolute: true, zIndex: 2 }), 0)
        .fromTo(q('.sheet__text > *'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.06 }, 0.5);
    }
    return () => {
      root.inert = false;
      html.classList.remove('sheet-open');
      getLenis()?.start();
    };
  }, [from]);

  const close = useCallback(() => {
    if (busy.current) return;
    const card = document.querySelector(`.bake__photo[data-flip-id="${bake.id}"]`);
    if (!canFlip() || !card) { onClosed(); return; }
    busy.current = true;
    const q = gsap.utils.selector(ref);
    gsap.timeline({ onComplete: onClosed })
      .to(q('.sheet__text > *'), { opacity: 0, y: 12, duration: 0.25, ease: 'power2.in' }, 0)
      .add(Flip.fit(q('.sheet__photo')[0], card, { duration: 0.8, ease: 'power3.inOut', absolute: true }), 0.18)
      .to(q('.sheet__paper'), { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.18)
      .to(q('.sheet__veil'), { opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.45);
  }, [bake.id, onClosed]);

  useLayoutEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [close]);

  return createPortal(
    <div className="sheet" ref={ref}>
      <div className="sheet__veil" onClick={close} />
      <div className="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1}>
        <div className="sheet__paper" />
        <div className="sheet__frame">
          <Photo name={bake.photo} className="sheet__photo" sizes={SHEET_SIZES} data-flip-id={bake.id} eager />
        </div>
        <div className="sheet__text">
          <p className="sheet__price">{bake.price && rupees(bake.price)}</p>
          <h2 id="sheet-title">{bake.title}</h2>
          <p className="lead">{bake.line}</p>
          <Stepper item={bake} />
          <div className="sheet__actions">
            <Btn href={href}>{count ? `Send ${count} on WhatsApp` : 'Send on WhatsApp'}</Btn>
            <button className="link sheet__close" type="button" onClick={close}>Close</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Counter() {
  const ref = useRef(null);
  const [openId, setOpenId] = useState(null);
  const from = useRef(null);
  const opener = useRef(null);

  const open = (bake, btn) => {
    if (openId) return;
    const photo = ref.current.querySelector(`.bake__photo[data-flip-id="${bake.id}"]`);
    from.current = canFlip() ? Flip.getState(photo) : null;
    opener.current = btn;
    setOpenId(bake.id);
  };
  const closed = useCallback(() => {
    setOpenId(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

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

  const bake = counter.find((b) => b.id === openId);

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
              <div className={`bake__frame${openId === b.id ? ' is-away' : ''}`}>
                <Photo name={b.photo} className="bake__photo" sizes="(min-width: 60rem) 27vw, 80vw" data-flip-id={b.id} decorative />
              </div>
              <div className="bake__foot">
                <h3>{b.title}</h3>
                <p className="small">{rupees(b.price)}</p>
                <Stepper item={b} />
              </div>
              <button className="bake__open" type="button" aria-haspopup="dialog" aria-expanded={openId === b.id} onClick={(e) => open(b, e.currentTarget)} onPointerEnter={() => warm(b.photo)} onFocus={() => warm(b.photo)}>
                <span className="visually-hidden">Open {b.title.toLowerCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {bake && <Sheet bake={bake} from={from} onClosed={closed} />}
    </section>
  );
}
