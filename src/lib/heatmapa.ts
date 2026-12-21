// Heatmapa aktywności z ostatnich dni (B-19): poziom 0–3 z minut aktywnych w danym dniu.
// Funkcja czysta: dane i dzisiejsza data przychodzą parametrami.
import { dayKey } from './store';

export type Poziom = 0 | 1 | 2 | 3;

export interface DzienHeat {
  key: string;
  /** Krótka data do tytułu, np. „21.12”. */
  label: string;
  min: number;
  poziom: Poziom;
}

/** Progi w minutach aktywnych: do 15 = poziom 1, do 30 = poziom 2, powyżej 30 = poziom 3. */
export const PROGI_HEAT = { krotka: 15, solidna: 30 } as const;

export function poziomDla(min: number): Poziom {
  if (min <= 0) return 0;
  if (min <= PROGI_HEAT.krotka) return 1;
  if (min <= PROGI_HEAT.solidna) return 2;
  return 3;
}

/** Ostatnie `ile` dni, łącznie z dzisiejszym, od najstarszego. Brak danych = 0 minut. */
export function ostatnieDni(activity: Record<string, number>, dzis: Date = new Date(), ile = 30): DzienHeat[] {
  const out: DzienHeat[] = [];
  for (let i = ile - 1; i >= 0; i--) {
    const d = new Date(dzis);
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const min = activity[key] ?? 0;
    out.push({
      key,
      label: d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'numeric' }),
      min,
      poziom: poziomDla(min),
    });
  }
  return out;
}
