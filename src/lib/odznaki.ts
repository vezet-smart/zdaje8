// Odznaki ucznia (B-30): 6 osiągnięć liczonych z danych, które aplikacja i tak zapisuje.
// Raz zdobyta odznaka nie znika, choć dział może spaść z „opanowany”, a zestawy pamiętamy tylko z 60 dni.
// Dlatego zapisujemy datę zdobycia, a nie liczymy za każdym razem od nowa.
import { getSheet } from '../data/sheets';
import type { OpenAnswer } from '../data/types';
import type { DailySet, TaskLog } from './daily';
import { isAnswered } from './grading';
import { buildMapa } from './mapa';
import { dayKey, store, type Attempt } from './store';

export const ODZNAKI = [
  { id: 'zestaw', nazwa: 'Pierwszy zestaw', warunek: 'Ukończ „Dzisiejsze 20 minut”.' },
  { id: 'tydzien', nazwa: 'Dobry tydzień', warunek: 'Ukończ 5 zestawów od poniedziałku do niedzieli.' },
  { id: 'bledy', nazwa: '10 poprawionych błędów', warunek: 'Rozwiąż dobrze 10 zadań, które wcześniej nie wyszły.' },
  { id: 'dzial', nazwa: 'Opanowany dział', warunek: 'Zdobądź stan „Opanowany” w dowolnym dziale.' },
  { id: 'arkusz', nazwa: 'Pierwszy arkusz', warunek: 'Oddaj arkusz z odpowiedzią w co najmniej połowie zadań.' },
  { id: 'wynik', nazwa: 'Lepszy wynik', warunek: 'Zdobądź w nowym arkuszu większy procent punktów niż w poprzednim.' },
] as const;

export type OdznakaId = (typeof ODZNAKI)[number]['id'];
/** Odznaka → dzień zdobycia (RRRR-MM-DD). */
export type Zdobyte = Partial<Record<OdznakaId, string>>;

const ZESTAWY_W_TYGODNIU = 5;
const POPRAWIONE = 10;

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
}

/** Odznaki, które wynikają z obecnych danych, z datą zdobycia. */
export function policzOdznaki({ zestawy, log, wyniki, today }: DaneOdznak): Zdobyte {
  const out: Zdobyte = {};

  const dni = Object.values(zestawy)
    .filter((s) => s.keys.length > 0 && s.keys.every((k) => s.done[k] !== undefined))
    .map((s) => s.date)
    .sort();
  if (dni.length) out.zestaw = dni[0];
  const wTygodniu: Record<string, number> = {};
  for (const d of dni) {
    const t = poniedzialek(d);
    wTygodniu[t] = (wTygodniu[t] ?? 0) + 1;
    if (wTygodniu[t] === ZESTAWY_W_TYGODNIU) { out.tydzien = d; break; }
  }

  // Ostatnio dobrze (pudełko 2 lub 3), a wcześniej co najmniej raz źle.
  const poprawione = Object.values(log).filter((s) => s.box > 1 && s.correct < s.seen).map((s) => s.last).sort();
  if (poprawione.length >= POPRAWIONE) out.bledy = poprawione[POPRAWIONE - 1];

  if (Object.values(buildMapa(log)).some((d) => d.status === 'opanowany')) out.dzial = today;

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
  return out;
}

/** Zapisane odznaki i te, które doszły od ostatniego zapisu. Niczego nie zapisuje. */
export function mojeOdznaki(today = dayKey()): Zdobyte {
  return { ...policzOdznaki({ zestawy: store.getDailyAll(), log: store.getTaskLog(), wyniki: store.getWyniki(), today }), ...store.getOdznaki() };
}

/** Zapisuje nowe odznaki i zwraca ich identyfikatory, żeby ekran po zestawie albo arkuszu mógł o nich powiedzieć. */
export function dopiszOdznaki(today = dayKey()): OdznakaId[] {
  const stare = store.getOdznaki();
  const teraz = mojeOdznaki(today);
  const nowe = ODZNAKI.map((o) => o.id).filter((id) => teraz[id] && !stare[id]);
  if (nowe.length) store.setOdznaki(teraz);
  return nowe;
}
