import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { OcenaWCwiczeniu } from '../components/OcenaWCwiczeniu';
import { Podpowiedz } from '../components/Podpowiedz';
import { PrzyciskBrudnopisu } from '../components/brudnopis/PrzyciskBrudnopisu';
import { wskazowka } from '../data/wskazowki';
import { NaglowekZadania } from '../components/NaglowekZadania';
import { TaskView } from '../components/TaskView';
import { TEMATY } from '../data/tematy';
import { DZIALY, type AnswerMap, type Dzial } from '../data/types';
import { jestSzablonem } from '../lib/blizniaki';
import { findTask } from '../lib/daily';
import { dayKey } from '../lib/daty';
import { isAnswered, scoreClosed } from '../lib/grading';
import { recordOne } from '../lib/practice';
import { zapiszPomoc } from '../lib/proby';
import type { Ocena } from '../lib/store';
import { NoweXp } from '../components/Z8';
import { dopiszXp, mojZ8 } from '../lib/xp';


/**
 * Zestaw „Ćwicz teraz” spod raportu arkusza albo z tematu w dziale (B-28): kilka zadań, jedno na ekranie.
 * Wyniki idą do powtórek i do czasu aktywnej nauki (recordOne), tak jak pojedyncze ćwiczenie.
 */
export default function Zestaw() {
  const [params] = useSearchParams();
  const items = useMemo(
    () => (params.get('k') ?? '').split(',').filter(Boolean).map((k) => findTask(k)).filter(Boolean) as NonNullable<ReturnType<typeof findTask>>[],
    [params],
  );
  const [sesja] = useState(() => `cwicz-${dayKey()}`);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<AnswerMap[number]>(undefined);
  const [reveal, setReveal] = useState(false);
  const [podpowiedz, setPodpowiedz] = useState(false);
  const [wyniki, setWyniki] = useState<number[]>([]);
  const [z8Przed] = useState(() => mojZ8());
  const cur = items[idx];
  const d = params.get('dzial') ?? '';
  const dzial = d in DZIALY ? (d as Dzial) : undefined;
  const temat = dzial && TEMATY[dzial].find((t) => t.id === params.get('temat'));

  if (items.length === 0) {
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <p>Nie ma zadań w tym zestawie. <Link to="/dzis">Przejdź do „Dzisiejsze 20 minut”</Link></p>
        </main>
      </>
    );
  }

  if (!cur) {
    const good = wyniki.filter((s) => s >= 0.99).length;
    const z8 = mojZ8();
    const xp = z8.xp - z8Przed.xp;
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <section className="card dark" style={{ padding: 24 }}>
            <div className="label" style={{ color: 'var(--mustard)' }}>Zestaw gotowy</div>
            <div style={{ fontSize: 44, fontWeight: 800, margin: '6px 0' }}>
              {good} / {items.length} <span style={{ fontSize: 20, color: 'var(--muted-on-dark)' }}>dobrze</span>
            </div>
            <p style={{ lineHeight: 1.5, color: 'var(--muted-on-dark)' }}>
              {good === items.length ? 'Komplet.' : 'Zadania z błędem wrócą w „Dzisiejszych 20 minutach”, najwcześniej za 3 dni.'}
            </p>
            <div className="po-cwiczeniu">
              {xp > 0
                ? <NoweXp xp={xp} przed={z8Przed.poziom} stan={z8} swiezo />
                : good > 0 && <p className="nowe-xp-ile">Tym razem bez XP, bo ćwiczenia mają limit. <Link to="/z8">Jak działają XP</Link></p>}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/dzis" className="btn btn-primary">Dzisiejsze 20 minut →</Link>
              {dzial
                ? <Link to={`/dzial/${dzial}`} className="btn btn-ghost">Wybierz kolejny temat</Link>
                : <Link to="/uczen" className="btn btn-ghost">Wróć na start</Link>}
            </div>
          </section>
        </main>
      </>
    );
  }

  const zapisz = (score: number, zPodpowiedzia = podpowiedz, ocena?: Ocena) => {
    recordOne(cur.key, score, undefined, zPodpowiedzia, ocena);
    dopiszXp();
    setWyniki((w) => [...w, score]);
  };
  const tekst = wskazowka(cur.task);
  const pomoc = tekst ? { tekst, otwarta: podpowiedz, onPokaz: () => { setPodpowiedz(true); zapiszPomoc(cur.key, { podpowiedz: true }); } } : undefined;
  const next = () => {
    setAnswer(undefined);
    setReveal(false);
    setPodpowiedz(false);
    setIdx((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <NaglowekZadania tytul={`Ćwicz: ${temat?.nazwa ?? DZIALY[cur.task.dzialy[0]]}`} wyjscie={dzial ? `/dzial/${dzial}` : '/uczen'} cofnij={!dzial} idx={idx} stany={items.map((_, i) => wyniki[i])} />
      <main className="narrow" style={{ padding: '8px 16px 60px' }}>
        {jestSzablonem(cur.key) && <p className="muted" style={{ fontSize: 14, margin: '10px 0' }}>Nasze zadanie, w stylu egzaminu</p>}
        {cur.task.kind === 'open' && !reveal ? (
          <OcenaWCwiczeniu
            key={cur.key}
            task={cur.task}
            sheetId={cur.sheet.id}
            sesja={sesja}
            title={cur.task.skill ?? 'Zadanie'}
            onOcena={(a, awarded, zPodpowiedzia) => {
              setAnswer(a);
              setReveal(true);
              zapisz(awarded / cur.task.points, zPodpowiedzia, a.source);
            }}
          />
        ) : (
          <TaskView key={cur.key} task={cur.task} answer={answer} onAnswer={setAnswer} reveal={reveal} title={cur.task.skill ?? 'Zadanie'} brudnopis={<PrzyciskBrudnopisu task={cur.task} sesja={sesja} podpowiedz={pomoc} sprawdzone={reveal} />} />
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal ? cur.task.kind !== 'open' && (
            <>
            <button
              className="btn btn-primary"
              disabled={!isAnswered(cur.task, answer)}
              onClick={() => {
                setReveal(true);
                if (cur.task.kind !== 'open') zapisz(scoreClosed(cur.task, answer as never) / cur.task.points);
              }}
            >
              Sprawdź
            </button>
            {pomoc && <Podpowiedz {...pomoc} />}
            </>
          ) : (
            <button
              className="btn btn-dark"
              onClick={() => {
                next();
              }}
            >
              {idx + 1 >= items.length ? 'Zakończ' : 'Dalej →'}
            </button>
          )}
        </div>
      </main>
    </>
  );
}
