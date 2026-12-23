import { NavLink } from 'react-router-dom';
import { kontoAktywne } from '../lib/sesja';
import { wlasciciel } from '../lib/zaleglosci';
import { Brand } from './Logo';
import { PasekKonta } from './PasekKonta';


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
