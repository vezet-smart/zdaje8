// Raport per dział w panelu rodzica (B-07): tabela z ostatnim tygodniem i zmianą względem poprzedniego.
import type { Dzial } from '../data/types';
import { PROG_ODPOWIEDZI, najnizszyWynik, type WierszDzialu } from '../lib/raportDzialow';

const STRZALKA = { up: '↑ lepiej', down: '↓ gorzej', flat: '→ bez zmian' } as const;

function Procent({ stat }: { stat: WierszDzialu['tydzien'] }) {
  if (stat.odp === 0) return <span className="muted">—</span>;
  if (stat.pct === undefined) return <span className="muted">za mało ({stat.odp} z {PROG_ODPOWIEDZI})</span>;
  return <>{stat.pct}%</>;
}

export function RaportDzialow({ rows, skills }: { rows: WierszDzialu[]; skills: Partial<Record<Dzial, string[]>> }) {
  const aktywne = rows.some((r) => r.tydzien.odp > 0 || r.poprzedni.odp > 0 || r.arkusze);
  return (
    <section className="card" style={{ marginTop: 14 }}>
      <h2 style={{ fontSize: 20, marginTop: 0 }}>Raport per dział</h2>
      <p className="muted" style={{ marginTop: 0, fontSize: 14 }}>Ostatnie 7 dni. Zmiana porównuje je z poprzednimi 7 dniami. Procent pokazujemy od {PROG_ODPOWIEDZI} odpowiedzi w dziale; przy mniejszej liczbie działu nie oceniamy.</p>
      {!aktywne ? (
        <p className="muted">Brak odpowiedzi w ostatnich 14 dniach. Gdy dziecko zacznie ćwiczyć, zestawienie pojawi się tutaj.</p>
      ) : (
        <details>
        <summary style={{ cursor: 'pointer', fontWeight: 700, margin: '8px 0' }}>Szczegóły tygodnia</summary>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Dział</th>
                <th>Odpowiedzi</th>
                <th>Dobrze</th>
                <th>Zmiana</th>
                <th>Arkusze (pkt)</th>
                <th>Do poprawy</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.dzial}>
                  <th scope="row">{r.label}</th>
                  <td>{r.tydzien.odp}</td>
                  <td><Procent stat={r.tydzien} /></td>
                  <td>{r.zmiana ? STRZALKA[r.zmiana] : <span className="muted" style={{ fontSize: 13 }}>brak danych z poprz. tyg.</span>}</td>
                  <td>{r.arkusze ? `${r.arkusze.got}/${r.arkusze.max}` : <span className="muted">—</span>}</td>
                  <td>{skills[r.dzial]?.length ? skills[r.dzial]!.join(', ') : <span className="muted">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: 14, margin: '10px 0 0' }}>{najnizszyWynik(rows)}</p>
        </div>
        </details>
      )}
    </section>
  );
}
