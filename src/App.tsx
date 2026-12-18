import { Link, Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing';
import StudentHome from './pages/StudentHome';
import SheetList from './pages/SheetList';
import SheetSolve from './pages/SheetSolve';
import ParentPanel from './pages/ParentPanel';
import Practice from './pages/Practice';
import Daily from './pages/Daily';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/uczen" element={<StudentHome />} />
      <Route path="/arkusze" element={<SheetList />} />
      <Route path="/arkusze/:id" element={<SheetSolve />} />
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
