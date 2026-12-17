import { useOrder } from '../lib/order.jsx';

// minus, the count, plus; compact rows show a single Add until something is in the box
export default function Stepper({ item, compact = false }) {
  const { box, step } = useOrder();
  const n = box[item.id] || 0;
  const name = item.name.toLowerCase();
  if (compact && !n) {
    return (
      <button className="add" type="button" onClick={() => step(item.id, 1)} aria-label={`Add ${name}`}>Add</button>
    );
  }
  return (
    <div className={`stepper${compact ? ' stepper--compact' : ''}`} role="group" aria-label={item.name}>
      <button type="button" onClick={() => step(item.id, -1)} disabled={!n} aria-label={`One fewer ${name}`}>&minus;</button>
      <output aria-live="polite">{n}</output>
      <button type="button" onClick={() => step(item.id, 1)} disabled={n >= 24} aria-label={`One more ${name}`}>+</button>
    </div>
  );
}
