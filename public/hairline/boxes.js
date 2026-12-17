/**
 * Boxes: three patisserie boxes on a counter, a low one of six bomboloni, a tall
 * one holding a chocolate dome cake and a flat one holding a cheesecake. The box under
 * the pointer swings its lid back on the hinge and its bake rises a little out
 * of it; its neighbours crack their lids, staggered out from it. At rest the
 * dome cake's lid stands ajar and bright. The slider is how far a lid opens.
 *
 * Discrete items: tweens, a stagger by distance, a hit test on each box's rest
 * centre in screen x, and the lid moved behind the bake once it passes upright.
 */
const {
  Cam, circ, clamp, facing, fit, hull, open, poly, proj, rad, ringAt, rrect, run,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const WT = 2, OV = 1.5, LT = 2.6, REST = 26, NEAR = 14, STEP = 45, LIFT = 9;
const BOX = [
  { x0: 0, x1: 44, y0: 0, y1: 30, h: 12, name: "bomboloni" },
  { x0: 54, x1: 92, y0: 0, y1: 38, h: 26, name: "dome cake" },
  { x0: 102, x1: 150, y0: 0, y1: 48, h: 11, name: "cheesecake" },
];
const LR = (p) => (p[0][0] <= p[p.length - 1][0] ? p : p.slice().reverse());
const at = (ring, cx, cy) => ring.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));

/** One bake as [ring, z0, z1, creaseZ] solids plus its dots, lying in its box. */
function bake(i) {
  if (i === 0) {
    const s = [];
    for (const y of [9, 21]) for (const x of [8, 22, 36]) s.push({ ring: at(circ(5.2, 24), x, y), z: [0.6, 6.6], crease: 3.6 });
    return { solids: s, dots: [] };
  }
  if (i === 1) {
    const c = [73, 19];
    return { dome: [[13, 1.5], [13, 8], [10.5, 14.5], [6, 18.5], [2, 19.6]].map(([r, z]) => [at(circ(r, 28), ...c), z]), crease: [at(circ(13, 28), ...c), 8], dots: [[73, 19, 20.2]] };
  }
  const R = 17, n = 96, ring = [];
  for (let k = 0; k < n; k++) { const f = (k / n) * Math.PI * 2, r = R + 0.9 * Math.cos(f * 14); ring.push({ u: 126 + r * Math.cos(f), v: 24 + r * Math.sin(f), nu: Math.cos(f), nv: Math.sin(f) }); }
  const dots = [];
  for (let k = 0; k < 7; k++) { const f = (k / 7) * Math.PI * 2 + 0.3; dots.push([126 + 8.5 * Math.cos(f), 24 + 8.5 * Math.sin(f), 6.4]); }
  dots.push([126, 24, 6.4]);
  return { solids: [{ ring, z: [0.6, 6], inner: at(circ(R - 2.8, 40), 126, 24) }], dots };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let openDeg = value;

  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-2, -34, 0], [152, 50, 0], [152, -34, 0], [-2, 50, 0], [73, -34, 62], [126, 50, 0], [0, 0, 28]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const boxes = BOX.map((b, i) => {
    const grp = mk("g", {}, g);
    const back = mk("g", {}, grp);
    const outer = rrect(b.x0, b.y0, b.x1, b.y1, 3, 6), inner = rrect(b.x0 + WT, b.y0 + WT, b.x1 - WT, b.y1 - WT, 1.2, 6);
    mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, b.h)))), class: "sil" }, grp);
    mk("path", { d: poly(ringAt(P, inner, b.h)), class: "nf" }, grp);
    mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), 1.2)), class: "nf lo" }, grp);
    const content = mk("g", {}, grp), spec = bake(i);
    const parts = [];
    if (spec.dome) parts.push({ sil: mk("path", { class: "sil" }, content), cr: mk("path", { class: "nf lo" }, content) });
    (spec.solids || []).slice().sort((a, c) => a.ring[0].u + a.ring[0].v - c.ring[0].u - c.ring[0].v)
      .forEach((s) => parts.push({ s, sil: mk("path", { class: "sil" }, content), cr: mk("path", { class: "nf lo" }, content) }));
    const dots = spec.dots.map((d) => ({ d, el: mk("circle", { r: 1.15, class: "dot off" }, content) }));
    const iF = LR(ringAt(P, run(inner, front), b.h)), oT = LR(ringAt(P, run(outer, front), b.h)), oB = LR(ringAt(P, run(outer, front), 0));
    mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, grp);
    mk("path", { d: open(oT), class: "nf lo" }, grp);
    mk("path", { d: open(iF), class: "nf" }, grp);
    mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, grp);
    const lid = mk("g", {}, grp);
    const lsil = mk("path", { class: "sil" }, lid), lcr = mk("path", { class: "nf lo" }, lid);
    const D = b.y1 - b.y0 + 2 * OV;
    return { b, spec, back, lid, lsil, lcr, parts, dots, grp, D, a: tween(i === 1 ? REST : 0), last: null, behind: false,
      ring: rrect(b.x0 - OV, 0, b.x1 + OV, D, 3, 6), crRing: rrect(b.x0 - OV + 1.4, 1.4, b.x1 + OV - 1.4, D - 1.4, 2, 6) };
  });

  function drawBox(bx, th) {
    const { b, spec } = bx, s = Math.sin(rad(th)), c = Math.cos(rad(th)), y0 = b.y0 - OV;
    const lo = (q) => P(q.u, y0 + q.v * c, b.h + q.v * s), hiP = (q) => P(q.u, y0 + q.v * c - LT * s, b.h + q.v * s + LT * c);
    bx.lsil.setAttribute("d", poly(hull(bx.ring.map(lo).concat(bx.ring.map(hiP)))));
    bx.lcr.setAttribute("d", poly(bx.crRing.map(th < 55 ? hiP : lo)));
    const behind = th > 75;
    if (behind !== bx.behind) { (behind ? bx.back : bx.grp).appendChild(bx.lid); bx.behind = behind; }
    const up = LIFT * clamp((th - 40) / 60, 0, 1);
    if (spec.dome) {
      bx.parts[0].sil.setAttribute("d", poly(hull(spec.dome.flatMap(([r, z]) => ringAt(P, r, z + up)))));
      bx.parts[0].cr.setAttribute("d", open(ringAt(P, run(spec.crease[0], front), spec.crease[1] + up)));
    }
    bx.parts.filter((p) => p.s).forEach(({ s: q, sil, cr }) => {
      sil.setAttribute("d", poly(hull(ringAt(P, q.ring, q.z[0] + up).concat(ringAt(P, q.ring, q.z[1] + up)))));
      cr.setAttribute("d", q.inner ? poly(ringAt(P, q.inner, q.z[1] + up)) : open(ringAt(P, run(q.ring, front), q.crease + up)));
    });
    bx.dots.forEach(({ d, el }) => place(el, P(d[0], d[1], d[2] + up)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    boxes.forEach((bx) => {
      const th = tval(bx.a, now);
      if (th !== bx.last) { drawBox(bx, th); bx.last = th; }
      if (!tdone(bx.a, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  // hit: the box whose REST centre is nearest in screen x, within its own half width
  const centres = BOX.map((b) => P((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.h / 2));
  const halves = BOX.map((b) => Math.abs(P(b.x1, b.y0, 0)[0] - P(b.x0, b.y1, 0)[0]) / 2);
  function hit([x, y]) {
    let best = -1, bd = Infinity;
    centres.forEach((c, i) => { const d = Math.abs(x - c[0]); if (d < bd && d < halves[i] && Math.abs(y - c[1]) < 70) { bd = d; best = i; } });
    return best;
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    boxes.forEach((bx, i) => {
      const th = a < 0 ? (i === 1 ? REST : 0) : i === a ? openDeg : NEAR;
      tset(bx.a, th, now, Math.abs(i - from) * STEP);
      bx.lsil.classList.toggle("hi", a < 0 ? i === 1 : i === a);
    });
    read.textContent = a < 0 ? "rest" : BOX[a].name;
    B.wake();
  }
  boxes[1].lsil.classList.add("hi");
  read.textContent = "rest";

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { openDeg = v; if (act >= 0) { const a = act; act = -1; setActive(a); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "boxes",
  means: "Three patisserie boxes: the one under the pointer opens its lid and lifts its bake; the others crack theirs.",
  rules: [1, 2, 5, 6],
  range: [80, 112, 140],
  tour: [[113, 146], [181, 172], [251, 228], null],
  mount,
});
