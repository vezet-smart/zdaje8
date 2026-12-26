// Ekran po oddaniu arkusza (B-06): ocena zadań otwartych. Punkty i komentarze widać od razu (wynik częściowy),
// ale wzorcowe rozwiązania i raport dopiero po zakończeniu, żeby nie dało się przepisać ich na kartkę.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AnswerMap, OpenAnswer, OpenTask, Sheet } from '../data/types';
import { Link } from 'react-router-dom';
import { compressImage, gradeOpen, GradeError, OCENA_AI, type GradeResult } from '../lib/aiClient';
import { czytajZdjecie, zapiszZdjecie } from '../lib/zdjecie';
import { STATUS_OCENY, doZapisu, gotoweDoWyniku, statusOceny, wynikCzesciowy, type StatusOceny } from '../lib/autoOcena';
import { GradeView, OpenTextInput, zapisanaOcena } from './questions/Open';
import { FigureView, TableView } from './TaskView';
import { Tex } from './Tex';

/** Stan automatycznej oceny wpisanego rozwiązania. */
export type StanAuto = 'sprawdzam' | 'blad' | 'demo';

export function RecznePunkty({ task, onPick }: { task: OpenTask; onPick: (p: number) => void }) {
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

const KOLOR: Record<StatusOceny, string> = { ocenione: 'badge-ok', czeka: 'badge-mid', brak: 'badge-puste', blad: 'badge-bad' };

function Status({ s }: { s: StatusOceny }) {
  return <span className={`pill ${KOLOR[s]}`}>{STATUS_OCENY[s]}</span>;
}

/** Zdjęcie i ocena jednego zadania otwartego, bez wzorca. Używane po oddaniu arkusza i w ćwiczeniu (B-21). */
export function OcenaZadania({
  task,
  sheetId,
  title,
  value,
  onChange: zapisz,
  stan,
  onRetry,
  onBlad,
  wpisywanie,
  wpisane = false,
  zajete = false,
}: {
  task: OpenTask;
  /** Wpisywanie rozwiązania w edytorze, nad zdjęciem (B-62). Tylko w ćwiczeniach: po oddaniu arkusza jest już za późno na rozwiązywanie. */
  wpisywanie?: (zdjecie: { jest: boolean; wysylane: boolean }) => ReactNode;
  /** Jest już wpisane rozwiązanie, więc „Nie mam rozwiązania” znika i nie da się nim skasować pracy. */
  wpisane?: boolean;
  /** Trwa ocena wpisanego rozwiązania: zdjęcia nie da się wtedy wysłać. */
  zajete?: boolean;
  sheetId: string;
  /** Awaria oceny zdjęcia (true) albo nowa próba (false). Gdy podane, zadanie pokazuje swój status. */
  onBlad?: (blad: boolean) => void;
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
  const ocena = zapisanaOcena(value, task);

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
    if (!image || busy) return;
    setBusy(true);
    setError(null);
    onBlad?.(false);
    try {
      const r = await gradeOpen({ sheetId, taskNumber: task.number, image });
      setLast(r); // przy uciętym kadrze uczeń najpierw decyduje, czy to cała kartka
      if (r.unreadable) setImage(null); // nieczytelne albo inne zadanie: nowe zdjęcie, bez straty oceny
      else if (!r.demo && !r.cropped) onChange({ ...value, awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się. Spróbuj ponownie.');
      onBlad?.(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="task" id={`zadanie-${task.number}`} aria-labelledby={`oc${task.number}-h`}>
      <div className="task-head">
        <h3 id={`oc${task.number}-h`} className="task-no">{title ?? `Zadanie ${task.number}.`}</h3>
        {onBlad ? (
          <Status s={statusOceny(value, stan === 'blad' || error !== null)} />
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
              <strong>Brak odpowiedzi: 0 z {task.points} pkt</strong>
              <button type="button" className="btn btn-ghost" onClick={() => onChange({ text: value.text })}>
                Cofnij, mam rozwiązanie
              </button>
            </>
          ) : (
            <strong>{value.awarded} z {task.points} pkt</strong>
          )}
          {ocena && <div style={{ flexBasis: '100%' }}><GradeView result={ocena} task={task} /></div>}
        </div>
      ) : typed ? (
        <div style={{ marginTop: 12 }}>
          {stan === 'blad' ? (
            <div className="feedback bad" role="alert">
              <strong>Błąd techniczny, nie błąd w rozwiązaniu.</strong> Rozwiązanie jest zapisane.{' '}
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
          {wpisywanie?.({ jest: image !== null, wysylane: busy })}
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
          <div className={wpisywanie ? 'sposoby' : undefined} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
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
                <button type="button" className="btn btn-primary" onClick={send} disabled={busy || zajete}>
                  {busy ? 'Sprawdzam…' : 'Wyślij do oceny'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy || zajete}>
                  Zmień zdjęcie
                </button>
              </>
            ) : (
              <button type="button" className={wpisywanie ? 'btn btn-sposob' : 'btn btn-primary'} onClick={() => fileRef.current?.click()} disabled={zajete}>
                {wpisywanie && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z" /></svg>}
                Zrób zdjęcie lub wgraj plik
              </button>
            )}
            {!wpisane && <button
              type="button"
              className={wpisywanie ? 'btn btn-cichy' : 'btn btn-ghost'}
              onClick={() => onChange({ ...value, awarded: 0, source: 'brak' })}
              disabled={busy || zajete}
            >
              Nie mam rozwiązania
            </button>}
          </div>
          {!image && !last && (
            <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Jedno zdjęcie tylko tego zadania, z góry, w dobrym świetle.{OCENA_AI && ' AI ocenia je raz.'} Nie podpisuj kartki.{' '}
              <Link to="/prywatnosc#zdjecia" target="_blank">Co się dzieje ze zdjęciem</Link>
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
  const odp = (n: number) => (answers[n] as OpenAnswer | undefined) ?? {};
  const [awarie, setAwarie] = useState<Record<number, boolean>>({});
  const gotowe = gotoweDoWyniku(sheet, answers);
  const w = wynikCzesciowy(sheet, answers);
  // Oddać jako puste można tylko to, czego uczeń nie wpisał ani nie sfotografował.
  const puste = open.filter((t) => w.czeka.includes(t.number) && !odp(t.number).text?.trim() && !czytajZdjecie(sheet.id, t.number)).map((t) => t.number);
  return (
    <>
      <div className="card" style={{ background: 'var(--ink)', color: 'var(--white)', marginBottom: 18, padding: 22 }}>
        <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Arkusz oddany</div>
        <h2 style={{ fontSize: 26, margin: '6px 0 8px' }}>{gotowe ? 'Wszystko ocenione' : 'Oceń zadania otwarte'}</h2>
        <p style={{ margin: 0, color: 'var(--muted-on-dark)' }}>
          Przy każdym zadaniu rozwiązanym na kartce zrób zdjęcie. Punkty zobaczysz od razu, a rozwiązania i raport,
          gdy wszystkie zadania będą miały ocenę albo „Brak odpowiedzi”.
        </p>
      </div>
      <section className="card" aria-labelledby="czesciowy-h" style={{ marginBottom: 18 }}>
        <h3 id="czesciowy-h" style={{ marginTop: 0 }}>{gotowe ? 'Wynik jest gotowy' : 'Wynik częściowy, jeszcze nie końcowy'}</h3>
        <p style={{ fontSize: 22, margin: '4px 0' }}><strong>{w.total} z {w.max} pkt</strong> <span className="muted" style={{ fontSize: 15 }}>w sprawdzonych zadaniach</span></p>
        <p className="muted" style={{ margin: '0 0 10px' }}>
          Zamknięte: {w.zamkniete[0]} z {w.zamkniete[1]} pkt.
          {w.czeka.length > 0 && ` Na ocenę ${w.czeka.length === 1 ? 'czeka 1 zadanie' : w.czeka.length < 5 ? `czekają ${w.czeka.length} zadania` : `czeka ${w.czeka.length} zadań`} za ${sheet.maxPoints - w.max} pkt. To nie są błędy.`}
        </p>
        <ul className="statusy">
          {open.map((t) => (
            <li key={t.number}>
              <button type="button" className="link-btn" onClick={() => document.getElementById(`zadanie-${t.number}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Zadanie {t.number}</button>
              <span>
                {odp(t.number).awarded !== undefined && <strong>{odp(t.number).awarded}/{t.points} </strong>}
                <Status s={statusOceny(odp(t.number), stan[t.number] === 'blad' || awarie[t.number])} />
              </span>
            </li>
          ))}
        </ul>
      </section>
      {open.map((t) => (
        <OcenaZadania
          key={t.number}
          task={t}
          sheetId={sheet.id}
          value={odp(t.number)}
          onChange={(a) => onAnswer(t.number, a)}
          stan={stan[t.number]}
          onRetry={() => onRetry(t.number)}
          onBlad={(b) => setAwarie((x) => ({ ...x, [t.number]: b }))}
        />
      ))}
      <div style={{ display: 'grid', justifyItems: 'center', gap: 10, marginTop: 20 }}>
        <button className="btn btn-primary" onClick={onShowResult} disabled={!gotowe}>
          Pokaż pełny wynik
        </button>
        {puste.length > 0 && <OddajPuste numery={puste} onOddaj={() => puste.forEach((n) => onAnswer(n, { ...odp(n), awarded: 0, source: 'brak' }))} />}
        {!gotowe && puste.length === 0 && <p className="muted" style={{ margin: 0 }}>Pełny wynik pojawi się, gdy ocenimy pozostałe zadania.</p>}
      </div>
    </>
  );
}

/** Świadome oddanie zadań bez rozwiązania, bez zdjęcia. Potwierdza drugie dotknięcie, tak jak oddanie arkusza. */
function OddajPuste({ numery, onOddaj }: { numery: number[]; onOddaj: () => void }) {
  const [pytanoO, setPytanoO] = useState<number | null>(null);
  useEffect(() => {
    if (pytanoO === null) return;
    const t = setTimeout(() => setPytanoO(null), 5000);
    return () => clearTimeout(t);
  }, [pytanoO]);
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={() => {
        if (pytanoO === null) setPytanoO(Date.now());
        else if (Date.now() - pytanoO > 600) onOddaj();
      }}
    >
      {pytanoO === null ? `Nie mam rozwiązań pozostałych zadań (${numery.length})` : `Oddać zad. ${numery.join(', ')} jako puste, 0 pkt?`}
    </button>
  );
}
