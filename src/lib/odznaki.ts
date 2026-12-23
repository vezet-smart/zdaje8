// Odznaki ucznia (B-30, B-33): 12 osiągnięć liczonych z danych, które aplikacja i tak zapisuje.
// Raz zdobyta odznaka nie znika, choć dział może spaść z „opanowany”, a zestawy pamiętamy tylko z 60 dni.
// Dlatego zapisujemy datę zdobycia, a nie liczymy za każdym razem od nowa.
import { PROBNE_IDS, getSheet, isProbny } from '../data/sheets';
import type { OpenAnswer } from '../data/types';
import type { DailySet, TaskLog } from './daily';
import { isAnswered } from './grading';
import { buildMapa } from './mapa';
import { dayKey, store, type Attempt } from './store';

export const ODZNAKI = [
  { id: 'zestaw', nazwa: 'Pierwszy zestaw', warunek: 'Ukończ „Dzisiejsze 20 minut”.' },
  { id: 'tydzien', nazwa: 'Dobry tydzień', warunek: 'Ukończ 5 zestawów od poniedziałku do niedzieli.' },
  { id: 'tygodnie4', nazwa: 'Cztery dobre tygodnie', warunek: 'Zbierz 4 tygodnie po 5 zestawów. Nie muszą być z rzędu.' },
  { id: 'komplet', nazwa: 'Komplet', warunek: 'Rozwiąż dobrze wszystkie zadania w „Dzisiejszych 20 minutach”.' },
  { id: 'bledy', nazwa: '10 poprawionych błędów', warunek: 'Rozwiąż dobrze 10 zadań, które wcześniej nie wyszły.' },
  { id: 'bledy30', nazwa: '30 poprawionych błędów', warunek: 'Rozwiąż dobrze 30 zadań, które wcześniej nie wyszły.' },
  { id: 'dzial', nazwa: 'Opanowany dział', warunek: 'Zdobądź stan „Opanowany” w dowolnym dziale.' },
  { id: 'dzialy4', nazwa: 'Cztery opanowane działy', warunek: 'Zdobądź stan „Opanowany” w 4 z 7 działów.' },
  { id: 'arkusz', nazwa: 'Pierwszy arkusz', warunek: 'Oddaj arkusz z odpowiedzią w co najmniej połowie zadań.' },
  { id: 'wynik', nazwa: 'Lepszy wynik', warunek: 'Zdobądź w nowym arkuszu większy procent punktów niż w poprzednim.' },
  { id: 'probny', nazwa: 'Pierwszy egzamin próbny', warunek: 'Napisz jeden z 4 egzaminów próbnych z planu.' },
  { id: 'probne4', nazwa: 'Wszystkie próbne', warunek: 'Napisz wszystkie 4 egzaminy próbne.' },
] as const;

export type OdznakaId = (typeof ODZNAKI)[number]['id'];
/** Odznaka → dzień zdobycia (RRRR-MM-DD). */
export type Zdobyte = Partial<Record<OdznakaId, string>>;

const ZESTAWY_W_TYGODNIU = 5;
const POPRAWIONE = 10;
const POPRAWIONE_DUZO = 30;
const DOBRE_TYGODNIE = 4;
const DZIALY_DUZO = 4;

export function poniedzialek(date: string): string {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d);
}

/** Odpowiedź w co najmniej połowie zadań. „Nie mam rozwiązania” to nie odpowiedź. */
export function rozwiazany(a: Attempt): boolean {
  const sheet = getSheet(a.sheetId);
  if (!sheet || !a.answers) return false;
  const ile = sheet.tasks.filter((t) => isAnswered(t, a.answers![t.number]) && (t.kind !== 'open' || (a.answers![t.number] as OpenAnswer).source !== 'brak')).length;
  return ile * 2 >= sheet.tasks.length;
}

export interface DaneOdznak {
  zestawy: Record<string, DailySet>;
  log: TaskLog;
  /** Tylko podejścia z pełnym wynikiem (`store.getWyniki()`). */
  wyniki: Attempt[];
  today: string;
  /** Zapis XP: pamięta pełne tygodnie i opanowane działy dłużej niż zestawy i mapa. */
  xp?: Record<string, number>;
}

/** Odznaki, które wynikają z obecnych danych, z datą zdobycia. */
export function policzOdznaki({ zestawy, log, wyniki, today, xp = {} }: DaneOdznak): Zdobyte {
  const out: Zdobyte = {};

  const dni = Object.values(zestawy)
    .filter((s) => s.keys.length > 0 && s.keys.every((k) => s.done[k] !== undefined))
    .map((s) => s.date)
    .sort();
  if (dni.length) out.zestaw = dni[0];
  const komplety = dni.filter((d) => Object.values(zestawy).some((s) => s.date === d && s.keys.every((k) => s.done[k] >= 0.99)));
  if (komplety.length) out.komplet = komplety[0];
  const wTygodniu: Record<string, number> = {};
  /** Pełny tydzień → dzień piątego zestawu (nieznany, gdy zostało już tylko podsumowanie w XP). */
  const pelne: Record<string, string | undefined> = {};
  for (const [k, n] of Object.entries(xp)) if (k.startsWith('t:') && n >= ZESTAWY_W_TYGODNIU) pelne[k.slice(2)] = undefined;
  for (const d of dni) {
    const t = poniedzialek(d);
    wTygodniu[t] = (wTygodniu[t] ?? 0) + 1;
    if (wTygodniu[t] === ZESTAWY_W_TYGODNIU) { pelne[t] = d; out.tydzien ??= d; }
  }
  const tygodnie = Object.keys(pelne).sort();
  if (tygodnie.length >= DOBRE_TYGODNIE) out.tygodnie4 = pelne[tygodnie[DOBRE_TYGODNIE - 1]] ?? today;

  // Ostatnio dobrze (pudełko 2 lub 3), a wcześniej co najmniej raz źle.
  const poprawione = Object.values(log).filter((s) => s.box > 1 && s.correct < s.seen).map((s) => s.last).sort();
  if (poprawione.length >= POPRAWIONE) out.bledy = poprawione[POPRAWIONE - 1];
  if (poprawione.length >= POPRAWIONE_DUZO) out.bledy30 = poprawione[POPRAWIONE_DUZO - 1];

  const opanowane = new Set(Object.values(buildMapa(log)).filter((d) => d.status === 'opanowany').map((d) => String(d.dzial)));
  for (const k of Object.keys(xp)) if (k.startsWith('m:')) opanowane.add(k.slice(2));
  if (opanowane.size) out.dzial = today;
  if (opanowane.size >= DZIALY_DUZO) out.dzialy4 = today;

  const arkusze = wyniki.filter(rozwiazany).sort((a, b) => a.finishedAt.localeCompare(b.finishedAt));
  const dzien = (a: Attempt) => dayKey(new Date(a.finishedAt));
  if (arkusze.length) out.arkusz = dzien(arkusze[0]);
  // Ten sam arkusz drugi raz to nie postęp: odpowiedzi są już znane.
  const lepszy = arkusze.find((a, i) => {
    const poprzedni = arkusze.slice(0, i).reverse().find((b) => b.sheetId !== a.sheetId);
    const powtorka = arkusze.slice(0, i).some((b) => b.sheetId === a.sheetId);
    return poprzedni && !powtorka && a.total / a.max > poprzedni.total / poprzedni.max;
  });
  if (lepszy) out.wynik = dzien(lepszy);
  const probne = arkusze.filter((a, i) => isProbny(a.sheetId) && !arkusze.slice(0, i).some((b) => b.sheetId === a.sheetId));
  if (probne.length) out.probny = dzien(probne[0]);
  if (probne.length === PROBNE_IDS.length) out.probne4 = dzien(probne[probne.length - 1]);
  return out;
}

/** Zapisane odznaki i te, które doszły od ostatniego zapisu. Niczego nie zapisuje. */
export function mojeOdznaki(today = dayKey()): Zdobyte {
  return { ...policzOdznaki({ zestawy: store.getDailyAll(), log: store.getTaskLog(), wyniki: store.getWyniki(), today, xp: store.getXp() }), ...store.getOdznaki() };
}

/** Zapisuje nowe odznaki i zwraca ich identyfikatory, żeby ekran po zestawie albo arkuszu mógł o nich powiedzieć. */
export function dopiszOdznaki(today = dayKey()): OdznakaId[] {
  const stare = store.getOdznaki();
  const teraz = mojeOdznaki(today);
  const nowe = ODZNAKI.map((o) => o.id).filter((id) => teraz[id] && !stare[id]);
  if (nowe.length) store.setOdznaki(teraz);
  return nowe;
}
