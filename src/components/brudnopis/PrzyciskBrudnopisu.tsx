import { lazy, Suspense, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Task } from '../../data/types';
import { czytajBrudnopis, kluczBrudnopisu, pusty, sprzatnijBrudnopisy, zapiszBrudnopis, type PodpowiedzZadania, type WierszObliczen } from '../../lib/brudnopis';
import { lacznik } from '../../lib/zapisRozwiazania';
import { Granica } from '../Granica';
import { Tex } from '../Tex';

// Edytor pobiera się dopiero przy pierwszym otwarciu.
const Brudnopis = lazy(() => import('./Brudnopis'));

/** Puste miejsce w ułamku pokazujemy jako kratkę, a znak dolara usuwamy, bo w `Tex` oznacza początek wzoru. */
const doPodgladu = (tex: string) => tex.replace(/\\placeholder\{[^}]*\}/g, '\\square ').replace(/\\?\$/g, '');

const Olowek = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM13 20h7" /></svg>;

/** Wiersze jednego zadania i wspólny edytor. Otwarty edytor to wpis w historii, więc „Wstecz” zamyka tylko jego. */
export function useEdytor(task: Task, sesja: string, podpowiedz?: PodpowiedzZadania, zablokowany = false) {
  const klucz = kluczBrudnopisu(sesja, task.id);
  const [wiersze, setWiersze] = useState(() => czytajBrudnopis(klucz));
  const location = useLocation();
  const navigate = useNavigate();
  const otwarty = !zablokowany && (location.state as { brudnopis?: string } | null)?.brudnopis === klucz;
  const otworz = () => {
    sprzatnijBrudnopisy();
    navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { state: { brudnopis: klucz } });
  };
  const edytor: ReactNode = otwarty && (
    <Granica>
      <Suspense fallback={<p className="muted" role="status">{task.kind === 'open' ? 'Otwieram…' : 'Otwieram brudnopis…'}</p>}>
        <Brudnopis
          task={task}
          poczatek={wiersze}
          podpowiedz={podpowiedz}
          onZmiana={(w) => { zapiszBrudnopis(klucz, w); setWiersze(w); }}
          onZamknij={() => navigate(-1)}
        />
      </Suspense>
    </Granica>
  );
  return { klucz, wiersze, otworz, edytor };
}

function Wiersz({ w, rozwiazanie }: { w: WierszObliczen; rozwiazanie: boolean }) {
  return (
    <div>
      {w.podpis && <span className={rozwiazanie ? undefined : 'brudnopis-podpis'}>{w.podpis}{lacznik(w)} </span>}
      {w.tex.trim() && <Tex>{`$${rozwiazanie ? '\\displaystyle ' : ''}${doPodgladu(w.tex)}$`}</Tex>}
    </div>
  );
}

/** Całe rozwiązanie, wiersz po wierszu, tak jak na kartce. */
export function PodgladRozwiazania({ wiersze }: { wiersze: WierszObliczen[] }) {
  return <div className="brudnopis-podglad rozwiazanie-podglad">{wiersze.filter((w) => !pusty(w)).map((w, i) => <Wiersz key={i} w={w} rozwiazanie />)}</div>;
}

/** Wejście do edytora w zadaniu otwartym: ten sam wygląd co przycisk brudnopisu. */
export function PrzyciskEdytora({ napis, onClick, disabled }: { napis: string; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className="btn btn-sposob" onClick={onClick} disabled={disabled}>{Olowek}{napis}</button>;
}

/** Przycisk pod treścią zadania zamkniętego i ostatni wiersz obliczeń. W zadaniu otwartym tylko podgląd po ocenie. */
export function PrzyciskBrudnopisu({ task, sesja, podpowiedz, sprawdzone = false }: {
  task: Task;
  sesja: string;
  podpowiedz?: PodpowiedzZadania;
  /** Po sprawdzeniu zostaje sam podgląd: uczeń szuka w nim błędu, ale obliczeń już nie zmienia. */
  sprawdzone?: boolean;
}) {
  const { wiersze, otworz, edytor } = useEdytor(task, sesja, podpowiedz, sprawdzone);
  const [wszystkie, setWszystkie] = useState(false);
  const pelne = wiersze.filter((w) => !pusty(w));

  if (sprawdzone && pelne.length === 0) return null;
  if (task.kind === 'open') return <div className="brudnopis-wejscie"><div className="label">Twój zapis</div><PodgladRozwiazania wiersze={pelne} /></div>;
  return (
    <div className="brudnopis-wejscie">
      {sprawdzone ? <div className="label">Twój brudnopis</div> : (
        <button type="button" className="btn btn-brudnopis" onClick={otworz}>{Olowek}{pelne.length ? 'Edytuj brudnopis' : 'Brudnopis'}</button>
      )}
      {pelne.length > 0 && (
        <div className="brudnopis-podglad">
          {(wszystkie ? pelne : pelne.slice(-1)).map((w, i) => <Wiersz key={i} w={w} rozwiazanie={false} />)}
          {pelne.length > 1 && <button type="button" onClick={() => setWszystkie(!wszystkie)}>{wszystkie ? 'Zwiń' : `Pokaż wszystkie (${pelne.length})`}</button>}
        </div>
      )}
      {edytor}
    </div>
  );
}
