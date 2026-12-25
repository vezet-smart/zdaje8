import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import { zapamietajKonto } from './lib/wejscie';
import StudentHome from './pages/StudentHome';
import Postepy from './pages/Postepy';
import SheetList from './pages/SheetList';
import SheetSolve from './pages/SheetSolve';
import ParentPanel from './pages/ParentPanel';
import Practice from './pages/Practice';
import Daily from './pages/Daily';
import Zestaw from './pages/Zestaw';
import Dzial from './pages/Dzial';
import MojZ8 from './pages/MojZ8';
import DemoUcznia from './pages/DemoUcznia';
import Logowanie from './pages/Logowanie';
import ZalozDziecko from './pages/ZalozDziecko';
import { Prywatnosc, Regulamin } from './pages/Zasady';
import { lazy, Suspense, useEffect, useState } from 'react';
import { store, ustawPodgladRodzica } from './lib/store';
import { obserwujLogowanie } from './lib/auth';
import { StanKonta } from './components/StanKonta';
import { poPowrocieSieci, startSesji } from './lib/sesja';
import { kontoAktywne } from './lib/sesja';
import { trasaRodzica } from './lib/konto';
import { kontekstAktywny } from './lib/sync';
import { clearDemo, hasDemo, przykladNaStronie, ustawPrzyklad } from './lib/demoData';
import { PrzykladowyPanel } from './pages/ParentPanel';

const DEMO = import.meta.env.VITE_DEMO === '1';

/** Moduł testowy oceny AI (B-23): tylko lokalnie albo gdy ktoś świadomie ustawi VITE_TEST_AI=1. Nigdy na produkcji ani w demo. */
const TEST_AI =
  import.meta.env.VITE_DEMO !== '1' &&
  import.meta.env.VITE_VERCEL_ENV !== 'production' &&
  (import.meta.env.DEV || import.meta.env.VITE_TEST_AI === '1');
const TestAI = TEST_AI ? lazy(() => import('./pages/TestAI')) : null;

/**
 * Strona techniczna pomiaru (Learning Engine 2.0, etap 3): tylko lokalnie albo z VITE_POMIAR=1. Nigdy na produkcji ani w demo.
 * Przełącznik to nie ochrona: danych pilnują reguły Firestore (lista `uprawnieni`).
 */
const POMIAR =
  import.meta.env.VITE_DEMO !== '1' &&
  import.meta.env.VITE_VERCEL_ENV !== 'production' &&
  (import.meta.env.DEV || import.meta.env.VITE_POMIAR === '1');
const Pomiar = POMIAR ? lazy(() => import('./pages/Pomiar')) : null;

/** Próba brudnopisu (B-59, krok A0): lokalnie i na podglądach Vercel. Nigdy na produkcji ani w demo. */
const BRUDNOPIS =
  import.meta.env.VITE_DEMO !== '1' &&
  import.meta.env.VITE_VERCEL_ENV !== 'production' &&
  (import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview' || import.meta.env.VITE_BRUDNOPIS === '1');
const ProbaBrudnopisu = BRUDNOPIS ? lazy(() => import('./pages/ProbaBrudnopisu')) : null;

/** /rodzic: niezalogowany idzie na logowanie, dziecko na stronę ucznia, rodzic widzi panel. */
function StronaRodzica() {
  const trasa = trasaRodzica(kontoAktywne()?.rola ?? null, DEMO);
  if (trasa === 'logowanie') return <Navigate to="/logowanie?po=rodzic" replace />;
  if (trasa === 'uczen') return <Navigate to="/uczen" replace />;
  return <ParentPanel />;
}

/**
 * Co minutę, gdy karta jest widoczna, zapisuje „aplikacja otwarta” (do sesji nauki w panelu rodzica).
 * Tylko na stronach ucznia: wizyta rodzica w panelu nie może wyglądać jak pusta sesja dziecka.
 */
const STUDENT_PATHS = ['/uczen', '/dzis', '/cwicz', '/arkusze', '/postepy', '/zestaw', '/dzial', '/z8'];
const stronaUcznia = (pathname: string) => STUDENT_PATHS.some((p) => pathname.startsWith(p));
function useSeen() {
  const { pathname } = useLocation();
  const student = stronaUcznia(pathname);
  useEffect(() => {
    if (!student) return;
    const tick = () => { if (document.visibilityState === 'visible') store.seen(); };
    tick();
    const t = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, [student]);
}

export default function App() {
  useSeen();
  const { pathname, search } = useLocation();
  // Strony czytają dane synchronicznie, więc pokazujemy je dopiero po ściągnięciu danych konta.
  const [gotowe, setGotowe] = useState(false);
  const [, odswiez] = useState(0);
  useEffect(() => {
    return obserwujLogowanie(async (user) => {
      try {
        await startSesji(user);
      } catch (err) {
        console.warn('Nie udało się wczytać konta:', err);
      }
      zapamietajKonto(Boolean(user));
      // Dawny przycisk na stronie startowej zostawiał dane Oli albo Tomka na stronie ucznia (B-27).
      if (!DEMO && !kontekstAktywny() && hasDemo()) clearDemo();
      setGotowe(true);
    });
  }, []);
  // Wyniki zrobione bez internetu wysyłamy, gdy sieć wróci (B-26).
  useEffect(() => {
    const wyslij = () => {
      poPowrocieSieci()
        .catch((err) => console.warn('Nie udało się wysłać zaległości:', err))
        .finally(() => odswiez((n) => n + 1)); // pasek „Brak połączenia z kontem” znika
    };
    window.addEventListener('online', wyslij);
    return () => window.removeEventListener('online', wyslij);
  }, []);
  const ponow = async () => {
    setGotowe(false); // strony czytają dane przy montowaniu, więc po udanej próbie otwierają się od nowa
    try {
      await startSesji();
    } catch (err) {
      console.warn('Nie udało się wczytać konta:', err);
    }
    setGotowe(true);
  };
  if (!gotowe) {
    return <main className="narrow" style={{ padding: '60px 16px' }}><p>Ładowanie…</p></main>;
  }
  // Kolejność ma znaczenie: obie strony korzystają z tej samej piaskownicy.
  const podglad = kontoAktywne()?.rola === 'rodzic' && stronaUcznia(pathname);
  if (!podglad) ustawPodgladRodzica(false);
  ustawPrzyklad(przykladNaStronie(pathname, search));
  if (podglad) ustawPodgladRodzica(true);
  return (
    <>
    {pathname !== '/' && !przykladNaStronie(pathname, search) && <StanKonta onPonow={ponow} />}
    {podglad && <p className="stan-konta" style={{ margin: 0 }}>Podgląd widoku ucznia. To, co tu klikniesz, nie zapisze się w wynikach dziecka.</p>}
    <Routes>
      <Route path="/" element={<Landing rola={kontoAktywne()?.rola} />} />
      <Route path="/uczen" element={<StudentHome />} />
      <Route path="/postepy" element={<Postepy />} />
      <Route path="/arkusze" element={<SheetList />} />
      <Route path="/arkusze/:id" element={<SheetSolve />} />
      <Route path="/prywatnosc" element={<Prywatnosc />} />
      <Route path="/regulamin" element={<Regulamin />} />
      <Route path="/logowanie" element={<Logowanie />} />
      <Route path="/konto-dziecka" element={<ZalozDziecko />} />
      {/* Konto dziecka nie widzi panelu rodzica, a bez logowania panel się nie otwiera (poza wersją demo). */}
      <Route path="/rodzic/:widok?" element={<StronaRodzica />} />
      <Route path="/przyklad/:widok?" element={<PrzykladowyPanel />} />
      <Route path="/demo/:ekran?" element={<DemoUcznia />} />
      <Route path="/cwicz/:sheetId/:num" element={<Practice />} />
      <Route path="/dzis" element={<Daily />} />
      <Route path="/zestaw" element={<Zestaw />} />
      <Route path="/dzial/:id?" element={<Dzial />} />
      <Route path="/z8" element={<MojZ8 />} />
      {TestAI && <Route path="/test-ai" element={<Suspense fallback={null}><TestAI /></Suspense>} />}
      {ProbaBrudnopisu && <Route path="/brudnopis" element={<Suspense fallback={null}><ProbaBrudnopisu /></Suspense>} />}
      {Pomiar && <Route path="/pomiar" element={<Suspense fallback={null}><Pomiar /></Suspense>} />}
      <Route
        path="*"
        element={
          <main className="narrow" style={{ padding: '60px 16px' }}>
            <h1>Tej strony nie ma</h1>
            <p><Link to="/">Wróć na stronę główną</Link></p>
          </main>
        }
      />
    </Routes>
    </>
  );
}
