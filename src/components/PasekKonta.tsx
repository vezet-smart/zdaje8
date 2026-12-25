import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kontoAktywne, wylogujIWyczysc } from '../lib/sesja';
import { etykietaKonta } from '../lib/konto';

const DEMO = import.meta.env.VITE_DEMO === '1';

/**
 * Konto w nagłówku: kółko z pierwszą literą imienia, a po dotknięciu kto jest zalogowany i „Zmień konto” (B-60).
 * Zmiana konta to wylogowanie i ponowne logowanie, więc dziecko wejdzie na konto rodzica
 * tylko z hasłem rodzica.
 */
export function PasekKonta() {
  const nav = useNavigate();
  const [trwa, setTrwa] = useState(false);
  const [otwarte, setOtwarte] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const konto = kontoAktywne();

  useEffect(() => {
    if (!otwarte) return;
    const klik = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOtwarte(false); };
    const klawisz = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOtwarte(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', klik);
    document.addEventListener('keydown', klawisz);
    return () => {
      document.removeEventListener('pointerdown', klik);
      document.removeEventListener('keydown', klawisz);
    };
  }, [otwarte]);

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

  const kto = etykietaKonta(konto);
  return (
    <div className="konto" ref={ref}>
      <button type="button" className="konto-kolko" aria-label={`Konto: ${kto}`} aria-expanded={otwarte} onClick={() => setOtwarte((o) => !o)}>
        <span aria-hidden="true">{[...kto][0].toLocaleUpperCase('pl')}</span>
      </button>
      {otwarte && (
        <div className="konto-menu">
          <span className="konto-kto">Zalogowano: <strong>{kto}</strong></span>
          <button type="button" className="btn btn-ghost" onClick={zmien} disabled={trwa}>
            {trwa ? 'Chwila…' : 'Zmień konto'}
          </button>
        </div>
      )}
    </div>
  );
}
