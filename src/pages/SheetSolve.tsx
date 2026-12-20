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
import { recordOne, recordSheet } from '../lib/practice';
import { keyOf } from '../lib/daily';
import { bezOceny, doOceny, doZapisu, ocenWszystkie } from '../lib/autoOcena';
import { gradeOpen } from '../lib/aiClient';
import { normalizeForAI } from '../lib/mathInput';

type Phase = 'intro' | 'solving' | 'result';

/** Stan automatycznej oceny wpisanych zadań otwartych po oddaniu arkusza. */
interface AutoOcena {
  total: number;
  done: number;
  failed: number[];
  demo: boolean;
  running: boolean;
}

const jump = (n: number) => document.getElementById(`zadanie-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function ListaZadan({ nums }: { nums: number[] }) {
  return (
    <>
      {nums.map((n, i) => (
        <span key={n}>
          {i > 0 && ', '}
          <button type="button" className="linklike" onClick={() => jump(n)}>{n}</button>
        </span>
      ))}
    </>
  );
}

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
  return <Solver sheet={sheet} />;
}

function Solver({ sheet }: { sheet: Sheet }) {
  const navigate = useNavigate();
  const saved = useMemo(() => store.getProgress(sheet.id), [sheet.id]);
  const [phase, setPhase] = useState<Phase>('intro');
  const [answers, setAnswers] = useState<AnswerMap>(saved?.answers ?? {});
  const [secondsLeft, setSecondsLeft] = useState(saved?.secondsLeft ?? sheet.durationMin * 60);
  const [onPaper, setOnPaper] = useState(false);
  // Drugie kliknięcie potwierdza oddanie (window.confirm bywa zablokowane, np. w podglądzie).
  const [confirmHandIn, setConfirmHandIn] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const startRef = useRef<number>(0);
  const [auto, setAuto] = useState<AutoOcena | null>(null);
  const autoStarted = useRef(false);

  // Wpisane rozwiązania zadań otwartych AI sprawdza samo zaraz po oddaniu arkusza (B-05).
  const runAuto = useCallback(
    (ans: AnswerMap) => {
      const list = doOceny(sheet, ans);
      if (list.length === 0 || autoStarted.current) return;
      autoStarted.current = true;
      setAuto({ total: list.length, done: 0, failed: [], demo: false, running: true });
      void ocenWszystkie(
        list,
        (n) =>
          gradeOpen({ sheetId: sheet.id, taskNumber: n, text: normalizeForAI((ans[n] as OpenAnswer).text ?? '') }),
        (n, w) => {
          const usable = w.ok && !w.result.unreadable && !w.result.demo;
          if (w.ok && usable) {
            const r = w.result;
            setAnswers((prev) => {
              const cur = (prev[n] as OpenAnswer | undefined) ?? {};
              if (cur.awarded !== undefined) return prev;
              return { ...prev, [n]: { ...cur, awarded: r.points, source: 'ai', grade: doZapisu(r) } };
            });
          }
          const demo = w.ok && w.result.demo;
          setAuto((st) =>
            st && {
              ...st,
              done: st.done + 1,
              demo: st.demo || demo,
              failed: usable || demo ? st.failed : [...st.failed, n],
            },
          );
        },
      ).then(() => setAuto((st) => st && { ...st, running: false }));
    },
    [sheet],
  );

  // Zegar
  useEffect(() => {
    if (phase !== 'solving') return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Zapis postępu co 5 s i przy wyjściu
  const persist = useCallback(() => {
    store.saveProgress({
      sheetId: sheet.id,
      answers,
      secondsLeft,
      startedAt: saved?.startedAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }, [answers, secondsLeft, sheet.id, saved?.startedAt]);

  useEffect(() => {
    if (phase !== 'solving') return;
    const t = setInterval(persist, 5000);
    return () => clearInterval(t);
  }, [phase, persist]);

  const finish = useCallback(() => {
    const spent = sheet.durationMin * 60 - secondsLeft;
    const attempt = buildAttempt(sheet, answers, spent, onPaper);
    store.addAttempt(attempt);
    recordSheet(sheet, answers);
    store.addEvent({ k: 'arkusz', at: new Date().toISOString(), sheetId: sheet.id, total: attempt.total, max: attempt.max, spentSec: Math.max(0, spent) });
    store.clearProgress(sheet.id);
    setAttemptId(attempt.id);
    setPhase('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    runAuto(answers);
  }, [answers, onPaper, secondsLeft, sheet, runAuto]);

  // Koniec czasu
  useEffect(() => {
    if (phase === 'solving' && secondsLeft === 0) finish();
  }, [phase, secondsLeft, finish]);

  // Po ręcznej zmianie punktów otwartych w wyniku aktualizujemy zapisane podejście
  // Punkty za zadania otwarte przyznane po oddaniu też trafiają do powtórek
  const recordedOpen = useRef(new Set<number>());
  useEffect(() => {
    if (phase !== 'result') return;
    for (const t of sheet.tasks) {
      const aw = t.kind === 'open' ? (answers[t.number] as OpenAnswer | undefined)?.awarded : undefined;
      if (t.kind === 'open' && aw !== undefined && !recordedOpen.current.has(t.number)) {
        recordedOpen.current.add(t.number);
        recordOne(keyOf(sheet.id, t.number), aw / t.points);
      }
    }
  }, [answers, phase, sheet]);

  useEffect(() => {
    if (phase !== 'result' || !attemptId) return;
    const spent = sheet.durationMin * 60 - secondsLeft;
    store.updateAttempt({ ...buildAttempt(sheet, answers, spent, onPaper), id: attemptId });
  }, [answers, attemptId, onPaper, phase, secondsLeft, sheet]);

  const answered = sheet.tasks.filter((t) => isAnswered(t, answers[t.number])).length;
  const result = scoreSheet(sheet, answers);
  const split = pointsSplit(result);
  const brakOceny = bezOceny(sheet, answers);
  const failed = auto?.failed ?? [];
  // Bez punktów i bez wpisanego tekstu: rozwiązanie na kartce albo pominięte.
  const bezZdjecia = brakOceny.filter((n) => !(answers[n] as OpenAnswer | undefined)?.text?.trim());
  const autoRunning = Boolean(auto?.running);
  const setAnswer = (n: number) => (a: AnswerMap[number]) => setAnswers((prev) => ({ ...prev, [n]: a }));

  if (phase === 'intro') {
    const closed = sheet.tasks.filter((t) => t.kind !== 'open').length;
    return (
      <>
        <Topbar links={STUDENT_LINKS} />
        <main className="narrow" style={{ padding: '28px 16px 60px' }}>
          <Link to="/arkusze">← Arkusze</Link>
          <div className="card" style={{ marginTop: 14, padding: 24 }}>
            <div className="label" style={{ color: 'var(--red)' }}>{sheet.source}</div>
            <h1 style={{ fontSize: 30, marginTop: 6 }}>{sheet.name}</h1>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.tasks.length} zadań</span>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.maxPoints} pkt</span>
              <span className="pill" style={{ background: 'var(--paper)' }}>{sheet.durationMin} min</span>
            </div>
            <ul style={{ lineHeight: 1.6, paddingLeft: 20 }}>
              <li>Zegar rusza po kliknięciu „Rozpocznij”, tyle samo czasu co na egzaminie.</li>
              <li>Zadania 1–{closed} są zamknięte i sprawdzają się same.</li>
              <li>Zadania otwarte rozwiązujesz w polu tekstowym albo na kartce. Wpisane rozwiązania AI sprawdzi samo zaraz po oddaniu arkusza, według kryteriów CKE. Rozwiązania z kartki ocenia ze zdjęcia, które zrobisz po oddaniu.</li>
              <li>Możesz wracać do zadań aż do oddania arkusza. Postęp zapisuje się sam.</li>
            </ul>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '14px 0' }}>
              <input type="checkbox" checked={onPaper} onChange={(e) => setOnPaper(e.target.checked)} />
              Rozwiązuję na wydrukowanym arkuszu (wpiszę tylko odpowiedzi)
            </label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  startRef.current = Date.now();
                  setPhase('solving');
                }}
              >
                {saved ? `Wróć do arkusza (${formatTime(secondsLeft)})` : 'Rozpocznij arkusz'}
              </button>
              {saved && (
                <button
                  className="btn btn-ghost"
                  onClick={() => {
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

  const reveal = phase === 'result';
  return (
    <>
      <div className="sheetbar">
        <div className="wrap">
          {reveal ? (
            <>
              <strong>
                Twój wynik{brakOceny.length > 0 ? ' (wstępny)' : ''}: {result.total}/{result.max} pkt ({result.percent}%)
              </strong>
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
              <button
                className="btn btn-primary"
                onClick={() => {
                  const missing = sheet.tasks.length - answered;
                  if (missing === 0 || confirmHandIn) finish();
                  else setConfirmHandIn(true);
                }}
                onBlur={() => setConfirmHandIn(false)}
              >
                {confirmHandIn ? `${sheet.tasks.length - answered} bez odpowiedzi. Oddać?` : 'Oddaj arkusz'}
              </button>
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
            {autoRunning && auto && (
              <p style={{ marginTop: 14, color: 'var(--mustard)' }} role="status">
                Sprawdzam zadania otwarte: {auto.done} z {auto.total}…
              </p>
            )}
            {!autoRunning && auto?.demo && (
              <p style={{ marginTop: 14, color: 'var(--mustard)' }}>
                Tryb testowy bez AI: przy zadaniach otwartych kliknij „Sprawdź z AI” i wpisz punkty.
              </p>
            )}
            {!autoRunning && !auto?.demo && failed.some((n) => brakOceny.includes(n)) && (
              <p style={{ marginTop: 14, color: 'var(--mustard)' }}>
                Nie udało się sprawdzić zadań: <ListaZadan nums={failed.filter((n) => brakOceny.includes(n))} />. Kliknij „Sprawdź z AI” przy zadaniu, żeby spróbować ponownie.
              </p>
            )}
            {!autoRunning && bezZdjecia.length > 0 && (
              <p style={{ marginTop: 14, color: 'var(--mustard)' }}>
                Wynik niepełny. Brakuje oceny zadań: <ListaZadan nums={bezZdjecia} />. Jeśli rozwiązanie jest na kartce, zrób zdjęcie przy zadaniu.
              </p>
            )}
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
            sheetId={sheet.id}
            answer={answers[t.number]}
            onAnswer={setAnswer(t.number)}
            reveal={reveal}
          />
        ))}
        {!reveal && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button className="btn btn-primary" onClick={finish}>Oddaj arkusz</button>
          </div>
        )}
      </main>
    </>
  );
}

export type { OpenAnswer };
