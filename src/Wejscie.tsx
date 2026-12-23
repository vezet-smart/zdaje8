import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import { Granica } from './components/Granica';
import { pobieranie, znanaOsoba } from './lib/wejscie';

const pobierzAplikacje = () => import('./App');
const App = lazy(pobierzAplikacje);

/**
 * Nowa osoba na stronie głównej dostaje samą stronę, bez arkuszy i Firebase. Aplikacja dociąga się potem w tle,
 * żeby pierwsze kliknięcie nie czekało. Raz otwarta aplikacja zostaje: pilnuje logowania, zapisu i piaskownicy przykładu.
 */
export default function Wejscie() {
  const { pathname } = useLocation();
  const [znana] = useState(znanaOsoba);
  const [otwarta, setOtwarta] = useState(false);
  const aplikacja = otwarta || znana || pathname !== '/';
  if (aplikacja && !otwarta) setOtwarta(true);

  useEffect(() => {
    if (aplikacja) return;
    const oszczedza = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (oszczedza) return;
    let t: ReturnType<typeof setTimeout>;
    const start = () => { t = setTimeout(() => {
      pobieranie.wTle = true;
      pobierzAplikacje().catch(() => undefined).finally(() => { pobieranie.wTle = false; });
    }, 3000); };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => { clearTimeout(t); window.removeEventListener('load', start); };
  }, [aplikacja]);

  if (!aplikacja) return <Landing />;
  return <Granica className="narrow"><Suspense fallback={<main className="narrow" style={{ padding: '60px 16px' }}><p>Ładowanie…</p></main>}><App /></Suspense></Granica>;
}
