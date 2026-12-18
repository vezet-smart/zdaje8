import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { TaskView } from '../components/TaskView';
import { DZIALY, type AnswerMap, type OpenAnswer } from '../data/types';
import { findTask, pickExample } from '../lib/daily';
import { WorkedExample } from '../components/WorkedExample';
import { isAnswered, scoreClosed } from '../lib/grading';
import { markDone, todaySet } from '../lib/practice';
import { store } from '../lib/store';

/** Dzisiejsze 20 minut: jedno zadanie na ekranie, sprawdzenie, dalej. */
export default function Daily() {
  const [set, setSet] = useState(() => todaySet());
  const items = useMemo(() => set.keys.map((k) => findTask(k)).filter(Boolean) as NonNullable<ReturnType<typeof findTask>>[], [set.keys]);
  const firstOpen = items.findIndex((p) => set.done[p.key] === undefined);
  const [idx, setIdx] = useState(firstOpen < 0 ? items.length : firstOpen);
  const [answer, setAnswer] = useState<AnswerMap[number]>(undefined);
  const [reveal, setReveal] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [exampleSeen, setExampleSeen] = useState<Record<string, boolean>>({});

  const doneCount = Object.keys(set.done).length;
  const cur = items[idx];

  const next = () => {
    setAnswer(undefined);
    setReveal(false);
    setIdx((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  // Koniec zestawu
  if (!cur) {
    const good = Object.values(set.done).filter((s) => s >= 0.99).length;
    const wrong = items.filter((p) => (set.done[p.key] ?? 0) < 0.99);
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <section className="card dark" style={{ padding: 24 }}>
            <div className="label" style={{ color: 'var(--mustard)' }}>Na dziś gotowe</div>
            <div style={{ fontSize: 44, fontWeight: 800, margin: '6px 0' }}>{good} / {items.length} <span style={{ fontSize: 20, color: 'var(--muted-on-dark)' }}>dobrze</span></div>
            <p style={{ lineHeight: 1.5, color: '#E8E3DB' }}>
              {wrong.length === 0
                ? 'Komplet. Te zadania wrócą za kilka tygodni, żeby sprawdzić, czy zostały w głowie.'
                : `Zadania z błędem (${wrong.length}) wrócą za 3 dni. Wtedy pójdą łatwiej.`}
            </p>
            <Link to="/uczen" className="btn btn-primary">Wróć na start</Link>
          </section>
        </main>
      </>
    );
  }

  const check = () => {
    setReveal(true);
    if (cur.task.kind !== 'open') {
      const score = scoreClosed(cur.task, answer as never) / cur.task.points;
      markDone(cur.key, score);
      setSet(todaySet());
    }
  };
  // Powtórka zadania z błędem: najpierw przykład rozwiązany krok po kroku (Barbieri i in. 2023)
  const logNow = store.getTaskLog();
  const isReview = !!logNow[cur.key] && logNow[cur.key].box === 1 && set.done[cur.key] === undefined;
  const example = isReview && !exampleSeen[cur.key] ? pickExample(cur, logNow, set.keys) : undefined;

  const openAwarded = cur.task.kind === 'open' ? (answer as OpenAnswer | undefined)?.awarded : undefined;

  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '16px 16px 60px' }}>
        <div className="daily-head">
          <strong>Dzisiejsze 20 minut</strong>
          <span className="muted">Zadanie {idx + 1} z {items.length}</span>
        </div>
        <div className="daily-dots" aria-hidden="true">
          {items.map((p, i) => {
            const d = set.done[p.key];
            return <span key={p.key} className={d === undefined ? (i === idx ? 'cur' : '') : d >= 0.99 ? 'ok' : 'bad'} />;
          })}
        </div>
        <p className="muted" style={{ fontSize: 14, margin: '10px 0' }}>
          {DZIALY[cur.task.dzialy[0]]}
          {store.getTaskLog()[cur.key] ? ' · powtórka' : ''}
        </p>

        {example ? (
          <WorkedExample task={example.task} onDone={() => { setExampleSeen((x) => ({ ...x, [cur.key]: true })); window.scrollTo({ top: 0 }); }} />
        ) : (
        <>
        <TaskView task={cur.task} sheetId={cur.sheet.id} answer={answer} onAnswer={setAnswer} reveal={reveal} title={cur.task.skill ?? "Zadanie"} />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal ? (
            <button className="btn btn-primary" disabled={cur.task.kind !== 'open' && !isAnswered(cur.task, answer)} onClick={check}>
              {cur.task.kind === 'open' ? 'Pokaż rozwiązanie' : 'Sprawdź'}
            </button>
          ) : cur.task.kind === 'open' && openAwarded === undefined ? (
            <p className="muted" style={{ margin: 0 }}>Porównaj z rozwiązaniem i zaznacz wyżej, ile punktów by było.</p>
          ) : (
            <button
              className="btn btn-dark"
              onClick={() => {
                if (cur.task.kind === 'open' && openAwarded !== undefined) markDone(cur.key, openAwarded / cur.task.points);
                if (idx + 1 >= items.length) store.addMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
                setSet(todaySet());
                next();
              }}
            >
              {idx + 1 >= items.length ? 'Zakończ' : 'Dalej →'}
            </button>
          )}
        </div>
        </>
        )}
        <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Zrobione dziś: {doneCount} z {items.length}. Możesz przerwać i wrócić później.</p>
      </main>
    </>
  );
}
