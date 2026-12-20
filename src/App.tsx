import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import StudentHome from './pages/StudentHome';
import SheetList from './pages/SheetList';
import SheetSolve from './pages/SheetSolve';
import ParentPanel from './pages/ParentPanel';
import Practice from './pages/Practice';
import Daily from './pages/Daily';
import Logowanie from './pages/Logowanie';
import { useEffect } from 'react';
import { store } from './lib/store';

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
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/uczen" element={<StudentHome />} />
      <Route path="/arkusze" element={<SheetList />} />
      <Route path="/arkusze/:id" element={<SheetSolve />} />
      <Route path="/logowanie" element={<Logowanie />} />
      <Route path="/rodzic" element={<ParentPanel />} />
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
