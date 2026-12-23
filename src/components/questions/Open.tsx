import { useRef } from 'react';
import type { OpenAnswer, OpenTask } from '../../data/types';
import type { GradeResult } from '../../lib/aiClient';
import { KEYBOARD, lineToTex } from '../../lib/mathInput';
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

/** Ocena AI zapisana razem z odpowiedzią. */
export function zapisanaOcena(value: OpenAnswer, task: OpenTask): GradeResult | null {
  return value.grade && value.awarded !== undefined
    ? { ...value.grade, points: value.awarded, maxPoints: task.points, unreadable: false, demo: false }
    : null;
}

/** Wynik oceny AI z rozbiciem na kryteria CKE. */
export function GradeView({ result, task }: { result: GradeResult; task: OpenTask }) {
  const full = result.points === task.points;
  return (
    <div className={`feedback ${result.unreadable ? 'info' : full ? 'ok' : 'bad'}`} role="status">
      {result.unreadable ? (
        <strong>
          {result.wrongTask
            ? 'To zdjęcie wygląda na inne zadanie. Zrób zdjęcie rozwiązania tego zadania.'
            : 'Nie udało się odczytać zdjęcia. Zrób zdjęcie z góry, w dobrym świetle, całej kartki.'}
        </strong>
      ) : (
        <strong>
          {result.demo ? 'Tryb testowy bez AI: poniżej kryteria CKE' : `Ocena AI (orientacyjna): ${result.points}/${task.points} pkt`}
        </strong>
      )}
      {result.niepewna && !result.unreadable && <p><strong>Ta ocena jest niepewna.</strong> Porównaj swoje rozwiązanie z kryteriami. Jeśli punkty się nie zgadzają, zgłoś to przy wyniku.</p>}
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
 * Odpowiedź otwarta w zadaniu: przed oceną tylko zapis rozwiązania, po ocenie wynik do odczytu.
 * Zdjęcia i ocena są w OcenaZadania, zawsze PRZED pokazaniem wzorca (B-06, B-21).
 */
export function OpenAnswerBlock({
  task,
  value,
  onChange,
  graded,
}: {
  task: OpenTask;
  value: OpenAnswer;
  onChange: (v: OpenAnswer) => void;
  /** true, gdy ocena już zapadła i widać wzorzec. */
  graded: boolean;
}) {
  if (!graded) {
    return (
      <div>
        <OpenTextInput value={value.text ?? ''} onChange={(text) => onChange({ ...value, text })} />
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>
          Piszesz na kartce? Zostaw pole puste. Po oddaniu arkusza zrobisz zdjęcie rozwiązania.
        </p>
      </div>
    );
  }

  const shown = zapisanaOcena(value, task);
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
