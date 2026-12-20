import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kontoAktywne, wylogujIWyczysc } from '../lib/sesja';
import { etykietaKonta } from '../lib/konto';

const DEMO = import.meta.env.VITE_DEMO === '1';

/**
 * Kto jest zalogowany i przycisk „Zmień konto” (w nagłówku każdej strony).
 * Zmiana konta to wylogowanie i ponowne logowanie, więc dziecko wejdzie na konto rodzica
 * tylko z hasłem rodzica.
 */
export function PasekKonta() {
  const nav = useNavigate();
  const [trwa, setTrwa] = useState(false);
  const konto = kontoAktywne();
  if (DEMO || !konto) return null;

  async function zmien() {
    setTrwa(true);
    try {
      await wylogujIWyczysc();
      nav('/logowanie');
    } finally {
      setTrwa(false);
    }
  }

  return (
    <div className="konto">
      <span className="konto-kto">
        <span className="konto-label">Zalogowano:</span> <strong>{etykietaKonta(konto)}</strong>
      </span>
      <button type="button" className="btn btn-ghost-light konto-btn" onClick={zmien} disabled={trwa}>
        {trwa ? 'Chwila…' : 'Zmień konto'}
      </button>
    </div>
  );
}
