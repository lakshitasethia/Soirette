import { useOrder } from '../lib/order.jsx';
import { setOrigin } from '../lib/fly.js';

// minus, the count, plus; compact rows show a single Add until something is in the box.
// Adding marks where the item takes off from, for its flight up to the masthead box.
export default function Stepper({ item, compact = false, from }) {
  const { box, step } = useOrder();
  const n = box[item.id] || 0;
  const name = item.name.toLowerCase();
  const add = (e) => { setOrigin((from && from()) || e.currentTarget); step(item.id, 1); };
  if (compact && !n) {
    return <button className="add" type="button" onClick={add} aria-label={`Add ${name}`}><span aria-hidden="true">+</span></button>;
  }
  return (
    <div className={`stepper${compact ? ' stepper--compact' : ''}`} role="group" aria-label={item.name}>
      <button type="button" onClick={() => step(item.id, -1)} disabled={!n} aria-label={`One fewer ${name}`}>&minus;</button>
      <output aria-live="polite">{n}</output>
      <button type="button" onClick={add} disabled={n >= 24} aria-label={`One more ${name}`}>+</button>
    </div>
  );
}
