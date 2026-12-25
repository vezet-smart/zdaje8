// Etap 3: pomiar w tle. Numery w nazwach testów to kryteria akceptacji z planu 3.1.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { METRYKA, WERSJA_METRYKI } from '../src/data/metryka';
import { RODZINY } from '../src/data/rodziny';
import { getSheet, isProbny, SHEETS } from '../src/data/sheets';
import { SUFIT_SZABLONOW } from '../src/data/sufitSzablonow';
import { kluczSzablonu, SZABLONY, zKlucza } from '../src/lib/blizniaki';
import { findTask, keyOf } from '../src/lib/daily';
import { doCsv, KOLUMNY, wiersze } from '../src/lib/eksportPomiaru';
import { seeded } from '../src/lib/los';
import { dniMiedzy, dowodyZHistorii, dzienPl, PROG, pokrycie, przebieg, przedzial, stanUmiejetnosci, zmierz, type Dowod, type PomiarUmiejetnosci } from '../src/lib/opanowanie';
import { idTresci } from '../src/lib/proby';
import { markDone } from '../src/lib/practice';
import { MAX_EVENTS, otworzPiaskownice, store, type Attempt, type Zdarzenie } from '../src/lib/store';
import { scal } from '../src/lib/zaleglosci';
import { obserwacje, podsumuj, zCsv } from '../scripts/pilotaz';

const TERAZ = new Date('2027-03-01T12:00:00Z');
const at = (dzien: number, minuta = 0) => new Date(Date.UTC(2027, 0, 4 + dzien, 15, minuta)).toISOString();
const zamkniete = (skill: string, probne = false) => SHEETS.filter((s) => isProbny(s.id) === probne).flatMap((s) => s.tasks.filter((t) => t.kind !== 'open').map((t) => keyOf(s.id, t.number))).filter((k) => METRYKA[k].skillId === skill);
const odp = (key: string, kiedy: string, score = 1, x: object = {}): Zdarzenie => ({ k: 'odp', at: kiedy, key, score, tresc: key, proba: 'nowe', ...x });
const mierz = (z: Zdarzenie[], p: Attempt[] = [], teraz = TERAZ) => zmierz({ zdarzenia: z, podejscia: p }, teraz);
const um = (z: Zdarzenie[], skill: string, p: Attempt[] = [], teraz = TERAZ): PomiarUmiejetnosci => mierz(z, p, teraz).umiejetnosci.find((u) => u.skillId === skill)!;
const L = zamkniete('podzielnosc');
const OTWARTE = SHEETS.flatMap((s) => s.tasks.filter((t) => t.kind === 'open').map((t) => keyOf(s.id, t.number)));
/** Dowody z samych wyników: co drugi dzień, na zmianę dwie rodziny. */
const seria = (wyniki: string, krok = 2, rodziny = 2) => [...wyniki].map((w, i) => ({ at: at(i * krok), dzien: dzienPl(at(i * krok)), familyId: `r${i % rodziny}` as never, dobrze: w === '1' }));

describe('co jest dowodem (1)', () => {
  it('liczy się tylko samodzielna, pierwsza próba zadania zamkniętego', () => {
    const z = [
      odp(L[0], at(0)),
      odp(L[0], at(1)), // powtórka tej samej treści
      odp(L[1], at(1, 1), 1, { podpowiedz: true }),
      odp(L[2], at(1, 2), 1, { przyklad: L[3] }),
      odp(L[3], at(1, 3)), // widziane jako przykład
      { k: 'odp', at: at(1, 4), key: L[4], score: 1 } as Zdarzenie, // stary zapis
      { k: 'pomoc', at: at(1, 5), key: L[5], podpowiedz: true } as Zdarzenie,
      odp(L[5], at(2)),
      odp(L[6], at(2, 1), 0.5), // połowa punktów to nie jest dobra odpowiedź
    ];
    const u = um(z, 'podzielnosc');
    expect([u.n, u.dobre]).toEqual([2, 1]);
    expect(u.odrzucone).toEqual({ identyczne: 2, identyczneDobre: 2, zPomoca: 3, otwarte: 0, stare: 1, niejednoznaczne: 0 });
  });
  it.each([['podpowiedz', { podpowiedz: true }], ['przyklad', { przyklad: L[3] }]] as const)('pomoc o tej samej godzinie co odpowiedź należy do tej odpowiedzi, a nie do następnej: %s', (_n, jaka) => {
    const pomoc = { k: 'pomoc', at: at(0), key: L[0], ...jaka } as Zdarzenie;
    // Druga odpowiedź na ten sam klucz to nowa treść, więc bez pomocy jest dowodem.
    const z = [pomoc, odp(L[0], at(0)), odp(L[0], at(5), 0, { tresc: L[1] })];
    for (const kolejnosc of [z, [...z].reverse(), [z[1], z[0], z[2]], [z[2], z[1], z[0]]]) {
      const u = um(kolejnosc, 'podzielnosc');
      expect([u.n, u.dobre, u.odrzucone.zPomoca]).toEqual([1, 0, 1]);
    }
  });
  it.each(['ai', 'reczne', 'brak', undefined] as const)('zadanie otwarte nigdy nie jest dowodem (ocena: %s)', (ocena) => {
    const k = OTWARTE[0];
    const u = um([odp(k, at(0), 1, ocena && { ocena })], METRYKA[k].skillId);
    expect([u.stan, u.n, u.odrzucone.otwarte]).toEqual(['brak-danych', 0, 1]);
  });
  it('zadanie niejednoznaczne nie jest dowodem i nie liczy się do banku', () => {
    const k = 'cke-2026-grudzien#15';
    const u = um([odp(k, at(0)), odp(k, at(1))], METRYKA[k].skillId);
    expect([u.stan, u.n, u.odrzucone.niejednoznaczne, u.odrzucone.identyczne]).toEqual(['brak-danych', 0, 1, 1]);
    expect(u.pokrycie.sufitBanku.probne).toBe(zamkniete(METRYKA[k].skillId, true).length - 1);
  });
  it('arkusz: zamknięte są dowodami, otwarte i znane wcześniej nie', () => {
    const s = getSheet('cke-2024-maj')!;
    const a = { id: 'a', sheetId: s.id, finishedAt: at(3), total: 1, max: 1, perTask: Object.fromEntries(s.tasks.map((t) => [t.number, [t.points, t.points]])), widziane: [2] } as unknown as Attempt;
    const m = mierz([], [a]);
    const suma = (f: (u: PomiarUmiejetnosci) => number) => m.umiejetnosci.reduce((x, u) => x + f(u), 0);
    const zam = s.tasks.filter((t) => t.kind !== 'open').length;
    expect([suma((u) => u.n), suma((u) => u.odrzucone.identyczne), suma((u) => u.odrzucone.otwarte)]).toEqual([zam - 1, 1, s.tasks.length - zam]);
  });
});

describe('historia bez migracji: stan liczy się z bieżącej metryki', () => {
  const [A, B] = ['podzielnosc', 'nawiasy'];
  const z = L.slice(0, 10).map((k, i) => odp(k, at(i * 2)));
  const zPodmiana = <T,>(klucz: string, m: (typeof METRYKA)[string], f: () => T): T => {
    const bylo = METRYKA[klucz];
    METRYKA[klucz] = m;
    try { return f(); } finally { METRYKA[klucz] = bylo; }
  };
  it('zmiana przypisania przenosi stary dowód, a historia zostaje bajt w bajt ta sama', () => {
    const przed = JSON.stringify(z);
    const wynik = () => { const m = mierz(z); return [A, B].map((s) => m.umiejetnosci.find((u) => u.skillId === s)!).map((u) => [u.n, u.stan]); };
    expect(wynik()).toEqual([[10, 'kandydat'], [0, 'brak-danych']]);
    const inna = METRYKA[zamkniete(B)[0]];
    expect(zPodmiana(L[4], inna, wynik)).toEqual([[9, 'za-malo-danych'], [1, 'za-malo-danych']]);
    expect(JSON.stringify(z)).toBe(przed);
    expect(wynik()).toEqual([[10, 'kandydat'], [0, 'brak-danych']]);
  });
  it('nowe oznaczenie „niejednoznaczne” działa też na stare próby', () => {
    expect(zPodmiana(L[4], { ...METRYKA[L[4]], niejednoznaczne: 'test' }, () => um(z, A).n)).toBe(9);
  });
  it('w zapisanej próbie nie ma umiejętności, rodziny ani trudności', () => {
    otworzPiaskownice([]);
    const p = findTask(L[0])!;
    markDone(L[0], 1, '2027-01-04', false, { zadanie: p });
    const [e] = store.getEvents().filter((x) => x.k === 'odp');
    expect(e).toBeDefined();
    for (const pole of ['skillId', 'familyId', 'umiejetnosc', 'rodzina', 'trudnosc', 'metryka']) expect(e).not.toHaveProperty(pole);
    expect(idTresci(p)).toBe(L[0]);
  });
  it('wersja metryki jest w pomiarze i w każdym wierszu eksportu, a plik z dwóch wersji jest odrzucany', () => {
    const m = mierz(z);
    expect(m.wersjaMetryki).toBe(WERSJA_METRYKI);
    const csv = doCsv(wiersze([m], TERAZ));
    expect(zCsv(csv).map((w) => w.metryka)).toEqual(z.map(() => WERSJA_METRYKI));
    expect(() => zCsv(csv.replace(new RegExp(`;${WERSJA_METRYKI}$`), ';1'))).toThrow(/wersje metryki/);
  });
});

describe('podziały dowodów (2, 3)', () => {
  const sz = SZABLONY.find((s) => s.id === 'ta-sama-podstawa')!;
  const gen = [...new Set([1, 2, 3, 4, 5, 6].map((i) => idTresci(zKlucza(kluczSzablonu(sz, i))!)))].filter((t) => t.startsWith('szablon-'));
  const P = zamkniete('potegi-dzialania');
  const z = [...P.slice(0, 6).map((k, i) => odp(k, at(i), i % 2)), ...gen.map((t, i) => odp(kluczSzablonu(sz), at(10 + i), 1, { tresc: t, proba: 'wariant' })), odp(P[0], at(20))];
  it('w każdym podziale suma równa się liczbie dowodów, a identyczne są osobno', () => {
    for (const u of mierz(z).umiejetnosci) for (const p of Object.values(u.podzialy)) {
      const k = Object.values(p as Record<string, { n: number; dobre: number }>);
      expect([k.reduce((a, x) => a + x.n, 0), k.reduce((a, x) => a + x.dobre, 0)]).toEqual([u.n, u.dobre]);
    }
    const u = um(z, 'potegi-dzialania');
    expect(u.podzialy.pochodzenie).toEqual({ cke: { n: 6, dobre: 3 }, wlasne: { n: 0, dobre: 0 }, generowane: { n: gen.length, dobre: gen.length } });
    expect(u.podzialy.nowosc.wariant.n).toBe(gen.length);
    expect(u.podzialy.nowosc['nowa-rodzina'].n).toBe(new Set(P.slice(0, 6).map((k) => METRYKA[k].familyId)).size);
    expect(u.odrzucone.identyczne).toBe(1);
  });
  it('szablon z liczbami zadania CKE liczy się jako CKE', () => {
    const u = um([odp(kluczSzablonu(sz), at(0), 1, { tresc: sz.dla[0] })], METRYKA[sz.dla[0]].skillId);
    expect(u.podzialy.pochodzenie.cke.n).toBe(1);
  });
  it('trudność nie wpływa na stan', () => {
    const przed = mierz(z).umiejetnosci;
    const stare = P.slice(0, 6).map((k) => ({ ...METRYKA[k] }));
    try {
      for (const k of P.slice(0, 6)) Object.assign(METRYKA[k], { trudnosc: METRYKA[k].trudnosc === 1 ? 3 : 1, zrodlo: 'szacunek' });
      const po = mierz(z).umiejetnosci;
      const stan = (u: PomiarUmiejetnosci) => { const { podzialy: _a, dowody: _b, ...r } = u; return r; };
      expect(po.map(stan)).toEqual(przed.map(stan));
      expect(po).not.toEqual(przed);
    } finally {
      P.slice(0, 6).forEach((k, i) => Object.assign(METRYKA[k], stare[i]));
    }
  });
});

describe('stan ucznia (4, 6, 7, 8)', () => {
  it('9 dobrych dowodów to za mało danych, a nie brak umiejętności', () => {
    expect(stanUmiejetnosci([]).stan).toBe('brak-danych');
    expect(stanUmiejetnosci(seria('111111111')).stan).toBe('za-malo-danych');
    expect(stanUmiejetnosci(seria('000000000')).stan).toBe('za-malo-danych');
    expect(stanUmiejetnosci(seria('0000000000')).stan).toBe('w-trakcie');
  });
  it('uzyskanie wymaga 3 dni, 7 dni rozpiętości i 2 rodzin', () => {
    expect(stanUmiejetnosci(seria('1111111110')).stan).toBe('kandydat');
    expect(stanUmiejetnosci(seria('1111111111', 0)).stan).toBe('w-trakcie'); // jeden dzień
    expect(stanUmiejetnosci(seria('1111111111', 2, 1)).stan).toBe('w-trakcie'); // jedna rodzina
    const dni = (d: number[]) => stanUmiejetnosci(d.map((x) => ({ at: at(x), dzien: dzienPl(at(x)), familyId: `r${x % 2}` as never, dobrze: true }))).stan;
    expect(dni([0, 0, 0, 0, 0, 0, 0, 0, 7, 7])).toBe('w-trakcie'); // 2 dni
    expect(dni([0, 0, 0, 0, 0, 0, 0, 1, 6, 6])).toBe('w-trakcie'); // 6 dni rozpiętości
    expect(dni([0, 0, 0, 0, 0, 0, 0, 1, 7, 7])).toBe('kandydat');
  });
  it('uzyskanie przy 9, utrzymanie przy 8, utrata przy 7, odzyskanie dopiero przy 9', () => {
    //                    10 dowodów, potem: 0 → 9/10, 0 → 8/10, 0 → 7/10, potem dobre
    const s = przebieg(seria('1111111111' + '000' + '111111111'));
    expect(s.slice(9, 13).map((x) => [x.ostatnie.filter(Boolean).length, x.stan])).toEqual([[10, 'kandydat'], [9, 'kandydat'], [8, 'kandydat'], [7, 'w-trakcie']]);
    const odzyskany = s.findIndex((x, i) => i > 12 && x.stan === 'kandydat');
    expect(s[odzyskany].ostatnie.filter(Boolean).length).toBe(9);
    expect(s[odzyskany - 1].ostatnie.filter(Boolean).length).toBe(8);
    const w12 = s[12], ost = s.at(-1)!;
    expect([s[9].kandydatOd, s[11].kandydatOd, w12.kandydatOd, w12.ostatniaUtrataAt, w12.ostatniDowodAt, w12.ostatniPoprawnyDowodAt]).toEqual([at(18), at(18), null, at(24), at(24), at(18)]);
    expect([ost.kandydatOd, ost.ostatniaUtrataAt]).toEqual([at(odzyskany * 2), at(24)]);
  });
  it('8 z 10 znaczy co innego w drodze w górę i w dół', () => {
    expect(stanUmiejetnosci(seria('0011111111')).stan).toBe('w-trakcie');
    expect(stanUmiejetnosci(seria('1111111111' + '00')).stan).toBe('kandydat');
  });
  it('sam upływ czasu zmienia tylko liczbę dni od ostatniego dowodu', () => {
    const z = L.slice(0, 12).map((k, i) => odp(k, at(i)));
    const a = um(z, 'podzielnosc', [], new Date(at(12))), b = um(z, 'podzielnosc', [], new Date('2027-05-10T12:00:00Z'));
    expect(a.stan).toBe('kandydat');
    expect([a.dniOdOstatniegoDowodu, b.dniOdOstatniegoDowodu]).toEqual([1, dniMiedzy(dzienPl(at(11)), '2027-05-10')]);
    expect({ ...b, dniOdOstatniegoDowodu: 1 }).toEqual(a);
  });
  it('dni liczą się w polskiej strefie, także przy zmianie czasu', () => {
    expect(dzienPl('2027-01-04T23:30:00.000Z')).toBe('2027-01-05');
    expect(dzienPl('2027-06-04T22:30:00.000Z')).toBe('2027-06-05');
    expect(dniMiedzy('2027-03-27', '2027-03-29')).toBe(2);
  });
});

describe('pokrycie banku (4, 5)', () => {
  it('nowy uczeń: żadna umiejętność nie ma za mało zadań, 16 dzięki generatorom, 14 wystarcza', () => {
    const m = mierz([]);
    const ile = (s: string) => m.umiejetnosci.filter((u) => u.pokrycie.status === s).map((u) => u.skillId).sort();
    expect(ile('za-malo-zadan')).toEqual([]);
    expect(ile('dzieki-generatorom')).toEqual(['diagramy', 'kolo', 'nawiasy', 'objetosc', 'pierwiastki', 'pitagoras', 'pole-powierzchni', 'potegi-wartosc', 'predkosc', 'proporcje', 'rownania', 'rownania-tresc', 'siatki', 'szacowanie', 'wlasnosci', 'zmiana-procent']);
    // `czas-jednostki` ma bez szablonów równo 10 zadań CKE, czyli dokładnie próg.
    expect(ile('wystarczajace')).toHaveLength(14);
    expect(m.umiejetnosci).toHaveLength(30);
  });
  it('stan i pokrycie są niezależne: cztery dobre dowody z objętości to nadal za mało danych, choć zadań już wystarczy', () => {
    const N = zamkniete('objetosc');
    const u = um(N.map((k, i) => odp(k, at(i))), 'objetosc');
    expect([u.stan, u.pokrycie.status, u.pokrycie.pozostale, u.pokrycie.maksDowodow, u.pokrycie.sufitBanku]).toEqual(['za-malo-danych', 'dzieki-generatorom', 598, 602, { cwiczenia: 4, probne: 1, generowane: 598 }]);
  });
  it('zadania obejrzane jako przykład zmniejszają liczbę pozostałych', () => {
    expect(um([{ k: 'pomoc', at: at(0), key: L[1], przyklad: L[0] }], 'podzielnosc').pokrycie.pozostale).toBe(L.length - 1);
  });
  it('wyczerpane: zadania były, ale 9 z 10 jest już poza zasięgiem', () => {
    const u = um(L.map((k, i) => odp(k, at(i), i >= L.length - 4 ? 0 : 1)), 'podzielnosc');
    expect([u.n, u.stan, u.pokrycie.status, u.pokrycie.kandydatOsiagalny]).toEqual([L.length, 'w-trakcie', 'wyczerpane', false]);
  });
  it('za mało rodzin: dowodów wystarczy, ale zostaje jedna rodzina', () => {
    const f = METRYKA[L[0]].familyId;
    const d = Array.from({ length: 10 }, (_, i) => ({ ...METRYKA[L[0]], pochodzenie: 'cke', at: at(i), dzien: dzienPl(at(i)), tresc: `x${i}`, dobrze: true, nowosc: 'nowa-tresc' }) as unknown as Dowod);
    const p = pokrycie('podzielnosc', d, new Set(L.filter((k) => METRYKA[k].familyId !== f)));
    expect([p.status, p.rodzinyOsiagalne]).toEqual(['za-malo-rodzin', 1]);
  });
  it('sufit szablonów zgadza się z losowaniem', () => {
    const policz = (id: string) => { const s = SZABLONY.find((x) => x.id === id)!; const t = new Set<string>(); for (let i = 1; i <= 2000; i++) t.add(idTresci(zKlucza(kluczSzablonu(s, i))!)); return [...t].filter((x) => x.startsWith('szablon-')).length; };
    expect(Object.fromEntries(SZABLONY.map((s) => [s.id, policz(s.id)]))).toEqual(SUFIT_SZABLONOW);
  }, 60_000);
});

/** Losowa, ale zgodna z aplikacją historia: odpowiedzi, pomoc, arkusz, wspólne godziny. */
function losowaHistoria(ziarno: string, ile = 90) {
  const r = seeded(ziarno);
  const POOL = [...L, ...zamkniete('ulamki'), ...zamkniete('nawiasy'), ...OTWARTE.slice(0, 5)];
  const sz = SZABLONY.slice(0, 3);
  const z: Zdarzenie[] = Array.from({ length: ile }, () => {
    const kiedy = at(Math.floor(r() * 40), Math.floor(r() * 3)); // mało różnych godzin, więc często ta sama
    const los = r();
    if (los < 0.15) return { k: 'pomoc', at: kiedy, key: POOL[Math.floor(r() * POOL.length)], ...(r() < 0.5 ? { podpowiedz: true as const } : { przyklad: POOL[Math.floor(r() * L.length)] }) };
    if (los < 0.18) return { k: 'porzucony', at: kiedy, sheetId: 'cke-2024-maj', zadania: [1, 2, 3] };
    if (los < 0.4) { const s = sz[Math.floor(r() * 3)]; return odp(kluczSzablonu(s), kiedy, r() < 0.7 ? 1 : 0, { tresc: idTresci(zKlucza(kluczSzablonu(s, 1 + Math.floor(r() * 6)))!), proba: 'wariant' }); }
    return odp(POOL[Math.floor(r() * POOL.length)], kiedy, r() < 0.8 ? 1 : 0);
  });
  const s = getSheet('cke-2023-maj')!;
  const p = [1, 2].map((n) => ({ id: `a${n}`, sheetId: s.id, finishedAt: at(20, 1), total: n, max: 25, perTask: Object.fromEntries(s.tasks.map((t) => [t.number, [r() < 0.6 ? t.points : 0, t.points]])), widziane: [] }) as unknown as Attempt);
  return { z, p };
}

describe('odtwarzanie stanu z wielu urządzeń (9)', () => {
  const E = 'zdaje8:events', A = 'zdaje8:attempts';
  type Dane = Record<string, string>;
  const polacz = (a: Dane, b: Dane): Dane => ({ ...a, ...(scal(a, b) as Dane) });
  it('1000 losowych podziałów na 2–3 urządzenia i dowolna kolejność łączenia: ten sam pomiar', () => {
    const r = seeded('podzial');
    let remisy = 0;
    for (let h = 0; h < 20; h++) {
      const { z, p } = losowaHistoria(`h${h}`);
      remisy += z.length - new Set(z.map((e) => e.at)).size;
      const wzor = JSON.stringify(mierz(z, p).umiejetnosci);
      for (let i = 0; i < 50; i++) {
        const n = 2 + Math.floor(r() * 2);
        const urz = Array.from({ length: n }, () => ({ z: [] as Zdarzenie[], p: [] as Attempt[] }));
        // Każdy wpis jest na co najmniej jednym urządzeniu, część na kilku.
        for (const e of z) { urz[Math.floor(r() * n)].z.push(e); if (r() < 0.3) urz[Math.floor(r() * n)].z.push(e); }
        for (const a of p) { urz[Math.floor(r() * n)].p.push(a); if (r() < 0.5) urz[Math.floor(r() * n)].p.push(a); }
        const dane = urz.map((u): Dane => ({ [E]: JSON.stringify(u.z), [A]: JSON.stringify(u.p) })).sort(() => r() - 0.5);
        const razem = dane.reduce(polacz);
        const wynik = zmierz({ zdarzenia: JSON.parse(razem[E]), podejscia: JSON.parse(razem[A]) }, TERAZ);
        if (JSON.stringify(wynik.umiejetnosci) !== wzor) expect(wynik.umiejetnosci).toEqual(JSON.parse(wzor));
      }
    }
    expect(remisy).toBeGreaterThan(200); // test naprawdę obejmuje wpisy z tą samą godziną
  }, 120_000);
  it('to samo zadanie offline na dwóch telefonach to jeden dowód', () => {
    const u = um([odp(L[0], at(0, 5), 1), odp(L[0], at(0, 1), 0)], 'podzielnosc');
    expect([u.n, u.dobre, u.odrzucone.identyczne]).toEqual([1, 0, 1]);
  });
  it('spóźniony wpis z telefonu offline przelicza stan wstecz', () => {
    const z = L.slice(0, 12).map((k, i) => odp(k, at(i)));
    expect(um(z.filter((_, i) => i !== 3), 'podzielnosc').kandydatOd).toBe(at(10));
    expect(um(z, 'podzielnosc').kandydatOd).toBe(at(9));
  });
  it('nie zmienia danych wejściowych', () => {
    const { z, p } = losowaHistoria('kopia');
    const przed = JSON.stringify([z, p]);
    mierz(z, p);
    expect(JSON.stringify([z, p])).toBe(przed);
  });
});

describe('ponad 3000 wpisów (10)', () => {
  const widok = (i: number): Zdarzenie => ({ k: 'widok', at: at(60, i), until: at(60, i) });
  // Kandydat z 8 z 10: uzyskał stan dawno, a najstarsze dowody właśnie wypadają.
  const nauka = L.slice(0, 12).map((k, i) => odp(k, at(i), i < 10 ? 1 : 0));
  it('ucięta historia dostaje znacznik i nie trafia do kalibracji', () => {
    const z = [...nauka, ...Array.from({ length: MAX_EVENTS - 12 }, (_, i) => widok(i))];
    const [krotka, ostrzezenie, pelna] = [mierz(z.slice(0, 100)), mierz(z.slice(0, 2400)), mierz(z)];
    expect([krotka, ostrzezenie, pelna].map((m) => [m.bliskoLimitu, m.historiaUcieta])).toEqual([[false, false], [true, false], [true, true]]);
    expect(wiersze([krotka, pelna], TERAZ).length).toBe(12);
    expect(wiersze([pelna], TERAZ)).toEqual([]);
  });
  it('różnice po ucięciu: mniej dowodów i utracony stan bez żadnej nowej odpowiedzi', () => {
    const przed = um(nauka, 'podzielnosc'), po = um(nauka.slice(1), 'podzielnosc');
    expect([przed.n, przed.stan]).toEqual([12, 'kandydat']);
    expect([po.n, po.stan]).toEqual([11, 'kandydat']);
    const wiecej = um(nauka.slice(2), 'podzielnosc');
    expect([wiecej.n, wiecej.stan, wiecej.kandydatOd]).toEqual([10, 'w-trakcie', null]);
  });
});

describe('przedział i pilotaż (11, 12)', () => {
  // Wartości policzone osobno, w Pythonie, jako pierwiastki równania (p − p̂)² = z²·p(1 − p)/n.
  it.each([[9, 10, 0.595850, 0.982124], [10, 10, 0.722467, 1], [0, 10, 0, 0.277533], [5, 10, 0.236593, 0.763407], [27, 30, 0.743789, 0.965400]])('%i z %i', (d, n, a, b) => {
    const [x, y] = przedzial(d, n)!;
    expect(x).toBeCloseTo(a, 5);
    expect(y).toBeCloseTo(b, 5);
  });
  it('bez dowodów nie ma przedziału', () => expect(przedzial(0, 0)).toBeNull());
  it('obserwacja to pierwszy następny dowód z innego dnia', () => {
    const w = (uczen: number, dzien: number, umiejetnosc = 'a') => ({ uczen, dzien, umiejetnosc, dobrze: 1 }) as never;
    expect(obserwacje([w(1, 0), w(1, 0), w(1, 2), w(1, 2), w(1, 5), w(1, 2, 'b'), w(2, 5)]).map((x) => x.dzien)).toEqual([2, 5]);
  });
  it('przedział grupy losuje uczniów, więc jest szerszy niż dla niezależnych odpowiedzi', () => {
    // 10 uczniów po 10 odpowiedzi: połowa robi wszystko dobrze, połowa nic.
    const o = Array.from({ length: 100 }, (_, i) => ({ uczen: Math.floor(i / 10), dobrze: i < 50 ? 1 : 0 })) as never[];
    const s = podsumuj(o);
    expect([s.n, s.uczniow, s.odsetek, s.najwiecejOdJednego]).toEqual([100, 10, 0.5, 0.1]);
    const [a, b] = przedzial(50, 100)!;
    expect(s.przedzial![1] - s.przedzial![0]).toBeGreaterThan(2 * (b - a));
  });
});

describe('eksport (14)', () => {
  const z = [...L.slice(0, 11).map((k, i) => odp(k, at(i))), odp(L[11], '2027-09-01T10:00:00.000Z')];
  const s = getSheet('cke-2024-maj')!;
  const p = { id: 'cke-2024-maj-1790000000000', sheetId: s.id, sheetName: 'Wiktor', finishedAt: at(30), total: 1, max: 1, perTask: { 1: [1, 1] }, answers: { 20: { text: 'tajne rozwiązanie' } }, widziane: [] } as unknown as Attempt;
  it('ma tylko uzgodnione pola, bez dat, kont, kluczy i treści', () => {
    const csv = doCsv(wiersze([mierz(z, [p]), mierz(z.slice(0, 3))], TERAZ));
    expect(csv.split('\n')[0]).toBe('uczen;umiejetnosc;rodzina;dzien;dobrze;trudnosc;zrodlo;pochodzenie;nowosc;stanPrzed;metryka');
    expect(csv).not.toMatch(/20\d\d|cke-|szablon-|#|@|Wiktor|tajne|T\d\d:/);
    for (const l of csv.split('\n').slice(1)) {
      const w = Object.fromEntries(l.split(';').map((v, i) => [KOLUMNY[i], v]));
      expect(RODZINY[w.rodzina as keyof typeof RODZINY].skillId).toBe(w.umiejetnosc);
      expect(Object.keys(w)).toHaveLength(KOLUMNY.length);
    }
    expect(zCsv(csv)).toHaveLength(11 + 1 + 3); // dowód z przyszłości pominięty
    expect(mierz(z).zlyZegar).toBe(1);
  });
  it('numer ucznia jest losowany przy każdym eksporcie, a stan pochodzi sprzed odpowiedzi', () => {
    // Uczniowie różnią się liczbą dowodów, więc widać, kto dostał który numer.
    const dane = [1, 3, 5, 7, 9].map((n) => mierz(z.slice(0, n)));
    const uklady = new Set(Array.from({ length: 20 }, () => { const w = wiersze(dane, TERAZ); return [1, 2, 3, 4, 5].map((u) => w.filter((x) => x.uczen === u).length).join(); }));
    expect(uklady.size).toBeGreaterThan(5);
    const w = wiersze([mierz(z)], TERAZ).filter((x) => x.umiejetnosc === 'podzielnosc');
    expect([w[0].stanPrzed, w[9].stanPrzed, w[10].stanPrzed]).toEqual(['brak-danych', 'za-malo-danych', 'kandydat']);
    expect(w.map((x) => x.dzien)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

describe('pomiar nie wycieka do aplikacji (15)', () => {
  it('korzysta z niego tylko strona techniczna', () => {
    const pliki = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
    const uzywa = pliki.filter((f) => /from '[^']*\/(opanowanie|eksportPomiaru|pomiarDane|sufitSzablonow)'|pages\/Pomiar'/.test(readFileSync(`src/${f}`, 'utf8'))).map((f) => f.replace(/\\/g, '/')).sort();
    expect(uzywa).toEqual(['App.tsx', 'lib/eksportPomiaru.ts', 'lib/opanowanie.ts', 'pages/Pomiar.tsx']);
    expect(readFileSync('src/App.tsx', 'utf8')).toMatch(/const POMIAR =\s+import\.meta\.env\.VITE_DEMO !== '1' &&\s+import\.meta\.env\.VITE_VERCEL_ENV !== 'production'/);
  });
  it('nigdzie nie nazywa kandydata opanowanym', () => {
    const t = readFileSync('src/pages/Pomiar.tsx', 'utf8');
    expect(t).not.toMatch(/[Oo]panowan[ey] /);
    expect(t).toContain('a nie potwierdzone opanowanie');
  });
  it('okno, próg i limit jak w planie', () => {
    expect(PROG).toEqual({ okno: 10, dobre: 9, dni: 3, rozpietosc: 7, rodziny: 2, utrata: 7 });
    expect(um([], 'kolo').stan).toBe('brak-danych');
    expect(dowodyZHistorii([], [])).toEqual([]);
  });
});
