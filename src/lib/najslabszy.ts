// Jeden najsłabszy dział dla całej aplikacji (B-24): plan dziecka, zestaw dzienny i panel rodzica mówią to samo.
import { getSheet } from '../data/sheets';
import { DZIALY, type Dzial } from '../data/types';
import type { TaskLog } from './daily';
import { buildMapa } from './mapa';
import type { Attempt } from './store';

export interface NajslabszyDzial {
  dzial: Dzial;
  label: string;
  /** Punkty stracone w dziale i liczba arkuszy, z których je liczymy. */
  stracone: number;
  arkusze: number;
}

/** Ile ostatnich arkuszy bierzemy pod uwagę. */
export const OSTATNIE_ARKUSZE = 3;
/** Mniejsza strata to przypadek, a nie słaby dział. */
export const MIN_STRACONE = 3;

/**
 * Dział, w którym uciekło najwięcej punktów w ostatnich arkuszach (z pełnym wynikiem).
 * Zadanie liczy się tylko do działu głównego. Dział, który dziecko już opanowało w ćwiczeniach
 * (stan z mapy), odpada, żeby plan nie stał w miejscu do następnego arkusza.
 */
export function najslabszyDzial(wyniki: Attempt[], log: TaskLog): NajslabszyDzial | undefined {
  const ostatnie = [...wyniki].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)).slice(0, OSTATNIE_ARKUSZE);
  const stracone = new Map<Dzial, number>();
  for (const a of ostatnie) {
    for (const t of getSheet(a.sheetId)?.tasks ?? []) {
      const w = a.perTask[t.number];
      if (w && w[1] > w[0]) stracone.set(t.dzialy[0], (stracone.get(t.dzialy[0]) ?? 0) + w[1] - w[0]);
    }
  }
  const mapa = buildMapa(log);
  const top = [...stracone.entries()]
    .filter(([d, n]) => n >= MIN_STRACONE && mapa[d].status !== 'opanowany')
    .sort((a, b) => b[1] - a[1])[0];
  return top && { dzial: top[0], label: DZIALY[top[0]], stracone: top[1], arkusze: ostatnie.length };
}
