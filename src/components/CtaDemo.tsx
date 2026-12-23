import { Link } from 'react-router-dom';
import { kontoAktywne } from '../lib/sesja';

/** Zaproszenie po skończonym zestawie w demo ucznia. Kto ma konto, wraca do siebie. */
export function CtaDemo() {
  const konto = kontoAktywne();
  return konto
    ? <Link className="btn btn-primary" to={konto.rola === 'uczen' ? '/uczen' : '/rodzic'}>Moje konto</Link>
    : <Link className="btn btn-primary cta-demo" to="/logowanie?nowe=1">Rozpocznij własną ścieżkę i rozwijaj swojego Z8</Link>;
}
