// Ekran po oddaniu arkusza (B-06): najpierw ocena zadań otwartych, wynik i rozwiązania dopiero potem.
import { useRef, useState } from 'react';
import type { AnswerMap, OpenAnswer, OpenTask, Sheet } from '../data/types';
import { compressImage, gradeOpen, GradeError, type GradeResult } from '../lib/aiClient';
import { czytajZdjecie, zapiszZdjecie } from '../lib/zdjecie';
import { doZapisu, gotoweDoWyniku, bezOceny } from '../lib/autoOcena';
import { GradeView, OpenTextInput } from './questions/Open';
import { FigureView, TableView } from './TaskView';
import { Tex } from './Tex';

/** Stan automatycznej oceny wpisanego rozwiązania. */
export type StanAuto = 'sprawdzam' | 'blad' | 'demo';

function RecznePunkty({ task, onPick }: { task: OpenTask; onPick: (p: number) => void }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
      <span className="muted" style={{ fontSize: 14 }}>Tryb testowy bez AI, wpisz punkty:</span>
      {Array.from({ length: task.points + 1 }, (_, p) => (
        <button
          key={p}
          type="button"
          className="opt"
          style={{ minHeight: 40, width: 48, justifyContent: 'center', padding: 0 }}
          onClick={() => onPick(p)}
        >
          {p}
        </button>
      ))}
    </div>
  );
}

/** Zdjęcie i ocena jednego zadania otwartego, bez wzorca i punktów. Używane po oddaniu arkusza i w ćwiczeniu (B-21). */
export function OcenaZadania({
  task,
  sheetId,
  title,
  value,
  onChange: zapisz,
  stan,
  onRetry,
}: {
  task: OpenTask;
  sheetId: string;
  /** Nagłówek zamiast „Zadanie N.” (w zestawach numer z arkusza by mylił). */
  title?: string;
  value: OpenAnswer;
  onChange: (v: OpenAnswer) => void;
  stan?: StanAuto;
  onRetry: () => void;
}) {
  const [image, ustawImage] = useState<string | null>(() => czytajZdjecie(sheetId, task.number));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<GradeResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const typed = Boolean(value.text?.trim());
  const graded = value.awarded !== undefined;

  const setImage = (obraz: string | null) => {
    ustawImage(obraz);
    zapiszZdjecie(sheetId, task.number, obraz);
  };
  /** Zadanie ma ocenę albo „Nie mam rozwiązania”: kopia zdjęcia na wypadek odświeżenia nie jest już potrzebna. */
  const onChange = (v: OpenAnswer) => {
    zapiszZdjecie(sheetId, task.number, null);
    zapisz(v);
  };

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    setLast(null);
    try {
      setImage(await compressImage(f));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const send = async () => {
    if (!image) return;
    setBusy(true);
    setError(null);
    try {
      const r = await gradeOpen({ sheetId, taskNumber: task.number, image });
      setLast(r); // przy uciętym kadrze uczeń najpierw decyduje, czy to cała kartka
      if (r.unreadable) setImage(null); // nieczytelne albo inne zadanie: nowe zdjęcie, bez straty oceny
      else if (!r.demo && !r.cropped) onChange({ ...value, awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="task" id={`zadanie-${task.number}`} aria-labelledby={`oc${task.number}-h`}>
      <div className="task-head">
        <h3 id={`oc${task.number}-h`} className="task-no">{title ?? `Zadanie ${task.number}.`}</h3>
        {graded ? (
          <span className="pill badge-mid">{value.source === 'brak' ? 'nie rozwiązane' : 'ocenione'}</span>
        ) : (
          <span className="task-pts">0–{task.points} pkt</span>
        )}
      </div>
      {task.intro.map((p, i) => (
        <Tex key={i} as="p">{p}</Tex>
      ))}
      {task.figure && <FigureView f={task.figure} />}
      {task.table && <TableView table={task.table} />}
      <Tex as="p">{task.instruction}</Tex>

      {typed && <OpenTextInput value={value.text ?? ''} onChange={() => undefined} disabled />}

      {graded ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
          {value.source === 'brak' ? (
            <>
              <strong>Nie rozwiązane: 0 pkt</strong>
              <button type="button" className="btn btn-ghost" onClick={() => onChange({ text: value.text })}>
                Cofnij, mam rozwiązanie
              </button>
            </>
          ) : (
            <span className="muted">Ocenione. Punkty i komentarz zobaczysz w wyniku.</span>
          )}
        </div>
      ) : typed ? (
        <div style={{ marginTop: 12 }}>
          {stan === 'blad' ? (
            <div className="feedback bad" role="alert">
              Nie udało się sprawdzić tego zadania.{' '}
              <button type="button" className="btn btn-ghost" onClick={onRetry}>Spróbuj ponownie</button>
            </div>
          ) : stan === 'demo' ? (
            <RecznePunkty task={task} onPick={(p) => onChange({ ...value, awarded: p, source: 'reczne' })} />
          ) : (
            <p className="muted" role="status">Sprawdzam wpisane rozwiązanie…</p>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 12 }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {image && (
            <img src={image} alt={`Zdjęcie rozwiązania zadania ${task.number}`} style={{ maxHeight: 240, borderRadius: 12, border: '1px solid var(--line)', marginBottom: 10 }} />
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {last?.cropped ? (
              <>
                <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()}>
                  Zrób nowe zdjęcie
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onChange({ ...value, awarded: last.points, source: 'ai', grade: doZapisu(last) })}
                >
                  To cała kartka
                </button>
              </>
            ) : image ? (
              <>
                <button type="button" className="btn btn-primary" onClick={send} disabled={busy}>
                  {busy ? 'Sprawdzam…' : 'Wyślij do oceny'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy}>
                  Zmień zdjęcie
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()}>
                Zrób zdjęcie lub wgraj plik
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onChange({ ...value, awarded: 0, source: 'brak' })}
              disabled={busy}
            >
              Nie mam rozwiązania
            </button>
          </div>
          {!image && !last && (
            <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Jedno zdjęcie tylko tego zadania, z góry, w dobrym świetle. AI ocenia je raz.
            </p>
          )}
          {error && <div className="feedback bad" role="alert">{error}</div>}
          {last?.cropped && (
            <div className="feedback info" role="status">
              <strong>Sprawdź, czy widać całą kartkę.</strong> Rozwiązanie wygląda na ucięte na brzegu zdjęcia.
            </div>
          )}
          {last?.unreadable && <GradeView result={last} task={task} />}
          {last?.demo && (
            <RecznePunkty task={task} onPick={(p) => onChange({ ...value, awarded: p, source: 'reczne' })} />
          )}
        </div>
      )}
    </article>
  );
}

export function OcenaOtwartych({
  sheet,
  answers,
  onAnswer,
  stan,
  onRetry,
  onShowResult,
}: {
  sheet: Sheet;
  answers: AnswerMap;
  onAnswer: (n: number, a: OpenAnswer) => void;
  stan: Record<number, StanAuto>;
  onRetry: (n: number) => void;
  onShowResult: () => void;
}) {
  const open = sheet.tasks.filter((t): t is OpenTask => t.kind === 'open');
  const zostalo = bezOceny(sheet, answers).length;
  const gotowe = gotoweDoWyniku(sheet, answers);
  return (
    <>
      <div className="card" style={{ background: 'var(--ink)', color: 'var(--white)', marginBottom: 18, padding: 22 }}>
        <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Arkusz oddany</div>
        <h2 style={{ fontSize: 26, margin: '6px 0 8px' }}>Oceń zadania otwarte</h2>
        <p style={{ margin: 0, color: 'var(--muted-on-dark)' }}>
          Przy każdym zadaniu rozwiązanym na kartce zrób zdjęcie. Jeśli któregoś nie ma na kartce, kliknij „Nie mam rozwiązania”.
          Wynik i rozwiązania zobaczysz, gdy wszystkie zadania będą ocenione.
        </p>
      </div>
      {open.map((t) => (
        <OcenaZadania
          key={t.number}
          task={t}
          sheetId={sheet.id}
          value={(answers[t.number] as OpenAnswer | undefined) ?? {}}
          onChange={(a) => onAnswer(t.number, a)}
          stan={stan[t.number]}
          onRetry={() => onRetry(t.number)}
        />
      ))}
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <button className="btn btn-primary" onClick={onShowResult} disabled={!gotowe}>
          Pokaż wynik
        </button>
        {!gotowe && (
          <p className="muted" style={{ marginTop: 8 }}>
            Zostało do oceny: {zostalo} {zostalo === 1 ? 'zadanie' : zostalo < 5 ? 'zadania' : 'zadań'}.
          </p>
        )}
      </div>
    </>
  );
}
