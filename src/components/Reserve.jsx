import { useRef, useState } from 'react';
import Btn from './Btn.jsx';
import Photo from './Photo.jsx';
import { gsap, useGSAP, SplitText, MQ } from '../lib/motion.js';
import { wa } from '../lib/site.js';

const GUESTS = ['2', '3', '4', '5 or more'];

export default function Reserve() {
  const ref = useRef(null);
  const form = useRef(null);
  const [help, setHelp] = useState('');
  const [bad, setBad] = useState({});
  const today = new Date().toISOString().slice(0, 10);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ, ({ conditions: { motion } }) => {
      if (!motion) return;
      const split = SplitText.create(ref.current.querySelector('h2'), { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 75%' } });
      // the espresso drifts inside its frame
      gsap.fromTo(ref.current.querySelector('.reserve__photo img'), { yPercent: -7, scale: 1.14 }, { yPercent: 7, scale: 1.14, ease: 'none', scrollTrigger: { trigger: ref.current.querySelector('.reserve__photo'), start: 'top bottom', end: 'bottom top', scrub: true } });
      return () => split.revert();
    });
  }, { scope: ref });

  const submit = (e) => {
    e.preventDefault();
    const fields = [...form.current.querySelectorAll('input[required]')];
    const invalid = Object.fromEntries(fields.map((f) => [f.name, !f.checkValidity()]));
    setBad(invalid);
    const first = fields.find((f) => invalid[f.name]);
    if (first) {
      setHelp(`Add the ${first.labels[0].textContent.toLowerCase()} so the café knows when to expect you.`);
      first.focus();
      return;
    }
    const d = new FormData(form.current);
    const when = new Date(`${d.get('day')}T${d.get('time')}`).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
    window.open(wa(`Hello Soirette, could you keep a table for ${d.get('guests')} on ${when}? Name: ${String(d.get('name')).trim()}.`), '_blank', 'noopener');
    setHelp('Your message is open in WhatsApp. Send it there to ask for the table.');
  };

  const field = (name) => ({ name, id: `r-${name}`, required: true, 'aria-invalid': bad[name] || undefined, 'aria-describedby': bad[name] ? 'reserve-help' : undefined });

  return (
    <section className="reserve" id="reserve" aria-labelledby="reserve-head" ref={ref}>
      <div className="container reserve__grid">
        <Photo name="espresso" className="reserve__photo" sizes="(min-width: 60rem) 40vw, 100vw" data-alt="Soirette's café tables or the coffee machine at work" />
        <div className="reserve__text">
          <h2 id="reserve-head">Keep a table for coffee</h2>
          <p className="lead">Open from 12 noon to 1 am. Pick a day and a time, and your WhatsApp message is written for you</p>
          <form className="form" ref={form} onSubmit={submit} noValidate>
            <fieldset className="seg form__full">
              <legend>Guests</legend>
              {GUESTS.map((g, i) => (
                <span key={g}>
                  <input type="radio" name="guests" id={`g${i}`} value={g} defaultChecked={i === 0} /><label htmlFor={`g${i}`}>{g}</label>
                </span>
              ))}
            </fieldset>
            <div className="field"><label htmlFor="r-day">Day</label><input type="date" min={today} {...field('day')} /></div>
            <div className="field"><label htmlFor="r-time">Time</label><input type="time" {...field('time')} /></div>
            <div className="field form__full"><label htmlFor="r-name">Your name</label><input type="text" autoComplete="name" {...field('name')} /></div>
            <div className="form__send form__full">
              <Btn type="submit">Reserve on WhatsApp</Btn>
              <p className="form__help" id="reserve-help" aria-live="polite">{help}</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
