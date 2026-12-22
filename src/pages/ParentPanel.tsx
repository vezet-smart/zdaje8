import { useLayoutEffect, useState } from 'react';
import { kontekstAktywny } from '../lib/sync';
import { aktywneDziecko, dzieciRodziny, kontoAktywne, wybierzDziecko, zapiszUstawienia } from '../lib/sesja';
import { CEL_MAX, CEL_MIN, bladUstawien } from '../lib/ustawienia';
import { ArkuszeCzekajace } from '../components/ArkuszeCzekajace';
import { Link, useSearchParams } from 'react-router-dom';
import { Topbar } from '../components/Brand';
import { MapaDzialow } from '../components/MapaDzialow';
import { buildMapa } from '../lib/mapa';
import { buildRaport } from '../lib/raportDzialow';
import { RaportDzialow } from '../components/RaportDzialow';
import { dayKey, daysUntil, store, streak, type Profile } from '../lib/store';
import { SheetReportView } from '../components/SheetReportView';
import { SHEETS, getSheet } from '../data/sheets';
import { buildReport, shortName } from '../lib/report';
import { activityMinutes, currentPlan, dailyStats } from '../lib/practice';
import { buildSessions } from '../lib/sesje';
import { HistoriaSesji } from '../components/HistoriaSesji';
import { Heatmapa } from '../components/Heatmapa';
import { ostatnieDni } from '../lib/heatmapa';
import { PlanDoEgzaminu } from '../components/PlanDoEgzaminu';
import { TrendChart } from '../components/TrendChart';
import { DEMO_KIDS, clearDemo, demoKid, loadDemo, przykladZAdresu, type DemoKid } from '../lib/demoData';
import { DZIALY as DZ } from '../data/types';

const PARENT_LINKS = [
  { to: '/rodzic', label: 'Panel rodzica' },
  { to: '/uczen', label: 'Widok ucznia' },
];

const DEMO = import.meta.env.VITE_DEMO === '1';

const nameOf = (id: string, fallback: string) => {
  const sh = getSheet(id);
  return sh ? shortName(sh) : fallback;
};

function Settings({ profile, onSave }: { profile: Profile; onSave: (p: Profile) => Promise<void> }) {
  const [p, setP] = useState(profile);
  const [stan, setStan] = useState<{ t: 'zapisuje' | 'ok' | 'blad'; tekst: string } | null>(null);
  const zmien = (x: Partial<Profile>) => { setP({ ...p, ...x }); setStan(null); };
  // Przy koncie dziecka imię pochodzi z konta (jedno źródło na wszystkich urządzeniach).
  const zKonta = kontekstAktywny() !== null;
  // Rodzic bez konta dziecka: nie ma dla kogo zapisać, a zapis w samej przeglądarce by zniknął.
  if (!zKonta && kontoAktywne()?.rola === 'rodzic') {
    return (
      <section className="card">
        <h2 style={{ fontSize: 20, marginTop: 0 }}>Ustawienia</h2>
        <p style={{ marginBottom: 0 }}><Link to="/konto-dziecka">Załóż konto dziecka</Link>, żeby ustawić cel dzienny i datę egzaminu.</p>
      </section>
    );
  }
  const zapisz = async () => {
    const zle = bladUstawien(p);
    if (zle) return setStan({ t: 'blad', tekst: zle });
    setStan({ t: 'zapisuje', tekst: 'Zapisuję…' });
    try {
      await onSave(p);
      setStan({ t: 'ok', tekst: zKonta ? 'Zapisano. Dziecko zobaczy zmianę, gdy otworzy aplikację.' : 'Zapisano.' });
    } catch (err) {
      console.warn('Zapis ustawień nie powiódł się:', err);
      setStan({ t: 'blad', tekst: 'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.' });
    }
  };
  return (
    <form
      className="card"
      noValidate
      onSubmit={(e) => { e.preventDefault(); void zapisz(); }}
      style={{ display: 'grid', gap: 12 }}
    >
      <h2 style={{ fontSize: 20, margin: 0 }}>Ustawienia</h2>
      <label className="field">Imię dziecka
        <input
          value={p.childName}
          onChange={(e) => zmien({ childName: e.target.value })}
          maxLength={30}
          readOnly={zKonta}
          aria-describedby={zKonta ? 'imie-z-konta' : undefined}
        />
        {zKonta && <span id="imie-z-konta" className="muted">Imię z konta dziecka.</span>}
      </label>
      <label className="field">Dzienny cel (minuty)
        <input type="number" inputMode="numeric" min={CEL_MIN} max={CEL_MAX} value={p.dailyGoalMin || ''} onChange={(e) => zmien({ dailyGoalMin: Number(e.target.value) })} />
      </label>
      <label className="field">Data egzaminu (sprawdź w harmonogramie CKE)
        <input type="date" value={p.examDate} onChange={(e) => zmien({ examDate: e.target.value })} />
      </label>
      <button className="btn btn-dark" type="submit" disabled={stan?.t === 'zapisuje'}>Zapisz</button>
      {stan && <p role={stan.t === 'blad' ? 'alert' : 'status'} className={stan.t === 'blad' ? 'bad-text' : 'muted'} style={{ margin: 0 }}>{stan.tekst}</p>}
    </form>
  );
}

/** `przyklad`: panel z danymi Oli albo Tomka, dostępny bez konta (B-27). Bez ustawień i linków do prawdziwych danych. */
function PanelTresc({ zakladki, przyklad }: { zakladki?: React.ReactNode; przyklad?: DemoKid }) {
  const [, refresh] = useState(0);
  const [profile, setProfile] = useState(store.getProfile());
  // Arkusz bez ocen zadań otwartych ma zaniżone punkty, więc nie wchodzi do wyników (B-25).
  const attempts = store.getWyniki();
  const czekajace = store.getCzekajace();
  const activity = activityMinutes();
  const sessions = buildSessions(store.getEvents());
  const name = profile.childName || 'Dziecko';

  // Ostatnie 7 dni nauki
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = dayKey(d);
    return { key, label: d.toLocaleDateString('pl-PL', { weekday: 'short' }), min: activity[key] ?? 0 };
  });
  const weekMin = week.reduce((s, d) => s + d.min, 0);

  const last = attempts[0];
  const [pick, setPick] = useState<string | undefined>(undefined);
  const chosen = attempts.find((a) => a.id === pick) ?? last;
  const chosenSheet = chosen && getSheet(chosen.sheetId);
  const mapa = buildMapa(store.getTaskLog());
  const raport = buildRaport(store.getEvents(), attempts);
  const umiejetnosci = Object.fromEntries(Object.entries(mapa).map(([d, s]) => [d, s.weakSkills]));

  return (
    <>
      {przyklad ? <NaglowekPrzykladu /> : <Topbar links={PARENT_LINKS} />}
      <main className="wrap" style={{ padding: '24px 20px 60px' }}>
        {zakladki}
        <h1 style={{ fontSize: 30, marginBottom: 4 }}>Panel rodzica</h1>
        <p className="muted" style={{ marginTop: 0 }}>{name}: {daysUntil(profile.examDate)} dni do egzaminu, seria {streak(activity)} {streak(activity) === 1 ? 'dzień' : 'dni'}.</p>

        {przyklad && (
          <p className="demo-note">
            Dane przykładowe: {DEMO_KIDS[przyklad].name} ({DEMO_KIDS[przyklad].label}).{' '}
            <Link className="link-btn" to={`/przyklad?u=${przyklad === 'ola' ? 'tomek' : 'ola'}`}>Pokaż: {DEMO_KIDS[przyklad === 'ola' ? 'tomek' : 'ola'].name}</Link>
          </p>
        )}

        <ArkuszeCzekajace attempts={czekajace} />

        {attempts.length === 0 && czekajace.length === 0 && (
          <section className="card demo-cta">
            <strong>Jeszcze nie ma rozwiązanych arkuszy.</strong>
            <p className="muted" style={{ margin: '6px 0 12px' }}>Zobacz, jak wygląda panel po 3 arkuszach, na przykładzie dwojga uczniów.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {(Object.keys(DEMO_KIDS) as DemoKid[]).map((k) => !DEMO ? (
                <Link key={k} className="btn btn-dark" to={`/przyklad?u=${k}`}>{DEMO_KIDS[k].name}: {DEMO_KIDS[k].label}</Link>
              ) : (
                <button key={k} className="btn btn-dark" onClick={() => { loadDemo(k); setProfile(store.getProfile()); refresh((x) => x + 1); }}>
                  {DEMO_KIDS[k].name}: {DEMO_KIDS[k].label}
                </button>
              ))}
              <Link className="btn btn-ghost" to="/arkusze">Wybierz arkusz</Link>
            </div>
          </section>
        )}
        {!przyklad && demoKid() && (() => {
          const cur = demoKid()!;
          const other: DemoKid = cur === 'ola' ? 'tomek' : 'ola';
          return (
            <p className="demo-note">
              Dane przykładowe: {DEMO_KIDS[cur].name} ({DEMO_KIDS[cur].label}).{' '}
              <button className="link-btn" onClick={() => { loadDemo(other); setProfile(store.getProfile()); refresh((x) => x + 1); }}>Pokaż: {DEMO_KIDS[other].name}</button>
              {' · '}
              <button className="link-btn" onClick={() => { clearDemo(); setProfile(store.getProfile()); refresh((x) => x + 1); }}>Usuń dane przykładowe</button>
            </p>
          );
        })()}
        <PlanDoEgzaminu plan={currentPlan()} who="rodzic" childName={profile.childName} />

        {attempts.length >= 2 && (() => {
          const seq = [...attempts].reverse();
          const weakCount = new Map<string, number>();
          for (const a of seq) {
            const sh = getSheet(a.sheetId);
            if (!sh || !a.answers) continue;
            const f = buildReport(sh, a.answers, SHEETS).focus[0];
            if (f) weakCount.set(f.dzial, (weakCount.get(f.dzial) ?? 0) + 1);
          }
          const top = [...weakCount.entries()].sort((x, y) => y[1] - x[1])[0];
          const first = seq[0], lastA = seq[seq.length - 1];
          const diff = lastA.total - first.total;
          return (
            <section className="card trend-card">
              <div className="label muted">W skrócie</div>
              <p className="trend-line">
                {seq.map((a) => a.total).join(' → ')} pkt
                <span className={diff >= 0 ? 'up' : 'down'}> {diff >= 0 ? '+' : ''}{diff} pkt od pierwszego arkusza</span>
              </p>
              {(() => {
                const goal = [15, 20, 25, 30].find((g) => g > lastA.total);
                return goal ? <p style={{ margin: '0 0 8px' }}>Następny cel: <strong>{goal} pkt</strong> ({Math.round((goal / lastA.max) * 100)}%). Brakuje {goal - lastA.total} pkt.</p> : null;
              })()}
              {top && top[1] >= 2 && (
                <p style={{ margin: 0 }}>Powtarzający się słaby punkt: <strong>{DZ[top[0] as keyof typeof DZ].toLowerCase()}</strong> (w {top[1]} z {seq.length} arkuszy). Na tym warto skupić najbliższe ćwiczenia.</p>
              )}
            </section>
          );
        })()}

        {chosen && chosenSheet && (
          <div style={{ marginTop: 14 }}>
            {attempts.length > 1 && (
              <label className="field" style={{ maxWidth: 420, marginBottom: 10 }}>Raport dla arkusza
                <select value={chosen.id} onChange={(e) => setPick(e.target.value)}>
                  {attempts.map((a) => (
                    <option key={a.id} value={a.id}>{new Date(a.finishedAt).toLocaleDateString('pl-PL')} · {nameOf(a.sheetId, a.sheetName)} · {a.total}/{a.max}</option>
                  ))}
                </select>
              </label>
            )}
            {chosen.answers ? (
              <SheetReportView
                report={buildReport(chosenSheet, chosen.answers, SHEETS)}
                sheetId={chosenSheet.id}
                who="rodzic"
                childName={profile.childName}
                extraTips={
                  dailyStats().completeDays < 4
                    ? [`Codzienny zestaw „20 minut” zrobiony tylko w ${dailyStats().completeDays} z 7 dni. Krótko, ale codziennie działa lepiej niż długo raz w tygodniu: ustalcie stałą porę.`]
                    : []
                }
              />
            ) : (
              <p className="muted">Ten arkusz rozwiązano w starszej wersji aplikacji, więc nie ma szczegółów błędów.</p>
            )}
          </div>
        )}

        <div className="grid-3" style={{ marginTop: 16 }}>
          <div className="card">
            <div className="label muted">Ostatni arkusz</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{last ? `${last.total}/${last.max}` : '—'}</div>
            <div className="muted" style={{ fontSize: 14 }}>{last ? `${nameOf(last.sheetId, last.sheetName)}, ${Math.round(last.timeSpentSec / 60)} min` : 'jeszcze żaden'}</div>
          </div>
          <div className="card">
            <div className="label muted">Rozwiązane arkusze</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{attempts.length}</div>
            <div className="muted" style={{ fontSize: 14 }}>{attempts.length ? `najlepszy: ${Math.max(...attempts.map((a) => a.total))} pkt` : 'zacznijcie od jednego'}</div>
          </div>
          <div className="card">
            <div className="label muted">Aktywna nauka w tym tygodniu</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{Math.round(weekMin)} min</div>
            <div className="muted" style={{ fontSize: 14 }}>Zestaw „20 minut” zrobiony w {dailyStats().completeDays} z 7 dni</div>
            <div className="week" aria-label="Minuty nauki w ostatnich 7 dniach">
              {week.map((d) => (
                <div key={d.key} title={`${d.label}: ${Math.round(d.min)} min`}>
                  <span style={{ height: `${Math.min(100, (d.min / Math.max(profile.dailyGoalMin, 1)) * 100)}%` }} className={d.min >= profile.dailyGoalMin ? 'full' : d.min > 0 ? 'part' : ''} />
                  <small>{d.label}</small>
                </div>
              ))}
            </div>
          </div>
        </div>

        <MapaDzialow mapa={mapa} who="rodzic" childName={profile.childName} />

        <RaportDzialow rows={raport} skills={umiejetnosci} />

        <section className="card" style={{ marginTop: 14 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>Wyniki arkuszy</h2>
          <TrendChart attempts={attempts} examDate={profile.examDate} nameOf={nameOf} />
        </section>

        {last && (
          <section className="card" style={{ marginTop: 14 }}>
            <h2 style={{ fontSize: 20, marginTop: 0 }}>Typy zadań w ostatnim arkuszu</h2>
            <table className="data-table">
              <thead><tr><th>Typ</th><th>Punkty</th></tr></thead>
              <tbody>
                <tr><th scope="row">Zamknięte</th><td>{last.perType.zamkniete[0]}/{last.perType.zamkniete[1]}</td></tr>
                <tr><th scope="row">Otwarte krótkie (do 2 pkt)</th><td>{last.perType.otwarteKrotkie[0]}/{last.perType.otwarteKrotkie[1]}</td></tr>
                <tr><th scope="row">Otwarte długie (3 pkt)</th><td>{last.perType.otwarteDlugie[0]}/{last.perType.otwarteDlugie[1]}</td></tr>
              </tbody>
            </table>
            <p className="muted" style={{ fontSize: 14 }}>Punkty za zadania otwarte przyznaje AI według kryteriów CKE. To ocena orientacyjna: przy każdym zadaniu widać odczyt rozwiązania i spełnione kryteria, a jeśli się nie zgadzasz, możesz zgłosić ocenę.</p>
          </section>
        )}

        <div className="grid-2" style={{ marginTop: 14, alignItems: 'start' }}>
          {!przyklad && <Settings key={profile.childName} profile={profile} onSave={async (p) => { if (kontekstAktywny()) await zapiszUstawienia(p); store.setProfile(p); setProfile(p); }} />}
          <section className="card">
            <h2 style={{ fontSize: 20, marginTop: 0 }}>Historia nauki</h2>
            {sessions.length > 0 ? (
              <>
                <Heatmapa dni={ostatnieDni(activity)} />
                <HistoriaSesji sessions={sessions} nameOf={nameOf} />
                <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Czas aktywny to czas od odpowiedzi do odpowiedzi (przerwa dłuższa niż 5 min się nie liczy) plus czas arkuszy pod zegarem. Samo otwarcie aplikacji to 0 min.</p>
              </>
            ) : (
              <>
                {attempts.length === 0 && <p className="muted">Brak rozwiązanych arkuszy. <Link to="/arkusze">Wybierz arkusz</Link>.</p>}
                <ul className="history">
                  {attempts.slice(0, 10).map((a) => (
                    <li key={a.id}>
                      <span>{new Date(a.finishedAt).toLocaleDateString('pl-PL')} · {nameOf(a.sheetId, a.sheetName)}</span>
                      <strong>{a.total}/{a.max}</strong>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

/** W przykładzie: logo prowadzi na stronę startową, a po prawej założenie konta albo powrót na swoje. */
function NaglowekPrzykladu() {
  const konto = kontoAktywne();
  return (
    <Topbar
      links={[]}
      brandTo="/"
      right={konto
        ? <Link className="btn btn-ghost-light" to={konto.rola === 'uczen' ? '/uczen' : '/rodzic'}>Moje konto</Link>
        : <Link className="btn btn-primary" to="/logowanie?nowe=1">Załóż konto</Link>}
    />
  );
}

/** /przyklad?u=ola|tomek. Dane przykładowe wczytuje App (`ustawPrzyklad`) przed narysowaniem strony. */
export function PrzykladowyPanel() {
  const [parametry] = useSearchParams();
  const kto = przykladZAdresu('/przyklad', parametry.toString()) ?? 'ola';
  // Przycisk jest w połowie strony startowej, a panel ma się otworzyć od góry.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [kto]);
  return <PanelTresc key={kto} przyklad={kto} />;
}

/** Zakładki z imionami dzieci, gdy w rodzinie jest więcej niż jedno dziecko. */
function ZakladkiDzieci({ aktywne, trwa, onWybierz }: { aktywne: string | null; trwa: boolean; onWybierz: (uid: string) => void }) {
  const dzieci = dzieciRodziny();
  if (dzieci.length < 2) return null;
  return (
    <div className="zakladki-dzieci" role="tablist" aria-label="Dziecko">
      {dzieci.map((d) => (
        <button
          key={d.uid}
          type="button"
          role="tab"
          aria-selected={d.uid === aktywne}
          className={d.uid === aktywne ? 'zakladka active' : 'zakladka'}
          disabled={trwa}
          onClick={() => d.uid !== aktywne && onWybierz(d.uid)}
        >
          {d.imie || 'Dziecko'}
        </button>
      ))}
    </div>
  );
}

export default function ParentPanel() {
  const [aktywne, setAktywne] = useState(aktywneDziecko());
  const [trwa, setTrwa] = useState(false);
  const [blad, setBlad] = useState('');

  async function wybierz(uid: string) {
    setTrwa(true);
    setBlad('');
    try {
      await wybierzDziecko(uid);
    } catch (err) {
      console.warn('Nie udało się wczytać danych dziecka:', err);
      setBlad('Nie udało się wczytać danych. Spróbuj ponownie.');
    } finally {
      setAktywne(aktywneDziecko());
      setTrwa(false);
    }
  }

  const zakladki = (
    <>
      <ZakladkiDzieci aktywne={aktywne} trwa={trwa} onWybierz={wybierz} />
      {blad && <p role="alert" className="bad-text">{blad}</p>}
    </>
  );
  if (trwa) {
    return (
      <>
        <Topbar links={PARENT_LINKS} />
        <main className="wrap" style={{ padding: '24px 20px 60px' }}>
          {zakladki}
          <p>Wczytuję…</p>
        </main>
      </>
    );
  }
  // key: po zmianie dziecka panel startuje od zera (wybrany arkusz, ustawienia).
  return <PanelTresc key={aktywne ?? 'brak'} zakladki={zakladki} />;
}
