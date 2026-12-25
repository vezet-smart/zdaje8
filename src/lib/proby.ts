// Rodzaj próby (Learning Engine 2.0, etap 2): czy uczeń widział tę treść pierwszy raz, dostał ją z nowymi liczbami,
// czy powtarza dokładnie to samo. Dobór zadań, powtórki, XP i ekrany z tego nie korzystają. Służy pomiarowi z etapu 3.
import type { ChoiceTask, OpenAnswer, Task } from '../data/types';
import { SHEETS } from '../data/sheets';
import { blizniak, jestSzablonem, SZABLONY, zKlucza } from './blizniaki';
import { keyOf, type Pool, type TaskLog } from './daily';
import { dayKey, store, type Attempt, type Ocena, type RodzajProby, type SheetProgress, type Zdarzenie } from './store';

/** Co uczeń miał na ekranie przy odpowiedzi. */
export interface Pokaz {
  /** Klucz, pod którym zapisuje się odpowiedź (przy wariancie: klucz oryginału). */
  key: string;
  /** Zadanie, które faktycznie widział: oryginał albo wariant z nowymi liczbami. */
  zadanie: Pool;
  podpowiedz?: boolean;
  /** `idTresci` przykładu z rozwiązaniem pokazanego tuż przed zadaniem. */
  przyklad?: string;
  /** Zadanie otwarte: kto przyznał punkty. */
  ocena?: Ocena;
}

const PREFIKS = 'szablon-';
const idSzablonu = (id: string) => (id.startsWith(PREFIKS) ? id.slice(PREFIKS.length).split(/[#:]/)[0] : undefined);

const ZADANIA = new Map<string, Task>(SHEETS.flatMap((s) => s.tasks.map((t) => [keyOf(s.id, t.number), t] as const)));

function skrot(s: string): string {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

const wzory = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1].replace(/\\,|\s/g, '').replace(/\\dfrac/g, '\\frac'));
const wzoryZadania = (t: Task) => wzory([
  ...t.intro,
  t.kind === 'choice' ? t.stem ?? '' : '',
  ...(t.kind === 'truefalse' ? t.statements.map((x) => x.text) : t.kind === 'pair' ? t.pairs.map((x) => x.text) : []),
].join(' '));

/**
 * Identyfikator treści, którą uczeń widzi. Zadanie z arkusza: jego klucz. Zadanie z szablonu: skrót samej treści,
 * więc to samo zadanie wylosowane z innym ziarnem albo z odpowiedziami w innej kolejności to nadal ta sama treść.
 * Szablon potrafi też trafić dokładnie w liczby zadania CKE, które zastępuje. Wtedy to treść tego zadania.
 */
export function idTresci(p: Pool): string {
  const id = idSzablonu(p.sheet.id);
  if (!id) return keyOf(p.sheet.id, p.task.number);
  const t = p.task as ChoiceTask;
  const tekst = [...t.intro, t.stem ?? ''].join('|');
  const moje = wzory(tekst);
  // Przy zadaniu z rysunkiem część danych jest tylko na rysunku, więc same liczby z treści nie wystarczą do porównania z zadaniem CKE.
  const oryginal = moje.length && !t.figure ? SZABLONY.find((s) => s.id === id)?.dla.find((k) => {
    const jego = ZADANIA.has(k) ? wzoryZadania(ZADANIA.get(k)!) : [];
    return moje.every((w) => jego.includes(w));
  }) : undefined;
  // Ta sama matematyka w innej historyjce albo inaczej zapytana to nie jest nowa treść.
  return oryginal ?? `${PREFIKS}${id}:${skrot(t.rdzen ?? `${tekst}|${t.figure?.alt ?? ''}`)}`;
}

/** Wszystko, co uczeń już widział. */
interface Widziane {
  tresci: Set<string>;
  /** Szablony, z których widział choć jedno zadanie albo zadanie CKE, które szablon zastępuje. */
  szablony: Set<string>;
}

const puste = (): Widziane => ({ tresci: new Set(), szablony: new Set() });

function dodaj(w: Widziane, tresc: string) {
  w.tresci.add(tresc);
  const s = idSzablonu(tresc);
  if (s) w.szablony.add(s);
  else for (const x of SZABLONY) if (x.dla.includes(tresc)) w.szablony.add(x.id);
}

type Odpowiedz = Extract<Zdarzenie, { k: 'odp' }>;
type Pomoc = Extract<Zdarzenie, { k: 'pomoc' }>;

function dodajZdarzenie(w: Widziane, e: Odpowiedz) {
  if (e.przyklad) dodaj(w, e.przyklad);
  if (e.tresc) return dodaj(w, e.tresc);
  // Zapis sprzed etapu 2 nie mówi, czy na ekranie był oryginał, czy wariant. Uznajemy za widziane jedno i drugie:
  // lepiej nazwać nową treść powtórką niż powtórkę nową treścią.
  if (!jestSzablonem(e.key)) dodaj(w, e.key);
  else {
    const p = zKlucza(e.key);
    if (p) dodaj(w, idTresci(p));
  }
  const wariant = e.cw ? undefined : blizniak(e.key, dayKey(new Date(e.at)));
  if (wariant) dodaj(w, idTresci(wariant));
}

/** Dowolne zdarzenie, po którym jakaś treść przestaje być nowa. */
function dodajInne(w: Widziane, e: Zdarzenie) {
  if (e.k === 'odp') dodajZdarzenie(w, e);
  else if (e.k === 'pomoc' && e.przyklad) dodaj(w, e.przyklad);
  else if (e.k === 'porzucony') for (const n of e.zadania) dodaj(w, keyOf(e.sheetId, n));
}

const dodajArkusz = (w: Widziane, sheetId: string) => SHEETS.find((s) => s.id === sheetId)?.tasks.forEach((t) => dodaj(w, keyOf(sheetId, t.number)));

/** Co uczeń widział do tej chwili, ze wszystkich źródeł. `bez`: arkusz, który właśnie oddaje. */
export function widziane(dane: { log: TaskLog; zdarzenia: Zdarzenie[]; podejscia: Attempt[]; rozpoczete: SheetProgress[] }, bez?: string): Widziane {
  const w = puste();
  for (const k of Object.keys(dane.log)) {
    if (jestSzablonem(k)) w.szablony.add(idSzablonu(k)!);
    else dodaj(w, k);
  }
  for (const e of dane.zdarzenia) dodajInne(w, e);
  for (const a of dane.podejscia) dodajArkusz(w, a.sheetId);
  for (const p of dane.rozpoczete) if (p.sheetId !== bez) for (const n of Object.keys(p.answers)) dodaj(w, keyOf(p.sheetId, Number(n)));
  return w;
}

export function rodzajProby(tresc: string, w: Widziane): RodzajProby {
  if (w.tresci.has(tresc)) return 'powtorka';
  // Zadanie CKE zrobione po ćwiczeniu na szablonie jest nowe: ma własną treść i formę.
  const s = idSzablonu(tresc);
  return s && w.szablony.has(s) ? 'wariant' : 'nowe';
}

const zeStore = (bez?: string) => widziane({
  log: store.getTaskLog(),
  zdarzenia: store.getEvents(),
  podejscia: store.getAttempts(),
  rozpoczete: SHEETS.map((s) => store.getProgress(s.id)).filter((p): p is SheetProgress => p !== null),
}, bez);

/** Pomoc do zadania `key` pokazana od ostatniej odpowiedzi na nie. */
function pomocPrzed(key: string, zdarzenia: Zdarzenie[]): Pick<Pomoc, 'przyklad' | 'podpowiedz'> {
  const o: Pick<Pomoc, 'przyklad' | 'podpowiedz'> = {};
  for (let i = zdarzenia.length - 1; i >= 0; i--) {
    const e = zdarzenia[i];
    if (e.k === 'odp' && e.key === key) break;
    if (e.k !== 'pomoc' || e.key !== key) continue;
    if (e.przyklad) o.przyklad ??= e.przyklad;
    if (e.podpowiedz) o.podpowiedz = true;
  }
  return o;
}

/**
 * Uczeń właśnie zobaczył przykład albo podpowiedź. Zapis w chwili pokazania, a nie przy odpowiedzi, bo aplikację można
 * zamknąć pomiędzy. Ponowne wejście przed odpowiedzią nie dopisuje tego samego drugi raz.
 */
export function zapiszPomoc(key: string, pomoc: { przyklad: Pool } | { podpowiedz: true }) {
  const byla = pomocPrzed(key, store.getEvents());
  const at = new Date().toISOString();
  if ('podpowiedz' in pomoc) {
    if (!byla.podpowiedz) store.addEvent({ k: 'pomoc', at, key, podpowiedz: true });
    return;
  }
  const przyklad = idTresci(pomoc.przyklad);
  if (byla.przyklad !== przyklad) store.addEvent({ k: 'pomoc', at, key, przyklad });
}

/** Uczeń zaczyna arkusz od nowa: postęp znika, ale zadania z odpowiedzią już widział. */
export function zapiszPorzucony(p: SheetProgress | null) {
  const zadania = Object.keys(p?.answers ?? {}).map(Number);
  if (p && zadania.length) store.addEvent({ k: 'porzucony', at: new Date().toISOString(), sheetId: p.sheetId, zadania });
}

/** Pola do zdarzenia „odpowiedź”. Wywołaj przed zapisem odpowiedzi, bo potem treść jest już widziana. */
export function opisProby(pokaz: Pokaz): Pick<Odpowiedz, 'tresc' | 'proba' | 'podpowiedz' | 'przyklad' | 'ocena'> {
  const tresc = idTresci(pokaz.zadanie);
  const byla = pomocPrzed(pokaz.key, store.getEvents());
  const przyklad = pokaz.przyklad ?? byla.przyklad;
  const w = zeStore();
  // Przykład z tą samą treścią co zadanie pokazuje gotowe rozwiązanie.
  if (przyklad) dodaj(w, przyklad);
  return {
    tresc,
    proba: rodzajProby(tresc, w),
    ...((pokaz.podpowiedz || byla.podpowiedz) && { podpowiedz: true as const }),
    ...(przyklad && { przyklad }),
    ...(pokaz.ocena && { ocena: pokaz.ocena }),
  };
}

/** Numery zadań oddawanego arkusza, które uczeń widział wcześniej (np. w ćwiczeniach). */
export function widzianeWArkuszu(sheetId: string): number[] {
  const w = zeStore(sheetId);
  return (SHEETS.find((s) => s.id === sheetId)?.tasks ?? []).map((t) => t.number).filter((n) => w.tresci.has(keyOf(sheetId, n)));
}

/** Jedna próba z historii ucznia, odczytana już po połączeniu urządzeń. */
export interface Proba {
  at: string;
  key: string;
  tresc?: string;
  /** „nieznany”: zapis sprzed etapu 2. */
  rodzaj: RodzajProby | 'nieznany';
  /** 0–1. */
  wynik: number;
  podpowiedz: boolean;
  przyklad: boolean;
  zrodlo: 'zestaw' | 'cwiczenie' | 'arkusz';
  /** Kto ustalił wynik. `klucz`: zadanie zamknięte, `nieznana`: otwarte, ale nie wiemy. */
  ocena: Ocena | 'klucz' | 'nieznana';
}

const otwarte = (key: string) => (jestSzablonem(key) ? false : ZADANIA.get(key)?.kind === 'open');

/**
 * Pomoc i odpowiedź o tej samej godzinie: pomoc była pierwsza, bo po odpowiedzi nie da się jej już otworzyć.
 * Bez tej reguły pomoc przeszłaby na następną próbę, a próba z pomocą liczyłaby się jako samodzielna.
 */
export const pomocNajpierw = (a?: Zdarzenie, b?: Zdarzenie) => Number(b?.k === 'pomoc') - Number(a?.k === 'pomoc');

/**
 * Historia prób od najstarszej. Rodzaj zapisany na urządzeniu to tylko wskazówka: dwa telefony bez internetu mogą zapisać
 * to samo zadanie jako „nowe”, więc po połączeniu danych liczy się kolejność. Rodzaj można tu tylko obniżyć, nigdy podnieść.
 */
export function historiaProb(zdarzenia: Zdarzenie[], podejscia: Attempt[]): Proba[] {
  const w = puste();
  const wpisy = [
    ...zdarzenia.map((e) => ({ at: e.at, e, a: undefined })),
    ...podejscia.map((a) => ({ at: a.finishedAt, e: undefined, a })),
  ].sort((x, y) => x.at.localeCompare(y.at) || pomocNajpierw(x.e, y.e));
  const obniz = (zapisany: RodzajProby | undefined, tresc: string): Proba['rodzaj'] => {
    if (!zapisany) return 'nieznany';
    const teraz = rodzajProby(tresc, w);
    return zapisany === 'powtorka' || teraz === 'powtorka' ? 'powtorka' : zapisany === 'wariant' || teraz === 'wariant' ? 'wariant' : 'nowe';
  };
  // Pomoc mogła zostać pokazana na innym urządzeniu niż odpowiedź, więc sprawdzamy ją jeszcze raz.
  const pomoce = new Map<string, Pick<Pomoc, 'przyklad' | 'podpowiedz'>>();
  return wpisy.flatMap(({ at, e, a }): Proba[] => {
    if (e?.k === 'pomoc') pomoce.set(e.key, { ...pomoce.get(e.key), ...(e.przyklad && { przyklad: e.przyklad }), ...(e.podpowiedz && { podpowiedz: true }) });
    if (e && e.k !== 'odp') {
      dodajInne(w, e);
      return [];
    }
    if (e) {
      if (e.przyklad) dodaj(w, e.przyklad);
      const pomoc = pomoce.get(e.key);
      pomoce.delete(e.key);
      const p: Proba = {
        at, key: e.key, tresc: e.tresc, rodzaj: e.tresc ? obniz(e.proba, e.tresc) : 'nieznany', wynik: e.score,
        podpowiedz: !!(e.podpowiedz || pomoc?.podpowiedz), przyklad: !!(e.przyklad || pomoc?.przyklad), zrodlo: e.cw ? 'cwiczenie' : 'zestaw',
        ocena: otwarte(e.key) ? e.ocena ?? 'nieznana' : 'klucz',
      };
      dodajZdarzenie(w, e);
      return [p];
    }
    const proby = Object.entries(a!.perTask).map(([n, [got, max]]): Proba => {
      const tresc = keyOf(a!.sheetId, Number(n));
      const zapisany = a!.widziane && (a!.widziane.includes(Number(n)) ? 'powtorka' : 'nowe');
      const pomoc = pomoce.get(tresc); // podpowiedź otwarta w ćwiczeniu, a zadanie zrobione dopiero w arkuszu
      const odp = a!.answers?.[Number(n)] as OpenAnswer | undefined;
      return {
        at, key: tresc, tresc, rodzaj: obniz(zapisany, tresc), wynik: max ? got / max : 0, podpowiedz: !!pomoc?.podpowiedz, przyklad: !!pomoc?.przyklad, zrodlo: 'arkusz',
        ocena: otwarte(tresc) ? odp?.source ?? 'nieznana' : 'klucz',
      };
    });
    dodajArkusz(w, a!.sheetId);
    return proby;
  });
}

/**
 * Czy próba może świadczyć o samodzielności: treść nie była wcześniej widziana i uczeń nie miał podpowiedzi ani przykładu.
 * Zapisy sprzed etapu 2 nigdy. Ile takich prób potrzeba i w jakich odstępach, ustali etap 3.
 */
export const mozeBycSamodzielna = (p: Proba): boolean => (p.rodzaj === 'nowe' || p.rodzaj === 'wariant') && !p.podpowiedz && !p.przyklad;

/** Czy wynikowi można wierzyć. Samoocena i nieznane pochodzenie punktów to nie dowód; „nie mam rozwiązania” to wiarygodne zero. */
export const wiarygodnyWynik = (p: Proba): boolean => p.ocena === 'klucz' || p.ocena === 'ai' || p.ocena === 'brak';
