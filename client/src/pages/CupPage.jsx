import { useEffect, useMemo, useRef, useState } from 'react';
import { CUP_SECTIONS, CUP_WINNERS, sectionForYear, titlesByTeam } from '../data/cup.js';
import { CupScene, webglAvailable } from '../lib/cupScene.js';
import '../styles/cup.css';

const FIRST = CUP_WINNERS[0].year;
const LAST = CUP_WINNERS[CUP_WINNERS.length - 1].year;

export default function CupPage() {
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const [section, setSection] = useState(null);
  const [year, setYear] = useState('');
  const [noGL] = useState(() => !webglAvailable());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (noGL || !stageRef.current) return;
    let scene;
    let cancelled = false;
    // Wait for the web fonts so the engraving uses them, not a fallback.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      scene = new CupScene(stageRef.current, { onSelect: (id) => setSection(id) });
      sceneRef.current = scene;
      setReady(true);
    });
    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [noGL]);

  useEffect(() => {
    if (!sceneRef.current) return;
    if (section) sceneRef.current.select(section);
  }, [section, ready]);

  const yearNum = Number(year);
  const yearHit = year.length === 4 ? CUP_WINNERS.find((w) => w.year === yearNum) : null;
  useEffect(() => {
    if (yearHit) setSection(sectionForYear(yearHit.year)?.id ?? null);
  }, [yearHit]);

  const current = CUP_SECTIONS.find((s) => s.id === section);
  const seasons = useMemo(
    () => (current ? CUP_WINNERS.filter((w) => w.year >= current.from && w.year <= current.to) : []),
    [current],
  );
  const top = titlesByTeam().slice(0, 3);

  return (
    <div className="cup">
      <section className="cup__stage-wrap">
        <div className="cup__intro">
          <span className="tape tape--ink">The Cup</span>
          <h1 className="cup__title">Lord Stanley&rsquo;s mug</h1>
          <p className="cup__lede">
            Every NHL champion since 1918, cut into the silver. Drag to turn it. Tap a ring or a barrel band to read who
            is on it.
          </p>
        </div>
        <div className="cup__stage" ref={stageRef}>
          {noGL && (
            <p className="cup__nogl">
              Your browser can&rsquo;t draw 3D right now, so here&rsquo;s the list instead. Every band is below.
            </p>
          )}
          {!noGL && !ready && <p className="cup__nogl">Polishing the silver…</p>}
        </div>
        {!noGL && (
          <div className="cup__stage-actions">
            <button className="btn btn--ghost cup__reset" onClick={() => { setSection(null); setYear(''); sceneRef.current?.resetView(); }}>
              Reset view
            </button>
          </div>
        )}
      </section>

      <section className="section cup__panel">
        <label className="cup__lookup">
          <span className="eyebrow">Who won in…</span>
          <input
            type="number"
            inputMode="numeric"
            min={FIRST}
            max={LAST}
            placeholder={String(LAST)}
            value={year}
            onChange={(e) => setYear(e.target.value.slice(0, 4))}
          />
        </label>
        {year.length === 4 && (
          <p className="cup__answer">
            {yearHit ? (
              yearHit.winner ? (
                <>
                  <strong>{yearHit.winner}</strong> lifted it in {yearHit.year}.{yearHit.note ? ` ${yearHit.note}.` : ''}
                </>
              ) : (
                <>No champion in {yearHit.year}. {yearHit.note}.</>
              )
            ) : (
              <>We cover the NHL era, {FIRST} to {LAST}.</>
            )}
          </p>
        )}

        <div className="chips" role="group" aria-label="Parts of the Cup">
          {CUP_SECTIONS.map((s) => (
            <button key={s.id} className="chip" aria-pressed={section === s.id} onClick={() => setSection(s.id)}>
              {s.label.replace('Barrel band', 'Band')}
            </button>
          ))}
        </div>

        {current ? (
          <div className="engraving">
            <h2 className="engraving__title">
              {current.label} <span>{current.from}–{Math.min(current.to, LAST)}</span>
            </h2>
            <ol className="engraving__list">
              {seasons.map((w) => (
                <li key={w.year} className={`${!w.winner ? 'is-empty' : ''} ${yearHit?.year === w.year ? 'is-hit' : ''}`}>
                  <span className="num">{w.year}</span>
                  <span className="engraving__team">{w.winner || 'No champion'}</span>
                  {w.note && <span className="engraving__note">{w.note}</span>}
                </li>
              ))}
              {current.to > LAST && (
                <li className="is-blank">
                  <span className="num">{LAST + 1}+</span>
                  <span className="engraving__team">Still blank. Waiting.</span>
                </li>
              )}
            </ol>
          </div>
        ) : (
          <div className="cup__facts">
            <div className="board" style={{ '--kick-color': 'var(--red)' }}>
              <span className="eyebrow">Cut in silver</span>
              <p>
                The real Cup stands 89.5 cm tall and weighs about 15.5 kg. When the barrel fills up, the oldest band is
                taken off and sent to the Hockey Hall of Fame in Toronto, so the names keep moving.
              </p>
            </div>
            <div className="board" style={{ '--kick-color': 'var(--blue)' }}>
              <span className="eyebrow">Most titles, NHL era</span>
              <ol className="cup__top">
                {top.map(([team, n]) => (
                  <li key={team}>
                    <span>{team}</span> <span className="num">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
