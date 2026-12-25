import { useRef, useState } from 'react';
import type { OpenAnswer, OpenTask } from '../data/types';
import { gradeOpen, GradeError } from '../lib/aiClient';
import { doZapisu } from '../lib/autoOcena';
import { czytajSzkic, zapiszSzkic, zapiszZdjecie } from '../lib/zdjecie';
import { keyOf } from '../lib/daily';
import { zapiszPomoc } from '../lib/proby';
import { normalizeForAI } from '../lib/mathInput';
import { OcenaZadania } from './OcenaOtwartych';
import { PrzyciskBrudnopisu } from './brudnopis/PrzyciskBrudnopisu';
import { Podpowiedz } from './Podpowiedz';
import { OpenTextInput } from './questions/Open';

/** Zadanie otwarte: najpierw ocena (zdjęcie, wpisany tekst albo „Nie mam rozwiązania”), wzorzec dopiero potem (B-21). */
export function OcenaWCwiczeniu({ task, sheetId, title, sesja, onOcena }: {
  task: OpenTask;
  sheetId: string;
  title?: string;
  /** Do której sesji należy brudnopis, np. dzień zestawu. */
  sesja: string;
  /** Wywoływane raz, z gotowymi punktami i informacją, czy uczeń otworzył podpowiedź (B-28). */
  onOcena: (a: OpenAnswer, awarded: number, zPodpowiedzia: boolean) => void;
}) {
  const oddane = useRef(false);
  const gotowe = (a: OpenAnswer) => {
    // Zdjęcie i wpisany tekst mogą być oceniane jednocześnie. Liczy się pierwsza ocena.
    if (a.awarded === undefined || oddane.current) return;
    oddane.current = true;
    zapiszZdjecie(sheetId, task.number, null);
    zapiszSzkic(sheetId, task.number, '');
    onOcena(a, a.awarded, podpowiedz);
  };
  const [podpowiedz, setPodpowiedz] = useState(false);
  const [text, ustawText] = useState(() => czytajSzkic(sheetId, task.number));
  const [otwarty] = useState(() => text !== '');
  const setText = (t: string) => {
    ustawText(t);
    zapiszSzkic(sheetId, task.number, t);
  };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);

  const ocenWpisane = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await gradeOpen({ sheetId, taskNumber: task.number, text: normalizeForAI(text) });
      if (r.demo) setDemo(true);
      else gotowe({ text, awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  };

  const wskazowka = { tekst: task.hint, otwarta: podpowiedz, onPokaz: () => { setPodpowiedz(true); zapiszPomoc(keyOf(sheetId, task.number), { podpowiedz: true }); } };

  return (
    <>
      <OcenaZadania brudnopis={<PrzyciskBrudnopisu task={task} sesja={sesja} podpowiedz={wskazowka} />} task={task} sheetId={sheetId} title={title} value={{}} onChange={gotowe} onRetry={() => undefined} />
      <div style={{ margin: '14px 0' }}>
        <Podpowiedz {...wskazowka} />
      </div>
      <details className="card" open={otwarty || undefined}>
        <summary>Wolę wpisać rozwiązanie</summary>
        <div style={{ marginTop: 12 }}>
          <OpenTextInput value={text} onChange={setText} disabled={busy} />
          {demo ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
              <span className="muted">Tryb testowy bez AI, wpisz punkty:</span>
              {Array.from({ length: task.points + 1 }, (_, p) => (
                <button key={p} type="button" className="opt" onClick={() => gotowe({ text, awarded: p, source: 'reczne' })}>{p}</button>
              ))}
            </div>
          ) : (
            <button type="button" className="btn btn-primary" style={{ marginTop: 10 }} disabled={!text.trim() || busy} onClick={ocenWpisane}>
              {busy ? 'Sprawdzam…' : 'Oceń wpisane'}
            </button>
          )}
          {error && <div className="feedback bad" role="alert">{error}</div>}
        </div>
      </details>
    </>
  );
}
