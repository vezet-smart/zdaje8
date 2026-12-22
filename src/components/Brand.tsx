import { Link, NavLink } from 'react-router-dom';
import { kontoAktywne } from '../lib/sesja';
import { wlasciciel } from '../lib/zaleglosci';
import { PasekKonta } from './PasekKonta';

export function Mark({ size = 32 }: { size?: number }) {
  return <img src={`${import.meta.env.BASE_URL}favicon.svg`} width={size} height={size} alt="" aria-hidden="true" />;
}

export function Brand({ withPl = true, to = '/' }: { withPl?: boolean; to?: string }) {
  return (
    <Link to={to} className="brand" aria-label="zdaje8.pl, strona główna">
      <Mark />
      <span>
        zdaje8{withPl && <><span className="dot">.</span>pl</>}
      </span>
    </Link>
  );
}

export function Topbar({ links, right, brandTo = '/uczen' }: { links: { to: string; label: string }[]; right?: React.ReactNode; brandTo?: string }) {
  return (
    <header className="topbar">
      <div className="wrap">
        <Brand withPl={false} to={brandTo} />
        <nav className="nav" aria-label="Główne">
          {(links === STUDENT_LINKS && kontoAktywne()?.rola !== 'uczen' && !wlasciciel() ? [...links, RODZIC_LINK] : links).map((l) => (
            <NavLink key={l.to} to={l.to} end>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="spacer" />
        {right ?? <PasekKonta />}
      </div>
    </header>
  );
}

export const STUDENT_LINKS = [
  { to: '/uczen', label: 'Start' },
  { to: '/arkusze', label: 'Arkusze' },
  { to: '/postepy', label: 'Postępy' },
];

/** Powrót do panelu z widoku ucznia. Na koncie dziecka go nie ma, także po starcie bez internetu (wtedy znamy tylko właściciela danych). */
const RODZIC_LINK = { to: '/rodzic', label: 'Rodzic' };
