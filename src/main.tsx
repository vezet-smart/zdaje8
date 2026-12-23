import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import './index.css';
import { pobieranie } from './lib/wejscie';
import Wejscie from './Wejscie';

// Wersja podglądowa (npm run build:demo) działa bez serwera, więc używa adresów z #.
const Router = import.meta.env.VITE_DEMO === '1' ? HashRouter : BrowserRouter;

// Po nowym wdrożeniu stare pliki znikają z serwera. Otwarta wcześniej strona odświeża się wtedy raz i bierze nowe.
window.addEventListener('vite:preloadError', (e) => {
  if (pobieranie.wTle || !navigator.onLine) return;
  try {
    if (Date.now() - Number(sessionStorage.getItem('zdaje8-odswiezono') ?? 0) < 60_000) return;
    sessionStorage.setItem('zdaje8-odswiezono', String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <Wejscie />
    </Router>
  </StrictMode>,
);
