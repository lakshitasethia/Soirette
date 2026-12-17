import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Btn from './Btn.jsx';
import Photo from './Photo.jsx';
import Stepper from './Stepper.jsx';
import { counter, rupees } from '../data/menu.js';
import { photos, srcset } from '../data/photos.js';
import { gsap, motionOK, getLenis } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

// One patisserie box for the whole page. Any bake opens it: the box grows out of
// what was clicked, its lid swings back on the hinge, and closing runs it all in reverse.

const BoxCtx = createContext(null);
export const useGiftBox = () => useContext(BoxCtx);
const SIZES = '(min-width: 60rem) 55vw, 100vw';

// fetch the large photograph while the pointer is still deciding
export const warm = (name) => { const p = photos[name]; if (!p || p.warm) return; const im = new Image(); im.sizes = SIZES; im.srcset = srcset(p); p.warm = true; };

const insetFrom = (o, b) => `inset(${o.top - b.top}px ${b.right - o.right}px ${b.bottom - o.bottom}px ${o.left - b.left}px)`;

function Gift({ startId, opener, onClosed }) {
  const ref = useRef(null);
  const busy = useRef(true);
  const [id, setId] = useState(startId);
  const bake = counter.find((b) => b.id === id);
  const { href, count } = useOrder();
  const q = gsap.utils.selector(ref);

  useLayoutEffect(() => {
    const root = document.getElementById('root');
    const html = document.documentElement;
    root.inert = true;
    html.classList.add('sheet-open');
    getLenis()?.stop();
    q('.gift__box')[0].focus({ preventScroll: true });
    return () => { root.inert = false; html.classList.remove('sheet-open'); getLenis()?.start(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const box = q('.gift__box')[0];
    if (box.dataset.opened) return; // React's strict mode runs this twice; open once
    box.dataset.opened = '1';
    if (!motionOK()) { gsap.set(q('.gift__lid'), { autoAlpha: 0 }); busy.current = false; return; }
    const o = opener.getBoundingClientRect(), b = box.getBoundingClientRect();
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .fromTo(q('.gift__veil'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
      .fromTo(box, { clipPath: insetFrom(o, b) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.85, ease: 'power3.inOut' }, 0)
      .fromTo(q('.gift__seal'), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.35)
      .set(box, { clipPath: 'none' })
      .to(q('.gift__lid'), { y: -14, duration: 0.25, ease: 'power2.out' }, 1.0)
      .to(q('.gift__lid'), { rotateX: 172, duration: 1.05, ease: 'power3.inOut' }, 1.15)
      .to(q('.gift__lid'), { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 1.85)
      .fromTo(q('.gift__cell'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, 1.35);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    const box = q('.gift__box')[0];
    if (!motionOK()) { onClosed(); return; }
    const b = box.getBoundingClientRect();
    const o = opener.getBoundingClientRect();
    const seen = o.bottom > 0 && o.top < innerHeight && o.width > 0;
    const to = seen ? o : { top: b.top + b.height * 0.4, bottom: b.bottom - b.height * 0.4, left: b.left + b.width * 0.4, right: b.right - b.width * 0.4 };
    gsap.timeline({ onComplete: onClosed })
      .to(q('.gift__cell'), { opacity: 0, y: 12, duration: 0.25, ease: 'power2.in', stagger: 0.03 }, 0)
      .set(q('.gift__lid'), { autoAlpha: 1 }, 0.1)
      .to(q('.gift__lid'), { rotateX: 0, y: 0, duration: 0.8, ease: 'power3.inOut' }, 0.1)
      .set(box, { clipPath: 'inset(0px 0px 0px 0px)' }, 0.9)
      .to(box, { clipPath: insetFrom(to, b), duration: 0.7, ease: 'power3.inOut' }, 0.95)
      .to(box, { opacity: seen ? 1 : 0, duration: 0.3 }, 1.35)
      .to(q('.gift__veil'), { opacity: 0, duration: 0.45, ease: 'power2.in' }, 1.15);
  }, [onClosed, opener]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [close]);

  // another bake from the same box: the contents swap in place
  const pick = (next) => {
    if (next === id || busy.current) return;
    warm(counter.find((b) => b.id === next).photo);
    if (!motionOK()) { setId(next); return; }
    gsap.to(q('.gift__swap'), { opacity: 0, y: 10, duration: 0.2, ease: 'power2.in', onComplete: () => {
      setId(next);
      requestAnimationFrame(() => gsap.fromTo(q('.gift__swap'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.05 }));
    } });
  };

  return createPortal(
    <div className="gift" ref={ref}>
      <div className="gift__veil" onClick={close} />
      <div className="gift__box" role="dialog" aria-modal="true" aria-labelledby="gift-title" tabIndex={-1}>
        <div className="gift__inside">
          <div className="gift__cell gift__cell--photo">
            <Photo key={bake.id} name={bake.photo} className="gift__photo gift__swap" sizes={SIZES} eager />
          </div>
          <div className="gift__cell gift__cell--info">
            <div className="gift__swap gift__text">
              <p className="gift__price num">{rupees(bake.price)}</p>
              <h2 id="gift-title">{bake.title}</h2>
              <p className="lead">{bake.line}</p>
            </div>
            <Stepper item={bake} from={() => q('.gift__photo')[0]} />
            <div className="gift__actions">
              <Btn href={href}>{count ? `Send ${count} on WhatsApp` : 'Send on WhatsApp'}</Btn>
              <button className="link" type="button" onClick={close}>Close the box</button>
            </div>
          </div>
          <ul className="gift__cell gift__others" aria-label="More from the box">
            {counter.map((b) => (
              <li key={b.id}>
                <button type="button" className="gift__pick" aria-current={b.id === id ? 'true' : undefined} onClick={() => pick(b.id)} onPointerEnter={() => warm(b.photo)}>
                  <span className="liner"><Photo name={b.photo} className="liner__treat" sizes="6rem" decorative /></span>
                  <span className="gift__pick-name">{b.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="gift__lid" aria-hidden="true">
          <div className="lid__face lid__face--top">
            <span className="ribbon ribbon--v" /><span className="ribbon ribbon--h" />
            <span className="gift__seal"><span>Soirette</span><small>Ghatkopar East</small></span>
          </div>
          <div className="lid__face lid__face--under" />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function GiftBoxProvider({ children }) {
  const [open, setOpen] = useState(null);
  const show = useCallback((id, opener) => setOpen((o) => o || { id, opener }), []);
  const closed = useCallback(() => {
    setOpen((o) => { if (o) requestAnimationFrame(() => o.opener?.focus?.({ preventScroll: true })); return null; });
  }, []);
  return (
    <BoxCtx.Provider value={{ show, openId: open?.id }}>
      {children}
      {open && <Gift startId={open.id} opener={open.opener} onClosed={closed} />}
    </BoxCtx.Provider>
  );
}
