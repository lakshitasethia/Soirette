import { useLayoutEffect, useRef, useState } from 'react';
import Mini from './Mini.jsx';
import { byId } from '../data/menu.js';
import { photos } from '../data/photos.js';
import { PLACEHOLDERS, SHAPES, SLOTS, shapeFor } from '../lib/shapes.js';
import { takeOrigin } from '../lib/fly.js';
import { gsap, motionOK, glideTo } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

// the flying piece: the item's silhouette with its photograph, made in plain DOM above the page
function flier(item, at) {
  const el = document.createElement('div');
  el.className = 'flier';
  el.setAttribute('aria-hidden', 'true');
  const d = SHAPES[shapeFor(item)];
  const p = item.photo && photos[item.photo];
  const clip = `fly-${Math.random().toString(36).slice(2)}`;
  el.innerHTML = p
    ? `<svg viewBox="0 0 24 24"><defs><clipPath id="${clip}"><path d="${d}"/></clipPath></defs><image href="${p.at(960)}" x="-6" y="-6" width="36" height="36" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/><path d="${d}" class="mini__edge"/></svg>`
    : `<svg viewBox="0 0 24 24"><path d="${d}" class="mini__fill"/></svg>`;
  Object.assign(el.style, { left: `${at.x}px`, top: `${at.y}px` });
  document.body.append(el);
  return el;
}

export default function BoxBar() {
  const { units, count } = useOrder();
  const [landed, setLanded] = useState(units.length);
  const before = useRef(units.length);
  const slots = useRef([]);
  const more = useRef(null);

  useLayoutEffect(() => {
    const was = before.current;
    before.current = units.length;
    if (units.length <= was) { setLanded((l) => Math.min(l, units.length)); return; }
    const from = takeOrigin();
    for (let i = was; i < units.length; i++) {
      const item = byId[units[i]];
      const target = i < SLOTS ? slots.current[i] : (more.current?.offsetWidth ? more.current : slots.current[SLOTS - 1]);
      if (!from || !target || !motionOK()) { setLanded((l) => l + 1); continue; }
      const t = target.getBoundingClientRect();
      const start = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
      const end = { x: t.left + t.width / 2, y: t.top + t.height / 2 };
      const el = flier(item, start);
      const dx = end.x - start.x, dy = end.y - start.y;
      // rise first, then sweep across: the bend stays on screen, well below the top edge
      const bend = { x: dx * 0.18, y: Math.max(dy * 0.8, 70 - start.y) };
      gsap.timeline({
        onComplete: () => {
          el.remove();
          setLanded((l) => l + 1);
          gsap.fromTo(target, { scale: 1.45 }, { scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
        },
      })
        .set(el, { xPercent: -50, yPercent: -50, scale: 2.2, rotate: 0 })
        .to(el, { motionPath: { path: [{ x: 0, y: 0 }, bend, { x: dx, y: dy }], curviness: 1 }, duration: 0.95, ease: 'power2.inOut' }, 0)
        .to(el, { scale: t.width / 44, rotate: 300, duration: 0.95, ease: 'power2.in' }, 0);
    }
  }, [units]);

  const shown = units.slice(0, Math.min(landed, SLOTS));
  const extra = Math.max(0, Math.min(landed, units.length) - SLOTS);

  return (
    <button
      className="boxbar" type="button"
      onClick={() => glideTo('#box')}
      aria-label={count ? `Your box, ${count} ${count === 1 ? 'item' : 'items'}` : 'Your box, empty'}
    >
      <span className="boxbar__slots">
        {PLACEHOLDERS.map((shape, i) => (
          <span className={`boxbar__slot${shown[i] ? ' is-full' : ''}`} key={i} ref={(el) => { slots.current[i] = el; }}>
            {shown[i] ? <Mini item={byId[shown[i]]} /> : <Mini shape={shape} outline />}
          </span>
        ))}
      </span>
      <span className="boxbar__more num" ref={more}>{extra ? `+${extra}` : ''}</span>
    </button>
  );
}
