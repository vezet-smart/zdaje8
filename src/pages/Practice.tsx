import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { TaskView } from '../components/TaskView';
import { getSheet } from '../data/sheets';
import type { AnswerMap } from '../data/types';
import { DZIALY } from '../data/types';
import { isAnswered, scoreClosed } from '../lib/grading';
import { recordOne } from '../lib/practice';
import { keyOf } from '../lib/daily';
import { store } from '../lib/store';

/** Jedno zadanie do przećwiczenia, bez zegara. Wynik nie liczy się do arkuszy. */
export default function Practice() {
  const { sheetId = '', num = '' } = useParams();
  const sheet = getSheet(sheetId);
  const task = sheet?.tasks.find((t) => t.number === Number(num));
  const [answer, setAnswer] = useState<AnswerMap[number]>(undefined);
  const [reveal, setReveal] = useState(false);
  const [startedAt] = useState(() => Date.now());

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
      <main className="narrow" style={{ padding: '20px 16px 60px' }} key={`${sheetId}-${num}`}>
        <p className="muted" style={{ marginTop: 0 }}>
          Ćwiczenie · {DZIALY[task.dzialy[0]]} · {sheet.name}, zadanie {task.number}
          {task.skill && <><br /><strong style={{ color: 'var(--ink)' }}>{task.skill}</strong></>}
        </p>
        <TaskView task={task} sheetId={sheet.id} answer={answer} onAnswer={setAnswer} reveal={reveal} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal ? (
            <button
              className="btn btn-primary"
              disabled={!isAnswered(task, answer) && task.kind !== 'open'}
              onClick={() => {
                setReveal(true);
                if (task.kind !== 'open') recordOne(keyOf(sheet.id, task.number), scoreClosed(task, answer as never) / task.points);
                store.addMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
              }}
            >
              {task.kind === 'open' ? 'Pokaż rozwiązanie i oceń' : 'Sprawdź'}
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => { setAnswer(undefined); setReveal(false); }}>Spróbuj jeszcze raz</button>
          )}
          {/* Bez „następnego z działu”: zadania jednego typu pod rząd uczą słabiej niż przemieszane (Rohrer i in. 2020). */}
          <Link className="btn btn-dark" to="/dzis">Dzisiejsze 20 minut →</Link>
        </div>
      </main>
    </>
  );
}
