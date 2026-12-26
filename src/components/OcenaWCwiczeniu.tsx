import { useRef, useState } from 'react';
import type { OpenAnswer, OpenTask } from '../data/types';
import { gradeOpen, GradeError } from '../lib/aiClient';
import { doZapisu } from '../lib/autoOcena';
import { kluczBrudnopisu, oznaczOddane, usunOddane } from '../lib/brudnopis';
import { zapiszZdjecie } from '../lib/zdjecie';
import { keyOf } from '../lib/daily';
import { zapiszPomoc } from '../lib/proby';
import { normalizeForAI } from '../lib/mathInput';
import { rozwiazanieNaTekst } from '../lib/zapisRozwiazania';
import { OcenaZadania, RecznePunkty } from './OcenaOtwartych';
import { PodgladRozwiazania, PrzyciskEdytora, useEdytor } from './brudnopis/PrzyciskBrudnopisu';
import { Podpowiedz } from './Podpowiedz';

/** Tyle przyjmuje serwer. Dłuższy tekst obciąłby po cichu, więc mówimy o tym uczniowi. */
const MAX_ZNAKOW = 4000;

/** Zadanie otwarte: najpierw ocena (wpisane rozwiązanie, zdjęcie albo „Nie mam rozwiązania”), wzorzec dopiero potem (B-21, B-62). */
export function OcenaWCwiczeniu({ task, sheetId, title, sesja, onOcena }: {
  task: OpenTask;
  sheetId: string;
  title?: string;
  /** Do której sesji należy rozwiązanie, np. dzień zestawu. */
  sesja: string;
  /** Wywoływane raz, z gotowymi punktami i informacją, czy uczeń otworzył podpowiedź (B-28). */
  onOcena: (a: OpenAnswer, awarded: number, zPodpowiedzia: boolean) => void;
}) {
  // Przed pierwszym odczytem wierszy: ocenione wcześniej rozwiązanie nie wraca jako nowa próba.
  useState(() => usunOddane(kluczBrudnopisu(sesja, task.id)));
  const oddane = useRef(false);
  const wysylam = useRef(false);
  const [podpowiedz, setPodpowiedz] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);

  const wskazowka = { tekst: task.hint, otwarta: podpowiedz, onPokaz: () => { setPodpowiedz(true); zapiszPomoc(keyOf(sheetId, task.number), { podpowiedz: true }); } };
  const { klucz, wiersze, otworz, edytor } = useEdytor(task, sesja, wskazowka, busy);
  const tekst = normalizeForAI(rozwiazanieNaTekst(wiersze));

  const gotowe = (a: OpenAnswer) => {
    // Liczy się pierwsza ocena.
    if (a.awarded === undefined || oddane.current) return;
    oddane.current = true;
    zapiszZdjecie(sheetId, task.number, null);
    oznaczOddane(klucz);
    onOcena(a, a.awarded, podpowiedz);
  };

  /** Jedyne miejsce, z którego wpisane rozwiązanie wychodzi z telefonu. Treści nie zapisujemy w odpowiedzi: zostaje na urządzeniu. */
  const oddaj = async () => {
    if (!tekst || wysylam.current) return;
    if (tekst.length > MAX_ZNAKOW) {
      setError('Rozwiązanie jest za długie. Usuń obliczenia, których nie chcesz oddać.');
      return;
    }
    wysylam.current = true;
    setBusy(true);
    setError(null);
    try {
      const r = await gradeOpen({ sheetId, taskNumber: task.number, text: tekst });
      if (r.demo) setDemo(true);
      else gotowe({ awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się. Spróbuj ponownie.');
    } finally {
      wysylam.current = false;
      setBusy(false);
    }
  };

  const wpisywanie = (zdjecie: { jest: boolean; wysylane: boolean }) => (
    <div className="rozwiazanie">
      {tekst ? (
        <>
          <div className="label">Twoje rozwiązanie</div>
          <PodgladRozwiazania wiersze={wiersze} />
          <p className="brudnopis-uwaga">Sprawdź rozwiązanie. Usuń obliczenia, których nie chcesz oddać do oceny.</p>
          {demo ? <RecznePunkty task={task} onPick={(p) => gotowe({ awarded: p, source: 'reczne' })} /> : (
            <button type="button" className="btn btn-primary btn-oddaj" disabled={busy || zdjecie.wysylane} onClick={oddaj}>
              {busy ? 'Sprawdzam…' : zdjecie.jest ? 'Oddaj wpisane do oceny' : 'Oddaj do oceny'}
            </button>
          )}
          {error && <div className="feedback bad" role="alert">{error}</div>}
          <PrzyciskEdytora napis="Edytuj rozwiązanie" onClick={otworz} disabled={busy || zdjecie.wysylane} />
        </>
      ) : <PrzyciskEdytora napis="Wpisz rozwiązanie" onClick={otworz} disabled={zdjecie.wysylane} />}
    </div>
  );

  return (
    <>
      <OcenaZadania wpisywanie={wpisywanie} wpisane={tekst !== ''} zajete={busy} task={task} sheetId={sheetId} title={title} value={{}} onChange={gotowe} onRetry={() => undefined} />
      <div style={{ margin: '14px 0' }}>
        <Podpowiedz {...wskazowka} />
      </div>
      {edytor}
    </>
  );
}
