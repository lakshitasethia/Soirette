import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Btn from './Btn.jsx';
import Mini from './Mini.jsx';
import Stepper from './Stepper.jsx';
import { byId, rupees } from '../data/menu.js';
import { gsap, motionOK, getLenis } from '../lib/motion.js';
import { useOrder, slotsFor, PARTS, DAYS, timeLabel, whenLabel } from '../lib/order.jsx';
import { OUTLETS } from '../lib/site.js';

// Packing the box. The sheet rises from the order bar with the box open on the
// table, every piece in its own paper cell. "Close the box" swings the lid shut,
// ties the ribbon and stamps the seal; a paper tag hangs off the ribbon and fills
// in with your name and time as you choose them. Sending hands the box over.

export default function Checkout() {
  const { checkout } = useOrder();
  if (!checkout) return null;
  return createPortal(<Sheet />, document.body);
}

const MAXCELLS = 12;

function Sheet() {
  const { lines, units, count, total, you, setDetail, closeCheckout, clear, sendHref } = useOrder();
  const ref = useRef(null);
  const busy = useRef(true);
  const [stage, setStage] = useState('box'); // box, details, sent
  const [tried, setTried] = useState(false);
  const [part, setPart] = useState(null);
  const q = useMemo(() => gsap.utils.selector(ref), []);
  const motion = motionOK();

  // the cells: one per piece, at least six, in rows of three (four once it's a big box)
  const cols = units.length > 6 ? 4 : 3;
  const cells = Math.min(MAXCELLS, Math.max(6, Math.ceil(units.length / cols) * cols));
  const over = Math.max(0, units.length - cells);

  // slots for the chosen day; today rolls to tomorrow once the café has closed
  const today = useMemo(() => slotsFor(0), []);
  const day = you.day === 0 && !today.length ? 1 : you.day;
  const slots = useMemo(() => (day === 0 ? today : slotsFor(1)), [day, today]);
  const firstPart = PARTS.find((p) => slots.some((s) => s.m >= p.from && s.m < p.to))?.id;
  const shownPart = part && slots.some((s) => s.m >= PARTS.find((p) => p.id === part).from && s.m < PARTS.find((p) => p.id === part).to) ? part : firstPart;
  const partSlots = slots.filter((s) => { const p = PARTS.find((x) => x.id === shownPart); return p && s.m >= p.from && s.m < p.to; });
  useEffect(() => { if (day !== you.day) setDetail('day', day); }, [day, you.day, setDetail]);

  const missing = {
    slot: !you.slot, name: !you.name.trim(), address: you.mode === 'delivery' && !you.address.trim(),
  };
  const ready = !missing.slot && !missing.name && !missing.address;

  // ---- open: the page holds still, the sheet rises with a curved top, the pieces drop in ----
  useLayoutEffect(() => {
    const root = document.getElementById('root'), html = document.documentElement;
    root.inert = true; html.classList.add('sheet-open'); getLenis()?.stop();
    q('.co__close')[0]?.focus({ preventScroll: true });
    return () => { root.inert = false; html.classList.remove('sheet-open'); getLenis()?.start(); };
  }, [q]);

  useLayoutEffect(() => {
    const sheet = q('.co')[0];
    if (sheet.dataset.opened) return; // strict mode runs this twice; open once
    sheet.dataset.opened = '1';
    gsap.set(q('.cbox__lid'), { rotationX: -168 });
    gsap.set(q('.cbox'), { yPercent: 46 });
    gsap.set(q('.ribbon-v'), { scaleY: 0 }); gsap.set(q('.ribbon-h'), { scaleX: 0 });
    gsap.set(q('.cbox__seal, .ctag'), { autoAlpha: 0 });
    if (!motion) { busy.current = false; return; }
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .fromTo(q('.co__veil'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
      .fromTo(sheet, { yPercent: 100, borderTopLeftRadius: '50% 14vh', borderTopRightRadius: '50% 14vh' },
        { yPercent: 0, borderTopLeftRadius: '50% 0vh', borderTopRightRadius: '50% 0vh', duration: 0.9, ease: 'power4.out' }, 0)
      .from(q('.cbox__tray'), { y: 60, rotationX: 24, duration: 1, ease: 'power3.out' }, 0.15)
      .from(q('.cbox__lid'), { rotationX: -120, duration: 1.1, ease: 'power3.out' }, 0.2)
      .from(q('.cbox__item'), { scale: 0, rotation: () => gsap.utils.random(-30, 30), duration: 0.6, ease: 'back.out(2.4)', stagger: 0.07 }, 0.5)
      .from(q('.co__panel > *'), { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.35);
  }, [motion, q]);

  // ---- leave: the sheet sinks back into the order bar ----
  const close = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    if (!motion) { closeCheckout(); return; }
    gsap.timeline({ onComplete: closeCheckout })
      .to(q('.co'), { yPercent: 100, borderTopLeftRadius: '50% 14vh', borderTopRightRadius: '50% 14vh', duration: 0.65, ease: 'power3.in' }, 0)
      .to(q('.co__veil'), { opacity: 0, duration: 0.5 }, 0.2);
  }, [closeCheckout, motion, q]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [close]);

  // ---- close the box: lid shut, ribbon tied, seal stamped, tag hung ----
  const pack = () => {
    if (busy.current || !count) return;
    setStage('details');
    if (!motion) {
      gsap.set(q('.cbox__lid'), { rotationX: 0 }); gsap.set(q('.cbox'), { yPercent: 0 }); gsap.set(q('.ribbon-v, .ribbon-h'), { scale: 1 });
      gsap.set(q('.cbox__seal, .ctag'), { autoAlpha: 1, rotation: 0 });
      return;
    }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(q('.cbox__lid'), { rotationX: 0, duration: 0.85, ease: 'power3.inOut' }, 0)
      .to(q('.cbox'), { yPercent: 0, duration: 0.85, ease: 'power3.inOut' }, 0.1)
      .to(q('.cbox__tray'), { scale: 0.975, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' }, 0.85)
      .fromTo(q('.ribbon-v'), { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: 'power2.out' }, 0.95)
      .fromTo(q('.ribbon-h'), { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'power2.out' }, 1.1)
      .fromTo(q('.cbox__seal'), { autoAlpha: 0, scale: 2.4, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.45, ease: 'back.out(2)' }, 1.4)
      .to(q('.cbox'), { y: 6, duration: 0.07, yoyo: true, repeat: 1 }, 1.72)
      .fromTo(q('.ctag'), { autoAlpha: 0, rotation: -40, y: -24 }, { autoAlpha: 1, rotation: 7, y: 0, duration: 1.2, ease: 'elastic.out(1, 0.45)' }, 1.75)
      .from(q('.co__panel > *'), { x: 30, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06 }, 0.3);
  };

  // ---- open it again to change what's inside ----
  const unpack = () => {
    if (busy.current) return;
    setStage('box');
    if (!motion) { gsap.set(q('.cbox__lid'), { rotationX: -168 }); gsap.set(q('.cbox'), { yPercent: 46 }); gsap.set(q('.cbox__seal, .ctag'), { autoAlpha: 0 }); gsap.set(q('.ribbon-v'), { scaleY: 0 }); gsap.set(q('.ribbon-h'), { scaleX: 0 }); return; }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(q('.ctag, .cbox__seal'), { autoAlpha: 0, scale: 0.6, duration: 0.25 }, 0)
      .to(q('.ribbon-h'), { scaleX: 0, duration: 0.25 }, 0.1)
      .to(q('.ribbon-v'), { scaleY: 0, duration: 0.25 }, 0.2)
      .to(q('.cbox__lid'), { rotationX: -168, duration: 0.9, ease: 'power3.inOut' }, 0.35)
      .to(q('.cbox'), { yPercent: 46, duration: 0.9, ease: 'power3.inOut' }, 0.35)
      .from(q('.co__panel > *'), { x: -30, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06 }, 0.3);
  };

  // ---- send: the box is handed over, WhatsApp opens in a new tab ----
  const send = (e) => {
    if (!ready) { e.preventDefault(); setTried(true); const k = missing.slot ? 'slot' : missing.name ? 'name' : 'address'; q(`[data-need="${k}"]`)[0]?.focus(); return; }
    if (!motion) { setStage('sent'); return; }
    busy.current = true;
    gsap.timeline({ onComplete: () => { busy.current = false; setStage('sent'); } })
      .to(q('.ctag'), { rotation: -14, duration: 0.2, ease: 'power2.out' }, 0)
      .to(q('.cbox'), { y: -18, duration: 0.25, ease: 'power2.out' }, 0)
      .to(q('.cbox'), { x: () => innerWidth * 0.7, y: () => -innerHeight * 0.5, rotation: 16, scale: 0.5, duration: 0.85, ease: 'power3.in' }, 0.25)
      .to(q('.co__panel > *'), { opacity: 0, y: -12, duration: 0.3, stagger: 0.03 }, 0.2);
  };
  useLayoutEffect(() => {
    if (stage !== 'sent' || !motion) return;
    gsap.from(q('.co__sent > *'), { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 });
    gsap.from(q('.co__ticket'), { yPercent: 40, rotation: -6, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.6)' });
  }, [stage, motion, q]);

  const startOver = () => { clear(); busy.current = false; close(); };
  const when = you.slot ? whenLabel(day, you.slot) : null;
  const shopName = (OUTLETS.find((o) => o.id === you.outlet) || OUTLETS[0]).name;
  const shown = units.slice(0, over ? cells - 1 : cells);

  return (
    <div className="co-wrap" ref={ref}>
      <div className="co__veil" onClick={close} aria-hidden="true" />
      <div className="co" role="dialog" aria-modal="true" aria-labelledby="co-head" data-stage={stage} data-lenis-prevent>
        <header className="co__top">
          <span className="co__mark">soirette</span>
          <ol className="co__steps" aria-label="Steps">
            <li aria-current={stage === 'box' ? 'step' : undefined}>Your box</li>
            <li aria-current={stage === 'details' ? 'step' : undefined}>When and who</li>
            <li aria-current={stage === 'sent' ? 'step' : undefined}>Sent</li>
          </ol>
          <button className="co__close" type="button" onClick={close} aria-label="Close and keep shopping"><span aria-hidden="true">×</span></button>
        </header>

        <div className="co__body">
          {/* the box on the table */}
          <div className="co__stage" aria-hidden="true">
            {stage === 'sent' ? (
              <div className="co__ticket" key="ticket">
                <span className="co__ticket-mark">soirette</span>
                <span className="co__ticket-for">For {you.name.trim() || 'you'}</span>
                <span className="co__ticket-when">{you.mode === 'delivery' ? 'Delivery' : 'Pickup'}, {when}</span>
                <span className="co__ticket-when">Soirette {shopName}</span>
                <span className="co__ticket-n num">{count} {count === 1 ? 'piece' : 'pieces'} · {rupees(total)}</span>
              </div>
            ) : (
              <div className="cbox" key="box" style={{ "--cols": cols }}>
                <div className="cbox__tray">
                  {Array.from({ length: cells }, (_, i) => {
                    const id = shown[i];
                    const last = over && i === cells - 1;
                    return (
                      <span className="cbox__cell" key={i}>
                        {id ? <span className="cbox__item" key={`${id}-${i}`}><Mini item={byId[id]} /></span> : null}
                        {last ? <span className="cbox__more num">+{over + 1}</span> : null}
                      </span>
                    );
                  })}
                </div>
                <div className="cbox__lid">
                  <div className="cbox__face cbox__face--out">
                    <span className="ribbon-v" /><span className="ribbon-h" />
                    <span className="cbox__seal"><b>Soirette</b><small>Ghatkopar East</small></span>
                  </div>
                  <div className="cbox__face cbox__face--in"><span>soirette</span><small>Pâtisserie, boulangerie, café</small></div>
                </div>
                <span className="ctag">
                  <span className="ctag__hole" />
                  <span className="ctag__for">For {you.name.trim() || '…'}</span>
                  <span className="ctag__when">{when ? `${you.mode === 'delivery' ? 'Delivery' : 'Pickup'}, ${when}` : 'Pick a time'}</span>
                  <span className="ctag__shop">{shopName}</span>
                </span>
              </div>
            )}
          </div>

          {/* the words */}
          <div className="co__panel" key={stage}>
            {stage === 'box' && (
              <>
                <h2 id="co-head" className="co__head">{count ? <>Your box, <span>ready to close.</span></> : <>An empty box, <span>for now.</span></>}</h2>
                {count ? (
                  <ul className="co__list">
                    {lines.map((l) => (
                      <li key={l.item.id}>
                        <Mini item={l.item} className="co__mini" />
                        <span className="co__name">{l.item.name}</span>
                        <Stepper item={l.item} />
                        <span className="co__sum num">{rupees(l.sum)}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="co__help">Everything came out. Add something from the counter or the menu and come back.</p>}
                <p className="co__total"><span>In all, about</span><b className="num">{rupees(total)}</b></p>
                <div className="co__actions">
                  {count ? <Btn onClick={pack}>Close the box</Btn> : null}
                  <button className="link" type="button" onClick={close}>Keep adding</button>
                </div>
              </>
            )}

            {stage === 'details' && (
              <>
                <h2 id="co-head" className="co__head">When, and <span>who's it for?</span></h2>

                <div className="co__seg" role="radiogroup" aria-label="Pickup or delivery" data-on={you.mode}>
                  <span className="co__seg-pill" aria-hidden="true" />
                  {['pickup', 'delivery'].map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={you.mode === m} onClick={() => setDetail('mode', m)}>
                      {m === 'pickup' ? 'Pick up' : 'Delivery'}
                    </button>
                  ))}
                </div>

                <div className="co__outlets" role="radiogroup" aria-label="Which Soirette">
                  {OUTLETS.map((o) => (
                    <button key={o.id} type="button" role="radio" className="outlet" aria-checked={(you.outlet || 'ghatkopar') === o.id} onClick={() => setDetail('outlet', o.id)}>
                      <b>{o.name}</b><small>{o.street}</small>
                    </button>
                  ))}
                </div>

                <fieldset className={`co__when${tried && missing.slot ? ' is-missing' : ''}`}>
                  <legend>{you.mode === 'delivery' ? 'Deliver at' : 'Pick up at'}</legend>
                  <div className="co__chips" role="radiogroup" aria-label="Day">
                    {DAYS.map((d) => (
                      <button key={d.id} type="button" role="radio" className="chip" aria-checked={day === d.id}
                        disabled={d.id === 0 && !today.length}
                        onClick={() => { setDetail('day', d.id); setDetail('slot', null); }}>{d.label}</button>
                    ))}
                    <span className="co__chips-gap" />
                    {PARTS.map((p) => {
                      const any = slots.some((s) => s.m >= p.from && s.m < p.to);
                      return <button key={p.id} type="button" className="chip chip--soft" aria-pressed={shownPart === p.id} disabled={!any} onClick={() => setPart(p.id)}>{p.label}</button>;
                    })}
                  </div>
                  <div className="co__slots" role="radiogroup" aria-label="Time">
                    {partSlots.map((s, i) => (
                      <button key={s.at} type="button" role="radio" className="slot num" aria-checked={you.slot === s.at}
                        data-need={i === 0 ? 'slot' : undefined} onClick={() => setDetail('slot', s.at)}>{timeLabel(s.at)}</button>
                    ))}
                  </div>
                  {tried && missing.slot ? <p className="co__miss">Pick a time and the café will have it ready.</p> : null}
                </fieldset>

                <div className="co__fields">
                  <label className={`co__field${tried && missing.name ? ' is-missing' : ''}`}>
                    <span>Name on the tag</span>
                    <input data-need="name" value={you.name} onChange={(e) => setDetail('name', e.target.value)} placeholder="Riya" autoComplete="given-name" maxLength={40} />
                  </label>
                  {you.mode === 'delivery' ? (
                    <label className={`co__field co__field--wide${tried && missing.address ? ' is-missing' : ''}`}>
                      <span>Deliver to</span>
                      <input data-need="address" value={you.address} onChange={(e) => setDetail('address', e.target.value)} placeholder="Flat, building, road, Ghatkopar" autoComplete="street-address" maxLength={160} />
                    </label>
                  ) : null}
                  <label className="co__field co__field--wide">
                    <span>A note for the kitchen <small>optional</small></span>
                    <input value={you.note} onChange={(e) => setDetail('note', e.target.value)} placeholder="Write Happy Birthday Ma on the box" maxLength={160} />
                  </label>
                </div>
                {you.mode === 'delivery' ? <p className="co__help">The café confirms the delivery charge on WhatsApp.</p> : null}

                <div className="co__actions">
                  <Btn href={ready ? sendHref : undefined} onClick={send}>{`Send ${count} to Soirette on WhatsApp`}</Btn>
                  <button className="link" type="button" onClick={unpack}>Open the box again</button>
                </div>
              </>
            )}

            {stage === 'sent' && (
              <div className="co__sent">
                <h2 id="co-head" className="co__head">Handed over. <span>See you {when}!</span></h2>
                <p className="co__help">Your box is in Soirette's WhatsApp. Press send there if you haven't yet, and they'll reply to confirm{you.mode === 'delivery' ? ' and share the delivery charge' : ''}.</p>
                <div className="co__actions">
                  <Btn href={sendHref}>Open WhatsApp again</Btn>
                  <button className="link" type="button" onClick={startOver}>Start a new box</button>
                  <button className="link" type="button" onClick={close}>Back to the site</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
