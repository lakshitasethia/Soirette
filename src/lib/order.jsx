import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { byId, rupees } from '../data/menu.js';
import { HELLO, wa } from './site.js';

const OrderContext = createContext(null);
const MAX = 24;

export function OrderProvider({ children }) {
  // units: one entry per piece, in the order they went in, so the masthead box fills in turn
  const [units, setUnits] = useState([]);
  const box = useMemo(() => units.reduce((b, id) => ({ ...b, [id]: (b[id] || 0) + 1 }), {}), [units]);

  const step = useCallback((id, by) => setUnits((u) => {
    const have = u.filter((x) => x === id).length;
    if (by > 0) return have >= MAX ? u : [...u, id];
    const at = u.lastIndexOf(id);
    return at < 0 ? u : [...u.slice(0, at), ...u.slice(at + 1)];
  }), []);
  const clear = useCallback(() => setUnits([]), []);

  const value = useMemo(() => {
    const lines = Object.entries(box).map(([id, n]) => ({ item: byId[id], n, sum: byId[id].price * n }));
    const count = lines.reduce((t, l) => t + l.n, 0);
    const total = lines.reduce((t, l) => t + l.sum, 0);
    const text = count
      ? `Hello Soirette, I'd like to order:\n${lines.map((l) => `${l.n} x ${l.item.name} (${rupees(l.sum)})`).join('\n')}\nAbout ${rupees(total)} in all. When can I pick it up?`
      : HELLO;
    return {
      box, units, step, clear, lines, count, total,
      href: wa(text),
      summary: count ? `${count} ${count === 1 ? 'item' : 'items'} in your box` : 'Your box is empty',
    };
  }, [box, units, step, clear]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export const useOrder = () => useContext(OrderContext);
