import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROFILE, PUNKTY_MAX, type Dzien } from '../data/profile';
import { addDays, dayKey, toDate } from '../lib/daty';
import { ZESTAWY_W_TYGODNIU } from '../lib/z8';

const CO: Record<Exclude<Dzien, null>, string> = { zestaw: 'zestaw dzienny', arkusz: 'pełny arkusz' };

/** Panel rodzica w pigułce, z przełącznikiem Tomek / Ola (B-42). Pełny panel jest pod /przyklad. */
export function PanelDemo() {
  const [i, setI] = useState(0);
  const p = PROFILE[i];
  const ostatni = p.wyniki[p.wyniki.length - 1];
  const zestawy = p.dni.filter((d) => d === 'zestaw').length;
  const plan = zestawy >= ZESTAWY_W_TYGODNIU;
  const dzis = dayKey();

  return (
    <div className="panel-demo">
      <div className="przelacznik" role="group" aria-label="Przykładowy uczeń">
        {PROFILE.map((x, n) => (
          <button key={x.kid} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.imie}</button>
        ))}
      </div>
      <div className="panel-siatka" aria-live="polite">
        <div className="card dark panel-wynik">
          <h3>{p.imie} — {p.cel}</h3>
          <p className="panel-opis">{p.opis}</p>
          <p className="panel-punkty">
            <strong>{ostatni}<small> / {PUNKTY_MAX} pkt</small></strong>
            <span>w ostatnim arkuszu, <b>+{ostatni - p.wyniki[0]} pkt</b> od pierwszego</span>
          </p>
          <ol className="wykres30" data-max={`${PUNKTY_MAX} pkt`} aria-label={`Wyniki trzech arkuszy, na ${PUNKTY_MAX} punktów`}>
            {p.wyniki.map((w, n) => (
              <li key={n}>
                <span className="slup"><i style={{ height: `${(w / PUNKTY_MAX) * 100}%` }}><b>{w}</b></i></span>
                {n + 1}. arkusz
              </li>
            ))}
          </ol>
        </div>
        <div className="card panel-regularnosc">
          <h3>Czy uczy się regularnie?</h3>
          <p className="panel-punkty">
            <strong><span className="sr-only">{zestawy} z {ZESTAWY_W_TYGODNIU}</span><span aria-hidden="true">{zestawy}<small>/{ZESTAWY_W_TYGODNIU}</small></span></strong>
            <span>zestawów w ostatnich 7 dniach. <b>{plan ? 'Plan wykonany.' : 'Plan jeszcze niewykonany.'}</b></span>
          </p>
          <div className="daily-dots" aria-hidden="true">{Array.from({ length: ZESTAWY_W_TYGODNIU }, (_, n) => <span key={n} className={n < zestawy ? 'ok' : ''} />)}</div>
          <ul className="dni7 dni7-rodzaje">
            {p.dni.map((d, n) => {
              const data = toDate(addDays(dzis, n - p.dni.length + 1));
              return (
                <li key={n} className={d ?? ''}>
                  <i aria-hidden="true" />
                  <span aria-hidden="true">{data.toLocaleDateString('pl-PL', { weekday: 'short' }).replace('.', '')}</span>
                  <span className="sr-only">{data.toLocaleDateString('pl-PL', { weekday: 'long' })}: {d ? CO[d] : 'bez nauki'}</span>
                </li>
              );
            })}
          </ul>
          <p className="legenda" aria-hidden="true"><span className="zestaw">{CO.zestaw}</span><span className="arkusz">{CO.arkusz}</span></p>
        </div>
        <div className="card">
          <h3>Gdzie traci punkty i jak pomóc?</h3>
          <p><strong>Najwięcej: {p.dzial}.</strong> W 3 arkuszach uciekło tu {p.stracone} pkt.</p>
          <div className="jak-pomoc">
            <strong>Wskazówka dla rodzica</strong>
            <p>Poproś o wytłumaczenie Ci na głos zadania {p.zadanie} z arkusza {p.arkusz}. Nie musisz znać rozwiązania.</p>
          </div>
          <Link className="btn btn-ghost" to={`/przyklad?u=${p.kid}`}>Zobacz pełny panel {p.dopelniacz} →</Link>
        </div>
      </div>
      <p className="muted panel-info">Ola i Tomek to przykładowi uczniowie. Prezentowane wyniki mają charakter demonstracyjny.</p>
    </div>
  );
}
