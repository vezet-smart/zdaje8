import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import StudentHome from './pages/StudentHome';
import SheetList from './pages/SheetList';
import SheetSolve from './pages/SheetSolve';
import ParentPanel from './pages/ParentPanel';
import Practice from './pages/Practice';
import Daily from './pages/Daily';
import Logowanie from './pages/Logowanie';
import ZalozDziecko from './pages/ZalozDziecko';
import { useEffect, useState } from 'react';
import { store } from './lib/store';
import { obserwujLogowanie } from './lib/auth';
import { startSesji } from './lib/sesja';
import { kontekstAktywny } from './lib/sync';

/**
 * Co minutę, gdy karta jest widoczna, zapisuje „aplikacja otwarta” (do sesji nauki w panelu rodzica).
 * Tylko na stronach ucznia: wizyta rodzica w panelu nie może wyglądać jak pusta sesja dziecka.
 */
const STUDENT_PATHS = ['/uczen', '/dzis', '/cwicz', '/arkusze'];
function useSeen() {
  const { pathname } = useLocation();
  const student = STUDENT_PATHS.some((p) => pathname.startsWith(p));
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
  // Strony czytają dane synchronicznie, więc pokazujemy je dopiero po ściągnięciu danych konta.
  const [gotowe, setGotowe] = useState(false);
  useEffect(() => {
    return obserwujLogowanie(async (user) => {
      try {
        await startSesji(user);
      } catch (err) {
        console.warn('Nie udało się wczytać konta:', err);
      }
      setGotowe(true);
    });
  }, []);
  if (!gotowe) {
    return <main className="narrow" style={{ padding: '60px 16px' }}><p>Ładowanie…</p></main>;
  }
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/uczen" element={<StudentHome />} />
      <Route path="/arkusze" element={<SheetList />} />
      <Route path="/arkusze/:id" element={<SheetSolve />} />
      <Route path="/logowanie" element={<Logowanie />} />
      <Route path="/konto-dziecka" element={<ZalozDziecko />} />
      {/* Konto dziecka nie widzi panelu rodzica. */}
      <Route path="/rodzic" element={kontekstAktywny()?.mozeZapisywac ? <Navigate to="/uczen" replace /> : <ParentPanel />} />
      <Route path="/cwicz/:sheetId/:num" element={<Practice />} />
      <Route path="/dzis" element={<Daily />} />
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
  );
}
