import { useRef, useState } from 'react';
import type { OpenAnswer, OpenTask } from '../../data/types';
import { compressImage, gradeOpen, GradeError, type GradeResult } from '../../lib/aiClient';
import { doZapisu } from '../../lib/autoOcena';
import { KEYBOARD, lineToTex, normalizeForAI } from '../../lib/mathInput';
import { Tex } from '../Tex';

/** Pole rozwiązania: klawiatura matematyczna i podgląd wzorów. */
export function OpenTextInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const insert = (ins: string) => {
    const el = ref.current;
    if (!el) return onChange(value + ins);
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ins + value.slice(end);
    onChange(next);
    const caret = ins.endsWith('()') ? start + ins.length - 1 : start + ins.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };
  const lines = value.split('\n').filter((l) => l.trim());
  return (
    <div>
      <label className="label" htmlFor="rozw" style={{ display: 'block', marginBottom: 6 }}>
        Twoje rozwiązanie
      </label>
      <textarea
        id="rozw"
        ref={ref}
        className="answer-box"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={'Pisz krok po kroku, każde obliczenie w nowej linii.\nUłamek: 3/4   potęga: a^2   pierwiastek: sqrt(18)'}
        disabled={disabled}
      />
      {!disabled && (
        <div className="mathkbd" aria-label="Znaki matematyczne">
          {KEYBOARD.map((k) => (
            <button key={k.label} type="button" title={k.title} aria-label={k.title} onClick={() => insert(k.insert)}>
              {k.label}
            </button>
          ))}
        </div>
      )}
      {lines.length > 0 && (
        <div className="preview" aria-label="Podgląd zapisu">
          {lines.map((l, i) => (
            <div key={i}>
              <Tex>{`$${lineToTex(l)}$`}</Tex>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function zrodlo(v: OpenAnswer): string {
  if (v.awarded === undefined) return 'bez oceny';
  if (v.source === 'ai') return 'ocena AI, orientacyjna';
  if (v.source === 'reczne') return 'wpisane ręcznie (tryb testowy)';
  if (v.source === 'brak') return 'nie rozwiązane';
  return 'ocena zapisana';
}

/** Wynik oceny AI z rozbiciem na kryteria CKE. */
export function GradeView({ result, task }: { result: GradeResult; task: OpenTask }) {
  const full = result.points === task.points;
  return (
    <div className={`feedback ${result.unreadable ? 'info' : full ? 'ok' : 'bad'}`} role="status">
      {result.unreadable ? (
        <strong>
          {result.wrongTask
            ? `To zdjęcie wygląda na inne zadanie. Zrób zdjęcie rozwiązania zadania ${task.number}.`
            : 'Nie udało się odczytać zdjęcia. Zrób zdjęcie z góry, w dobrym świetle, całej kartki.'}
        </strong>
      ) : (
        <strong>
          {result.demo ? 'Tryb testowy bez AI: poniżej kryteria CKE' : `Ocena AI (orientacyjna): ${result.points}/${task.points} pkt`}
        </strong>
      )}
      {result.cropped && <p>Rozwiązanie mogło nie zmieścić się na zdjęciu. Oceniliśmy tylko to, co widać.</p>}
      {result.transcription && (
        <details style={{ marginTop: 8 }}>
          <summary>Jak odczytano rozwiązanie</summary>
          <div style={{ whiteSpace: 'pre-wrap', marginTop: 6 }}>{result.transcription}</div>
        </details>
      )}
      {result.criteria.length > 0 && (
        <ul className="expl">
          {result.criteria.map((c, i) => (
            <li key={i}>
              {c.met ? '✓ ' : '✗ '}
              {c.description}
              {c.comment ? ` — ${c.comment}` : ''}
            </li>
          ))}
        </ul>
      )}
      {result.feedback && <p style={{ margin: '8px 0 0' }}>{result.feedback}</p>}
    </div>
  );
}

/**
 * Pełny blok odpowiedzi otwartej: wpisanie albo zdjęcie i ocena AI.
 * Punkty przyznaje AI według kryteriów CKE, bez zatwierdzania przez rodzica.
 * Jedna ocena na zadanie w podejściu. Ręczne punkty tylko w trybie testowym bez klucza AI.
 * Uwaga: dopóki postęp jest w localStorage, zasadę jednej oceny pilnuje tylko przeglądarka.
 */
export function OpenAnswerBlock({
  task,
  sheetId,
  value,
  onChange,
  gradeMode,
  readOnly,
}: {
  task: OpenTask;
  sheetId: string;
  value: OpenAnswer;
  onChange: (v: OpenAnswer) => void;
  /** false w trakcie arkusza: tylko zapis rozwiązania, bez oceny (jak na egzaminie). */
  gradeMode: boolean;
  /** Wynik arkusza (B-06): ocena już zapadła, bez zdjęć i bez ponownej oceny. */
  readOnly?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    try {
      setImage(await compressImage(f));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const grade = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await gradeOpen({
        sheetId,
        taskNumber: task.number,
        text: value.text ? normalizeForAI(value.text) : undefined,
        image: image ?? undefined,
      });
      setResult(r);
      if (!r.unreadable && !r.demo) onChange({ ...value, awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się.');
    } finally {
      setBusy(false);
    }
  };

  const hasInput = Boolean(value.text?.trim()) || Boolean(image);
  const graded = value.awarded !== undefined;
  // Ocena zapisana w odpowiedzi (np. automatyczna po oddaniu arkusza albo sprzed odświeżenia strony).
  const shown: GradeResult | null =
    result ??
    (value.grade && value.awarded !== undefined
      ? { ...value.grade, points: value.awarded, maxPoints: task.points, unreadable: false, demo: false }
      : null);

  if (readOnly) {
    return (
      <div>
        {value.text?.trim() && <OpenTextInput value={value.text} onChange={() => undefined} disabled />}
        {shown && <GradeView result={shown} task={task} />}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
          <strong>
            {value.awarded ?? 0}/{task.points} pkt
          </strong>
          <span className="muted" style={{ fontSize: 13 }}>{zrodlo(value)}</span>
          {value.source === 'ai' &&
            (value.disputed ? (
              <span className="muted" style={{ fontSize: 13 }}>· zgłoszone do sprawdzenia</span>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => onChange({ ...value, disputed: true })}>
                Nie zgadzam się z oceną
              </button>
            ))}
        </div>
      </div>
    );
  }

  if (!gradeMode) {
    return (
      <div>
        <OpenTextInput value={value.text ?? ''} onChange={(text) => onChange({ ...value, text })} />
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>
          Piszesz na kartce? Zostaw pole puste. Po oddaniu arkusza zrobisz zdjęcie rozwiązania.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Po oddaniu arkusza rozwiązania nie da się już poprawić, można tylko dodać zdjęcie z kartki. */}
      {value.text?.trim() ? (
        <OpenTextInput value={value.text} onChange={() => undefined} disabled />
      ) : (
        <p className="muted" style={{ fontSize: 14 }}>Brak wpisanego rozwiązania. Dodaj zdjęcie kartki, jeśli zadanie było rozwiązane na papierze.</p>
      )}

      {!graded && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => pickPhoto(e.target.files?.[0])}
          />
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            {image ? 'Zmień zdjęcie kartki' : 'Zdjęcie rozwiązania z kartki'}
          </button>
          <button type="button" className="btn btn-primary" onClick={grade} disabled={!hasInput || busy}>
            {busy ? 'Sprawdzam…' : 'Sprawdź z AI'}
          </button>
        </div>
      )}
      {!graded && hasInput && !result && (
        <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>Każde zadanie AI ocenia raz w tym podejściu, więc sprawdź, czy zdjęcie jest wyraźne.</p>
      )}
      {image && (
        <img src={image} alt="Zdjęcie rozwiązania" style={{ marginTop: 10, maxHeight: 220, borderRadius: 12, border: '1px solid var(--line)' }} />
      )}
      {error && <div className="feedback bad" role="alert">{error}</div>}
      {shown && <GradeView result={shown} task={task} />}

      {result?.demo && !graded && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
          <span className="muted" style={{ fontSize: 14 }}>Tryb testowy bez AI, wpisz punkty:</span>
          {Array.from({ length: task.points + 1 }, (_, p) => (
            <button
              key={p}
              type="button"
              className="opt"
              style={{ minHeight: 40, width: 48, justifyContent: 'center', padding: 0 }}
              onClick={() => onChange({ ...value, awarded: p, source: 'reczne' })}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {graded && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
          <strong>
            {value.awarded}/{task.points} pkt
          </strong>
          <span className="muted" style={{ fontSize: 13 }}>
            {zrodlo(value)}
          </span>
          {value.source === 'ai' &&
            (value.disputed ? (
              <span className="muted" style={{ fontSize: 13 }}>· zgłoszone do sprawdzenia</span>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => onChange({ ...value, disputed: true })}>
                Nie zgadzam się z oceną
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
