import { Link } from 'react-router-dom';
import { DZIALY } from '../data/types';
import { FAZY, dataKrotka, dataPl, type Plan } from '../lib/plan';
import { shortName } from '../lib/report';

interface Props {
  plan: Plan;
  /** Uczeń widzi, co robi teraz. Rodzic dodatkowo: jak działa plan i co może zrobić. */
  who: 'uczen' | 'rodzic';
  childName?: string;
}

const DAY = 86400000;
const t = (d: string) => new Date(d + 'T12:00:00').getTime();

export function PlanDoEgzaminu({ plan, who, childName }: Props) {
  const f = FAZY[plan.faza];
  const start = plan.odcinki[0]?.od ?? plan.today;
  const span = Math.max(1, (t(plan.examDate) - t(start)) / DAY);
  const pctOf = (d: string) => Math.min(100, Math.max(0, ((t(d) - t(start)) / DAY / span) * 100));
  const pos = (d: string) => `${pctOf(d)}%`;
  const np = plan.nastepnyProbny;
  const kto = childName || 'Dziecko';

  return (
    <section className="card plan" aria-labelledby="plan-h">
      <div className="plan-head">
        <div>
          {who === 'rodzic' && <div className="label plan-label">Plan do egzaminu</div>}
          <h2 id="plan-h">
            {plan.faza === 'po-egzaminie' ? f.nazwa : `Tydzień ${plan.week} z ${plan.weeksTotal} · ${f.nazwa}`}
          </h2>
        </div>
        <div className="plan-days">
          <strong>{plan.daysLeft}</strong> dni
          <div className="muted">egzamin {dataPl(plan.examDate, false)}</div>
        </div>
      </div>

      {plan.faza !== 'po-egzaminie' && (
        <div className="plan-axis" aria-hidden="true">
          {plan.odcinki.map((o) => (
            <span
              key={o.faza}
              className={`plan-seg seg-${o.faza}${plan.faza === o.faza ? ' now' : ''}`}
              style={{ left: pos(o.od), width: `calc(${pos(o.do)} - ${pos(o.od)})` }}
            />
          ))}
          {plan.probne.map((p) => (
            <span key={p.sheet.id} className={`plan-mock${p.status === 'zrobiony' ? ' done' : ''}`} style={{ left: pos(p.date) }}>
              {/* Tylko daty nienapisanych, wszystkie naraz nachodziłyby na siebie. */}
              {p.status !== 'zrobiony' && <em>{dataKrotka(p.date)}</em>}
            </span>
          ))}
          <span className="plan-today" style={{ left: pos(plan.today) }} />
        </div>
      )}
      {plan.faza !== 'po-egzaminie' && (
        <div className="plan-labels" aria-hidden="true">
          {plan.odcinki.map((o) => (
            <span
              key={o.faza}
              className={plan.faza === o.faza ? 'now' : ''}
              style={{ left: pos(o.od), width: `calc(${pos(o.do)} - ${pos(o.od)})` }}
            >
              {FAZY[o.faza].nazwa}
            </span>
          ))}
        </div>
      )}
      {plan.faza !== 'po-egzaminie' && (
        <div className="plan-legend">
          <span className="plan-legend-mock">egzamin próbny</span>
        </div>
      )}

      <p className="plan-text">{who === 'uczen' ? f.uczen : f.rodzic}</p>

      {plan.focus && (
        <div className="plan-focus">
          <span className="label muted">Dział tygodnia</span>
          <strong>{DZIALY[plan.focus]}</strong>
          <span className="muted">
            {plan.focusPowod === 'slaby'
              ? who === 'uczen' ? 'Warto to podszlifować, więc 2 z 6 zadań dziennie będą z tego działu.' : `${kto} traci tu ostatnio dużo punktów w arkuszach, więc 2 z 6 zadań dziennie są z tego działu.`
              : who === 'uczen' ? '2 z 6 zadań dziennie będą z tego działu. W kolejnym tygodniu następny dział.' : '2 z 6 zadań dziennie są z tego działu. Działy idą po kolei, od tych za najwięcej punktów.'}
          </span>
        </div>
      )}

      {/* Co zrobić dziś, mówi Start. Tu uczeń widzi tylko najbliższy termin (B-29). */}
      {who === 'uczen' && np && plan.faza !== 'po-egzaminie' && (
        <p className="plan-next">
          {np.status === 'dzis' ? <>Dziś egzamin próbny. Zaczniesz go na stronie Start.</> : <>Najbliższy egzamin próbny: <strong>{dataPl(np.date)}</strong>, 125 minut.</>}
        </p>
      )}

      {who === 'rodzic' && plan.polecanyArkusz && plan.polecanyArkusz.powod !== 'trening' && (
        <Link className="btn btn-primary plan-cta" to={`/arkusze/${plan.polecanyArkusz.sheet.id}`}>
          {plan.polecanyArkusz.powod === 'diagnoza' ? 'Arkusz na start' : 'Egzamin próbny'}: {shortName(plan.polecanyArkusz.sheet)}
        </Link>
      )}

      {who === 'rodzic' && plan.probne.length > 0 && (
        <div className="plan-mocks">
          <h3>Egzaminy próbne</h3>
          {np && np.status !== 'dzis' && (
            <p className="muted plan-next">
              Najbliższy: <strong>{dataPl(np.date)}</strong>, 125 minut.{' '}
              Najlepiej rano, w ciszy, bez telefonu, jak na prawdziwym egzaminie.
            </p>
          )}
          <ol className="plan-mock-list">
            {plan.probne.map((p, i) => (
              <li key={p.sheet.id} className={p.status}>
                <span className="plan-mock-no">{i + 1}</span>
                <span className="plan-mock-name">
                  {shortName(p.sheet)}
                  <span className="muted"> · {p.status === 'zrobiony' ? `napisany ${dataPl(p.date, false)}` : dataPl(p.date)}</span>
                </span>
                {p.status === 'zrobiony' && p.wynik ? (
                  <span className="pill badge-ok">{p.wynik.total}/{p.wynik.max} pkt</span>
                ) : p.status === 'dzis' ? (
                  <span className="pill badge-mid">dziś</span>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="muted plan-note">
            Tych arkuszy nie ma w codziennych zadaniach, więc {childName ? `${childName} zobaczy` : 'dziecko zobaczy'} je pierwszy raz na egzaminie próbnym. Termin, który minął, przesuwa się na najbliższą sobotę.
          </p>
        </div>
      )}
    </section>
  );
}
