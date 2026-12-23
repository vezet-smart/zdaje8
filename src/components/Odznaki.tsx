import { ODZNAKI, type OdznakaId, type Zdobyte } from '../lib/odznaki';

const dzien = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });

/** Lista w „Postępach”: zdobyte z datą, pozostałe z warunkiem. */
export function ListaOdznak({ zdobyte }: { zdobyte: Zdobyte }) {
  return (
    <ul className="odznaki">
      {ODZNAKI.map((o) => {
        const data = zdobyte[o.id];
        return (
          <li key={o.id} className={data ? 'ma' : undefined}>
            <span className="znak" aria-hidden="true">{data ? '✓' : ''}</span>
            <span>
              <strong>{o.nazwa}</strong>
              <span className="muted">{data ? `Zdobyta ${dzien(data)}` : o.warunek}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Jedno zdanie po zestawie albo arkuszu. Bez nowych odznak nic nie pokazuje. */
export function NoweOdznaki({ ids }: { ids: OdznakaId[] }) {
  if (!ids.length) return null;
  const nazwy = ODZNAKI.filter((o) => ids.includes(o.id)).map((o) => o.nazwa).join(', ');
  return <p className="nowa-odznaka">{ids.length === 1 ? 'Nowa odznaka' : 'Nowe odznaki'}: <strong>{nazwy}</strong></p>;
}
