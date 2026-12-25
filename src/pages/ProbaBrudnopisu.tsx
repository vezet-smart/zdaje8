import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PrzyciskBrudnopisu } from '../components/brudnopis/PrzyciskBrudnopisu';
import { Brand } from '../components/Logo';
import { Podpowiedz } from '../components/Podpowiedz';
import { TaskView } from '../components/TaskView';
import type { AnswerMap } from '../data/types';
import { wskazowka } from '../data/wskazowki';
import { findTask } from '../lib/daily';
import { isAnswered } from '../lib/grading';

/** Zadania z arkuszy do ćwiczeń, po jednym na każdy rodzaj zapisu. Próbnych tu nie ma. */
export const ZADANIA_PROBY: { klucz: string; nazwa: string }[] = [
  { klucz: 'cke-2020-czerwiec#6', nazwa: 'Pierwiastki' },
  { klucz: 'cke-2020-czerwiec#2', nazwa: 'Ułamki' },
  { klucz: 'cke-2019-czerwiec#5', nazwa: 'Algebra' },
  { klucz: 'cke-2023-maj#12', nazwa: 'Figura' },
  { klucz: 'cke-2020-lipiec#3', nazwa: 'Procenty' },
  { klucz: 'cke-2025-maj#8', nazwa: 'Potęgi' },
  { klucz: 'cke-2024-czerwiec#14', nazwa: 'Zadanie z treścią' },
];

/** Strona próbna brudnopisu (B-59, krok A0). Odpowiedzi żyją tylko na tym ekranie: bez wyników, XP i historii nauki. */
export default function ProbaBrudnopisu() {
  // Numer w adresie: po odświeżeniu wraca to samo zadanie, razem z otwartym brudnopisem.
  const [params, setParams] = useSearchParams();
  const z = Number(params.get('z')) - 1;
  const nr = ZADANIA_PROBY[z] ? z : 0;
  const [odp, setOdp] = useState<Record<number, AnswerMap[number]>>({});
  const [sprawdzone, setSprawdzone] = useState<Record<number, boolean>>({});
  const [podpowiedzi, setPodpowiedzi] = useState<Record<number, boolean>>({}); // celowo bez zapiszPomoc: próba nie trafia do historii nauki
  const { task } = findTask(ZADANIA_PROBY[nr].klucz)!;
  const tekst = wskazowka(task);
  const podpowiedz = tekst ? { tekst, otwarta: !!podpowiedzi[nr], onPokaz: () => setPodpowiedzi((p) => ({ ...p, [nr]: true })) } : undefined;
  const idz = (i: number) => { setParams({ z: String(i + 1) }, { replace: true }); window.scrollTo({ top: 0 }); };

  return (
    <>
      <header className="topbar"><div className="wrap"><Brand withPl={false} to="/brudnopis" /><span className="muted" style={{ color: 'var(--muted-on-dark)' }}>Próba brudnopisu</span></div></header>
      <main className="narrow" style={{ padding: '16px 16px 60px' }}>
        <nav className="proba-zadania" aria-label="Zadania">
          {ZADANIA_PROBY.map((z, i) => (
            <button key={z.klucz} type="button" className={`zakladka${i === nr ? ' active' : ''}`} aria-current={i === nr || undefined} onClick={() => idz(i)}>{z.nazwa}</button>
          ))}
        </nav>
        <TaskView
          key={task.id}
          task={task}
          title={ZADANIA_PROBY[nr].nazwa}
          answer={odp[nr]}
          onAnswer={(a) => setOdp((o) => ({ ...o, [nr]: a }))}
          reveal={!!sprawdzone[nr]}
          brudnopis={<PrzyciskBrudnopisu task={task} sesja="proba" podpowiedz={podpowiedz} sprawdzone={!!sprawdzone[nr]} />}
        />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!sprawdzone[nr] ? (
            <>
              <button className="btn btn-primary" disabled={!isAnswered(task, odp[nr])} onClick={() => setSprawdzone((s) => ({ ...s, [nr]: true }))}>Sprawdź</button>
              {podpowiedz && <Podpowiedz {...podpowiedz} />}
            </>
          ) : nr + 1 < ZADANIA_PROBY.length && <button className="btn btn-dark" onClick={() => idz(nr + 1)}>Dalej →</button>}
        </div>
        <p className="muted" style={{ fontSize: 14, marginTop: 18 }}>To próba. Odpowiedzi nie trafiają do wyników, a obliczenia zostają tylko na tym urządzeniu.</p>
      </main>
    </>
  );
}
