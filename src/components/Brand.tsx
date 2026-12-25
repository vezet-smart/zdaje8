import { Link, NavLink } from 'react-router-dom';
import { kontoAktywne } from '../lib/sesja';
import { wlasciciel } from '../lib/zaleglosci';
import { Brand } from './Logo';
import { PasekKonta } from './PasekKonta';
import { useDemo } from './Tryb';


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

/** „Mój Z8” na końcu (B-48): najpierw nauka, potem nagroda. Bez kropki i liczby kryształów, żeby nie odciągał od zestawu. */
export const STUDENT_LINKS = [
  { to: '/uczen', label: 'Start' },
  { to: '/arkusze', label: 'Arkusze' },
  { to: '/postepy', label: 'Postępy' },
  { to: '/z8', label: 'Mój Z8' },
];

const DEMO_LINKS = [
  { to: '/demo', label: 'Start' },
  { to: '/demo/postepy', label: 'Postępy' },
  { to: '/demo/z8', label: 'Mój Z8' },
];

/** W przykładach (panel rodzica i demo ucznia): założenie konta albo powrót na swoje. */
export function KontoWPrzykladzie() {
  const konto = kontoAktywne();
  return konto
    ? <Link className="btn btn-ghost-light" to={konto.rola === 'uczen' ? '/uczen' : '/rodzic'}>Moje konto</Link>
    : <Link className="btn btn-primary" to="/logowanie?nowe=1">Załóż konto</Link>;
}

export function NotkaDemo() {
  return <p className="narrow demo-note demo-ucznia">To demo na przykładowych danych. Klikaj śmiało, nic się nie zapisuje.</p>;
}

/** Nagłówek ekranów ucznia. W demo ucznia (B-45) prowadzi tylko po demo i mówi, że to przykład. */
export function TopbarUcznia() {
  if (!useDemo()) return <Topbar links={STUDENT_LINKS} />;
  return (
    <>
      <Topbar links={DEMO_LINKS} brandTo="/" right={<span className="demo-konto"><KontoWPrzykladzie /></span>} />
      <NotkaDemo />
    </>
  );
}

/** Powrót do panelu z widoku ucznia. Na koncie dziecka go nie ma, także po starcie bez internetu (wtedy znamy tylko właściciela danych). */
const RODZIC_LINK = { to: '/rodzic', label: 'Rodzic' };
