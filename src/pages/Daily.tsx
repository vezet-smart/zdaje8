import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NotkaDemo, TopbarUcznia } from '../components/Brand';
import { CtaDemo } from '../components/CtaDemo';
import { useAdres, useDemo } from '../components/Tryb';
import { OcenaWCwiczeniu } from '../components/OcenaWCwiczeniu';
import { Podpowiedz } from '../components/Podpowiedz';
import { PrzyciskBrudnopisu } from '../components/brudnopis/PrzyciskBrudnopisu';
import { wskazowka } from '../data/wskazowki';
import { NaglowekZadania } from '../components/NaglowekZadania';
import { TaskView } from '../components/TaskView';
import { DZIALY, type AnswerMap } from '../data/types';
import { blizniak, jestSzablonem, zLuki } from '../lib/blizniaki';
import { findTask, pickExample } from '../lib/daily';
import { WorkedExample } from '../components/WorkedExample';
import { isAnswered, scoreClosed } from '../lib/grading';
import { markDone, todaySet } from '../lib/practice';
import { idTresci, zapiszPomoc } from '../lib/proby';
import { store } from '../lib/store';
import { NoweOdznaki } from '../components/Odznaki';
import { Ewolucja, NoweXp, Z8 } from '../components/Z8';
import { dopiszOdznaki, type OdznakaId } from '../lib/odznaki';
import { krysztalyZDnia } from '../lib/krysztaly';
import { dopiszXp, mojZ8, xpZDnia } from '../lib/xp';

/** Dzisiejsze 20 minut: jedno zadanie na ekranie, sprawdzenie, dalej. */
export default function Daily() {
  const demo = useDemo();
  const adres = useAdres();
  const [set, setSet] = useState(() => todaySet());
  const items = useMemo(() => set.keys.map((k) => findTask(k)).filter(Boolean) as NonNullable<ReturnType<typeof findTask>>[], [set.keys]);
  const firstOpen = items.findIndex((p) => set.done[p.key] === undefined);
  const [idx, setIdx] = useState(firstOpen < 0 ? items.length : firstOpen);
  const [answer, setAnswer] = useState<AnswerMap[number]>(undefined);
  const [reveal, setReveal] = useState(false);
  const [podpowiedz, setPodpowiedz] = useState(false);
  // Powtórka to ta sama umiejętność z nowymi liczbami, jeśli mamy szablon (B-12). Ustalone na wejściu, bo odpowiedź
  // zmienia stan powtórek. Zadanie dawno opanowane (pudełko 3) wraca w oryginale, żeby zobaczyć typ z egzaminu.
  const [blizniaki] = useState(() => {
    const log = store.getTaskLog();
    return Object.fromEntries(set.keys
      .filter((k) => set.done[k] === undefined && (jestSzablonem(k) || (log[k] && log[k].box < 3)))
      .map((k) => [k, blizniak(k, set.date)]));
  });
  const [naWejsciu] = useState(() => store.getTaskLog()); // podpis „powtórka” nie może się pojawić dopiero po odpowiedzi
  const [exampleSeen, setExampleSeen] = useState<Record<string, string>>({}); // zadanie → treść obejrzanego przykładu

  // Na wejściu po cichu zapisujemy starsze odznaki, żeby na końcu ogłosić tylko te z dzisiejszego zestawu.
  useEffect(() => { dopiszOdznaki(); }, []);
  const [nowe, setNowe] = useState<OdznakaId[]>([]);
  const [z8Przed] = useState(() => mojZ8());
  const [swiezo, setSwiezo] = useState(false); // zestaw skończony teraz, a nie otwarty ponownie: tylko wtedy robot się rusza
  const poOdpowiedzi = () => {
    setSet(todaySet(set.date)); // zestaw otwarty wczoraj kończy się jako wczorajszy
    const o = dopiszOdznaki();
    dopiszXp();
    setSwiezo(true);
    if (o.length) setNowe((n) => [...n, ...o]);
  };

  const doneCount = Object.keys(set.done).length;
  const oryginal = items[idx];
  const nowy = oryginal && blizniaki[oryginal.key];
  const cur = nowy ?? oryginal;

  const next = () => {
    setAnswer(undefined);
    setReveal(false);
    setPodpowiedz(false);
    setIdx((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  // Koniec zestawu
  if (!cur) {
    const good = Object.values(set.done).filter((s) => s >= 0.99).length;
    const z8 = mojZ8();
    const wrong = items.filter((p) => (set.done[p.key] ?? 0) < 0.99);
    return (
      <>
        <TopbarUcznia />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <section className="card dark" style={{ padding: 24 }}>
            <div className="label" style={{ color: 'var(--mustard)' }}>Na dziś gotowe</div>
            <div style={{ fontSize: 44, fontWeight: 800, margin: '6px 0' }}>{good} / {items.length} <span style={{ fontSize: 20, color: 'var(--muted-on-dark)' }}>dobrze</span></div>
            <p style={{ lineHeight: 1.5, color: '#E8E3DB' }}>
              {wrong.length === 0
                ? 'Komplet. Część tych zadań wróci później, żeby sprawdzić, czy zostały w głowie.'
                : `Zadania z błędem (${wrong.length}) wrócą w powtórkach, najwcześniej za 3 dni.`}
            </p>
            <div className="po-zestawie">
              {swiezo && z8.sciezka && z8.poziom > z8Przed.poziom
                ? <Ewolucja z={z8Przed} na={z8} size={128} mina={wrong.length === 0 ? 'komplet' : 'radosc'} />
                : <Z8 mina={wrong.length === 0 ? 'komplet' : 'radosc'} stan={z8} size={128} ruch={!swiezo ? undefined : wrong.length === 0 ? 'podskok-wysoki' : 'podskok'} />}
              <div className="po-zestawie-tresc">
                <NoweXp xp={xpZDnia(set.date)} krysztaly={krysztalyZDnia(set.date)} przed={z8Przed.poziom} stan={z8} swiezo={swiezo} />
                <NoweOdznaki ids={nowe} />
              </div>
            </div>
            {demo ? (
              <div className="demo-koniec">
                <p><strong>Następny krok: pierwsza ewolucja Z8.</strong> Brakuje do niej {(z8.nastepny ?? z8.xp) - z8.xp} XP. Zobaczysz ją już we własnym planie.</p>
                <CtaDemo />
                <Link to="/demo/z8" className="btn btn-ghost-light">Zobacz ścieżki i kolory Z8</Link>
              </div>
            ) : <Link to="/uczen" className="btn btn-primary">Wróć na start</Link>}
          </section>
        </main>
      </>
    );
  }

  // Powtórka zadania z błędem: najpierw przykład rozwiązany krok po kroku (Barbieri i in. 2023).
  // Gdy jest bliźniak, przykładem jest to samo zadanie, w którym był błąd.
  const logNow = store.getTaskLog();
  const isReview = !!logNow[cur.key] && logNow[cur.key].box === 1 && set.done[cur.key] === undefined;
  // Pierwsze spotkanie z tematem spoza arkuszy (np. koło): też najpierw przykład, bo w szkole mogło go jeszcze nie być.
  // Pozostałe szablony ćwiczą to, co zadania CKE, więc pierwsze zadanie jest bez przykładu, z podpowiedzią na życzenie (B-53).
  const pierwszyRaz = zLuki(cur.key) && !logNow[cur.key] && set.done[cur.key] === undefined;
  const example = (isReview || pierwszyRaz) && !exampleSeen[cur.key] ? (nowy ? oryginal : pickExample(cur, logNow, set.keys)) : undefined;

  const tekst = wskazowka(cur.task);
  const pomoc = tekst ? { tekst, otwarta: podpowiedz, onPokaz: () => { setPodpowiedz(true); zapiszPomoc(cur.key, { podpowiedz: true }); } } : undefined;

  const check = () => {
    if (cur.task.kind === 'open') return;
    setReveal(true);
    markDone(cur.key, scoreClosed(cur.task, answer as never) / cur.task.points, set.date, podpowiedz || pierwszyRaz, { zadanie: cur, podpowiedz, przyklad: exampleSeen[cur.key] }); // po przykładzie wraca już za 7 dni
    poOdpowiedzi();
  };

  return (
    <>
      <NaglowekZadania tytul="Dzisiejsze 20 minut" wyjscie={adres('/uczen')} idx={idx} stany={items.map((p) => set.done[p.key])} />
      {demo && <NotkaDemo />}
      <main className="narrow" style={{ padding: '8px 16px 60px' }}>
        <p className="muted" style={{ fontSize: 14, margin: '10px 0' }}>
          {DZIALY[cur.task.dzialy[0]]}
          {naWejsciu[cur.key] ? ` · powtórka${nowy && !example ? ' · nowe liczby' : ''}` : zLuki(cur.key) ? ' · nowy temat' : ''}
        </p>

        {example ? (
          <WorkedExample key={`${cur.key}|${example.key}`} task={example.task} onPokaz={() => zapiszPomoc(cur.key, { przyklad: example })} onDone={() => { setExampleSeen((x) => ({ ...x, [cur.key]: idTresci(example) })); window.scrollTo({ top: 0 }); }} />
        ) : (
        <>
        {cur.task.kind === 'open' && !reveal ? (
          <OcenaWCwiczeniu
            key={cur.key}
            task={cur.task}
            sheetId={cur.sheet.id}
            sesja={set.date}
            title={cur.task.skill ?? "Zadanie"}
            onOcena={(a, awarded, zPodpowiedzia) => {
              setAnswer(a);
              setReveal(true);
              markDone(cur.key, awarded / cur.task.points, set.date, zPodpowiedzia, { zadanie: cur, podpowiedz: zPodpowiedzia, przyklad: exampleSeen[cur.key], ocena: a.source });
              poOdpowiedzi();
            }}
          />
        ) : (
          <TaskView key={cur.key} task={cur.task} answer={answer} onAnswer={setAnswer} reveal={reveal} title={cur.task.skill ?? "Zadanie"} brudnopis={<PrzyciskBrudnopisu task={cur.task} sesja={set.date} podpowiedz={pomoc} sprawdzone={reveal} />} />
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {!reveal ? cur.task.kind !== 'open' && (
            <>
            <button className="btn btn-primary" disabled={!isAnswered(cur.task, answer)} onClick={check}>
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
        </>
        )}
        <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Zrobione dziś: {doneCount} z {items.length}. {demo ? 'Odświeżenie strony zaczyna demo od nowa.' : 'Możesz przerwać i wrócić później.'}</p>
      </main>
    </>
  );
}
