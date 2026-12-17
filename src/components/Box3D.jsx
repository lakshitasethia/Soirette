import { useEffect, useRef } from 'react';
import { byId } from '../data/menu.js';
import { photos } from '../data/photos.js';
import { gsap, ScrollTrigger, motionOK, finePointer } from '../lib/motion.js';

// Your box, in three dimensions: a cream patisserie box with an indigo ribbon,
// six paper liners inside. Whatever you add drops into the next liner. The lid
// opens as the section scrolls in, and the box turns a little with the pointer.
// Three.js loads only when the section comes near.

const W = 3, D = 2, H = 0.5, T = 0.05;        // box size, wall thickness
const CW = (W - 2 * T) / 3, CD = (D - 2 * T) / 2; // one compartment
const R = Math.min(CW, CD) * 0.36;             // a bake's radius
const SHOWN = 12;                               // two layers of six

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
function rgb(value) {
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillStyle = value; x.fillRect(0, 0, 1, 1);
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}
const slot = (k) => {
  const c = k % 6, layer = Math.floor(k / 6);
  return { x: -CW + (c % 3) * CW, z: -CD / 2 + Math.floor(c / 3) * CD, y: T + 0.11 + layer * 0.19 };
};

function lidTexture(THREE, cream, ink) {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = cream; x.fillRect(0, 0, c.width, c.height);
  const cx = c.width / 2, cy = c.height / 2;
  x.fillStyle = ink;
  x.fillRect(cx - 23, 0, 46, c.height);
  x.fillRect(0, cy - 23, c.width, 46);
  x.fillStyle = ink; x.beginPath(); x.arc(cx, cy, 230, 0, Math.PI * 2); x.fill();
  x.strokeStyle = cream; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 206, 0, Math.PI * 2); x.stroke();
  x.fillStyle = cream; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '400 104px "Bodoni Moda", Georgia, serif'; x.fillText('Soirette', cx, cy - 18);
  x.font = '400 34px Switzer, system-ui, sans-serif'; x.fillText('Ghatkopar East', cx, cy + 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function pleats(THREE, a, b) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 8;
  const x = c.getContext('2d');
  for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 8, 0, 8, 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}

export default function Box3D({ units, count }) {
  const host = useRef(null);
  const api = useRef(null);
  const latest = useRef(units);
  latest.current = units;

  useEffect(() => {
    const el = host.current;
    let gone = false, teardown = () => {};
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      Promise.all([import('three'), document.fonts?.load('104px "Bodoni Moda"').catch(() => {})]).then(([THREE]) => {
        if (gone) return;
        teardown = build(THREE, el, api);
        api.current?.sync(latest.current, false);
      });
    }, { rootMargin: '60% 0px' });
    near.observe(el);
    return () => { gone = true; near.disconnect(); teardown(); api.current = null; };
  }, []);

  useEffect(() => { api.current?.sync(units, true); }, [units]);

  return (
    <div className="box3d" ref={host} role="img" aria-label={count ? `Your box, holding ${count} ${count === 1 ? 'bake' : 'bakes'}` : 'Your box, open and empty, six paper liners waiting'} />
  );
}

function build(THREE, el, api) {
  const still = !motionOK();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    el.classList.add('box3d--none');
    return () => {};
  }
  // fixed tones: the box is cream card in either mode
  const cream = rgb(css('--tone-light')), kraft = rgb(css('--color-kraft')), lining = rgb(css('--plate-b'));
  const ink = rgb(css('--color-band'));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 4.5, 5.3);
  camera.lookAt(0, 0.15, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fb8, 1.6));
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.6);
  sun.position.set(-3.5, 7, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  sun.shadow.radius = 6; sun.shadow.bias = -0.0005;
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.32 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);

  const disposables = [];
  const mat = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, ...o }); disposables.push(m); return m; };
  const geo = (g) => { disposables.push(g); return g; };
  const mesh = (g, m, parent, at = [0, 0, 0]) => {
    const x = new THREE.Mesh(g, m); x.position.set(...at); x.castShadow = true; x.receiveShadow = true; parent.add(x); return x;
  };

  const box = new THREE.Group();
  scene.add(box);
  const outer = mat({ color: cream }), inner = mat({ color: lining }), card = mat({ color: kraft }), band = mat({ color: ink, roughness: 0.5 });

  // the tray: base, four walls, a lining, dividers
  mesh(geo(new THREE.BoxGeometry(W, T, D)), outer, box, [0, T / 2, 0]);
  mesh(geo(new THREE.BoxGeometry(W - 2 * T, 0.004, D - 2 * T)), inner, box, [0, T + 0.002, 0]);
  const wallX = geo(new THREE.BoxGeometry(W, H, T)), wallZ = geo(new THREE.BoxGeometry(T, H, D - 2 * T));
  mesh(wallX, outer, box, [0, H / 2, D / 2 - T / 2]);
  mesh(wallX, outer, box, [0, H / 2, -D / 2 + T / 2]);
  mesh(wallZ, outer, box, [W / 2 - T / 2, H / 2, 0]);
  mesh(wallZ, outer, box, [-W / 2 + T / 2, H / 2, 0]);
  // a thin indigo band round the rim, where the lid closes
  const rimF = geo(new THREE.BoxGeometry(W + 0.004, 0.05, 0.004)), rimS = geo(new THREE.BoxGeometry(0.004, 0.05, D + 0.004));
  for (const z of [D / 2 + 0.002, -D / 2 - 0.002]) mesh(rimF, band, box, [0, H - 0.05, z]);
  for (const x of [W / 2 + 0.002, -W / 2 - 0.002]) mesh(rimS, band, box, [x, H - 0.05, 0]);
  const divH = H * 0.62;
  for (const x of [-CW / 2, CW / 2]) mesh(geo(new THREE.BoxGeometry(0.02, divH, D - 2 * T)), card, box, [x, T + divH / 2, 0]);
  mesh(geo(new THREE.BoxGeometry(W - 2 * T, divH, 0.02)), card, box, [0, T + divH / 2, 0]);

  // six paper liners, pleated
  const pleat = pleats(THREE, cream, lining);
  disposables.push(pleat);
  pleat.repeat.set(3, 1);
  const linerGeo = geo(new THREE.CylinderGeometry(R * 1.12, R * 0.92, 0.16, 48, 1, true));
  const linerMat = mat({ map: pleat, side: THREE.DoubleSide, roughness: 0.9 });
  const linerBase = geo(new THREE.CircleGeometry(R * 0.92, 40));
  for (let k = 0; k < 6; k++) {
    const p = slot(k), g = new THREE.Group();
    g.position.set(p.x, T + 0.085, p.z);
    mesh(linerGeo, linerMat, g);
    const base = mesh(linerBase, linerMat, g, [0, -0.078, 0]); base.rotation.x = -Math.PI / 2;
    box.add(g);
  }

  // the lid, hinged at the back edge
  const hinge = new THREE.Group();
  hinge.position.set(0, H, -D / 2 - 0.03);
  box.add(hinge);
  const top = lidTexture(THREE, cream, ink);
  disposables.push(top);
  const lidMats = [outer, outer, mat({ map: top, roughness: 0.7 }), card, outer, outer];
  mesh(geo(new THREE.BoxGeometry(W + 0.06, 0.1, D + 0.06)), lidMats, hinge, [0, 0.05, D / 2 + 0.03]);

  // the bakes: a short drum with the photograph on top
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const faces = new Map();
  const face = (name) => {
    if (faces.has(name)) return faces.get(name);
    const p = photos[name];
    const t = loader.load(p.at(960), () => { needs = true; });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const a = p.w / p.h;
    if (a > 1) { t.repeat.set(1 / a, 1); t.offset.set((1 - 1 / a) / 2, 0); } else { t.repeat.set(1, a); t.offset.set(0, (1 - a) / 2); }
    const m = mat({ map: t, roughness: 0.6 });
    disposables.push(t);
    faces.set(name, m);
    return m;
  };
  const drum = geo(new THREE.CylinderGeometry(R, R * 0.96, 0.17, 56));
  const crust = mat({ color: rgb('oklch(62% 0.09 65)'), roughness: 0.85 });
  const placeholder = mat({ color: ink });
  const make = (id) => {
    const item = byId[id];
    const g = new THREE.Group();
    const top = item?.photo ? face(item.photo) : placeholder;
    mesh(drum, [crust, top, crust], g);
    box.add(g);
    return { id, g };
  };

  let items = [];
  let needs = true;
  const sync = (units, animate) => {
    const target = units.slice(0, SHOWN);
    const pool = new Map();
    items.forEach((it) => { if (!pool.has(it.id)) pool.set(it.id, []); pool.get(it.id).push(it); });
    const next = target.map((id) => {
      const it = pool.get(id)?.shift();
      return it || { ...make(id), fresh: true };
    });
    pool.forEach((left) => left.forEach((it) => {
      const done = () => { box.remove(it.g); needs = true; };
      if (still || !animate) return done();
      gsap.to(it.g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, ease: 'power2.in', onUpdate: () => { needs = true; }, onComplete: done });
    }));
    next.forEach((it, k) => {
      const p = slot(k);
      if (it.fresh) {
        delete it.fresh;
        if (still || !animate) { it.g.position.set(p.x, p.y, p.z); return; }
        it.g.position.set(p.x + 0.3, p.y + 3.2, p.z - 0.4);
        it.g.rotation.set(0.9, 0, -0.6);
        gsap.to(it.g.position, { x: p.x, y: p.y, z: p.z, duration: 1, ease: 'bounce.out', delay: 0.25, onUpdate: () => { needs = true; } });
        gsap.to(it.g.rotation, { x: 0, z: 0, duration: 0.8, ease: 'power3.out', delay: 0.25 });
        gsap.to(view, { open: 1, duration: 0.6, ease: 'power2.out' });
      } else {
        gsap.to(it.g.position, { x: p.x, y: p.y, z: p.z, duration: 0.5, ease: 'power3.inOut', onUpdate: () => { needs = true; } });
      }
    });
    items = next;
    needs = true;
  };

  // view state: scroll turns and opens the box, the pointer adds a little
  const view = { turn: still ? 1 : 0, open: 1, px: 0, py: 0 };
  const render = () => {
    box.rotation.y = -0.85 + view.turn * 0.62 + view.px * 0.22;
    box.rotation.x = view.py * 0.08;
    box.position.y = (1 - view.turn) * -0.25;
    hinge.rotation.x = -(0.08 + view.turn * view.open * 1.82);
    renderer.render(scene, camera);
    needs = false;
  };

  const size = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width / height < 1 ? 46 : 31;
    camera.updateProjectionMatrix();
    needs = true;
  };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  size();

  let visible = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) needs = true; });
  io.observe(el);
  let last = { ...view };
  const tick = () => {
    if (!visible) return;
    const moved = last.turn !== view.turn || last.open !== view.open || last.px !== view.px || last.py !== view.py;
    if (moved || needs || gsap.isTweening(view)) { render(); last = { ...view }; }
  };
  gsap.ticker.add(tick);

  let st = null, onMove = null;
  if (!still) {
    st = ScrollTrigger.create({
      trigger: el, start: 'top 85%', end: 'top 15%', scrub: 1,
      onUpdate: (s) => { view.turn = s.progress; },
    });
    if (finePointer()) {
      const px = gsap.quickTo(view, 'px', { duration: 1.1, ease: 'power3' });
      const py = gsap.quickTo(view, 'py', { duration: 1.1, ease: 'power3' });
      onMove = (e) => {
        const r = el.getBoundingClientRect();
        if (e.clientY < r.top - 200 || e.clientY > r.bottom + 200) return;
        px((e.clientX - (r.left + r.width / 2)) / innerWidth * 2);
        py((e.clientY - (r.top + r.height / 2)) / innerHeight * 2);
      };
      addEventListener('pointermove', onMove, { passive: true });
    }
  }
  render();

  api.current = { sync };
  return () => {
    gsap.ticker.remove(tick);
    st?.kill();
    if (onMove) removeEventListener('pointermove', onMove);
    ro.disconnect(); io.disconnect();
    gsap.killTweensOf(view);
    items.forEach((it) => { gsap.killTweensOf(it.g.position); gsap.killTweensOf(it.g.rotation); gsap.killTweensOf(it.g.scale); });
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
