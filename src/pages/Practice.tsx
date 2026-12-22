import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { TaskView } from '../components/TaskView';
import { OcenaZadania } from '../components/OcenaOtwartych';
import { OpenTextInput } from '../components/questions/Open';
import { gradeOpen, GradeError } from '../lib/aiClient';
import { doZapisu } from '../lib/autoOcena';
import { normalizeForAI } from '../lib/mathInput';
import { getSheet } from '../data/sheets';
import type { AnswerMap, OpenAnswer, OpenTask } from '../data/types';
import { DZIALY } from '../data/types';
import { isAnswered, scoreClosed } from '../lib/grading';
import { recordOne } from '../lib/practice';
import { keyOf } from '../lib/daily';

/** Zadanie otwarte: najpierw ocena (zdjęcie, wpisany tekst albo „Nie rozwiązałem”), wzorzec dopiero potem (B-21). */
function OcenaWCwiczeniu({ task, sheetId, onOcena }: { task: OpenTask; sheetId: string; onOcena: (a: OpenAnswer) => void }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);

  const ocenWpisane = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await gradeOpen({ sheetId, taskNumber: task.number, text: normalizeForAI(text) });
      if (r.demo) setDemo(true);
      else onOcena({ text, awarded: r.points, source: 'ai', grade: doZapisu(r) });
    } catch (e) {
      setError(e instanceof GradeError ? e.message : 'Ocena nie powiodła się. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <OcenaZadania task={task} sheetId={sheetId} value={{}} onChange={onOcena} onRetry={() => undefined} />
      <details className="card">
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Wolę wpisać rozwiązanie</summary>
        <div style={{ marginTop: 12 }}>
          <OpenTextInput value={text} onChange={setText} disabled={busy} />
          {demo ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
              <span className="muted">Tryb testowy bez AI, wpisz punkty:</span>
              {Array.from({ length: task.points + 1 }, (_, p) => (
                <button key={p} type="button" className="opt" onClick={() => onOcena({ text, awarded: p, source: 'reczne' })}>{p}</button>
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

/** Nowe zadanie w adresie = czysty stan, bez odpowiedzi i wzorca z poprzedniego. */
export default function Practice() {
  const { sheetId = '', num = '' } = useParams();
  return <Cwiczenie key={`${sheetId}-${num}`} sheetId={sheetId} num={num} />;
}

/** Jedno zadanie do przećwiczenia, bez zegara. Wynik nie liczy się do arkuszy. */
function Cwiczenie({ sheetId, num }: { sheetId: string; num: string }) {
  const sheet = getSheet(sheetId);
  const task = sheet?.tasks.find((t) => t.number === Number(num));
  const [answer, setAnswer] = useState<AnswerMap[number]>(undefined);
  const [reveal, setReveal] = useState(false);

  if (!sheet || !task) {
    return (
      <main className="narrow" style={{ padding: 40 }}>
        <p>Nie ma takiego zadania. <Link to="/arkusze">Wróć do arkuszy</Link></p>
      </main>
    );
  }

  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '20px 16px 60px' }}>
        <p className="muted" style={{ marginTop: 0 }}>
          Ćwiczenie · {DZIALY[task.dzialy[0]]} · {sheet.name}, zadanie {task.number}
          {task.skill && <><br /><strong style={{ color: 'var(--ink)' }}>{task.skill}</strong></>}
        </p>
        {task.kind === 'open' && !reveal ? (
          <OcenaWCwiczeniu
            task={task}
            sheetId={sheet.id}
            onOcena={(a) => {
              if (a.awarded === undefined) return;
              setAnswer(a);
              setReveal(true);
              recordOne(keyOf(sheet.id, task.number), a.awarded / task.points);
            }}
          />
        ) : (
          <TaskView task={task} sheetId={sheet.id} answer={answer} onAnswer={setAnswer} reveal={reveal} openReadOnly />
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal && task.kind !== 'open' ? (
            <button
              className="btn btn-primary"
              disabled={!isAnswered(task, answer)}
              onClick={() => {
                setReveal(true);
                recordOne(keyOf(sheet.id, task.number), scoreClosed(task, answer as never) / task.points);
              }}
            >
              Sprawdź
            </button>
          ) : null}
          {/* Bez „następnego z działu”: zadania jednego typu pod rząd uczą słabiej niż przemieszane (Rohrer i in. 2020). */}
          <Link className="btn btn-dark" to="/dzis">Dzisiejsze 20 minut →</Link>
        </div>
      </main>
    </>
  );
}
