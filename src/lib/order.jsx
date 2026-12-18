import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { byId, rupees } from '../data/menu.js';
import { HELLO, OUTLETS, wa } from './site.js';

const OrderContext = createContext(null);
const MAX = 24;
const KEEP_BOX = 'soirette-box', KEEP_YOU = 'soirette-you';

const load = (key, fallback) => {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
};
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };

// ---- pickup and delivery times: the café is open 12 noon to 1 am, last order 12:30 am ----
export const PARTS = [
  { id: 'noon', label: 'Afternoon', from: 12 * 60, to: 17 * 60 },
  { id: 'eve', label: 'Evening', from: 17 * 60, to: 21 * 60 },
  { id: 'night', label: 'Late night', from: 21 * 60, to: 24 * 60 + 31 },
];
export const DAYS = [{ id: 0, label: 'Today' }, { id: 1, label: 'Tomorrow' }];

// every half hour the café is open on a given day, from 45 minutes out if it's today
export function slotsFor(day, now = new Date()) {
  const base = new Date(now); base.setHours(0, 0, 0, 0); base.setDate(base.getDate() + day);
  const out = [];
  for (let m = 12 * 60; m <= 24 * 60 + 30; m += 30) {
    const at = new Date(base.getTime() + m * 60000);
    if (at - now >= 45 * 60000) out.push({ m, at: at.getTime() });
  }
  return out;
}
export const timeLabel = (ms) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?m\.?/i, ' $1m').toLowerCase();
export const whenLabel = (day, ms) => `${day === 1 ? 'tomorrow' : 'today'}, ${timeLabel(ms)}`;

function orderText(lines, total, you) {
  const shop = OUTLETS.find((o) => o.id === you.outlet) || OUTLETS[0];
  const how = you.mode === 'delivery' ? `delivery from ${shop.name}` : `pickup at ${shop.name} (${shop.street})`;
  const when = you.slot ? whenLabel(you.day, you.slot) : 'as soon as you can';
  return [
    'Hello Soirette! A new box, please.',
    '',
    ...lines.map((l) => `${l.n} x ${l.item.name}: ${rupees(l.sum)}`),
    `About ${rupees(total)} in all`,
    '',
    `For ${how}, ${when}`,
    `Name: ${you.name.trim()}`,
    ...(you.mode === 'delivery' ? [`Deliver to: ${you.address.trim()}`] : []),
    ...(you.note.trim() ? [`Note: ${you.note.trim()}`] : []),
    '',
    'Packed on the Soirette website',
  ].join('\n');
}

export function OrderProvider({ children }) {
  // units: one entry per piece, in the order they went in, so the masthead box fills in turn.
  // The box and who it's for are kept on this device, so a refresh never empties it.
  const [units, setUnits] = useState(() => load(KEEP_BOX, []).filter((id) => byId[id]));
  const [you, setYou] = useState(() => ({ mode: 'pickup', outlet: 'ghatkopar', name: '', address: '', note: '', ...load(KEEP_YOU, {}), day: 0, slot: null }));
  const [checkout, setCheckout] = useState(null);
  useEffect(() => save(KEEP_BOX, units), [units]);
  useEffect(() => { const { mode, outlet, name, address, note } = you; save(KEEP_YOU, { mode, outlet, name, address, note }); }, [you]);

  const box = useMemo(() => units.reduce((b, id) => ({ ...b, [id]: (b[id] || 0) + 1 }), {}), [units]);
  const step = useCallback((id, by) => setUnits((u) => {
    const have = u.filter((x) => x === id).length;
    if (by > 0) return have >= MAX ? u : [...u, id];
    const at = u.lastIndexOf(id);
    return at < 0 ? u : [...u.slice(0, at), ...u.slice(at + 1)];
  }), []);
  const clear = useCallback(() => setUnits([]), []);
  const setDetail = useCallback((k, v) => setYou((y) => ({ ...y, [k]: v })), []);
  const openCheckout = useCallback((from) => setCheckout({ from: from || null }), []);
  const closeCheckout = useCallback(() => setCheckout(null), []);

  const value = useMemo(() => {
    const lines = Object.entries(box).map(([id, n]) => ({ item: byId[id], n, sum: byId[id].price * n }));
    const count = lines.reduce((t, l) => t + l.n, 0);
    const total = lines.reduce((t, l) => t + l.sum, 0);
    const quick = count
      ? `Hello Soirette, I'd like to order:\n${lines.map((l) => `${l.n} x ${l.item.name} (${rupees(l.sum)})`).join('\n')}\nAbout ${rupees(total)} in all. When can I pick it up?`
      : HELLO;
    return {
      box, units, step, clear, lines, count, total,
      href: wa(quick),
      sendHref: wa(orderText(lines, total, you)),
      you, setDetail, checkout, openCheckout, closeCheckout,
      summary: count ? `${count} ${count === 1 ? 'item' : 'items'} in your box` : 'Your box is empty',
    };
  }, [box, units, step, clear, you, setDetail, checkout, openCheckout, closeCheckout]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export const useOrder = () => useContext(OrderContext);
