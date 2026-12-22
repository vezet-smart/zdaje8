import { Link } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { PointsGrid } from '../components/PointsGrid';
import { DZIALY, normalizePerDzial } from '../data/types';
import { MapaDzialow } from '../components/MapaDzialow';
import { buildMapa } from '../lib/mapa';
import { SHEETS, TRENINGOWE, getSheet } from '../data/sheets';
import { SheetReportView } from '../components/SheetReportView';
import { buildReport, shortName } from '../lib/report';
import { loadDemo } from '../lib/demoData';
import { activityMinutes, currentPlan, todaySet } from '../lib/practice';
import { daySummary } from '../lib/sesje';
import { PlanDoEgzaminu } from '../components/PlanDoEgzaminu';
import { TrendChart } from '../components/TrendChart';
import { useState } from 'react';
import { dayKey, store, streak } from '../lib/store';

const DEMO = import.meta.env.VITE_DEMO === '1';

export default function StudentHome() {
  const [, refresh] = useState(0);
  const profile = store.getProfile();
  const attempts = store.getWyniki();
  const activity = activityMinutes();
  const dzis = daySummary(store.getEvents());
  const last = attempts[0];
  const series = streak(activity);
  const today = activity[dayKey()] ?? 0;
  const inProgress = SHEETS.map((s) => ({ s, p: store.getProgress(s.id) })).find((x) => x.p);
  const plan = currentPlan();
  // Kolejny arkusz według planu (diagnoza, próbny na dziś, treningowy). Arkusze próbne nie są podsuwane przed terminem.
  const next = plan.polecanyArkusz?.sheet ?? TRENINGOWE.find((s) => !store.getAttempts().some((a) => a.sheetId === s.id));

  // Najsłabsze działy z ostatniego arkusza
  const weak = last
    ? Object.entries(normalizePerDzial(last.perDzial))
        .filter(([, [, max]]) => max > 0)
        .map(([d, [got, max]]) => ({ d: d as keyof typeof DZIALY, got, max, pct: got / max }))
        .sort((a, b) => a.pct - b.pct)
        .slice(0, 3)
    : [];

  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '24px 16px 60px' }}>
        <h1 style={{ fontSize: 30, marginBottom: 4 }}>{profile.childName ? `Cześć, ${profile.childName}!` : 'Cześć!'}</h1>

        {(() => {
          const set = todaySet();
          const done = Object.keys(set.done).length;
          const total = set.keys.length;
          const log = store.getTaskLog();
          const reviews = set.keys.filter((k) => log[k] && set.done[k] === undefined && log[k].box < 3).length;
          const finished = total > 0 && done >= total;
          return (
            <section className={`card daily-card${finished ? ' finished' : ''}`}>
              <div className="label" style={{ color: finished ? 'var(--ok)' : 'var(--red)' }}>{finished ? 'Na dziś zrobione' : 'Na dziś'}</div>
              <h2 style={{ fontSize: 26, margin: '4px 0' }}>Dzisiejsze 20 minut</h2>
              <p className="muted" style={{ margin: '0 0 10px' }}>
                {finished
                  ? `${Object.values(set.done).filter((x) => x >= 0.99).length} z ${total} dobrze. Jutro nowy zestaw.`
                  : `${total} zadań z różnych działów${reviews ? `, w tym ${reviews} ${reviews === 1 ? 'powtórka' : 'powtórki'} błędów sprzed kilku dni` : ''}.`}
              </p>
              <div className="daily-dots" aria-label={`Zrobione ${done} z ${total}`}>
                {set.keys.map((k) => <span key={k} className={set.done[k] === undefined ? '' : set.done[k] >= 0.99 ? 'ok' : 'bad'} />)}
              </div>
              {!finished && <Link className="btn btn-primary" style={{ marginTop: 12 }} to="/dzis">{done ? 'Dokończ' : 'Zaczynam'}</Link>}
            </section>
          );
        })()}

        <PlanDoEgzaminu plan={plan} who="uczen" />

        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="card">
            <div className="label muted">Seria</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{series} {series === 1 ? 'dzień' : 'dni'}</div>
            <div className="muted" style={{ fontSize: 14 }}>z nauką z rzędu</div>
          </div>
          <div className="card">
            <div className="label muted">Dziś</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{Math.round(today)} / {profile.dailyGoalMin} min</div>
            <div className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (today / profile.dailyGoalMin) * 100)}%` }} /></div>
            <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>{dzis.tasks ? `${dzis.tasks} ${dzis.tasks === 1 ? 'zadanie' : dzis.tasks % 10 >= 2 && dzis.tasks % 10 <= 4 && (dzis.tasks % 100 < 12 || dzis.tasks % 100 > 14) ? 'zadania' : 'zadań'}, ${dzis.correct} dobrze` : 'Jeszcze żadnego zadania'}</div>
          </div>
        </div>

        <section className="card dark" style={{ marginTop: 14 }}>
          {last ? (
            <>
              <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Ostatni arkusz · {last.sheetName}</div>
              <div style={{ fontSize: 44, fontWeight: 800, margin: '4px 0 10px' }}>
                {last.total}<span style={{ fontSize: 22, color: 'var(--muted-on-dark)' }}> / {last.max} pkt</span>
              </div>
              <PointsGrid sure={last.total} near={0} max={last.max} dark />
            </>
          ) : (
            <>
              <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Zacznij od jednego arkusza</div>
              <p style={{ fontSize: 18, lineHeight: 1.5 }}>Rozwiąż pełny arkusz z zegarem. Po nim zobaczysz, ile punktów masz pewnych i gdzie uciekają.</p>
              {/* Tylko w wersji demo: na koncie przycisk nic nie robił, a bez konta mieszał dane Oli z własnymi (B-27). */}
              {DEMO && <button className="link-btn" style={{ color: 'var(--white)', marginBottom: 6 }} onClick={() => { loadDemo('ola'); refresh((x) => x + 1); }}>Albo zobacz przykład po 3 arkuszach</button>}
            </>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            {inProgress ? (
              <Link className="btn btn-primary" to={`/arkusze/${inProgress.s.id}`}>{inProgress.p?.oddane ? 'Dokończ ocenę' : 'Dokończ'}: {inProgress.s.name}</Link>
            ) : (
              next && <Link className="btn btn-primary" to={`/arkusze/${next.id}`}>Rozwiąż: {next.name}</Link>
            )}
            <Link className="btn btn-ghost-light" to="/arkusze">Wszystkie arkusze</Link>
          </div>
        </section>

        <MapaDzialow mapa={buildMapa(store.getTaskLog())} who="uczen" />

        <section className="card" style={{ marginTop: 14 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>Twoje wyniki do egzaminu</h2>
          <TrendChart attempts={attempts} examDate={profile.examDate} nameOf={(id, fb) => { const sh = getSheet(id); return sh ? shortName(sh) : fb; }} />
        </section>

        {last?.answers && getSheet(last.sheetId) ? (
          <div style={{ marginTop: 14 }}>
            <SheetReportView report={buildReport(getSheet(last.sheetId)!, last.answers, SHEETS)} sheetId={last.sheetId} who="uczen" />
          </div>
        ) : weak.length > 0 && (
          <section className="card" style={{ marginTop: 14 }}>
            <h2 style={{ fontSize: 20, marginTop: 0 }}>Tu uciekają punkty</h2>
            {weak.map((w) => (
              <div key={w.d} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                  <span>{DZIALY[w.d]}</span><span>{w.got}/{w.max} pkt</span>
                </div>
                <div className="bar" aria-hidden="true"><span style={{ width: `${w.pct * 100}%` }} /></div>
              </div>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
