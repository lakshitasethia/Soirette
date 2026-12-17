import Btn from './Btn.jsx';
import BoxFigure from './BoxFigure.jsx';
import Glide from './Glide.jsx';
import { rupees } from '../data/menu.js';
import { useOrder } from '../lib/order.jsx';

// your box: the drawing, and the order as the café will read it
export default function Box() {
  const { lines, count, total, href, summary, clear } = useOrder();
  return (
    <section className="box" id="box" aria-labelledby="box-head">
      <div className="container box__grid">
        <div className="box__figure"><BoxFigure count={count} /></div>
        <div className="box__send">
          <h2 className="box__count" id="box-head" role="status">{summary}</h2>
          {count ? (
            <>
              <ul className="slip">
                {lines.map((l) => (
                  <li key={l.item.id}><span className="num">{l.n}</span><span>{l.item.name}</span><span className="num">{rupees(l.sum)}</span></li>
                ))}
                <li className="slip__total"><span /><span>In all, about</span><span className="num">{rupees(total)}</span></li>
              </ul>
              <div className="box__actions">
                <Btn href={href}>{`Send ${count} on WhatsApp`}</Btn>
                <button className="link" type="button" onClick={clear}>Empty the box</button>
              </div>
            </>
          ) : (
            <>
              <p className="box__help">Add from the counter or the <Glide href="#menu">menu</Glide>, or just say hello</p>
              <div className="box__actions"><Btn href={href}>Send on WhatsApp</Btn></div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
