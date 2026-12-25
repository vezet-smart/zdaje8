import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TopbarUcznia } from '../components/Brand';
import { useAdres, useDemo } from '../components/Tryb';
import { MapaDzialow } from '../components/MapaDzialow';
import { ListaOdznak } from '../components/Odznaki';
import { PlanDoEgzaminu } from '../components/PlanDoEgzaminu';
import { KiedyWroca, SzczegolyZadan } from '../components/SheetReportView';
import { TrendChart } from '../components/TrendChart';
import { SHEETS, getSheet } from '../data/sheets';
import { keyOf } from '../lib/daily';
import { buildMapa } from '../lib/mapa';
import { dotychczasowaNauka, opisNauki } from '../lib/nauka';
import { slabeDzialy, type NajslabszyDzial } from '../lib/najslabszy';
import { ODZNAKI, dopiszOdznaki, mojeOdznaki } from '../lib/odznaki';
import { currentPlan, zestawUrl } from '../lib/practice';
import { DZIAL_TIPS, buildReport, podobne, shortName } from '../lib/report';
import { store } from '../lib/store';
import { opisWynikow } from '../lib/wynikiOpis';

/** Pierwsze zdanie rady do działu: jedna rzecz do zapamiętania. */
const krotkaRada = (d: NajslabszyDzial) => DZIAL_TIPS[d.dzial].split(/(?<=[.?!])\s/)[0];

function Wiersz({ tytul, children }: { tytul: string; children: ReactNode }) {
  return (
    <details>
      <summary>{tytul}</summary>
      <div className="tresc">{children}</div>
    </details>
  );
}

/**
 * Postępy ucznia odpowiadają na pytanie „czy idzie mi lepiej” (B-29): wynik i zmiana, potem jeden dział do odzyskania.
 * Co zrobić dziś, mówi Start, więc przy danych nie ma tu czerwonego przycisku. Reszta jest zwinięta.
 */
export default function Postepy() {
  const demo = useDemo(); // bez linków do ćwiczeń: w demo jest jeden zestaw
  const doEkranu = useAdres();
  useEffect(() => { dopiszOdznaki(); }, []);
  const odznaki = mojeOdznaki();
  const wyniki = store.getWyniki();
  const plan = currentPlan();
  const log = store.getTaskLog();
  const last = wyniki[0];
  const sheet = last && getSheet(last.sheetId);
  const nazwa = last && (sheet ? shortName(sheet) : last.sheetName);
  const opis = opisWynikow(wyniki);
  const nauka = dotychczasowaNauka();
  const report = sheet && last.answers ? buildReport(sheet, last.answers, SHEETS) : undefined;
  // Ta sama lista, z której korzysta plan, zestaw dzienny i panel rodzica.
  const [slaby, ...kolejne] = slabeDzialy(wyniki, log);
  const nastepne = kolejne.slice(0, 2);
  const cwicz = (d: NajslabszyDzial) => podobne(SHEETS, last.sheetId, d.dzial, d.skills);
  const adres = (d: NajslabszyDzial) => zestawUrl(cwicz(d).map((p) => keyOf(p.sheetId, p.number)));

  return (
    <>
      <TopbarUcznia />
      <main className="narrow postepy" style={{ padding: '24px 16px 60px' }}>
        <h1 style={{ fontSize: 30 }}>Postępy</h1>

        {opis ? (
          <section className="card">
            <h2>{opis.tytul}</h2>
            {wyniki.length === 1 ? (
              <p>To Twój punkt startu: {nazwa}. Po kolejnym arkuszu zobaczysz tu zmianę.</p>
            ) : (
              <>
                <p>Ostatni arkusz, {nazwa}: <strong>{last.total} z {last.max} pkt</strong></p>
                <div className="trend">
                  <TrendChart attempts={wyniki} examDate={store.getProfile().examDate} nameOf={(id, fb) => { const s = getSheet(id); return s ? shortName(s) : fb; }} />
                </div>
              </>
            )}
          </section>
        ) : nauka.zadania > 0 ? (
          <section className="card">
            <h2>Za Tobą {opisNauki(nauka)}</h2>
            <p>Wynik w punktach pojawi się tu po pierwszym ocenionym arkuszu, najlepiej w weekend.</p>
          </section>
        ) : (
          <section className="card">
            <h2>Tu zobaczysz, jak rosną Twoje wyniki</h2>
            <p>Zacznij od krótkiego zestawu zadań. Wynik pojawi się tu po pierwszym ocenionym arkuszu.</p>
            <Link className="btn btn-primary" to={doEkranu('/dzis')}>Dzisiejsze 20 minut</Link>
          </section>
        )}

        {slaby && (
          <section className="card" data-dzial={slaby.dzial}>
            <h2>Najwięcej odzyskasz tutaj: {slaby.label.toLowerCase()}</h2>
            <p><strong>{slaby.stracone} pkt do odzyskania</strong> {slaby.arkusze === 1 ? 'z ostatniego arkusza' : `z ${slaby.arkusze} ostatnich arkuszy`}</p>
            <p>{krotkaRada(slaby)}</p>
            {!demo && <Link className="btn btn-ghost" to={adres(slaby)}>Ćwicz teraz: {cwicz(slaby).length} podobnych zadań</Link>}
          </section>
        )}

        <div className="card zwin">
          {nastepne.length > 0 && (
            <Wiersz tytul="Następne działy">
              <ul className="nastepne">
                {nastepne.map((d) => (
                  <li key={d.dzial}>
                    <strong>{d.label}</strong> <span className="muted">· {d.stracone} pkt do odzyskania</span>
                    <p>{krotkaRada(d)}</p>
                    {!demo && <Link to={adres(d)} aria-label={`Ćwicz: ${d.label}`}>Ćwicz →</Link>}
                  </li>
                ))}
              </ul>
            </Wiersz>
          )}
          {report && report.issues.length > 0 && (
            <Wiersz tytul="Szczegóły ostatniego arkusza">
              <SzczegolyZadan report={report} sheetId={last.sheetId} who="uczen" />
              <KiedyWroca report={report} sheetId={last.sheetId} />
            </Wiersz>
          )}
          <Wiersz tytul="Wszystkie działy">
            <MapaDzialow mapa={buildMapa(log)} who="uczen" focus={plan.focus} />
          </Wiersz>
          <Wiersz tytul={`Odznaki: ${Object.keys(odznaki).length} z ${ODZNAKI.length}`}>
            <ListaOdznak zdobyte={odznaki} />
          </Wiersz>
          <Wiersz tytul="Plan do egzaminu">
            <PlanDoEgzaminu plan={plan} who="uczen" />
          </Wiersz>
        </div>
      </main>
    </>
  );
}
