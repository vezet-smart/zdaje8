import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { OcenaWCwiczeniu } from '../components/OcenaWCwiczeniu';
import { Podpowiedz } from '../components/Podpowiedz';
import { PrzyciskBrudnopisu } from '../components/brudnopis/PrzyciskBrudnopisu';
import { wskazowka } from '../data/wskazowki';
import { NaglowekZadania } from '../components/NaglowekZadania';
import { TaskView } from '../components/TaskView';
import { getSheet } from '../data/sheets';
import type { AnswerMap } from '../data/types';
import { DZIALY } from '../data/types';
import { isAnswered, scoreClosed } from '../lib/grading';
import { recordOne } from '../lib/practice';
import { zapiszPomoc } from '../lib/proby';
import { keyOf } from '../lib/daily';
import { dayKey } from '../lib/daty';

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
  const [podpowiedz, setPodpowiedz] = useState(false);
  const [sesja] = useState(() => `cwicz-${dayKey()}`);

  if (!sheet || !task) {
    return (
      <main className="narrow" style={{ padding: 40 }}>
        <p>Nie ma takiego zadania. <Link to="/arkusze">Wróć do arkuszy</Link></p>
      </main>
    );
  }

  const tekst = wskazowka(task);
  const pomoc = tekst ? { tekst, otwarta: podpowiedz, onPokaz: () => { setPodpowiedz(true); zapiszPomoc(keyOf(sheet.id, task.number), { podpowiedz: true }); } } : undefined;

  return (
    <>
      <NaglowekZadania tytul="Ćwiczenie" wyjscie="/uczen" cofnij />
      <main className="narrow" style={{ padding: '8px 16px 60px' }}>
        <p className="muted" style={{ marginTop: 0 }}>
          {DZIALY[task.dzialy[0]]} · {sheet.name}, zadanie {task.number}
          {task.skill && <><br /><strong style={{ color: 'var(--ink)' }}>{task.skill}</strong></>}
        </p>
        {task.kind === 'open' && !reveal ? (
          <OcenaWCwiczeniu
            task={task}
            sheetId={sheet.id}
            sesja={sesja}
            onOcena={(a, awarded, zPodpowiedzia) => {
              setAnswer(a);
              setReveal(true);
              recordOne(keyOf(sheet.id, task.number), awarded / task.points, undefined, zPodpowiedzia, a.source);
            }}
          />
        ) : (
          <TaskView task={task} answer={answer} onAnswer={setAnswer} reveal={reveal} brudnopis={<PrzyciskBrudnopisu task={task} sesja={sesja} podpowiedz={pomoc} sprawdzone={reveal} />} />
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal && task.kind !== 'open' ? (
            <>
            <button
              className="btn btn-primary"
              disabled={!isAnswered(task, answer)}
              onClick={() => {
                setReveal(true);
                recordOne(keyOf(sheet.id, task.number), scoreClosed(task, answer as never) / task.points, undefined, podpowiedz);
              }}
            >
              Sprawdź
            </button>
            {pomoc && <Podpowiedz {...pomoc} />}
            </>
          ) : null}
          {/* Bez „następnego z działu”: zadania jednego typu pod rząd uczą słabiej niż przemieszane (Rohrer i in. 2020). */}
          <Link className="btn btn-dark" to="/dzis">Dzisiejsze 20 minut →</Link>
        </div>
      </main>
    </>
  );
}
