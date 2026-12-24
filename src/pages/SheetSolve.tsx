import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Topbar, STUDENT_LINKS } from '../components/Brand';
import { SheetReportView } from '../components/SheetReportView';
import { buildReport } from '../lib/report';
import { SHEETS } from '../data/sheets';
import { PointsGrid } from '../components/PointsGrid';
import { TaskView } from '../components/TaskView';
import type { AnswerMap, OpenAnswer, Sheet } from '../data/types';
import { getSheet } from '../data/sheets';
import { formatTime, isAnswered, pointsSplit, scoreSheet } from '../lib/grading';
import { buildAttempt } from '../lib/attempt';
import { store } from '../lib/store';
import { currentPlan, recordSheet } from '../lib/practice';
import { widzianeWArkuszu, zapiszPorzucony } from '../lib/proby';
import { dataPl, probnyNaPozniej } from '../lib/plan';
import { NoweOdznaki } from '../components/Odznaki';
import { dopiszOdznaki, type OdznakaId } from '../lib/odznaki';
import { Ewolucja, NoweXp } from '../components/Z8';
import { zdobyte } from '../lib/krysztaly';
import { dopiszXp, type Z8Teraz } from '../lib/xp';
import { doOceny, doZapisu, maOtwarte, ocenWszystkie } from '../lib/autoOcena';
import { OcenaOtwartych, type StanAuto } from '../components/OcenaOtwartych';
import { gradeOpen, OCENA_AI } from '../lib/aiClient';
import { dolaczOceny, przeliczPodejscie, sluchajOcen, zapiszOcene } from '../lib/ocenaArkusza';
import { normalizeForAI } from '../lib/mathInput';

type Phase = 'intro' | 'solving' | 'oddane' | 'result';

export default function SheetSolve() {
  const { id = '' } = useParams();
  const sheet = getSheet(id);
  if (!sheet) {
    return (
      <div className="narrow" style={{ padding: '40px 16px' }}>
        <h1>Nie ma takiego arkusza</h1>
        <p><Link to="/arkusze">Wróć do listy arkuszy</Link></p>
      </div>
    );
  }
  return <Solver key={sheet.id} sheet={sheet} />;
}

/**
 * Oddanie arkusza potwierdza drugie dotknięcie (window.confirm bywa zablokowane, np. w podglądzie).
 * Szybkie podwójne dotknięcie to nie potwierdzenie, a pytanie znika po 5 s.
 */
function PrzyciskOddania({ brakuje, onOddaj }: { brakuje: number; onOddaj: () => void }) {
  const [pytanoO, setPytanoO] = useState<number | null>(null);
  useEffect(() => {
    if (pytanoO === null) return;
    const t = setTimeout(() => setPytanoO(null), 5000);
    return () => clearTimeout(t);
  }, [pytanoO]);
  return (
    <button
      className="btn btn-primary"
      onClick={() => {
        if (pytanoO === null) setPytanoO(Date.now());
        else if (Date.now() - pytanoO > 600) onOddaj();
      }}
    >
      {pytanoO === null ? 'Oddaj arkusz' : brakuje > 0 ? `${brakuje} bez odpowiedzi. Oddać?` : 'Na pewno oddać?'}
    </button>
  );
}

function Solver({ sheet }: { sheet: Sheet }) {
  const navigate = useNavigate();
  const saved = useMemo(() => store.getProgress(sheet.id), [sheet.id]);
  // Oddany arkusz, który czeka na ocenę zadań otwartych, wraca od razu na ekran ocen (B-06).
  const [phase, setPhase] = useState<Phase>(saved?.oddane ? 'oddane' : 'intro');
  const [answers, setAnswers] = useState<AnswerMap>(saved?.answers ?? {});
  const [secondsLeft, setSecondsLeft] = useState(saved?.secondsLeft ?? sheet.durationMin * 60);
  const [onPaper, setOnPaper] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(saved?.oddane ? (saved.attemptId ?? null) : null);
  const [stan, setStan] = useState<Record<number, StanAuto>>({});
  // Jeden moment startu na całe podejście (nie nowy przy każdym zapisie).
  const [startedAt] = useState(() => saved?.startedAt ?? new Date().toISOString());

  const [noweOdznaki, setNoweOdznaki] = useState<OdznakaId[]>([]);
  const [noweXp, setNoweXp] = useState<{ przed: Z8Teraz; po: Z8Teraz; krysztaly: number }>();

  // Wpisane rozwiązania zadań otwartych AI sprawdza samo zaraz po oddaniu arkusza (B-05).
  const runAuto = useCallback(
    (ans: AnswerMap, id: string, only?: number[]) => {
      const list = (only ?? doOceny(sheet, ans)).filter((n) => doOceny(sheet, ans).includes(n));
      if (list.length === 0) return;
      setStan((st) => ({ ...st, ...Object.fromEntries(list.map((n) => [n, 'sprawdzam' as StanAuto])) }));
      void ocenWszystkie(
        list,
        (n) => gradeOpen({ sheetId: sheet.id, taskNumber: n, text: normalizeForAI((ans[n] as OpenAnswer).text ?? '') }),
        (n, w) => {
          if (w.ok && !w.result.unreadable && !w.result.demo) {
            const r = w.result;
            const ocena: OpenAnswer = { awarded: r.points, source: 'ai', grade: doZapisu(r) };
            setAnswers((prev) => {
              const cur = (prev[n] as OpenAnswer | undefined) ?? {};
              if (cur.awarded !== undefined) return prev;
              return { ...prev, [n]: { ...cur, ...ocena } };
            });
            zapiszOcene(sheet, id, n, ocena); // ekran ocen mógł zostać już zamknięty
          }
          const next: StanAuto | undefined = w.ok && w.result.demo ? 'demo' : w.ok && !w.result.unreadable ? undefined : 'blad';
          setStan((st) => {
            const copy = { ...st };
            if (next) copy[n] = next;
            else delete copy[n];
            return copy;
          });
        },
      );
    },
    [sheet],
  );

  // Zegar
  useEffect(() => {
    if (phase !== 'solving') return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Autozapis czyta najnowszy stan z refa. Gdyby zależał od `secondsLeft`, zegar zerowałby interwał co sekundę.
  const teraz = useRef({ answers, secondsLeft });
  useEffect(() => {
    teraz.current = { answers, secondsLeft };
  }, [answers, secondsLeft]);
  // Po oddaniu autozapis nie może nadpisać stanu „oddane”.
  const oddanyRef = useRef(false);
  const persist = useCallback(() => {
    if (oddanyRef.current) return;
    store.saveProgress({ sheetId: sheet.id, ...teraz.current, startedAt, updatedAt: new Date().toISOString() });
  }, [sheet.id, startedAt]);

  // Zegar zapisuje się co 15 s, a całość także przy schowaniu karty, zamknięciu strony i wyjściu („Wstecz”).
  useEffect(() => {
    if (phase !== 'solving') return;
    const t = setInterval(persist, 15000);
    const ukryta = () => { if (document.visibilityState === 'hidden') persist(); };
    document.addEventListener('visibilitychange', ukryta);
    window.addEventListener('pagehide', persist);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', ukryta);
      window.removeEventListener('pagehide', persist);
      persist();
    };
  }, [phase, persist]);

  // Każda odpowiedź zapisuje się od razu (pisanie: pół sekundy po ostatnim znaku).
  useEffect(() => {
    if (phase !== 'solving') return;
    const t = setTimeout(persist, 500);
    return () => clearTimeout(t);
  }, [answers, phase, persist]);

  const spentSec = sheet.durationMin * 60 - secondsLeft;

  /** Wynik widoczny: zapis do powtórek i historii sesji, koniec postępu. */
  const showResult = useCallback(
    (ans: AnswerMap, id: string) => {
      dopiszOdznaki(); // starsze po cichu: pod wynikiem ogłaszamy tylko te z tego arkusza
      const przed = dopiszXp();
      const krysztalyPrzed = zdobyte();
      const attempt = przeliczPodejscie(sheet, ans, id);
      // Podwójne kliknięcie albo drugie urządzenie: ten sam arkusz liczy się raz.
      const policzony = attempt && store.getEvents().some((e) => e.k === 'arkusz' && e.sheetId === sheet.id && e.at === attempt.finishedAt);
      if (attempt && !policzony) {
        recordSheet(sheet, ans);
        // Chwila oddania, a nie pokazania wyniku: nauka trafia do właściwego dnia, a drugie urządzenie nie dopisze jej drugi raz.
        store.addEvent({ k: 'arkusz', at: attempt.finishedAt, sheetId: sheet.id, total: attempt.total, max: attempt.max, spentSec: Math.max(0, attempt.timeSpentSec) });
      }
      store.clearProgress(sheet.id);
      setNoweOdznaki(dopiszOdznaki()); // po wyczyszczeniu postępu, bo dopiero wtedy wynik jest pełny
      setNoweXp({ przed, po: dopiszXp(), krysztaly: zdobyte() - krysztalyPrzed });
      setPhase('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sheet],
  );

  const finish = useCallback(() => {
    if (oddanyRef.current) return;
    oddanyRef.current = true;
    const attempt = { ...buildAttempt(sheet, answers, spentSec, onPaper), widziane: widzianeWArkuszu(sheet.id) };
    store.addAttempt(attempt);
    setAttemptId(attempt.id);
    if (!maOtwarte(sheet)) {
      showResult(answers, attempt.id);
      return;
    }
    // Najpierw ocena zadań otwartych, wynik i rozwiązania dopiero potem (B-06).
    store.saveProgress({
      sheetId: sheet.id,
      answers,
      secondsLeft,
      startedAt,
      updatedAt: new Date().toISOString(),
      oddane: true,
      attemptId: attempt.id,
    });
    setPhase('oddane');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    runAuto(answers, attempt.id);
  }, [answers, onPaper, runAuto, secondsLeft, sheet, showResult, spentSec, startedAt]);

  // Koniec czasu
  useEffect(() => {
    if (phase === 'solving' && secondsLeft === 0) finish();
  }, [phase, secondsLeft, finish]);

  // Powrót do oddanego arkusza: wpisane, jeszcze nieocenione zadania idą do oceny ponownie.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current || !saved?.oddane || !saved.attemptId) return;
    resumed.current = true;
    runAuto(saved.answers, saved.attemptId);
  }, [runAuto, saved]);

  // Ocena wysłana przed wyjściem z ekranu ocen mogła przyjść dopiero po powrocie.
  useEffect(() => {
    if (phase !== 'oddane' || !attemptId) return;
    return sluchajOcen(() => setAnswers((prev) => dolaczOceny(sheet.id, attemptId, prev)));
  }, [attemptId, phase, sheet.id]);

  // Na ekranie ocen każda nowa ocena trafia do zapisanego postępu i podejścia.
  useEffect(() => {
    if (phase !== 'oddane' || !attemptId) return;
    store.saveProgress({
      sheetId: sheet.id,
      answers,
      secondsLeft,
      startedAt,
      updatedAt: new Date().toISOString(),
      oddane: true,
      attemptId,
    });
    przeliczPodejscie(sheet, answers, attemptId);
  }, [answers, attemptId, phase, secondsLeft, sheet, startedAt]);

  // W wyniku można jeszcze zgłosić „Nie zgadzam się z oceną”.
  useEffect(() => {
    if (phase !== 'result' || !attemptId) return;
    przeliczPodejscie(sheet, answers, attemptId);
  }, [answers, attemptId, phase, sheet]);

  const answered = sheet.tasks.filter((t) => isAnswered(t, answers[t.number])).length;
  const result = scoreSheet(sheet, answers);
  const split = pointsSplit(result);
  const setAnswer = (n: number) => (a: AnswerMap[number]) => setAnswers((prev) => ({ ...prev, [n]: a }));

  if (phase === 'intro') {
    const closed = sheet.tasks.filter((t) => t.kind !== 'open').length;
    const termin = saved ? undefined : probnyNaPozniej(currentPlan(), sheet.id);
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <Link to="/arkusze">← Arkusze</Link>
          <div className="card" style={{ marginTop: 14, padding: 24 }}>
            <div className="label" style={{ color: 'var(--red-ink)' }}>{sheet.source}</div>
            <h1 style={{ fontSize: 30, marginTop: 6 }}>{sheet.name}</h1>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.tasks.length} zadań</span>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.maxPoints} pkt</span>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.durationMin} min</span>
            </div>
            <ul style={{ lineHeight: 1.6, paddingLeft: 20 }}>
              <li>Zegar rusza po kliknięciu „Rozpocznij”, tyle samo czasu co na egzaminie.</li>
              <li>Zadania 1–{closed} są zamknięte i sprawdzają się same.</li>
              <li>Zadania otwarte rozwiązujesz w polu tekstowym albo na kartce. {OCENA_AI
                ? 'Wpisane rozwiązania AI sprawdzi samo zaraz po oddaniu arkusza, według kryteriów CKE. Rozwiązania z kartki ocenia ze zdjęcia, które zrobisz po oddaniu.'
                : 'Ocena AI jeszcze nie działa, więc punkty za te zadania wpisuje się ręcznie po oddaniu.'}</li>
              <li>Możesz wracać do zadań aż do oddania arkusza. Postęp zapisuje się sam.</li>
            </ul>
            {termin && (
              <p className="feedback info">
                <strong>To egzamin próbny z planu, termin: {dataPl(termin)}.</strong> Najwięcej powie wtedy, gdy zobaczysz go pierwszy raz. Do ćwiczeń lepiej wybrać <Link to="/arkusze">inny arkusz</Link>.
              </p>
            )}
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '14px 0' }}>
              <input type="checkbox" checked={onPaper} onChange={(e) => setOnPaper(e.target.checked)} />
              Rozwiązuję na wydrukowanym arkuszu (wpiszę tylko odpowiedzi)
            </label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={() => setPhase('solving')}
              >
                {saved ? `Wróć do arkusza (${formatTime(secondsLeft)})` : termin ? 'Rozpocznij mimo to' : 'Rozpocznij arkusz'}
              </button>
              {saved && (
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    zapiszPorzucony(store.getProgress(sheet.id));
                    store.clearProgress(sheet.id);
                    setAnswers({});
                    setSecondsLeft(sheet.durationMin * 60);
                  }}
                >
                  Zacznij od nowa
                </button>
              )}
            </div>
          </div>
        </main>
      </>
    );
  }


  if (phase === 'oddane') {
    return (
      <>
        <div className="sheetbar">
          <div className="wrap">
            <strong>Arkusz oddany · ocena zadań otwartych</strong>
            <div style={{ flex: 1 }} />
            <button className="btn btn-ghost-light" onClick={() => navigate('/arkusze')}>Dokończę później</button>
          </div>
        </div>
        <main className="narrow" style={{ padding: '20px 16px 80px' }}>
          <OcenaOtwartych
            sheet={sheet}
            answers={answers}
            onAnswer={(n, a) => {
              setAnswers((prev) => ({ ...prev, [n]: a }));
              if (attemptId) zapiszOcene(sheet, attemptId, n, a);
            }}
            stan={stan}
            onRetry={(n) => attemptId && runAuto(answers, attemptId, [n])}
            onShowResult={() => attemptId && showResult(answers, attemptId)}
          />
        </main>
      </>
    );
  }

  const reveal = phase === 'result';
  return (
    <>
      <div className="sheetbar">
        <div className="wrap">
          {reveal ? (
            <>
              <strong>Twój wynik: {result.total}/{result.max} pkt ({result.percent}%)</strong>
              <div style={{ flex: 1 }} />
              <button className="btn btn-ghost-light" onClick={() => navigate('/arkusze')}>Lista arkuszy</button>
            </>
          ) : (
            <>
              <span className="timer" aria-live="off" aria-label="Pozostały czas">⏱ {formatTime(secondsLeft)}</span>
              <span style={{ color: 'var(--muted-on-dark)', fontSize: 14 }}>{answered}/{sheet.tasks.length} z odpowiedzią</span>
              <div style={{ flex: 1 }} />
              <button
                className="btn btn-ghost-light"
                onClick={() => {
                  persist();
                  navigate('/arkusze');
                }}
              >
                Zapisz i wyjdź
              </button>
              <PrzyciskOddania brakuje={sheet.tasks.length - answered} onOddaj={finish} />
            </>
          )}
        </div>
        {!reveal && (
          <div className="progress" aria-hidden="true">
            <i style={{ width: `${(answered / sheet.tasks.length) * 100}%` }} />
          </div>
        )}
      </div>

      <main className="narrow" style={{ padding: '20px 16px 80px' }}>
        {reveal && (
          <div className="card" style={{ background: 'var(--ink)', color: 'var(--white)', marginBottom: 18, padding: 22 }}>
            <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Wynik arkusza</div>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em' }}>
              {result.total}<span style={{ fontSize: 24, color: 'var(--muted-on-dark)' }}> / {result.max} pkt</span>
            </div>
            <div style={{ marginTop: 12 }}>
              <PointsGrid sure={split.sure} near={split.near} max={result.max} dark />
            </div>
            {noweXp && noweXp.po.sciezka && noweXp.po.poziom > noweXp.przed.poziom && <Ewolucja z={noweXp.przed} na={noweXp.po} size={128} />}
            {noweXp && <NoweXp xp={noweXp.po.xp - noweXp.przed.xp} krysztaly={noweXp.krysztaly} przed={noweXp.przed.poziom} stan={noweXp.po} swiezo />}
            <NoweOdznaki ids={noweOdznaki} />
          </div>
        )}
        {reveal && (
          <div style={{ marginBottom: 18 }}>
            <SheetReportView
              report={buildReport(sheet, answers, SHEETS)}
              sheetId={sheet.id}
              who="uczen"
              onJump={(n) => document.getElementById(`zadanie-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />
          </div>
        )}
        {sheet.tasks.map((t) => (
          <TaskView
            key={t.number}
            task={t}
            answer={answers[t.number]}
            onAnswer={setAnswer(t.number)}
            reveal={reveal}
          />
        ))}
        {!reveal && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <PrzyciskOddania brakuje={sheet.tasks.length - answered} onOddaj={finish} />
          </div>
        )}
      </main>
    </>
  );
}

export type { OpenAnswer };
