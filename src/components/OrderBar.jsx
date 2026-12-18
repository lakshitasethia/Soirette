import { useEffect, useState } from 'react';
import Btn from './Btn.jsx';
import { rupees } from '../data/menu.js';
import { useOrder } from '../lib/order.jsx';

// rises once the hero has gone by, and carries the box to WhatsApp
export default function OrderBar() {
  const { count, total, href, summary, openCheckout } = useOrder();
  const [up, setUp] = useState(false);

  useEffect(() => {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setUp(!e.isIntersecting), { threshold: 0.15 });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <aside className={`orderbar${up ? ' is-up' : ''}`} aria-label="Your order">
      <div className="container orderbar__inner">
        <p className="orderbar__count">
          <span>{summary}{count ? <span className="num">, about {rupees(total)}</span> : null}</span>
          <small>{count ? 'Pick a time, then send it on WhatsApp' : 'Add from the counter or the menu, or just say hello'}</small>
        </p>
        {count ? <Btn onClick={() => openCheckout()}>Pack my box</Btn> : <Btn href={href}>Say hello on WhatsApp</Btn>}
      </div>
    </aside>
  );
}
