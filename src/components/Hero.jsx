import { useRef } from 'react';
import Btn from './Btn.jsx';
import Glide from './Glide.jsx';
import Photo from './Photo.jsx';
import { gsap, useGSAP, SplitText, MQ, mastH } from '../lib/motion.js';
import { useOrder } from '../lib/order.jsx';

export default function Hero() {
  const ref = useRef(null);
  const { href } = useOrder();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion, desk } }) => {
      if (!motion) return;
      const root = ref.current;
      const text = root.querySelector('.hero__text');
      const gutter = () => parseFloat(getComputedStyle(text).paddingLeft) || 64;
      const photo = root.querySelector('.hero__photo'), img = photo.querySelector('img');

      // the hero arrives: lines rise out of their masks, the photograph opens upward
      const split = SplitText.create(root.querySelector('h1'), { type: 'lines', mask: 'lines' });
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      intro.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.15)
        .from([root.querySelector('.lead'), root.querySelector('.hero__actions')], { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.55);

      if (desk) {
        const g = gutter();
        intro.fromTo(photo, { clipPath: `inset(93vh ${g}px 7vh 52%)` }, { clipPath: `inset(7vh ${g}px 7vh 52%)`, duration: 1.4, ease: 'expo.out' }, 0)
          .fromTo(img, { scale: 1.35 }, { scale: 1.12, duration: 1.8, ease: 'expo.out' }, 0);
        // scrolling opens the croissant to the full screen, and the words step aside
        gsap.timeline({ scrollTrigger: { trigger: root.querySelector('.hero__stage'), start: () => `top ${mastH()}`, end: '+=90%', pin: true, scrub: 1, invalidateOnRefresh: true } })
          .fromTo(photo, { clipPath: () => `inset(7vh ${gutter()}px 7vh 52%)` }, { clipPath: 'inset(0vh 0px 0vh 0%)', ease: 'none', immediateRender: false }, 0)
          .fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', immediateRender: false }, 0)
          .to(text, { y: -90, opacity: 0, ease: 'none', duration: 0.55 }, 0);
      } else {
        intro.from(photo, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.out' }, 0);
      }
      return () => split.revert();
    });
  }, { scope: ref });

  return (
    <section className="hero" aria-labelledby="hero-head" ref={ref}>
      <div className="hero__stage">
        <Photo name="croissant" className="hero__photo" sizes="100vw" eager data-alt="Soirette's own counter or a tray of the day's croissants, in warm light" />
        <div className="container hero__text">
          <h1 id="hero-head">French pastry on Tilak Road</h1>
          <p className="lead">Patisserie, boulangerie and café near Khau Galli, Ghatkopar East</p>
          <div className="hero__actions">
            <Btn href={href}>Order on WhatsApp</Btn>
            <Glide className="link" href="#menu">See the whole menu</Glide>
          </div>
        </div>
      </div>
    </section>
  );
}
