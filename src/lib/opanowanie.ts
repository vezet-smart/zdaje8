// Pomiar w tle (Learning Engine 2.0, etap 3). Liczy, co wiemy o 30 umiejętnościach ucznia, z zapisanej historii prób.
// Tylko do pomiaru: nie korzystają z niego ani dobór zadań, ani nagrody, ani żaden ekran ucznia lub rodzica.
// Stan `kandydat` to hipoteza do sprawdzenia, a nie potwierdzone opanowanie. Zasady: claude/plan-etap-3.md w projekcie.
import { METRYKA, WERSJA_METRYKI, type Trudnosc } from '../data/metryka';
import { RODZINY, type RodzinaId } from '../data/rodziny';
import { SUFIT_SZABLONOW } from '../data/sufitSzablonow';
import { isProbny, SHEETS } from '../data/sheets';
import { TEMATY } from '../data/tematy';
import { SZABLONY } from './blizniaki';
import { keyOf, type TaskLog } from './daily';
import { historiaProb, mozeBycSamodzielna, pomocNajpierw, widziane, type Proba } from './proby';
import { MAX_EVENTS, type Attempt, type Zdarzenie } from './store';

/** Reguła do kalibracji. Zmiana w jednym miejscu, wszystko przelicza się z historii. */
export interface Prog {
  /** Ile ostatnich dowodów oceniamy. */
  okno: number;
  /** Ile z nich musi być dobrych, żeby uzyskać stan `kandydat`. */
  dobre: number;
  /** Ile różnych dni i rodzin oraz ile dni od pierwszego do ostatniego dowodu w oknie. Tylko przy uzyskaniu stanu. */
  dni: number;
  rozpietosc: number;
  rodziny: number;
  /** Tyle dobrych w oknie albo mniej oznacza utratę stanu. */
  utrata: number;
}
export const PROG: Prog = { okno: 10, dobre: 9, dni: 3, rozpietosc: 7, rodziny: 2, utrata: 7 };

/** Od tylu wpisów ostrzegamy, że historia zbliża się do limitu. */
export const OSTRZEZENIE_WPISOW = 2400;
/** Zegar urządzenia może się trochę spieszyć. Większa różnica to zły czas. */
const TOLERANCJA_ZEGARA_MS = 5 * 60_000;

export type ZrodloTrudnosci = 'CKE' | 'szacunek';
/** `cke`: treść z arkusza. `wlasne`: zadanie dopisane ręcznie (dziś takich nie ma). `generowane`: z szablonu. */
export type Pochodzenie = 'cke' | 'wlasne' | 'generowane';
/** Czym zadanie różni się od tego, co uczeń już widział. Dokładnie ta sama treść nie jest dowodem. */
export type Nowosc = 'nowa-rodzina' | 'nowa-tresc' | 'wariant';

interface Opis {
  skillId: string;
  familyId: RodzinaId;
  trudnosc: Trudnosc;
  zrodlo: ZrodloTrudnosci;
  pochodzenie: Pochodzenie;
  /** Wynik nie mówi, która z kilku umiejętności zawiodła, więc próba nie jest dowodem. */
  niejednoznaczne?: true;
}

/** Samodzielna próba zadania zamkniętego. */
export interface Dowod extends Omit<Opis, 'niejednoznaczne'> {
  at: string;
  /** Dzień w Polsce, bez względu na strefę urządzenia. */
  dzien: string;
  tresc: string;
  dobrze: boolean;
  nowosc: Nowosc;
}

const OPIS_SZABLONU = new Map(SZABLONY.map((s): [string, Opis] => [
  s.id, { skillId: RODZINY[s.rodzina].skillId, familyId: s.rodzina, trudnosc: s.trudnosc, zrodlo: 'szacunek', pochodzenie: 'generowane', ...(s.cwiczebny && { niejednoznaczne: true as const }) },
]));
const idSzablonu = (tresc: string) => /^szablon-([^#:]+)/.exec(tresc)?.[1];

/** Umiejętność, rodzina i trudność treści (`idTresci` z proby.ts). Zawsze z bieżącej metryki: historia trzyma tylko klucz treści. */
export function opisTresci(tresc: string): Opis | undefined {
  const s = idSzablonu(tresc);
  if (s) return OPIS_SZABLONU.get(s);
  const m = METRYKA[tresc];
  return m && { skillId: m.skillId, familyId: m.familyId, trudnosc: m.trudnosc, zrodlo: m.zrodlo, pochodzenie: tresc.startsWith('cke-') ? 'cke' : 'wlasne', ...(m.niejednoznaczne !== undefined && { niejednoznaczne: true as const }) };
}

const FORMAT_DNIA = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });
const DZIEN_GODZINY = new Map<string, string>();
/** Dzień w Polsce, `2026-12-24`. */
export function dzienPl(d: Date | string): string {
  const iso = typeof d === 'string' ? d : d.toISOString();
  // Północ w Polsce wypada zawsze o pełnej godzinie UTC, więc wystarczy policzyć raz na godzinę. Formatowanie dat jest wolne.
  const godzina = iso.slice(0, 13);
  let dzien = DZIEN_GODZINY.get(godzina);
  if (!dzien) DZIEN_GODZINY.set(godzina, (dzien = FORMAT_DNIA.format(new Date(iso))));
  return dzien;
}
const DOBA = 86_400_000;
/** Pełne dni kalendarzowe między dwoma dniami. */
export const dniMiedzy = (od: string, doDnia: string): number => Math.round((Date.parse(doDnia) - Date.parse(od)) / DOBA);

const kanon = (x: unknown): string => JSON.stringify(x, (_k, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const porownaj = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Historia w jednej, zawsze tej samej kolejności: łączenie urządzeń w dowolnym porządku nie może zmienić wyniku. */
function uporzadkuj(zdarzenia: Zdarzenie[], podejscia: Attempt[]): { zdarzenia: Zdarzenie[]; podejscia: Attempt[] } {
  const z = new Map<string, Zdarzenie>();
  // `widok` i `arkusz` nie są próbami. Wyniki arkusza są w podejściach.
  // Zdarzenia są płaskie, więc wystarczy ustalić kolejność pól.
  for (const e of zdarzenia) if (e.k !== 'widok' && e.k !== 'arkusz') z.set(JSON.stringify(e, Object.keys(e).sort()), e);
  const p = new Map<string, { a: Attempt; k: string }>();
  for (const a of podejscia) {
    const k = kanon(a);
    const b = p.get(a.id);
    if (!b || a.total > b.a.total || (a.total === b.a.total && k > b.k)) p.set(a.id, { a, k });
  }
  return {
    zdarzenia: [...z].sort(([ka, a], [kb, b]) => porownaj(a.at, b.at) || pomocNajpierw(a, b) || porownaj(a.k, b.k) || porownaj(ka, kb)).map(([, e]) => e),
    podejscia: [...p.values()].map(({ a }) => a).sort((a, b) => porownaj(a.finishedAt, b.finishedAt) || porownaj(a.id, b.id)),
  };
}

/** Próby, które nie są dowodem, i dlaczego. */
export interface Odrzucone {
  /** Dokładnie ta sama treść. `dobre`: ile z nich poprawnie, do porównania z dowodami. */
  identyczne: number;
  identyczneDobre: number;
  zPomoca: number;
  otwarte: number;
  /** Zapis sprzed etapu 2: nie wiemy, co było na ekranie. */
  stare: number;
  /** Z wyniku nie wiadomo, co uczeń umie: pole `niejednoznaczne` w metryce albo szablon `cwiczebny`. */
  niejednoznaczne: number;
}
const zero = (): Odrzucone => ({ identyczne: 0, identyczneDobre: 0, zPomoca: 0, otwarte: 0, stare: 0, niejednoznaczne: 0 });

const dobrze = (p: Proba) => p.wynik >= 1;

function podzielProby(zdarzenia: Zdarzenie[], podejscia: Attempt[]) {
  const dowody: Dowod[] = [];
  const odrzucone = new Map<string, Odrzucone>();
  // Rodzinę poznaje się też z przykładu i z porzuconego arkusza, a nie tylko z zapisanej próby.
  const pokazane = zdarzenia.flatMap((e) => (e.k === 'porzucony' ? e.zadania.map((n) => ({ at: e.at, tresc: keyOf(e.sheetId, n) }))
    : (e.k === 'pomoc' || e.k === 'odp') && e.przyklad ? [{ at: e.at, tresc: e.przyklad }] : []));
  const rodziny = new Set<RodzinaId>();
  let i = 0;
  for (const p of historiaProb(zdarzenia, podejscia)) {
    for (; i < pokazane.length && pokazane[i].at <= p.at; i++) {
      const o = opisTresci(pokazane[i].tresc);
      if (o) rodziny.add(o.familyId);
    }
    const o = opisTresci(p.tresc ?? p.key);
    if (!o) continue; // zadanie wycofane z banku
    const nowaRodzina = !rodziny.has(o.familyId);
    rodziny.add(o.familyId);
    if (!odrzucone.has(o.skillId)) odrzucone.set(o.skillId, zero());
    const r = odrzucone.get(o.skillId)!;
    if (p.ocena !== 'klucz') r.otwarte++;
    else if (p.rodzaj === 'nieznany') r.stare++;
    else if (p.rodzaj === 'powtorka') {
      r.identyczne++;
      if (dobrze(p)) r.identyczneDobre++;
    } else if (!mozeBycSamodzielna(p)) r.zPomoca++;
    else if (o.niejednoznaczne) r.niejednoznaczne++;
    else {
      dowody.push({
        ...o, at: p.at, dzien: dzienPl(p.at), tresc: p.tresc!, dobrze: dobrze(p),
        nowosc: p.rodzaj === 'wariant' ? 'wariant' : nowaRodzina ? 'nowa-rodzina' : 'nowa-tresc',
      });
    }
  }
  return { dowody, odrzucone };
}

/** Dowody od najstarszego. */
export function dowodyZHistorii(zdarzenia: Zdarzenie[], podejscia: Attempt[]): Dowod[] {
  const h = uporzadkuj(zdarzenia, podejscia);
  return podzielProby(h.zdarzenia, h.podejscia).dowody;
}

export type NazwaStanu = 'brak-danych' | 'za-malo-danych' | 'w-trakcie' | 'kandydat';

/** Stan jednej umiejętności. Zależy tylko od dowodów: nie od zegara, banku zadań ani trudności. */
export interface StanUmiejetnosci {
  stan: NazwaStanu;
  n: number;
  dobre: number;
  /** Wyniki ostatnich dowodów (najwyżej `okno`), od najstarszego. */
  ostatnie: boolean[];
  /** W oknie ostatnich dowodów. */
  rodziny: RodzinaId[];
  dni: number;
  rozpietosc: number;
  ostatniDowodAt: string | null;
  ostatniPoprawnyDowodAt: string | null;
  /** Dowód, przy którym stan `kandydat` został uzyskany ostatnio. Pusty, gdy stanu nie ma. */
  kandydatOd: string | null;
  ostatniaUtrataAt: string | null;
}

type DaneDowodu = Pick<Dowod, 'at' | 'dzien' | 'familyId' | 'dobrze'>;

/** Stan po każdym dowodzie jednej umiejętności. Potrzebny do kalibracji: co wiedzieliśmy przed następnym zadaniem. */
export function przebieg(dowody: DaneDowodu[], prog: Prog = PROG): StanUmiejetnosci[] {
  let kandydatOd: string | null = null;
  let ostatniaUtrataAt: string | null = null;
  let poprawny: string | null = null;
  let dobre = 0;
  return dowody.map((d, i) => {
    if (d.dobrze) {
      dobre++;
      poprawny = d.at;
    }
    const okno = dowody.slice(Math.max(0, i + 1 - prog.okno), i + 1);
    const wOknie = okno.filter((x) => x.dobrze).length;
    const rodziny = [...new Set(okno.map((x) => x.familyId))].sort();
    const dni = new Set(okno.map((x) => x.dzien)).size;
    const rozpietosc = dniMiedzy(okno[0].dzien, d.dzien);
    if (kandydatOd !== null) {
      if (wOknie <= prog.utrata) {
        kandydatOd = null;
        ostatniaUtrataAt = d.at;
      }
    } else if (okno.length === prog.okno && wOknie >= prog.dobre && dni >= prog.dni && rozpietosc >= prog.rozpietosc && rodziny.length >= prog.rodziny) kandydatOd = d.at;
    return {
      stan: i + 1 < prog.okno ? 'za-malo-danych' : kandydatOd !== null ? 'kandydat' : 'w-trakcie',
      n: i + 1, dobre, ostatnie: okno.map((x) => x.dobrze), rodziny, dni, rozpietosc,
      ostatniDowodAt: d.at, ostatniPoprawnyDowodAt: poprawny, kandydatOd, ostatniaUtrataAt,
    };
  });
}

const BRAK: StanUmiejetnosci = {
  stan: 'brak-danych', n: 0, dobre: 0, ostatnie: [], rodziny: [], dni: 0, rozpietosc: 0,
  ostatniDowodAt: null, ostatniPoprawnyDowodAt: null, kandydatOd: null, ostatniaUtrataAt: null,
};
export const stanUmiejetnosci = (dowody: DaneDowodu[], prog: Prog = PROG): StanUmiejetnosci => przebieg(dowody, prog).at(-1) ?? BRAK;

/**
 * Przedział Wilsona 95% dla szansy, że TEN uczeń rozwiąże zadanie z takiej mieszanki, jaką dostał. Nie porównuje go z innymi.
 * Zakłada niezależne próby, a te zależą od siebie (rodzina, dzień, nauka po drodze), więc prawdziwa niepewność jest większa.
 */
export function przedzial(dobre: number, n: number, z = 1.959964): [number, number] | null {
  if (!n) return null;
  const p = dobre / n;
  const m = 1 + (z * z) / n;
  const srodek = (p + (z * z) / (2 * n)) / m;
  const pol = (z / m) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, srodek - pol), Math.min(1, srodek + pol)];
}

export interface Komorka {
  n: number;
  dobre: number;
}
/** Trzy niezależne podziały tych samych dowodów. Bez ważenia: żaden nie wpływa na stan. */
export interface Podzialy {
  trudnosc: Record<`${Trudnosc}|${ZrodloTrudnosci}`, Komorka>;
  pochodzenie: Record<Pochodzenie, Komorka>;
  nowosc: Record<Nowosc, Komorka>;
}
export function podzialy(dowody: Dowod[]): Podzialy {
  const k = (f: (d: Dowod) => boolean): Komorka => {
    const x = dowody.filter(f);
    return { n: x.length, dobre: x.filter((d) => d.dobrze).length };
  };
  const t = (p: Trudnosc, z: ZrodloTrudnosci) => k((d) => d.trudnosc === p && d.zrodlo === z);
  return {
    trudnosc: { '1|CKE': t(1, 'CKE'), '1|szacunek': t(1, 'szacunek'), '2|CKE': t(2, 'CKE'), '2|szacunek': t(2, 'szacunek'), '3|CKE': t(3, 'CKE'), '3|szacunek': t(3, 'szacunek') },
    pochodzenie: { cke: k((d) => d.pochodzenie === 'cke'), wlasne: k((d) => d.pochodzenie === 'wlasne'), generowane: k((d) => d.pochodzenie === 'generowane') },
    nowosc: { 'nowa-rodzina': k((d) => d.nowosc === 'nowa-rodzina'), 'nowa-tresc': k((d) => d.nowosc === 'nowa-tresc'), wariant: k((d) => d.nowosc === 'wariant') },
  };
}

export type StatusPokrycia = 'za-malo-zadan' | 'za-malo-rodzin' | 'wyczerpane' | 'dzieki-generatorom' | 'wystarczajace';
/** Czy mamy dość zadań. To ocena naszego banku, a nie ucznia. */
export interface Pokrycie {
  status: StatusPokrycia;
  /** Różne treści zamknięte. Próbne podajemy, ale nie liczymy na nie: uczeń widzi je dopiero na egzaminie próbnym. */
  sufitBanku: { cwiczenia: number; probne: number; generowane: number };
  /** Treści do ćwiczeń, których uczeń jeszcze nie widział. */
  pozostale: number;
  /** Górna granica liczby dowodów. Część zadań uczeń zrobi z pomocą, więc naprawdę będzie mniej. */
  maksDowodow: number;
  rodzinyOsiagalne: number;
  /** Czy uczeń spełniłby warunek liczby dobrych i rodzin, gdyby każde pozostałe zadanie zrobił dobrze. */
  kandydatOsiagalny: boolean;
}

interface TrescBanku {
  tresc: string;
  familyId: RodzinaId;
  probna: boolean;
}
const BANK = new Map<string, TrescBanku[]>();
for (const s of SHEETS) for (const t of s.tasks) {
  const tresc = keyOf(s.id, t.number);
  const m = METRYKA[tresc];
  if (t.kind === 'open' || !m || m.niejednoznaczne !== undefined) continue;
  if (!BANK.has(m.skillId)) BANK.set(m.skillId, []);
  BANK.get(m.skillId)!.push({ tresc, familyId: m.familyId, probna: isProbny(s.id) });
}

function osiagalny(dowody: DaneDowodu[], pozostale: Map<RodzinaId, number>, prog: Prog): boolean {
  const ile = [...pozostale.values()].reduce((a, b) => a + b, 0);
  for (let r = 1; r <= Math.min(ile, prog.okno); r++) {
    const stare = r === prog.okno ? [] : dowody.slice(-(prog.okno - r));
    if (stare.length + r < prog.okno) continue;
    const zle = stare.filter((d) => !d.dobrze).length;
    if (prog.okno - zle < prog.dobre) continue;
    const mam = new Set(stare.map((d) => d.familyId));
    const nowe = [...pozostale].filter(([f, n]) => n > 0 && !mam.has(f)).length;
    if (mam.size + Math.min(nowe, r) >= prog.rodziny) return true;
  }
  return false;
}

const PAMIEC_SZABLONOW = new WeakMap<Set<string>, Map<string, number>>();
/** Ile różnych zadań z każdego szablonu uczeń już widział. Liczone raz dla wszystkich 30 umiejętności. */
function widzianeZSzablonow(tresci: Set<string>): Map<string, number> {
  let m = PAMIEC_SZABLONOW.get(tresci);
  if (!m) {
    m = new Map();
    for (const t of tresci) {
      const s = idSzablonu(t);
      if (s) m.set(s, (m.get(s) ?? 0) + 1);
    }
    PAMIEC_SZABLONOW.set(tresci, m);
  }
  return m;
}

/** `widzianeTresci`: wszystko, co uczeń miał na ekranie, także przykłady. */
export function pokrycie(skillId: string, dowody: Dowod[], widzianeTresci: Set<string>, prog: Prog = PROG, stan = stanUmiejetnosci(dowody, prog)): Pokrycie {
  const bank = BANK.get(skillId) ?? [];
  const szablony = SZABLONY.filter((s) => !s.cwiczebny && RODZINY[s.rodzina].skillId === skillId);
  const doCwiczen = bank.filter((b) => !b.probna);
  const zostalo = (zGeneratorami: boolean) => {
    const m = new Map<RodzinaId, number>();
    const dodaj = (f: RodzinaId, n: number) => n > 0 && m.set(f, (m.get(f) ?? 0) + n);
    for (const b of doCwiczen) if (!widzianeTresci.has(b.tresc)) dodaj(b.familyId, 1);
    if (zGeneratorami) for (const s of szablony) dodaj(s.rodzina, SUFIT_SZABLONOW[s.id] - (widzianeZSzablonow(widzianeTresci).get(s.id) ?? 0));
    return m;
  };
  const suma = (m: Map<RodzinaId, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  const wszystkie = zostalo(true);
  const pozostale = suma(wszystkie);
  const maksDowodow = dowody.length + pozostale;
  const rodziny = (d: Dowod[], m: Map<RodzinaId, number>) => new Set([...d.slice(-prog.okno).map((x) => x.familyId), ...m.keys()]).size;
  const rodzinyOsiagalne = rodziny(dowody, wszystkie);
  const kandydatOsiagalny = stan.stan === 'kandydat' || osiagalny(dowody, wszystkie, prog);
  const bezGen = dowody.filter((d) => d.pochodzenie !== 'generowane');
  const zostaloBezGen = zostalo(false);
  const dosycBezGen = bezGen.length + suma(zostaloBezGen) >= prog.okno && rodziny(bezGen, zostaloBezGen) >= prog.rodziny;
  return {
    status: maksDowodow < prog.okno ? 'za-malo-zadan' : rodzinyOsiagalne < prog.rodziny ? 'za-malo-rodzin' : !kandydatOsiagalny ? 'wyczerpane' : dosycBezGen ? 'wystarczajace' : 'dzieki-generatorom',
    sufitBanku: { cwiczenia: doCwiczen.length, probne: bank.length - doCwiczen.length, generowane: szablony.reduce((a, s) => a + SUFIT_SZABLONOW[s.id], 0) },
    pozostale, maksDowodow, rodzinyOsiagalne, kandydatOsiagalny,
  };
}

export interface PomiarUmiejetnosci extends StanUmiejetnosci {
  skillId: string;
  nazwa: string;
  /** Pełne dni kalendarzowe do dziś. Upływ czasu nie zmienia stanu. */
  dniOdOstatniegoDowodu: number | null;
  /** Dla wszystkich dowodów i dla ostatnich (okno). */
  przedzial: [number, number] | null;
  przedzialOkna: [number, number] | null;
  podzialy: Podzialy;
  odrzucone: Odrzucone;
  pokrycie: Pokrycie;
  dowody: Dowod[];
}
export interface Pomiar {
  /** Z której wersji przypisań zadań pochodzi ten wynik. */
  wersjaMetryki: number;
  umiejetnosci: PomiarUmiejetnosci[];
  /** Wszystkie wpisy w historii, także bez odpowiedzi. */
  wpisow: number;
  /** Historia doszła do limitu, więc najstarsze wpisy zniknęły. Takiego ucznia nie bierzemy do kalibracji. */
  historiaUcieta: boolean;
  bliskoLimitu: boolean;
  /** Dowody z datą z przyszłości: urządzenie miało zły zegar. */
  zlyZegar: number;
}

export const UMIEJETNOSCI = Object.values(TEMATY).flat().map((t) => ({ id: t.id, nazwa: t.nazwa }));
export const zPrzyszlosci = (at: string, teraz: Date) => Date.parse(at) > teraz.getTime() + TOLERANCJA_ZEGARA_MS;

/** Pełny pomiar. Niczego nie zapisuje. `log` (powtórki) jest dodatkowy: mówi, które zadania uczeń zna z dawnych czasów. */
export function zmierz(dane: { zdarzenia: Zdarzenie[]; podejscia: Attempt[]; log?: TaskLog }, teraz: Date, prog: Prog = PROG): Pomiar {
  const h = uporzadkuj(dane.zdarzenia, dane.podejscia);
  const { dowody, odrzucone } = podzielProby(h.zdarzenia, h.podejscia);
  const { tresci } = widziane({ log: dane.log ?? {}, zdarzenia: h.zdarzenia, podejscia: h.podejscia, rozpoczete: [] });
  const dzis = dzienPl(teraz);
  return {
    umiejetnosci: UMIEJETNOSCI.map(({ id, nazwa }) => {
      const d = dowody.filter((x) => x.skillId === id);
      const s = stanUmiejetnosci(d, prog);
      return {
        ...s, skillId: id, nazwa,
        dniOdOstatniegoDowodu: s.ostatniDowodAt ? Math.max(0, dniMiedzy(dzienPl(s.ostatniDowodAt), dzis)) : null,
        przedzial: przedzial(s.dobre, s.n), przedzialOkna: przedzial(s.ostatnie.filter(Boolean).length, s.ostatnie.length),
        podzialy: podzialy(d), odrzucone: odrzucone.get(id) ?? zero(), pokrycie: pokrycie(id, d, tresci, prog, s), dowody: d,
      };
    }),
    wersjaMetryki: WERSJA_METRYKI,
    wpisow: dane.zdarzenia.length,
    historiaUcieta: dane.zdarzenia.length >= MAX_EVENTS,
    bliskoLimitu: dane.zdarzenia.length >= OSTRZEZENIE_WPISOW,
    zlyZegar: dowody.filter((d) => zPrzyszlosci(d.at, teraz)).length,
  };
}
