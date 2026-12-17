import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { byId, rupees } from '../data/menu.js';
import { HELLO, wa } from './site.js';

const OrderContext = createContext(null);
const MAX = 24;

export function OrderProvider({ children }) {
  const [box, setBox] = useState({});

  const step = useCallback((id, by) => setBox((b) => {
    const n = Math.max(0, Math.min(MAX, (b[id] || 0) + by));
    const next = { ...b, [id]: n };
    if (!n) delete next[id];
    return next;
  }), []);
  const clear = useCallback(() => setBox({}), []);

  const value = useMemo(() => {
    const lines = Object.entries(box).map(([id, n]) => ({ item: byId[id], n, sum: byId[id].price * n }));
    const count = lines.reduce((t, l) => t + l.n, 0);
    const total = lines.reduce((t, l) => t + l.sum, 0);
    const text = count
      ? `Hello Soirette, I'd like to order:\n${lines.map((l) => `${l.n} x ${l.item.name} (${rupees(l.sum)})`).join('\n')}\nAbout ${rupees(total)} in all. When can I pick it up?`
      : HELLO;
    return {
      box, step, clear, lines, count, total,
      href: wa(text),
      summary: count ? `${count} ${count === 1 ? 'item' : 'items'} in your box` : 'Your box is empty',
    };
  }, [box, step, clear]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export const useOrder = () => useContext(OrderContext);
