import { Link } from 'react-router-dom';
import { DZIAL_OPIS, OBSZARY } from '../data/types';
import { etykietaStatusu, type DzialStan } from '../lib/mapa';
import type { Dzial } from '../data/types';
import { IkonaDzialu } from './IkonaDzialu';
import { useDemo } from './Tryb';

interface Props {
  mapa: Record<Dzial, DzialStan>;
  /** Uczeń widzi przycisk ćwiczenia, rodzic: co konkretnie nie idzie. */
  who: 'uczen' | 'rodzic';
  childName?: string;
  /** Dział tygodnia z planu: podświetlony na mapie ucznia. */
  focus?: Dzial;
}

export function MapaDzialow({ mapa, who, childName, focus }: Props) {
  const demo = useDemo();
  const all = Object.values(mapa);
  const done = all.filter((d) => d.status === 'opanowany').length;
  const tried = all.some((d) => d.tried > 0);
  return (
    <section className="card mapa" aria-labelledby="mapa-h">
      <div className="mapa-head">
        <h2 id="mapa-h" className={who === 'uczen' ? 'sr-only' : undefined}>Mapa działów</h2>
        <span className="muted">{tried ? `Opanowane: ${done} z ${all.length}` : 'Jeszcze bez wyników'}</span>
      </div>
      {who === 'rodzic' && (
        <p className="muted mapa-note">
          Pasek pokazuje ostatnią próbę każdego zadania: z arkuszy, „Dzisiejszych 20 minut” i ćwiczeń. „Opanowany” to co najmniej 10 zadań i 85% dobrych odpowiedzi ze wszystkich prób.
          {childName ? ` Tę samą mapę widzi ${childName}.` : ' Tę samą mapę widzi dziecko.'}
        </p>
      )}
      {OBSZARY.map((o) => (
        <div key={o.id} className="mapa-obszar">
          <div className="label muted">{o.nazwa}</div>
          <div className="mapa-grid">
            {o.dzialy.map((d) => {
              const s = mapa[d];
              return (
                <div key={d} className={`kafel st-${s.status}${focus === d ? ' tygodnia' : ''}`}>
                  {focus === d && <span className="kafel-tydzien">Dział tygodnia</span>}
                  <div className="kafel-naglowek">
                    <IkonaDzialu dzial={d} />
                    <div className="kafel-nazwa">
                      <strong>{s.label}</strong>
                      <span className="kafel-status">{etykietaStatusu(s.status, s.tried)}</span>
                    </div>
                  </div>
                  <div className="kafel-opis">{DZIAL_OPIS[d]}</div>
                  {s.tried > 0 && (
                    <>
                      <div className="bar kafel-bar" aria-hidden="true"><span style={{ width: `${(s.ok / s.tried) * 100}%` }} /></div>
                      <div className="kafel-liczby">{s.ok} z {s.tried} zadań dobrze{s.poPowtorkach ? ', część dopiero w powtórce' : ''}</div>
                    </>
                  )}
                  {who === 'rodzic' && s.weakSkills.length > 0 && (
                    <ul className="kafel-skills">
                      {s.weakSkills.map((k) => <li key={k}>{k}</li>)}
                    </ul>
                  )}
                  {who === 'uczen' && !demo && (
                    <Link className="kafel-go" to={`/dzial/${d}`} aria-label={`${s.label}: wybierz temat`}>Wybierz temat →</Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
