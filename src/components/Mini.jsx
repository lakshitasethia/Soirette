import { useId } from 'react';
import { SHAPES, shapeFor } from '../lib/shapes.js';
import { photos } from '../data/photos.js';

// an item made small: its silhouette, filled with its photograph when it has one
export default function Mini({ item, shape, outline = false, className = '' }) {
  const id = useId();
  const s = shape || shapeFor(item);
  const d = SHAPES[s];
  const p = item && item.photo && photos[item.photo];
  if (outline) {
    return <svg className={`mini mini--outline ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
  }
  return (
    <svg className={`mini ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      {p ? (
        <>
          <defs><clipPath id={id}><path d={d} /></clipPath></defs>
          <image href={p.at(960)} x="-6" y="-6" width="36" height="36" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
          <path d={d} className="mini__edge" />
        </>
      ) : <path d={d} className="mini__fill" />}
    </svg>
  );
}
