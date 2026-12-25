import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { EVENTS, CATEGORIES } from '../data/timeline.js';
import '../styles/timeline.css';

const CAT_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

export default function Timeline() {
  const [cat, setCat] = useState('all');
  const { hash } = useLocation();

  const events = useMemo(() => (cat === 'all' ? EVENTS : EVENTS.filter((e) => e.cat === cat)), [cat]);

  // Arriving from "See it on the stick": scroll to that year once the list is drawn.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.add('is-flash');
      const t = setTimeout(() => el.classList.remove('is-flash'), 1600);
      return () => clearTimeout(t);
    }
  }, [hash]);

  let lastDecade = null;

  return (
    <div className="tl">
      <header className="section tl__head">
        <span className="tape">The stick</span>
        <h1>Down the shaft</h1>
        <p className="lede">
          Hockey history, knob to blade. The top of the stick is 1875. The blade is now. Tape marks every new decade.
        </p>
        <div className="chips" role="group" aria-label="Filter the timeline">
          <button className="chip" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
            Everything
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </header>

      <ol className="tl__list">
        <li className="tl__knob" aria-hidden="true" />
        {events.map((e) => {
          const decade = Math.floor(e.year / 10) * 10;
          const newDecade = decade !== lastDecade;
          lastDecade = decade;
          return (
            <li key={`${e.year}-${e.title}`} id={`y${e.year}`} className={`tl__item tl__item--${e.cat}`}>
              {newDecade && (
                <span className="tl__tape" aria-hidden="true">
                  {decade}s
                </span>
              )}
              <div className="tl__card">
                <div className="tl__meta">
                  <span className="tl__year num">{e.year}</span>
                  <span className="tl__cat">{CAT_LABEL[e.cat]}</span>
                </div>
                <h2 className="tl__title">{e.title}</h2>
                {e.date && <p className="tl__date">{e.date}</p>}
                <p className="tl__body">{e.body}</p>
                {e.place && (
                  <Link className="tl__place" to={`/map?story=${e.place}`}>
                    Find it on the map
                  </Link>
                )}
              </div>
            </li>
          );
        })}
        <li className="tl__blade" aria-hidden="true">
          <svg viewBox="0 0 220 90" preserveAspectRatio="xMinYMin meet">
            <path d="M14 0 V48 C14 70 30 82 58 82 H206 C214 82 218 76 214 70 L204 58 H66 C52 58 46 52 46 40 V0 Z" fill="#121417" />
            <path d="M70 66 H200" stroke="#efe6cf" strokeWidth="10" strokeDasharray="6 3" />
          </svg>
          <span className="tl__now">Now</span>
        </li>
      </ol>
    </div>
  );
}
