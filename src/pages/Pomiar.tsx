// Strona techniczna pomiaru (Learning Engine 2.0, etap 3). Nie dla ucznia ani rodzica, patrz POMIAR w App.tsx.
// „Kandydat” to hipoteza do sprawdzenia, nie potwierdzone opanowanie.
import { useEffect, useState } from 'react';
import { Topbar } from '../components/Brand';
import { doCsv, wiersze } from '../lib/eksportPomiaru';
import { auth, db } from '../lib/firebase';
import { OSTRZEZENIE_WPISOW, zmierz, type Komorka, type Pomiar as Wynik, type PomiarUmiejetnosci } from '../lib/opanowanie';
import { wczytajDoPomiaru } from '../lib/pomiarDane';
import { MAX_EVENTS } from '../lib/store';

const procent = (x: number) => `${Math.round(x * 100)}%`;
const przedzialTekst = (p: [number, number] | null) => (p ? `${Math.round(p[0] * 100)}–${Math.round(p[1] * 100)}%` : '–');
/** Przy mniej niż 5 dowodach procent byłby przypadkowy. */
const komorka = ({ n, dobre }: Komorka) => (n < 5 ? `${dobre} z ${n}` : `${dobre} z ${n} (${procent(dobre / n)})`);
const data = (at: string | null) => (at ? new Date(at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', dateStyle: 'short', timeStyle: 'short' }) : '–');

function Szczegoly({ u }: { u: PomiarUmiejetnosci }) {
  const w = (tytul: string, wiersze: [string, string][]) => (
    <div>
      <h3>{tytul}</h3>
      <table><tbody>{wiersze.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
    </div>
  );
  const { trudnosc, pochodzenie, nowosc } = u.podzialy;
  const o = u.odrzucone;
  const p = u.pokrycie;
  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
      {w('Trudność i jej źródło', Object.entries(trudnosc).map(([k, v]) => [`Poziom ${k.replace('|CKE', ', dane CKE').replace('|szacunek', ', szacunek')}`, komorka(v)]))}
      {w('Pochodzenie zadania', [['Arkusz CKE', komorka(pochodzenie.cke)], ['Własne', komorka(pochodzenie.wlasne)], ['Generowane', komorka(pochodzenie.generowane)]])}
      {w('Nowość treści', [['Nowa rodzina', komorka(nowosc['nowa-rodzina'])], ['Nowa treść, znana rodzina', komorka(nowosc['nowa-tresc'])], ['Wariant szablonu', komorka(nowosc.wariant)], ['Identyczna (nie jest dowodem)', komorka({ n: o.identyczne, dobre: o.identyczneDobre })]])}
      {w('Czas', [['Ostatni dowód', data(u.ostatniDowodAt)], ['Ostatni poprawny', data(u.ostatniPoprawnyDowodAt)], ['Dni od ostatniego', String(u.dniOdOstatniegoDowodu ?? '–')], ['Kandydat od', data(u.kandydatOd)], ['Ostatnia utrata', data(u.ostatniaUtrataAt)]])}
      {w(`Ostatnie ${u.ostatnie.length}`, [['Dobre', `${u.ostatnie.filter(Boolean).length} z ${u.ostatnie.length}`], ['Przedział 95%', przedzialTekst(u.przedzialOkna)], ['Rodziny', String(u.rodziny.length)], ['Różne dni', String(u.dni)], ['Rozpiętość', `${u.rozpietosc} dni`]])}
      {w('Bank zadań', [['Ćwiczenia / próbne / generowane', `${p.sufitBanku.cwiczenia} / ${p.sufitBanku.probne} / ${p.sufitBanku.generowane}`], ['Jeszcze niewidziane', String(p.pozostale)], ['Najwięcej dowodów', String(p.maksDowodow)], ['Osiągalne rodziny', String(p.rodzinyOsiagalne)], ['Kandydat osiągalny', p.kandydatOsiagalny ? 'tak' : 'nie']])}
      {w('Próby, które nie są dowodem', [['Identyczna treść', String(o.identyczne)], ['Z pomocą', String(o.zPomoca)], ['Zadania otwarte', String(o.otwarte)], ['Stary zapis', String(o.stare)], ['Nie mierzy jednej umiejętności', String(o.niejednoznaczne)]])}
    </div>
  );
}

function Tabela({ pomiar }: { pomiar: Wynik }) {
  const [otwarta, setOtwarta] = useState<string | null>(null);
  return (
    <>
      <p>
        Metryka w wersji {pomiar.wersjaMetryki}. Wpisów w historii: {pomiar.wpisow} z {MAX_EVENTS}.
        {pomiar.historiaUcieta ? ' Historia jest ucięta: najstarsze dowody zniknęły, ucznia nie ma w eksporcie.' : pomiar.bliskoLimitu ? ` Blisko limitu (ostrzeżenie od ${OSTRZEZENIE_WPISOW}).` : ''}
        {pomiar.zlyZegar > 0 && ` Dowody z datą z przyszłości: ${pomiar.zlyZegar}, pominięte w eksporcie.`}
      </p>
      {pomiar.umiejetnosci.filter((u) => u.skillId === otwarta).map((u) => <section key={u.skillId} className="card" style={{ marginBottom: 16 }}><h2>{u.nazwa}</h2><Szczegoly u={u} /></section>)}
      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Umiejętność</th><th>Stan</th><th>Dobre</th><th>Przedział 95%</th><th>Dni od</th><th>Bank</th></tr></thead>
          <tbody>
            {pomiar.umiejetnosci.map((u) => (
              <tr key={u.skillId}>
                <td><button type="button" className="btn btn-ghost btn-sm" aria-expanded={otwarta === u.skillId} onClick={() => { setOtwarta(otwarta === u.skillId ? null : u.skillId); window.scrollTo(0, 0); }}>{u.nazwa}</button></td>
                <td>{u.stan}</td>
                <td>{u.dobre} z {u.n}</td>
                <td>{przedzialTekst(u.przedzial)}</td>
                <td>{u.dniOdOstatniegoDowodu ?? '–'}</td>
                <td>{u.pokrycie.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

type Stan = { co: 'wczytuje' | 'brak-dostepu' | 'blad' } | { co: 'dane'; uczniowie: { opis: string; pomiar: Wynik }[] };

export default function Pomiar() {
  const [stan, setStan] = useState<Stan>({ co: 'wczytuje' });
  const [ktory, setKtory] = useState(0);
  const [skopiowane, setSkopiowane] = useState('');
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return setStan({ co: 'brak-dostepu' });
    wczytajDoPomiaru(db, uid)
      .then((d) => setStan(d ? { co: 'dane', uczniowie: d.map((u) => ({ opis: u.opis, pomiar: zmierz(u, new Date()) })) } : { co: 'brak-dostepu' }))
      .catch((err) => {
        console.warn('Pomiar:', err);
        setStan({ co: (err as { code?: string }).code === 'permission-denied' ? 'brak-dostepu' : 'blad' });
      });
  }, []);
  const kopiuj = async (pomiary: Wynik[]) => {
    const w = wiersze(pomiary, new Date());
    try {
      await navigator.clipboard.writeText(doCsv(w));
      setSkopiowane(`Skopiowane: ${w.length} dowodów, ${new Set(w.map((x) => x.uczen)).size} uczniów.`);
    } catch {
      setSkopiowane('Przeglądarka nie pozwoliła skopiować. Kliknij jeszcze raz.');
    }
  };
  return (
    <>
      <Topbar links={[{ to: '/pomiar', label: 'Pomiar' }]} />
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
        <h1>Pomiar (strona techniczna)</h1>
        <p>Kandydat to hipoteza do sprawdzenia, a nie potwierdzone opanowanie. „Bank” ocenia nasze zadania, nie ucznia.</p>
        {stan.co === 'wczytuje' && <p>Wczytuję…</p>}
        {stan.co === 'brak-dostepu' && <p>To konto nie ma dostępu do pomiaru.</p>}
        {stan.co === 'blad' && <p>Nie udało się wczytać danych. Odśwież stronę.</p>}
        {stan.co === 'dane' && !stan.uczniowie.length && <p>Na liście nie ma jeszcze żadnego ucznia.</p>}
        {stan.co === 'dane' && stan.uczniowie.length > 0 && (
          <>
            <p>
              <label>Uczeń: <select value={ktory} onChange={(e) => setKtory(Number(e.target.value))}>{stan.uczniowie.map((u, i) => <option key={u.opis} value={i}>{u.opis}</option>)}</select></label>{' '}
              <button type="button" className="btn btn-ink btn-sm" onClick={() => void kopiuj(stan.uczniowie.map((u) => u.pomiar))}>Kopiuj dane wszystkich</button>
            </p>
            <p role="status">{skopiowane}</p>
            <Tabela key={ktory} pomiar={stan.uczniowie[ktory].pomiar} />
          </>
        )}
      </main>
    </>
  );
}
