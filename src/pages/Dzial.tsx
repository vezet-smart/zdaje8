import { Link, useParams } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { IkonaDzialu } from '../components/IkonaDzialu';
import { DZIALY, DZIAL_OPIS, OBSZARY, type Dzial as DzialId } from '../data/types';
import { buildMapa, etykietaStatusu, STATUS_LABEL } from '../lib/mapa';
import { currentPlan, todaySet, zestawUrl } from '../lib/practice';
import { dayKey, store } from '../lib/store';
import { stanTematow, zestawZTematu, type TematStan } from '../lib/tematy';

const opisStanu = (s: TematStan) => (s.tried === 0 ? STATUS_LABEL.niesprawdzony : `${s.ok} z ${s.tried} dobrze`);

/** /dzial: wybór działu. /dzial/:id: tematy w dziale, jeden polecany (B-28). */
export default function Dzial() {
  const { id } = useParams();
  const log = store.getTaskLog();
  const dzial = id && id in DZIALY ? (id as DzialId) : undefined;

  if (!dzial) {
    const mapa = buildMapa(log);
    const focus = currentPlan().focus;
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '24px 16px 60px' }}>
          <h1 style={{ fontSize: 30, marginBottom: 16 }}>Co chcesz poćwiczyć?</h1>
          <ul className="tematy" aria-label="Działy">
            {OBSZARY.flatMap((o) => o.dzialy).map((d) => (
              <li key={d}>
                <Link className={`card wiersz temat${d === focus ? ' polecany' : ''}`} to={`/dzial/${d}`}>
                  <span className="dzial-wiersz">
                    <IkonaDzialu dzial={d} />
                    <span>
                      {d === focus && <span className="temat-znak">Dział tygodnia</span>}
                      <strong>{DZIALY[d]}</strong>
                      <span className="muted">{etykietaStatusu(mapa[d].status, mapa[d].tried)}</span>
                    </span>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </main>
      </>
    );
  }

  const today = dayKey();
  const set = todaySet();
  const pomin = set.keys.filter((k) => set.done[k] === undefined);
  const tematy = stanTematow(dzial, log);
  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '16px 16px 60px' }}>
        <Link className="start-link" to="/dzial">← Wszystkie działy</Link>
        <h1 style={{ fontSize: 30, marginTop: 4 }}>{DZIALY[dzial]}</h1>
        <p className="muted" style={{ margin: '8px 0 16px', lineHeight: 1.5 }}>
          Wybierz temat. Dostaniesz do 5 zadań, bez zegara.
        </p>
        <ul className="tematy" aria-label={`Tematy: ${DZIAL_OPIS[dzial]}`}>
          {tematy.map((s) => {
            const keys = zestawZTematu(dzial, s.temat.id, log, today, pomin);
            return (
              <li key={s.temat.id}>
                <Link className={`card wiersz temat${s.polecany ? ' polecany' : ''}`} to={`${zestawUrl(keys)}&dzial=${dzial}&temat=${s.temat.id}`}>
                  <span>
                    {s.polecany && <span className="temat-znak">{s.tried > s.ok ? 'Zacznij tutaj: tu są błędy do poprawy' : 'Zacznij tutaj'}</span>}
                    <strong>{s.temat.nazwa}</strong>
                    <span className="muted">{opisStanu(s)}</span>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
