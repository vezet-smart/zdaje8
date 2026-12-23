import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopbarUcznia } from '../components/Brand';
import { CtaDemo } from '../components/CtaDemo';
import { useAdres, useDemo } from '../components/Tryb';
import { SHEETS } from '../data/sheets';
import { DZIALY } from '../data/types';
import { arkuszNaWeekend, dataPl, jestWeekend } from '../lib/plan';
import { currentPlan, todaySet } from '../lib/practice';
import { shortName } from '../lib/report';
import { dayKey, store } from '../lib/store';
import { PasekZ8 } from '../components/Z8';
import { dopiszOdznaki } from '../lib/odznaki';
import { dopiszXp, mojZ8 } from '../lib/xp';

/** Klucz spoza `zdaje8:*`: to nie jest postęp, więc nie idzie do chmury. */
const POWITANIE = 'zdaje8-powitanie';
function powitanoDzis(): boolean {
  try {
    return localStorage.getItem(POWITANIE) === dayKey();
  } catch {
    return true;
  }
}
function zapiszPowitanie() {
  try {
    localStorage.setItem(POWITANIE, dayKey());
  } catch {
    /* tryb prywatny */
  }
}

/**
 * Start ucznia: jedna rzecz do zrobienia i jeden czerwony przycisk (B-24).
 * Zwykle to „Dzisiejsze 20 minut”, w dniu egzaminu próbnego próbny. Reszta jest w „Postępach”.
 */
export default function StudentHome() {
  const demo = useDemo();
  const adres = useAdres();
  // Odznaki i XP z wcześniejszej nauki i z ćwiczeń poza zestawem zapisują się po cichu.
  useEffect(() => { dopiszOdznaki(); dopiszXp(); }, []);
  // Robot wita się raz dziennie na tym urządzeniu, potem stoi, żeby nie odciągać od „Zaczynam”.
  const [czesc] = useState(() => demo || !powitanoDzis());
  useEffect(() => { if (!demo) zapiszPowitanie(); }, [demo]);
  const imie = store.getProfile().childName;
  const plan = currentPlan();
  const last = store.getWyniki()[0];
  const zaczety = SHEETS.map((s) => ({ s, p: store.getProgress(s.id) })).find((x) => x.p);
  // W demo nie ma arkuszy ani wyboru działu, jest gotowy zestaw.
  const probny = !demo && !zaczety && plan.polecanyArkusz?.powod === 'probny' ? plan.polecanyArkusz.sheet : undefined;
  const weekend = demo || zaczety ? undefined : arkuszNaWeekend(plan, store.getAttempts()[0]?.finishedAt);
  const np = plan.nastepnyProbny;

  const set = todaySet();
  const total = set.keys.length;
  const done = Object.keys(set.done).length;
  const log = store.getTaskLog();
  const powtorki = set.keys.filter((k) => log[k] && set.done[k] === undefined && log[k].box < 3).length;
  const gotowe = total > 0 && done >= total;

  return (
    <>
      <TopbarUcznia />
      <main className="narrow start" style={{ padding: '24px 16px 40px' }}>
        <h1 style={{ fontSize: 30 }}>{imie ? `Cześć, ${imie}!` : 'Cześć!'}</h1>
        <PasekZ8 stan={mojZ8()} mina={gotowe ? 'odpoczynek' : 'spokojny'} ruch={czesc ? 'czesc' : undefined} />

        {probny && (
          <section className="card start-glowna">
            <h2>Dziś egzamin próbny</h2>
            <p>{shortName(probny)}, 125 minut. Najlepiej rano, w ciszy, na kartce, jak na prawdziwym egzaminie.</p>
            <Link className="btn btn-primary" to={`/arkusze/${probny.id}`}>Zaczynam egzamin próbny</Link>
          </section>
        )}

        <section className={`card${probny || gotowe ? '' : ' start-glowna'}`}>
          <h2>{gotowe ? 'Na dziś zrobione' : 'Dzisiejsze 20 minut'}</h2>
          <p>
            {gotowe
              ? `${Object.values(set.done).filter((x) => x >= 0.99).length} z ${total} dobrze. Jutro nowy zestaw.`
              : `${total} zadań${powtorki ? `, w tym ${powtorki} ${powtorki === 1 ? 'powtórka' : 'powtórki'}` : ' z różnych działów'}. ${
                  plan.focus ? `Dział tygodnia: ${DZIALY[plan.focus].toLowerCase()}.` : 'Po każdym zobaczysz wyjaśnienie.'}`}
          </p>
          <div className="daily-dots" role="img" aria-label={`Zrobione ${done} z ${total}`}>
            {set.keys.map((k) => <span key={k} className={set.done[k] === undefined ? '' : set.done[k] >= 0.99 ? 'ok' : 'bad'} />)}
          </div>
          {!gotowe && <Link className={`btn ${probny ? 'btn-ghost' : 'btn-primary'}`} to={adres('/dzis')}>{done ? 'Dokończ' : 'Zaczynam'}</Link>}
          {gotowe && demo && <CtaDemo />}
        </section>

        {!demo && (
          <Link className="card wiersz" to="/dzial">
            <span>
              <strong>Poćwicz wybrany dział</strong>
              <span className="muted">Na przykład przed sprawdzianem</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {zaczety && (
          <Link className="card wiersz" to={`/arkusze/${zaczety.s.id}`}>
            <span>
              <strong>{zaczety.p?.oddane ? 'Dokończ ocenę arkusza' : 'Dokończ arkusz'}</strong>
              <span className="muted">{shortName(zaczety.s)}{zaczety.p?.oddane ? ': zadania otwarte czekają na ocenę' : ''}</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {weekend && (
          <section className="card">
            <h3>{jestWeekend(plan.today) ? '' : 'W weekend: '}{plan.faza === 'diagnoza' ? 'arkusz na start' : 'kolejny arkusz'}</h3>
            <p>Pełny arkusz z zegarem, {weekend.durationMin} minut. {plan.faza === 'diagnoza' ? 'Po nim plan dobierze działy do ćwiczenia.' : 'Pokaże, co już wychodzi, a co jeszcze poćwiczyć.'}</p>
            <Link className="start-link" to={`/arkusze/${weekend.id}`}>{jestWeekend(plan.today) ? 'Rozpocznij arkusz' : 'Mam czas teraz'}</Link>
          </section>
        )}

        {plan.faza !== 'po-egzaminie' && plan.faza !== 'diagnoza' && (
          <section className="card">
            <div className="start-plan">
              <h3>Tydzień {plan.week} z {plan.weeksTotal}</h3>
              <span className="muted">{plan.daysLeft} dni do egzaminu</span>
            </div>
            <div className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (plan.week / plan.weeksTotal) * 100)}%`, background: 'var(--mustard)' }} /></div>
            {np && np.status !== 'dzis' && <p>Najbliższy egzamin próbny: <strong>{dataPl(np.date)}</strong></p>}
          </section>
        )}

        {last && (
          <Link className="card wiersz" to={adres('/postepy')}>
            <span>
              <strong>Ostatni arkusz: {last.total} z {last.max} pkt</strong>
              <span className="muted">Zobacz, co poprawić</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </main>
    </>
  );
}
