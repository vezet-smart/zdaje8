import type { ChoiceTask, PairTask, TrueFalseTask } from '../../data/types';
import { Tex } from '../Tex';

function optClass(selected: boolean, reveal: boolean, correct: boolean) {
  if (reveal && correct) return 'opt right';
  if (reveal && selected && !correct) return 'opt wrong';
  return selected ? 'opt sel' : 'opt';
}

export function ChoiceInput({
  task,
  value,
  onChange,
  reveal,
}: {
  task: ChoiceTask;
  value?: string;
  onChange: (v: string) => void;
  reveal: boolean;
}) {
  // Zadania z szablonów fali A: długie wyrażenia i równania jedno pod drugim, żeby na telefonie nie łamały się w połowie.
  const dlugie = !!task.rdzen && task.options.some((o) => o.text.length > 20 || (o.text.length > 14 && /[=^]/.test(o.text)));
  return (
    <>
      {task.stem && <Tex as="p">{task.stem}</Tex>}
      <div className={dlugie ? 'opts jedna-kolumna' : 'opts'} role="radiogroup" aria-label={`Zadanie ${task.number}`}>
        {task.options.map((o) => (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={value === o.label}
            className={optClass(value === o.label, reveal, o.label === task.answer)}
            onClick={() => onChange(o.label)}
            disabled={reveal}
          >
            <span className="letter">{o.label}</span>
            <Tex>{o.text}</Tex>
          </button>
        ))}
      </div>
    </>
  );
}

export function TrueFalseInput({
  task,
  value = [],
  onChange,
  reveal,
}: {
  task: TrueFalseTask;
  value?: string[];
  onChange: (v: string[]) => void;
  reveal: boolean;
}) {
  const set = (i: number, v: string) => {
    const next = [...value];
    next[i] = v;
    onChange(next);
  };
  return (
    <div>
      {task.statements.map((s, i) => (
        <div className="pf-row" key={i}>
          <Tex as="div">{s.text}</Tex>
          <div className="pf-btns" role="radiogroup" aria-label={`Zdanie ${i + 1}`}>
            {(['P', 'F'] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={value[i] === v}
                aria-label={v === 'P' ? 'Prawda' : 'Fałsz'}
                className={optClass(value[i] === v, reveal, s.answer === v)}
                onClick={() => set(i, v)}
                disabled={reveal}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PairInput({
  task,
  value = [],
  onChange,
  reveal,
}: {
  task: PairTask;
  value?: string[];
  onChange: (v: string[]) => void;
  reveal: boolean;
}) {
  const set = (i: number, v: string) => {
    const next = [...value];
    next[i] = v;
    onChange(next);
  };
  return (
    <div>
      {task.pairs.map((p, i) => {
        const [before, after] = p.text.split('___');
        return (
          <div className="pair" key={i}>
            <div className="txt">
              <Tex>{before ?? ''}</Tex> <span className="blank">{value[i] ?? '?'}</span> <Tex>{after ?? ''}</Tex>
            </div>
            <div className="opts" role="radiogroup" aria-label={`Luka ${i + 1}`}>
              {p.options.map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={value[i] === o.label}
                  className={optClass(value[i] === o.label, reveal, o.label === p.answer)}
                  onClick={() => set(i, o.label)}
                  disabled={reveal}
                >
                  <span className="letter">{o.label}</span>
                  <Tex>{o.text}</Tex>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
