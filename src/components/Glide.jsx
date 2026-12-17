import { glideTo } from '../lib/motion.js';

// an in-page link that glides to its section
export default function Glide({ href, children, ...rest }) {
  return <a href={href} onClick={(e) => { if (glideTo(href)) e.preventDefault(); }} {...rest}>{children}</a>;
}
