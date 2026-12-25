import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AnswerMap, ClosedAnswer, Figure, OpenAnswer, Task } from '../data/types';
import { scoreClosed } from '../lib/grading';
import { ChoiceInput, PairInput, TrueFalseInput } from './questions/Closed';
import { OpenAnswerBlock } from './questions/Open';
import { Tex } from './Tex';

export function FigureView({ f }: { f: Figure }) {
  if (f.src.trim().startsWith('<svg')) {
    return (
      <figure role="img" aria-label={f.alt} style={{ maxWidth: f.width ?? 520, marginInline: 'auto' }}>
        {/* Rysunki SVG są częścią naszych danych (rysowane na nowo), nie treścią od użytkownika. */}
        <div dangerouslySetInnerHTML={{ __html: f.src }} style={{ width: '100%' }} />
      </figure>
    );
  }
  return (
    <figure>
      <img src={f.src} alt={f.alt} style={{ maxWidth: f.width ?? 520 }} loading="lazy" />
    </figure>
  );
}

/** Tabela danych z treści zadania. */
export function TableView({ table }: { table: NonNullable<Task['table']> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zaSzeroka, setZaSzeroka] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sprawdz = () => setZaSzeroka(el.scrollWidth > el.clientWidth + 1);
    sprawdz();
    if (typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(sprawdz);
    o.observe(el);
    if (el.firstElementChild) o.observe(el.firstElementChild); // wzory i font dochodzą później
    return () => o.disconnect();
  }, []);
  return (
    <>
    {zaSzeroka && <p className="table-hint">Tabela jest szersza niż ekran. Przesuń ją w bok →</p>}
    <div className="table-wrap" ref={ref} tabIndex={zaSzeroka ? 0 : undefined}>
      <table className="data-table">
        <thead>
          <tr>{table.head.map((h, i) => <th key={i} scope="col"><Tex>{h}</Tex></th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row"><Tex>{c}</Tex></th> : <td key={j}><Tex>{c}</Tex></td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

/** Samo zadanie. Skąd bierze się opis błędu, mówi `skadBlad`: aplikacja ma cały bank, a demo tylko swoje zadanie. */
export function WidokZadania({
  task,
  answer,
  onAnswer,
  reveal,
  title,
  skadBlad,
  brudnopis,
}: {
  task: Task;
  answer: AnswerMap[number];
  onAnswer: (a: AnswerMap[number]) => void;
  reveal: boolean;
  /** Nagłówek zamiast „Zadanie N.” (np. w zestawie dziennym, gdzie numer z arkusza by mylił). */
  title?: string;
  skadBlad: (task: Task, wybrane: string[]) => string | undefined;
  /** Przycisk brudnopisu (B-59), między treścią a odpowiedziami. Strona startowa go nie podaje, więc go nie pobiera. */
  brudnopis?: ReactNode;
}) {
  const got = task.kind === 'open' ? (answer as OpenAnswer | undefined)?.awarded : scoreClosed(task, answer as ClosedAnswer);
  return (
    <article className="task" id={`zadanie-${task.number}`} aria-labelledby={`z${task.number}-h`}>
      <div className="task-head">
        <h3 id={`z${task.number}-h`} className="task-no">
          {title ?? `Zadanie ${task.number}.`}
        </h3>
        {reveal && got !== undefined ? (
          <span className={`pill ${got === task.points ? 'badge-ok' : got > 0 ? 'badge-mid' : 'badge-bad'}`}>
            {got}/{task.points} pkt
          </span>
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
      <div className="instr-spacer" />
      {task.kind === 'choice' && task.stem && <Tex as="p">{task.stem}</Tex>}
      {brudnopis}

      {task.kind === 'choice' && (
        <ChoiceInput task={task} value={answer as string | undefined} onChange={onAnswer} reveal={reveal} />
      )}
      {task.kind === 'truefalse' && (
        <TrueFalseInput task={task} value={answer as string[] | undefined} onChange={onAnswer} reveal={reveal} />
      )}
      {task.kind === 'pair' && (
        <PairInput task={task} value={answer as string[] | undefined} onChange={onAnswer} reveal={reveal} />
      )}
      {task.kind === 'open' && (
        <OpenAnswerBlock
          task={task}
          value={(answer as OpenAnswer | undefined) ?? {}}
          onChange={onAnswer}
          graded={reveal}
        />
      )}

      {reveal && task.kind !== 'open' && answer !== undefined && got === 0 && (() => {
        const chosen = Array.isArray(answer) ? (answer as (string | undefined)[]).map((x) => x ?? '') : [String(answer)];
        const why = skadBlad(task, chosen);
        return why ? (
          <div className="feedback bad">
            <strong>Skąd ten błąd</strong>
            <Tex as="p">{why}</Tex>
          </div>
        ) : null;
      })()}
      {reveal && (
        <div className="feedback info">
          {task.kind === 'open' ? (
            <>
              <strong>Wynik: {task.finalAnswer}</strong>
              {task.solutions.map((s) => (
                <div key={s.label} style={{ marginTop: 8 }}>
                  <div className="label" style={{ marginTop: 6 }}>{s.label}</div>
                  <ol className="expl">
                    {s.steps.map((st, i) => (
                      <li key={i}><Tex>{st}</Tex></li>
                    ))}
                  </ol>
                </div>
              ))}
              <div className="label" style={{ marginTop: 10 }}>Jak przyznaje się punkty</div>
              <ul className="expl">
                {task.grading.map((g, i) => (
                  <li key={i}><strong>{g.points} pkt:</strong> <Tex>{g.description}</Tex></li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <strong>Wyjaśnienie</strong>
              <ol className="expl">
                {task.explanation.map((e, i) => (
                  <li key={i}><Tex>{e}</Tex></li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </article>
  );
}
