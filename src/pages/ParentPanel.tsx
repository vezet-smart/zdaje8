import { useEffect, useLayoutEffect, useState } from 'react';
import { auth } from '../lib/firebase';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { OCENA_AI } from '../lib/aiClient';
import { kontekstAktywny } from '../lib/sync';
import { aktywneDziecko, dzieciRodziny, kontoAktywne, odswiezDziecko, wybierzDziecko, zapiszUstawienia } from '../lib/sesja';
import { CEL_MAX, CEL_MIN, bladUstawien } from '../lib/ustawienia';
import { ArkuszeCzekajace } from '../components/ArkuszeCzekajace';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { KontoWPrzykladzie, Topbar } from '../components/Brand';
import { MapaDzialow } from '../components/MapaDzialow';
import { buildMapa } from '../lib/mapa';
import { buildRaport } from '../lib/raportDzialow';
import { RaportDzialow } from '../components/RaportDzialow';
import { dayKey, store, type Profile } from '../lib/store';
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
import { najslabszyDzial } from '../lib/najslabszy';
import { dotychczasowaNauka, opisNauki } from '../lib/nauka';
import { dataPl, dniDo } from '../lib/plan';
import { opisWynikow } from '../lib/wynikiOpis';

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

/** Na które konto jest zalogowany rodzic i skąd wziąć zasady (przy dwóch kontach w domu samo imię nie wystarcza). */
function MojeKonto() {
  const konto = kontoAktywne();
  if (!konto) return null;
  return (
    <section className="card" style={{ marginTop: 14 }}>
      <h3 style={{ marginTop: 0 }}>Twoje konto</h3>
      <p style={{ margin: 0 }}><strong>{konto.imie || 'Rodzic'}</strong> · rodzic{auth.currentUser?.email && <><br /><span className="muted">{auth.currentUser.email}</span></>}</p>
      <LinkiPrawne />
    </section>
  );
}

const zestawow = (n: number) => `${n} ${n === 1 ? 'zestaw' : n > 1 && n < 5 ? 'zestawy' : 'zestawów'}`;
const arkuszy = (n: number) => `${n} ${n === 1 ? 'arkusz' : n > 1 && n < 5 ? 'arkusze' : 'arkuszy'}`;
/** Plan zakłada 5 zestawów w tygodniu (poniedziałek–piątek). */
const ZESTAWY_W_TYGODNIU = 5;

const WIDOKI = [
  { id: 'dzialy', label: 'Wszystkie działy' },
  { id: 'arkusze', label: 'Arkusze i egzaminy próbne' },
  { id: 'historia', label: 'Historia nauki' },
  { id: 'ustawienia', label: 'Ustawienia' },
] as const;

/** Przykładowy panel (B-27) ma te same podstrony, ale bez ustawień. */
const widokiDla = (przyklad?: DemoKid) => WIDOKI.filter((w) => !przyklad || w.id !== 'ustawienia');
const adresPanelu = (przyklad?: DemoKid, widok?: string) =>
  `/${przyklad ? 'przyklad' : 'rodzic'}${widok ? `/${widok}` : ''}${przyklad ? `?u=${przyklad}` : ''}`;

/** Strona główna panelu: czy wyniki rosną, gdzie uciekają punkty i jak pomóc, ile było nauki. Reszta pod linkami. */
function Skrot({ name, przyklad, onDemo }: { name: string; przyklad?: DemoKid; onDemo: () => void }) {
  const wyniki = store.getWyniki();
  const czekajace = store.getCzekajace();
  const plan = currentPlan();
  const slaby = najslabszyDzial(wyniki, store.getTaskLog());
  const opis = opisWynikow(wyniki);
  const nauka = dotychczasowaNauka();
  const np = plan.nastepnyProbny;
  const activity = activityMinutes();
  const stats = dailyStats();
  const arkusze7 = wyniki.filter((a) => stats.list.some((d) => d.date === dayKey(new Date(a.finishedAt)))).length;

  // Zadanie do rozmowy: z ostatniego arkusza, ze słabego działu, najlepiej takie, które dziecko próbowało rozwiązać.
  const last = wyniki[0];
  const lastSheet = last && getSheet(last.sheetId);
  const issues = slaby && lastSheet && last.answers
    ? buildReport(lastSheet, last.answers, SHEETS).issues.filter((i) => i.kind !== 'do-oceny' && i.task.dzialy[0] === slaby.dzial)
    : [];
  const zadanie = (issues.find((i) => i.kind !== 'brak') ?? issues[0])?.task.number;
  const bezDziecka = !przyklad && kontoAktywne()?.rola === 'rodzic' && !kontekstAktywny();

  return (
    <div className="start">
      <div>
        <h1 style={{ fontSize: 30, marginBottom: 6 }}>{name}</h1>
        <p className="muted" style={{ margin: 0 }}>
          {plan.faza === 'po-egzaminie' ? 'Egzamin już się odbył' : `Tydzień ${plan.week} z ${plan.weeksTotal}, ${plan.daysLeft} dni do egzaminu`}
        </p>
      </div>

      {bezDziecka && (
        <section className="card start-glowna">
          <h2>Załóż konto dziecka</h2>
          <p>Dziecko loguje się na swoim urządzeniu, a tutaj zobaczysz jego wyniki.</p>
          <Link className="btn btn-primary" to="/konto-dziecka">Załóż konto dziecka</Link>
        </section>
      )}

      {czekajace.length > 0 && <div className="czekajace"><ArkuszeCzekajace attempts={czekajace} /></div>}

      {np && np.status !== 'zrobiony' && dniDo(plan, np.date) <= 7 && (
        <p className="feedback info">
          <strong>{np.status === 'dzis' ? 'Dziś egzamin próbny' : `Egzamin próbny: ${dataPl(np.date)}`}</strong>, 125 minut. Najlepiej rano, w ciszy, bez telefonu.
        </p>
      )}

      {opis && (
        <section className="card dark">
          <h3>{opis.tytul}</h3>
          <ul className="slupki">
            {opis.slupki.map((x) => (
              <li key={x.id}><strong>{x.label}</strong><i aria-hidden="true" style={{ height: 8 + x.pct * 0.9 }} />{x.data}</li>
            ))}
          </ul>
          <p>{opis.opis}</p>
        </section>
      )}

      {slaby ? (
        <section className="card">
          <h2 style={{ fontSize: 22 }}>Najwięcej do odzyskania: {slaby.label.toLowerCase()}</h2>
          <p>
            {slaby.arkusze === 1 ? 'W ostatnim arkuszu' : `W ${slaby.arkusze} ostatnich arkuszach`} uciekło tu {slaby.stracone} pkt.
            {plan.focus === slaby.dzial && ' Codzienny zestaw ma teraz więcej takich zadań.'}
          </p>
          <div className="jak-pomoc">
            <strong>Jak pomóc</strong>
            <p>
              Poproś o wytłumaczenie Ci na głos {zadanie && lastSheet ? `zadania ${zadanie} z arkusza ${shortName(lastSheet)}` : 'jednego zadania z tego działu'}. Nie musisz znać rozwiązania.
            </p>
          </div>
        </section>
      ) : last ? (
        <section className="card">
          <h3>Żaden dział teraz nie odstaje</h3>
          <p>Wystarczy codzienny zestaw. Błędy same wracają w powtórkach.</p>
        </section>
      ) : !bezDziecka && czekajace.length === 0 && (nauka.zadania > 0 ? (
        <section className="card">
          <h2 style={{ fontSize: 22 }}>Od początku nauki: {opisNauki(nauka)}</h2>
          <p>Ile z nich poszło dobrze, pokazuje <Link to={adresPanelu(przyklad, 'historia')}>historia nauki</Link>. Wynik w punktach i dział, od którego warto zacząć, zobaczysz po pierwszym pełnym arkuszu, najlepiej w weekend.</p>
        </section>
      ) : (
        <section className="card">
          <h3>Zacznijcie od jednego arkusza</h3>
          <p>Pełny arkusz, 125 minut, najlepiej w weekend. Po nim zobaczysz tu wynik i dział, od którego warto zacząć.</p>
          {!przyklad && (
            <div style={{ display: 'grid', marginTop: 6 }}>
              {(Object.keys(DEMO_KIDS) as DemoKid[]).map((k) => !DEMO ? (
                <Link key={k} className="btn btn-ghost" to={`/przyklad?u=${k}`}>Przykład: {DEMO_KIDS[k].name}, {DEMO_KIDS[k].label}</Link>
              ) : (
                <button key={k} className="btn btn-ghost" onClick={() => { loadDemo(k); onDemo(); }}>
                  Przykład: {DEMO_KIDS[k].name}, {DEMO_KIDS[k].label}
                </button>
              ))}
            </div>
          )}
        </section>
      ))}

      {!bezDziecka && (
        <section className="card">
          <h3>Ostatnie 7 dni: {zestawow(stats.completeDays)}{arkusze7 > 0 && ` i ${arkuszy(arkusze7)}`}</h3>
          <ul className="dni7">
            {stats.list.map((d) => {
              const min = Math.round(activity[d.date] ?? 0);
              const dzien = new Date(d.date + 'T12:00:00');
              return (
                <li key={d.date} className={min > 0 ? 'byla' : ''} title={`${dzien.toLocaleDateString('pl-PL')}: ${min} min`}>
                  <i aria-hidden="true" />
                  <span aria-hidden="true">{dzien.toLocaleDateString('pl-PL', { weekday: 'short' }).replace('.', '')}</span>
                  <span className="sr-only">{dzien.toLocaleDateString('pl-PL', { weekday: 'long' })}: {min} min nauki</span>
                </li>
              );
            })}
          </ul>
          <p>
            {stats.completeDays >= ZESTAWY_W_TYGODNIU
              ? 'Plan na tydzień wykonany.'
              : `Plan to ${ZESTAWY_W_TYGODNIU} zestawów w tygodniu, weekend może być wolny. Pomaga stała pora, np. po kolacji.`}
          </p>
        </section>
      )}

      <nav className="card linki" aria-label="Szczegóły">
        {widokiDla(przyklad).map((w) => (
          <Link key={w.id} to={adresPanelu(przyklad, w.id)}>{w.label}<span aria-hidden="true">→</span></Link>
        ))}
      </nav>
    </div>
  );
}

function Arkusze({ profile, przyklad }: { profile: Profile; przyklad?: DemoKid }) {
  const wyniki = store.getWyniki();
  const [pick, setPick] = useState<string | undefined>(undefined);
  const chosen = wyniki.find((a) => a.id === pick) ?? wyniki[0];
  const sheet = chosen && getSheet(chosen.sheetId);
  const zrobione = dailyStats().completeDays;
  return (
    <>
      <ArkuszeCzekajace attempts={store.getCzekajace()} />
      {wyniki.length > 0 && (
        <section className="card" style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>Wyniki arkuszy</h2>
          <TrendChart attempts={wyniki} examDate={profile.examDate} nameOf={nameOf} />
        </section>
      )}
      {wyniki.length > 1 && (
        <label className="field" style={{ maxWidth: 420, marginBottom: 10 }}>Raport dla arkusza
          <select value={chosen.id} onChange={(e) => setPick(e.target.value)}>
            {wyniki.map((a) => (
              <option key={a.id} value={a.id}>{new Date(a.finishedAt).toLocaleDateString('pl-PL')} · {nameOf(a.sheetId, a.sheetName)} · {a.total}/{a.max}</option>
            ))}
          </select>
        </label>
      )}
      {chosen && (sheet && chosen.answers ? (
        <>
          <SheetReportView
            report={buildReport(sheet, chosen.answers, SHEETS)}
            sheetId={sheet.id}
            who="rodzic"
            childName={profile.childName}
            extraTips={zrobione < 4
              ? [`W ostatnich 7 dniach: ${zestawow(zrobione)} „20 minut” z ${ZESTAWY_W_TYGODNIU} zaplanowanych. Krótko, ale często działa lepiej niż długo raz w tygodniu: ustalcie stałą porę.`]
              : []}
          />
          <p className="muted" style={{ fontSize: 14 }}>{OCENA_AI || przyklad
            ? 'Punkty za zadania otwarte przyznaje AI według kryteriów CKE. To ocena orientacyjna, a błędną dziecko może zgłosić przy zadaniu w wyniku arkusza.'
            : 'Ocena AI jeszcze nie działa. Punkty za zadania otwarte dziecko wpisuje na razie samo.'}</p>
        </>
      ) : (
        <p className="muted">Ten arkusz rozwiązano w starszej wersji aplikacji, więc nie ma szczegółów błędów.</p>
      ))}
      <PlanDoEgzaminu plan={currentPlan()} who="rodzic" childName={profile.childName} />
    </>
  );
}

function Dzialy({ profile }: { profile: Profile }) {
  const mapa = buildMapa(store.getTaskLog());
  const umiejetnosci = Object.fromEntries(Object.entries(mapa).map(([d, s]) => [d, s.weakSkills]));
  return (
    <>
      <MapaDzialow mapa={mapa} who="rodzic" childName={profile.childName} />
      <RaportDzialow rows={buildRaport(store.getEvents(), store.getWyniki())} skills={umiejetnosci} />
    </>
  );
}

/** Otwarcie aplikacji na chwilę to nie sesja. Dłuższe bez żadnego zadania rodzic nadal widzi (B-02). */
const PUSTA_SESJA_OD_MIN = 5;

function Historia() {
  const sessions = buildSessions(store.getEvents()).filter((s) => !s.empty || s.openMin >= PUSTA_SESJA_OD_MIN);
  return (
    <section className="card">
      {sessions.length > 0 ? (
        <>
          <Heatmapa dni={ostatnieDni(activityMinutes())} />
          <HistoriaSesji sessions={sessions} nameOf={nameOf} />
          <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Czas aktywny to czas od odpowiedzi do odpowiedzi (przerwa dłuższa niż 5 min się nie liczy) plus czas arkuszy pod zegarem. Samo otwarcie aplikacji to 0 min.</p>
        </>
      ) : (
        <p className="muted" style={{ margin: 0 }}>Pojawi się po pierwszych zadaniach. Zobaczysz tu, kiedy i co dziecko ćwiczyło.</p>
      )}
    </section>
  );
}

/** `przyklad`: panel z danymi Oli albo Tomka, dostępny bez konta (B-27). Bez ustawień i linków do prawdziwych danych. */
function PanelTresc({ zakladki, przyklad }: { zakladki?: React.ReactNode; przyklad?: DemoKid }) {
  const { widok } = useParams();
  const [, refresh] = useState(0);
  const [profile, setProfile] = useState(store.getProfile());
  const name = profile.childName || 'Panel rodzica';
  const otwarty = widokiDla(przyklad).find((w) => w.id === widok);
  const odswiez = () => { setProfile(store.getProfile()); refresh((x) => x + 1); };
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [widok]); // klamry: w nowym Chrome scrollTo zwraca obietnicę
  // Nowe wyniki dziecka po powrocie do otwartego panelu.
  useEffect(() => {
    if (przyklad) return;
    const sprawdz = () => {
      if (document.visibilityState !== 'visible') return;
      odswiezDziecko().then((nowe) => { if (nowe) refresh((x) => x + 1); }, (err) => console.warn('Nie udało się odświeżyć danych dziecka:', err));
    };
    sprawdz();
    document.addEventListener('visibilitychange', sprawdz);
    return () => document.removeEventListener('visibilitychange', sprawdz);
  }, [przyklad]);
  const cur = przyklad ? null : demoKid();
  const other: DemoKid = (przyklad ?? cur) === 'ola' ? 'tomek' : 'ola';

  return (
    <>
      {przyklad ? <NaglowekPrzykladu /> : <Topbar links={PARENT_LINKS} />}
      <main className="narrow" style={{ padding: '24px 16px 60px' }}>
        {zakladki}
        {przyklad && (
          <p className="demo-note" style={{ margin: '0 0 14px' }}>
            Dane przykładowe: {DEMO_KIDS[przyklad].name} ({DEMO_KIDS[przyklad].label}).{' '}
            <Link className="link-btn" to={adresPanelu(other)}>Pokaż: {DEMO_KIDS[other].name}</Link>
          </p>
        )}
        {cur && (
          <p className="demo-note" style={{ margin: '0 0 14px' }}>
            Dane przykładowe: {DEMO_KIDS[cur].name} ({DEMO_KIDS[cur].label}).{' '}
            <button className="link-btn" onClick={() => { loadDemo(other); odswiez(); }}>Pokaż: {DEMO_KIDS[other].name}</button>
            {' · '}
            <button className="link-btn" onClick={() => { clearDemo(); odswiez(); }}>Usuń dane przykładowe</button>
          </p>
        )}
        {otwarty ? (
          <>
            <Link className="start-link" to={adresPanelu(przyklad)}>← {name}</Link>
            <h1 style={{ fontSize: 28, margin: '4px 0 14px' }}>{otwarty.label}</h1>
            {otwarty.id === 'dzialy' && <Dzialy profile={profile} />}
            {otwarty.id === 'arkusze' && <Arkusze profile={profile} przyklad={przyklad} />}
            {otwarty.id === 'historia' && <Historia />}
            {otwarty.id === 'ustawienia' && (
              <>
              <Settings key={profile.childName} profile={profile} onSave={async (p) => { if (kontekstAktywny()) await zapiszUstawienia(p); store.setProfile(p); setProfile(p); }} />
              <MojeKonto />
              </>
            )}
          </>
        ) : (
          <Skrot name={name} przyklad={przyklad} onDemo={odswiez} />
        )}
      </main>
    </>
  );
}

/** W przykładzie: logo prowadzi na stronę startową, a po prawej założenie konta albo powrót na swoje. */
function NaglowekPrzykladu() {
  return <Topbar links={[]} brandTo="/" right={<KontoWPrzykladzie />} />;
}

/** /przyklad?u=ola|tomek. Dane przykładowe wczytuje App (`ustawPrzyklad`) przed narysowaniem strony. */
export function PrzykladowyPanel() {
  const [parametry] = useSearchParams();
  const kto = przykladZAdresu('/przyklad', parametry.toString()) ?? 'ola';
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
        <main className="narrow" style={{ padding: '24px 16px 60px' }}>
          {zakladki}
          <p>Wczytuję…</p>
        </main>
      </>
    );
  }
  // key: po zmianie dziecka panel startuje od zera (wybrany arkusz, ustawienia).
  return <PanelTresc key={aktywne ?? 'brak'} zakladki={zakladki} />;
}
