import { useRef, useState } from 'react';
import { gsap, useGSAP, motionOK, getLenis, introGo, ScrollTrigger } from '../lib/motion.js';

// First visit of a session. A fruit tart draws itself in cream line on indigo,
// fills with colour and is cut into six. Then, while a counter rolls to 100,
// each slice lifts off the plate and flies past you in a spray of crumbs, and
// the gap it leaves is a window onto the shop below. When the last slice goes,
// the empty plate is all that is left between you and the site: you dive
// through it. Never shown to reduced motion.
const KEY = 'soirette-opened';
const COL = [...'01234567890'];          // a wheel: 0 to 9, then 0 again to roll over
const roll = (n) => Math.min(1, Math.max(0, n));

const STEPS = ['Rolling the pâte sucrée', 'Piping the crème', 'Laying the raspberries', 'Cutting six slices', 'Plating your slice', 'Come in'];
const SLICES = [0, 3, 1, 4, 2, 5];       // the order the slices leave, across the tart
const HOLE = 83;                          // radius of the window under the tart, in tart units

// geometry, in a -100..100 box centred on the tart
const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]; };
const sector = (i, r = 96) => { const [x1, y1] = P(r, i * 60), [x2, y2] = P(r, i * 60 + 60); return `M0 0L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`; };
const crust = (() => {
  const n = 30, s = 360 / n; let d = `M${P(85, 0).join(' ')}`;
  for (let i = 0; i < n; i++) d += `Q${P(93, i * s + s / 2).join(' ')} ${P(85, (i + 1) * s).join(' ')}`;
  return d + 'Z';
})();
const petal = (r, len, w) => `M${r - len / 2} 0Q${r} ${-w} ${r + len / 2} 0Q${r} ${w} ${r - len / 2} 0Z`;
const ring = (n, off = 0) => Array.from({ length: n }, (_, i) => off + (360 / n) * i);

function Art() {
  return (
    <g id="tart-art">
      <path className="t-crust d" d={crust} pathLength="1" />
      <circle className="t-edge d" r="79" pathLength="1" />
      <circle className="t-cream d" r="77" pathLength="1" />
      {ring(22).map((a) => <path key={`o${a}`} className="t-berry d" d={petal(63, 24, 8)} transform={`rotate(${a - 90 + 4})`} pathLength="1" />)}
      {ring(22).map((a) => <path key={`s${a}`} className="t-seed d" d={`M${55} 0L${71} 0`} transform={`rotate(${a - 90 + 4})`} pathLength="1" />)}
      {ring(14, 13).map((a) => <path key={`i${a}`} className="t-apricot d" d={petal(40, 20, 8)} transform={`rotate(${a - 90})`} pathLength="1" />)}
      {ring(18).map((a) => { const [x, y] = P(28.5, a); return <circle key={`p${a}`} className="t-pipe d" cx={x} cy={y} r="2.6" pathLength="1" />; })}
      <circle className="t-seal d" r="24" pathLength="1" />
      <text className="t-word" y="3.2" textAnchor="middle">Soirette</text>
    </g>
  );
}

// crumbs: flakes of crust, cream and raspberry, on a canvas over everything
function crumbs(canvas) {
  const ctx = canvas.getContext('2d');
  const tones = ['#d9a85f', '#e8c48a', '#f3ecdf', '#b8324a', '#c98c3e'];
  let parts = [], raf = 0, last = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  fit(); addEventListener('resize', fit);
  const frame = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => (p.life -= dt) > 0);
    for (const p of parts) {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.s *= 1 + p.grow * dt;
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.35); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.moveTo(-p.s, -p.s * 0.6); ctx.lineTo(p.s * 0.8, -p.s * 0.8); ctx.lineTo(p.s, p.s * 0.5); ctx.lineTo(-p.s * 0.5, p.s * 0.9); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  return {
    // a spray from point (x, y), thrown roughly along angle `dir`
    spray(x, y, dir, n = 34, { speed = 420, spread = 1.1, grow = 0, g = 900, size = [1.5, 4.5], life = 1 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = dir + (Math.random() - 0.5) * spread, v = speed * (0.35 + Math.random() * 0.8);
        parts.push({
          x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120,
          a: Math.random() * 6, va: (Math.random() - 0.5) * 14, s: size[0] + Math.random() * (size[1] - size[0]),
          c: tones[(Math.random() * tones.length) | 0], life: life * (1 + Math.random() * 0.9), g, grow,
        });
      }
      kick();
    },
    stop() { cancelAnimationFrame(raf); removeEventListener('resize', fit); },
  };
}

export default function Loader() {
  const ref = useRef(null);
  const [on, setOn] = useState(() => {
    try { return motionOK() && !sessionStorage.getItem(KEY); } catch { return false; }
  });

  useGSAP(() => {
    if (!on) { introGo('plain'); return; }
    let live = true;
    const root = ref.current;
    const q = gsap.utils.selector(root);
    const svg = q('.loader__tart')[0], hole = q('.loader__hole')[0];
    const wedges = q('.wedge'), steps = q('.loader__name');
    const [hund, tens, ones] = q('.odo__col');
    const fx = crumbs(q('.loader__crumbs')[0]);
    document.documentElement.classList.add('is-loading');
    requestAnimationFrame(() => getLenis()?.stop());

    // the shop sits a little closer under the window, and settles back as you come through
    const stage = document.querySelector('.hero__stage');
    if (stage) gsap.set(stage, { scale: 1.16, transformOrigin: '50% 45%' });

    gsap.set(q('.d'), { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 });
    gsap.set(q('.t-word'), { opacity: 0 });
    gsap.set(q('.cut'), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(steps, { yPercent: 110 });
    gsap.set(steps[0], { yPercent: 0 });

    // the odometer: each wheel only turns while the one below it rolls over
    const paint = (v) => {
      const o = v % 10, t = Math.floor(v / 10) % 10;
      gsap.set(ones, { yPercent: -(o / 11) * 100 });
      gsap.set(tens, { yPercent: -((t + roll(o - 9)) / 11) * 100 });
      gsap.set(hund, { yPercent: -(roll(v - 99) / 2) * 100 });
    };
    let step = 0;
    const say = (k) => {
      if (k <= step) return;
      gsap.to(steps[step], { yPercent: -110, duration: 0.45, ease: 'power2.in' });
      gsap.to(steps[k], { yPercent: 0, duration: 0.6, ease: 'power3.out', delay: 0.12 });
      step = k;
    };

    // where on screen a slice's outer edge is, and which way it points
    const rim = (i) => {
      const r = svg.getBoundingClientRect(), u = r.width / 200, deg = i * 60 + 30;
      const [x, y] = P(80, deg);
      return { x: r.left + r.width / 2 + x * u, y: r.top + r.height / 2 + y * u, dir: (deg - 90) * Math.PI / 180, u };
    };

    // a slice: it lifts, its shadow falls, then it flies past your shoulder
    const lift = (i) => {
      const w = wedges[i], deg = i * 60 + 30, [dx, dy] = P(1, deg), spin = (i % 2 ? 1 : -1) * gsap.utils.random(18, 34);
      w.parentNode.appendChild(w); // the slice in your hand is the one on top
      const t = gsap.timeline();
      t.to(w, { x: dx * 5, y: dy * 5 - 3, scale: 1.05, transformOrigin: '50% 50%', duration: 0.22, ease: 'power2.out', onStart: () => w.setAttribute('filter', 'url(#lift)') })
        .add(() => { const e = rim(i); fx.spray(e.x, e.y, e.dir, 30, { speed: 380 }); }, 0.08)
        .to(w, { x: dx * 190, y: dy * 190 - 60, rotation: spin, scale: 1.9, duration: 0.85, ease: 'power3.in' }, 0.24)
        .to(w, { opacity: 0, duration: 0.3, ease: 'none' }, 0.8);
      return t;
    };

    const p = { v: 0 };
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
    tl.to(p, { v: 22, duration: 1.4, ease: 'power1.in', onUpdate: () => paint(Math.round(p.v)) }, 0)
      // the line drawing
      .to(q('.t-crust, .t-edge, .t-cream, .t-seal'), { strokeDashoffset: 0, duration: 1.1, stagger: 0.12 }, 0.05)
      .to(q('.t-berry'), { strokeDashoffset: 0, duration: 0.6, stagger: 0.02 }, 0.45)
      .to(q('.t-apricot, .t-seed, .t-pipe'), { strokeDashoffset: 0, duration: 0.5, stagger: 0.012 }, 0.7)
      .add(() => say(1), 0.9)
      // the colour goes in
      .to(p, { v: 44, duration: 0.8, ease: 'none', onUpdate: () => paint(Math.round(p.v)) }, 1.4)
      .to(q('.t-crust, .t-edge, .t-cream'), { fillOpacity: 1, duration: 0.5, stagger: 0.08 }, 1.35)
      .to(q('.t-berry'), { fillOpacity: 1, duration: 0.45, stagger: { each: 0.012, from: 'random' } }, 1.55)
      .to(q('.t-apricot, .t-pipe, .t-seal'), { fillOpacity: 1, duration: 0.4, stagger: 0.01 }, 1.7)
      .to(q('.t-word'), { opacity: 1, duration: 0.4 }, 1.9)
      .add(() => say(2), 1.7)
      // the knife
      .add(() => say(3), 2.15)
      .to(q('.cut'), { strokeDashoffset: 0, duration: 0.32, stagger: 0.07, ease: 'power2.out' }, 2.2)
      .to(p, { v: 52, duration: 0.5, ease: 'none', onUpdate: () => paint(Math.round(p.v)) }, 2.2)
      .add(() => say(4), 2.75);

    // six slices go, the counter walking up with them; the last waits for the page
    const at = 2.85, gap = 0.5;
    SLICES.forEach((w, k) => {
      const t0 = at + k * gap + (k === 5 ? 0.25 : 0);
      if (k === 5) tl.addPause(t0 - 0.05, () => { settled.then(() => live && tl.play()); });
      if (k === 0) tl.to(q('.cut'), { opacity: 0, duration: 0.35, ease: 'none' }, t0 + 0.15);
      tl.add(lift(w), t0)
        .to(p, { v: Math.round(52 + (48 * (k + 1)) / 6), duration: gap, ease: 'power1.out', onUpdate: () => paint(Math.round(p.v)) }, t0);
    });
    tl.add(() => say(5), '-=0.6');

    // the dive: the empty plate opens to the edges of the screen and you go through
    const done = () => {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
      document.documentElement.classList.remove('is-loading');
      if (stage) gsap.set(stage, { clearProps: 'transform' });
      getLenis()?.start();
      setOn(false);
      ScrollTrigger.refresh();
    };
    tl.add(() => {
      introGo('reveal');
      const r = hole.getBoundingClientRect(), s = (Math.hypot(innerWidth, innerHeight) / r.width) * 1.08;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2, e = svg.getBoundingClientRect();
        fx.spray(e.left + e.width / 2 + Math.cos(a) * r.width / 2, e.top + e.height / 2 + Math.sin(a) * r.width / 2, a, 7, { speed: 900, spread: 0.5, grow: 0.5, g: 0, size: [1.5, 3.5], life: 0.7 });
      }
      gsap.timeline({ onComplete: done })
        .to(q('.loader__top, .loader__now'), { opacity: 0, duration: 0.3 }, 0)
        .to(q('.odo'), { yPercent: 110, duration: 0.6, ease: 'power3.in' }, 0)
        .to([hole, svg], { scale: s, duration: 1.25, ease: 'power3.inOut' }, 0.05)
        .to(svg, { opacity: 0, duration: 0.5 }, 0.4)
        .to(stage, { scale: 1, duration: 1.5, ease: 'power3.out' }, 0.35);
    }, '+=0.15');

    // the page is ready when its fonts and photographs are, or after 6 s regardless
    const settled = Promise.race([
      Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
      new Promise((r) => setTimeout(r, 6000)),
    ]);
    // start once the display face is in, so the counter and the word on the tart never swap fonts mid-draw
    Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 900))]).then(() => live && tl.play());

    return () => { live = false; tl.kill(); fx.stop(); document.documentElement.classList.remove('is-loading'); };
  }, { dependencies: [on], scope: ref });

  if (!on) return null;
  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="loader__block" />
      <div className="loader__hole" />
      <svg className="loader__tart" viewBox="-100 -100 200 200">
        <defs>
          <Art />
          {SLICES.map((i) => <clipPath id={`slice-${i}`} key={i}><path d={sector(i)} /></clipPath>)}
          <filter id="lift" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="9" stdDeviation="6" floodColor="#0b0a1f" floodOpacity="0.45" />
          </filter>
        </defs>
        <circle className="t-plate" r="97" />
        <g className="slices">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g className="wedge" key={i}>
              <path className="wedge__back" d={sector(i, 92)} />
              <g clipPath={`url(#slice-${i})`}><use href="#tart-art" /></g>
            </g>
          ))}
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => { const [x, y] = P(94, i * 60); return <line key={i} className="cut" x1={x} y1={y} x2="0" y2="0" pathLength="1" />; })}
      </svg>
      <canvas className="loader__crumbs" />
      <div className="loader__top container">
        <span className="loader__mark">Soirette</span>
        <span className="loader__place">Ghatkopar East, Mumbai</span>
      </div>
      <div className="loader__foot container">
        <span className="odo num">
          <span className="odo__win"><span className="odo__col">{['0', '1'].map((d) => <span key={d} className={d === '0' ? 'odo__blank' : undefined}>{d}</span>)}</span></span>
          <span className="odo__win"><span className="odo__col">{COL.map((d, i) => <span key={i}>{d}</span>)}</span></span>
          <span className="odo__win"><span className="odo__col">{COL.map((d, i) => <span key={i}>{d}</span>)}</span></span>
        </span>
        <span className="loader__now">
          <small>In the kitchen</small>
          <span className="loader__names">{STEPS.map((s) => <span className="loader__name" key={s}>{s}</span>)}</span>
        </span>
      </div>
    </div>
  );
}
