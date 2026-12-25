import { Link, useLocation, useNavigate } from 'react-router-dom';

/**
 * Nagłówek w trakcie ćwiczenia (B-60): bez menu i konta, żeby na telefonie było widać zadanie.
 * Odpowiedzi zapisują się po każdym „Sprawdź”, więc × niczego sprawdzonego nie kasuje i o nic nie pyta.
 * `cofnij`: wraca na poprzedni ekran (np. do raportu), a po wejściu z adresu na `wyjscie`.
 */
export function NaglowekZadania({ tytul, wyjscie, cofnij, idx, stany = [] }: {
  tytul: string;
  wyjscie: string;
  cofnij?: boolean;
  idx?: number;
  /** Wynik każdego zadania w zestawie, `undefined` = jeszcze niezrobione. */
  stany?: (number | undefined)[];
}) {
  const nav = useNavigate();
  const { key } = useLocation();
  return (
    <header className="zadanie-top narrow">
      <div className="zadanie-pasek">
        <Link
          to={wyjscie}
          className="zadanie-x"
          aria-label="Wyjdź z ćwiczenia"
          onClick={(e) => { if (cofnij && key !== 'default') { e.preventDefault(); nav(-1); } }}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </Link>
        <strong>{tytul}</strong>
        {idx !== undefined && <span className="muted"><span className="sr-only">Zadanie </span>{idx + 1} z {stany.length}</span>}
      </div>
      {idx !== undefined && (
        <div className="daily-dots" aria-hidden="true">
          {stany.map((d, i) => <span key={i} className={d === undefined ? (i === idx ? 'cur' : '') : d >= 0.99 ? 'ok' : 'bad'} />)}
        </div>
      )}
    </header>
  );
}
