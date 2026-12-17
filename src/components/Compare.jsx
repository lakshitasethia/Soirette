import { useRef, useState } from 'react';
import { photos, srcset } from '../data/photos.js';
import { gsap, useGSAP, SplitText, MQ } from '../lib/motion.js';

const P = photos.chocolate;

// Before noon the counter is grey; drag the line and the colour comes back.
// Left is the photograph in black and white, right is the same photograph in colour.
export default function Compare() {
  const ref = useRef(null);
  const [pos, setPos] = useState(62);
  const drag = useRef(false);

  const set = (v) => setPos(Math.max(0, Math.min(100, v)));
  const fromPointer = (e) => {
    const r = ref.current.querySelector('.compare__frame').getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      const split = SplitText.create(ref.current.querySelector('h2'), { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 75%' } });
      // the line sweeps across once, to show it can be moved
      const o = { v: 96 };
      gsap.to(o, {
        v: 38, duration: 1.8, ease: 'power3.inOut',
        scrollTrigger: { trigger: ref.current.querySelector('.compare__frame'), start: 'top 70%' },
        onStart: () => set(96), onUpdate: () => { if (!drag.current) set(o.v); },
      });
      return () => split.revert();
    });
  }, { scope: ref });

  const onKey = (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(pos - step); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(pos + step); }
    if (e.key === 'Home') { e.preventDefault(); set(0); }
    if (e.key === 'End') { e.preventDefault(); set(100); }
  };

  const img = (cls) => (
    <img className={cls} src={P.at(1920)} srcSet={srcset(P)} sizes="(min-width: 60rem) 80vw, 100vw" width={P.w} height={P.h} alt="" loading="lazy" style={P.pos ? { objectPosition: P.pos } : undefined} />
  );

  return (
    <section className="compare" aria-labelledby="compare-head" ref={ref}>
      <div className="container">
        <div className="split-head">
          <h2 id="compare-head">The colour comes back at noon</h2>
          <p className="lead">Shutters go up at 12 and stay up until 1 am. Drag the line to open the counter</p>
        </div>
        <div
          className="compare__frame" style={{ '--pos': `${pos}%` }}
          onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }}
          onPointerMove={(e) => { if (drag.current) fromPointer(e); }}
          onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}
        >
          <figure className="compare__layer compare__layer--grey" data-slot="compare-grey">{img('')}</figure>
          <figure className="compare__layer compare__layer--colour" data-slot="compare-colour" role="img" aria-label={P.alt}>{img('')}</figure>
          <span className="compare__tag compare__tag--grey">Before noon</span>
          <span className="compare__tag compare__tag--colour">From 12 noon</span>
          <div
            className="compare__handle" role="slider" tabIndex={0}
            aria-label="Move the line between black and white and colour" aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={Math.round(pos)} aria-valuetext={`${Math.round(100 - pos)}% in colour`} onKeyDown={onKey}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg>
          </div>
        </div>
      </div>
    </section>
  );
}
