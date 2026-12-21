// Raport per dział dla rodzica (B-07): odpowiedzi z ćwiczeń i punkty z arkuszy, okno 7 dni
// porównane z poprzednimi 7 dniami. Funkcja czysta: czas i dane przychodzą z zewnątrz.
import { SHEETS } from '../data/sheets';
import { DZIALY, normalizePerDzial, type Dzial, type Sheet } from '../data/types';
import { allTasks } from './daily';
import { PROG, STATUS_LABEL, type Status } from './mapa';
import type { Attempt, Zdarzenie } from './store';

const DZIEN_MS = 86400000;
/** Okno porównania: tydzień wstecz od teraz. */
export const OKNO_MS = 7 * DZIEN_MS;
/** Procent pokazujemy dopiero od tylu odpowiedzi w oknie. */
export const PROG_ODPOWIEDZI = 5;
/** Zmiana w punktach procentowych, od której strzałka jest w górę albo w dół. */
export const PROG_ZMIANY_PP = 5;
/** Odpowiedź liczy się jako dobra od tego wyniku (tak jak w sesje.ts). */
const DOBRZE = 0.99;

export interface StatOkna {
  /** Liczba odpowiedzi na zadania z działu w oknie. */
  odp: number;
  /** Procent dobrych, tylko gdy odpowiedzi są co najmniej PROG_ODPOWIEDZI. */
  pct?: number;
}

export interface WierszDzialu {
  dzial: Dzial;
  label: string;
  /** Ostatnie 7 dni. */
  tydzien: StatOkna;
  /** 7 dni przed tym. */
  poprzedni: StatOkna;
  /** Zmiana względem poprzednich 7 dni; brak, gdy któreś okno ma za mało odpowiedzi. */
  zmiana?: 'up' | 'down' | 'flat';
  /** Punkty z arkuszy oddanych w ostatnich 7 dniach; brak, gdy takich nie było. */
  arkusze?: { got: number; max: number };
}

const stat = (dobre: number, odp: number): StatOkna =>
  odp >= PROG_ODPOWIEDZI ? { odp, pct: Math.round((dobre / odp) * 100) } : { odp };

export function buildRaport(
  events: Zdarzenie[],
  attempts: Attempt[],
  now = new Date(),
  sheets: Sheet[] = SHEETS,
): WierszDzialu[] {
  const t = now.getTime();
  // Okno k: od t − (k+1)·7 dni (wyłącznie) do t − k·7 dni (włącznie). k = 0: ostatnie 7 dni.
  const wOknie = (iso: string, k: number) => {
    const x = new Date(iso).getTime();
    return Number.isFinite(x) && x <= t - k * OKNO_MS && x > t - (k + 1) * OKNO_MS;
  };

  // Zadanie liczy się tylko do działu głównego, tak jak na mapie i w raporcie.
  const dzialOf = new Map(allTasks(sheets).map((p) => [p.key, p.task.dzialy[0] as Dzial]));

  const odp: Record<number, Partial<Record<Dzial, { n: number; dobre: number }>>> = { 0: {}, 1: {} };
  for (const e of events) {
    if (e.k !== 'odp') continue;
    const d = dzialOf.get(e.key);
    if (!d) continue;
    for (const k of [0, 1]) {
      if (!wOknie(e.at, k)) continue;
      const cur = odp[k][d] ?? { n: 0, dobre: 0 };
      odp[k][d] = { n: cur.n + 1, dobre: cur.dobre + (e.score >= DOBRZE ? 1 : 0) };
    }
  }

  const arkusze: Partial<Record<Dzial, { got: number; max: number }>> = {};
  for (const a of attempts) {
    if (!wOknie(a.finishedAt, 0)) continue;
    for (const [d, [got, max]] of Object.entries(normalizePerDzial(a.perDzial)) as [Dzial, [number, number]][]) {
      const cur = arkusze[d] ?? { got: 0, max: 0 };
      arkusze[d] = { got: cur.got + got, max: cur.max + max };
    }
  }

  return (Object.keys(DZIALY) as Dzial[]).map((d) => {
    const tydz = odp[0][d] ?? { n: 0, dobre: 0 };
    const popr = odp[1][d] ?? { n: 0, dobre: 0 };
    const tydzien = stat(tydz.dobre, tydz.n);
    const poprzedni = stat(popr.dobre, popr.n);
    let zmiana: WierszDzialu['zmiana'];
    if (tydzien.pct !== undefined && poprzedni.pct !== undefined) {
      const diff = tydzien.pct - poprzedni.pct;
      zmiana = diff >= PROG_ZMIANY_PP ? 'up' : diff <= -PROG_ZMIANY_PP ? 'down' : 'flat';
    }
    return {
      dzial: d,
      label: DZIALY[d],
      tydzien,
      poprzedni,
      zmiana,
      arkusze: arkusze[d] && arkusze[d]!.max > 0 ? arkusze[d] : undefined,
    };
  });
}

/** Stan działu dla rodzica: tylko to, co wynika z odpowiedzi. Bez prognozy zdania. */
export function etykietaStanu(status: Status, tried: number): string {
  if (status === 'do-cwiczenia') return STATUS_LABEL[status];
  if (status === 'opanowany') return STATUS_LABEL[status];
  if (tried < PROG.minOpanowany) return 'Za mało danych';
  return STATUS_LABEL['w-toku'];
}

/** Jedno zdanie o najniższym wyniku w tygodniu; tylko z działów z pełnym procentem. */
export function najnizszyWynik(rows: WierszDzialu[]): string {
  const z = rows
    .filter((r) => r.tydzien.pct !== undefined)
    .sort((a, b) => a.tydzien.pct! - b.tydzien.pct!);
  if (z.length === 0) return 'Za mało odpowiedzi w tym tygodniu, żeby wskazać dział do poprawy.';
  const r = z[0];
  return `Najniższy wynik w tym tygodniu: ${r.label}, ${r.tydzien.pct}% dobrze (${r.tydzien.odp} odpowiedzi).`;
}
