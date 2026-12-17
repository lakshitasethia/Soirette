import { useEffect, useState } from 'react';
import Glide from './Glide.jsx';
import { useOrder } from '../lib/order.jsx';

export default function Mast() {
  const { href } = useOrder();
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('soirette-theme', dark ? 'dark' : 'light'); } catch { /* private mode */ }
  }, [dark]);

  return (
    <header className="mast">
      <nav className="container mast__inner" aria-label="Main">
        <ul className="mast__links mast__links--start">
          <li><Glide href="#counter">The counter</Glide></li>
          <li><Glide href="#menu">Menu</Glide></li>
          <li><Glide href="#reserve">Reserve</Glide></li>
        </ul>
        <Glide className="wordmark" href="#main" aria-label="Soirette, home">Soirette</Glide>
        <ul className="mast__links mast__links--end">
          <li><Glide href="#find">Find us</Glide></li>
          <li><a href={href} target="_blank" rel="noopener">Order</a></li>
          <li>
            <button className="mode" type="button" onClick={() => setDark((d) => !d)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {dark ? 'Light' : 'Dark'}
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
