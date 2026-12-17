import { photos, srcset } from '../data/photos.js';

// a photograph slot: the café's own picture replaces the stand-in, the frame and crop stay
export default function Photo({ name, sizes = '50vw', className = '', eager = false, decorative = false, ...rest }) {
  const p = photos[name];
  if (!p) return null;
  return (
    <figure className={className} data-slot={name} {...rest}>
      <img
        src={p.at(1280)} srcSet={srcset(p)} sizes={sizes} width={p.w} height={p.h}
        alt={decorative ? '' : p.alt} style={p.pos ? { objectPosition: p.pos } : undefined}
        loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
      />
    </figure>
  );
}
