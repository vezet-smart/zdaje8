import { Link } from 'react-router-dom';

export function LinkiPrawne() {
  return (
    <nav className="linki-prawne" aria-label="Zasady">
      <Link to="/prywatnosc">Prywatność i zdjęcia</Link>
      <Link to="/regulamin">Regulamin</Link>
    </nav>
  );
}
