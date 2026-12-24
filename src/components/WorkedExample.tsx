import { useEffect, useRef } from 'react';
import type { Task } from '../data/types';
import { FigureView } from './TaskView';
import { Tex } from './Tex';

function answerText(t: Task): string {
  if (t.kind === 'choice') {
    const o = t.options.find((x) => x.label === t.answer);
    return `${t.answer}${o ? ` (${o.text})` : ''}`;
  }
  if (t.kind === 'pair') return t.pairs.map((p) => p.answer).join(', ');
  if (t.kind === 'truefalse') return t.statements.map((s) => s.answer).join(', ');
  return t.finalAnswer;
}

/**
 * Przykład rozwiązany krok po kroku, pokazywany przed powtórką zadania z błędem.
 * Barbieri i in. 2023: przykłady rozwiązane krok po kroku poprawiają wyniki z matematyki.
 * Bez dodatkowych pytań „wyjaśnij własnymi słowami” – w tej metaanalizie dawały słabsze wyniki.
 */
export function WorkedExample({ task, onPokaz, onDone }: { task: Task; /** Przykład jest na ekranie. */ onPokaz: () => void; onDone: () => void }) {
  const pokaz = useRef(onPokaz);
  useEffect(() => pokaz.current(), []);
  const steps = task.kind === 'open' ? task.solutions[0]?.steps ?? [] : task.explanation;
  return (
    <article className="task worked">
      <div className="label" style={{ color: 'var(--red-ink)' }}>Najpierw przykład</div>
      <p className="muted" style={{ marginTop: 4 }}>Przeczytaj, jak rozwiązano podobne zadanie. Potem zrobisz swoje.</p>
      {task.intro.map((p, i) => <Tex key={i} as="p">{p}</Tex>)}
      {task.figure && <FigureView f={task.figure} />}
      {task.table && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>{task.table.head.map((h, i) => <th key={i} scope="col"><Tex>{h}</Tex></th>)}</tr></thead>
            <tbody>{task.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Tex>{c}</Tex></td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <Tex as="p">{task.instruction}</Tex>
      {task.kind === 'choice' && task.stem && <Tex as="p">{task.stem}</Tex>}
      {task.kind === 'choice' && (
        <ul className="ex-opts">{task.options.map((o) => <li key={o.label}><strong>{o.label}.</strong> <Tex>{o.text}</Tex></li>)}</ul>
      )}
      {task.kind === 'pair' && task.pairs.map((p, i) => (
        <Tex key={i} as="p">{`${p.text.replace('___', '___')} (${p.options.map((o) => `${o.label}: ${o.text}`).join(' / ')})`}</Tex>
      ))}
      {task.kind === 'truefalse' && (
        <ol className="ex-opts">{task.statements.map((s, i) => <li key={i}><Tex>{s.text}</Tex></li>)}</ol>
      )}
      <div className="feedback info">
        <strong>Rozwiązanie krok po kroku</strong>
        <ol className="expl">{steps.map((s, i) => <li key={i}><Tex>{s}</Tex></li>)}</ol>
        <p><strong>Odpowiedź: </strong><Tex>{answerText(task)}</Tex></p>
      </div>
      <button className="btn btn-dark" style={{ marginTop: 14 }} onClick={onDone}>Teraz Twoje zadanie →</button>
    </article>
  );
}
