import { lazy, Suspense, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Task } from '../../data/types';
import { czytajBrudnopis, kluczBrudnopisu, pusty, sprzatnijBrudnopisy, zapiszBrudnopis, type PodpowiedzZadania } from '../../lib/brudnopis';
import { Granica } from '../Granica';
import { Tex } from '../Tex';

// Edytor pobiera się dopiero przy pierwszym otwarciu.
const Brudnopis = lazy(() => import('./Brudnopis'));

/** Puste miejsce w ułamku pokazujemy jako kratkę, a znak dolara usuwamy, bo w `Tex` oznacza początek wzoru. */
const doPodgladu = (tex: string) => tex.replace(/\\placeholder\{[^}]*\}/g, '\\square ').replace(/\\?\$/g, '');

/** Przycisk pod treścią zadania i ostatni wiersz obliczeń. Otwarty brudnopis to wpis w historii, więc „Wstecz” zamyka tylko jego. */
export function PrzyciskBrudnopisu({ task, sesja, podpowiedz, sprawdzone = false }: {
  task: Task;
  sesja: string;
  podpowiedz?: PodpowiedzZadania;
  /** Po sprawdzeniu zostaje sam podgląd: uczeń szuka w nim błędu, ale obliczeń już nie zmienia. */
  sprawdzone?: boolean;
}) {
  const klucz = kluczBrudnopisu(sesja, task.id);
  const [wiersze, setWiersze] = useState(() => czytajBrudnopis(klucz));
  const [wszystkie, setWszystkie] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const otwarty = (location.state as { brudnopis?: string } | null)?.brudnopis === klucz;
  const pelne = wiersze.filter((w) => !pusty(w));

  if (sprawdzone && pelne.length === 0) return null;
  return (
    <div className="brudnopis-wejscie">
      {sprawdzone ? <div className="label">Twój brudnopis</div> : <button
        type="button"
        className="btn btn-brudnopis"
        onClick={() => {
          sprzatnijBrudnopisy();
          navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { state: { brudnopis: klucz } });
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM13 20h7" /></svg>
        {pelne.length ? 'Edytuj brudnopis' : 'Brudnopis'}
      </button>}
      {pelne.length > 0 && (
        <div className="brudnopis-podglad">
          {(wszystkie ? pelne : pelne.slice(-1)).map((w, i) => <div key={i}>{w.podpis && <span className="brudnopis-podpis">{w.podpis}: </span>}{w.tex.trim() && <Tex>{`$${doPodgladu(w.tex)}$`}</Tex>}</div>)}
          {pelne.length > 1 && <button type="button" onClick={() => setWszystkie(!wszystkie)}>{wszystkie ? 'Zwiń' : `Pokaż wszystkie (${pelne.length})`}</button>}
        </div>
      )}
      {task.kind === 'open' && !sprawdzone && pelne.length > 0 && <p className="brudnopis-uwaga">Brudnopisu nie oceniamy. Rozwiązanie oddajesz niżej: zdjęciem kartki albo wpisane.</p>}
      {otwarty && !sprawdzone && (
        <Granica>
          <Suspense fallback={<p className="muted" role="status">Otwieram brudnopis…</p>}>
            <Brudnopis
              task={task}
              poczatek={wiersze}
              podpowiedz={podpowiedz}
              onZmiana={(w) => { zapiszBrudnopis(klucz, w); setWiersze(w); }}
              onZamknij={() => navigate(-1)}
            />
          </Suspense>
        </Granica>
      )}
    </div>
  );
}
