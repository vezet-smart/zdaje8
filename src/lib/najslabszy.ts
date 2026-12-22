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
  /** Umiejętności z zadań, w których uciekły punkty (do doboru podobnych zadań). */
  skills: string[];
}

/** Ile ostatnich arkuszy bierzemy pod uwagę. */
export const OSTATNIE_ARKUSZE = 3;
/** Mniejsza strata to przypadek, a nie słaby dział. */
export const MIN_STRACONE = 3;

/**
 * Działy od tego, w którym uciekło najwięcej punktów w ostatnich arkuszach (z pełnym wynikiem).
 * Zadanie liczy się tylko do działu głównego. Dział, który dziecko już opanowało w ćwiczeniach
 * (stan z mapy), odpada, żeby plan nie stał w miejscu do następnego arkusza.
 */
export function slabeDzialy(wyniki: Attempt[], log: TaskLog): NajslabszyDzial[] {
  const ostatnie = [...wyniki].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)).slice(0, OSTATNIE_ARKUSZE);
  const stracone = new Map<Dzial, { pkt: number; skills: Set<string> }>();
  for (const a of ostatnie) {
    for (const t of getSheet(a.sheetId)?.tasks ?? []) {
      const w = a.perTask[t.number];
      if (!w || w[1] <= w[0]) continue;
      const cur = stracone.get(t.dzialy[0]) ?? { pkt: 0, skills: new Set<string>() };
      cur.pkt += w[1] - w[0];
      if (t.skill) cur.skills.add(t.skill);
      stracone.set(t.dzialy[0], cur);
    }
  }
  const mapa = buildMapa(log);
  return [...stracone.entries()]
    .filter(([d, v]) => v.pkt >= MIN_STRACONE && mapa[d].status !== 'opanowany')
    .sort((a, b) => b[1].pkt - a[1].pkt)
    .map(([d, v]) => ({ dzial: d, label: DZIALY[d], stracone: v.pkt, arkusze: ostatnie.length, skills: [...v.skills] }));
}

/** Najsłabszy dział: pierwszy z listy. */
export const najslabszyDzial = (wyniki: Attempt[], log: TaskLog): NajslabszyDzial | undefined => slabeDzialy(wyniki, log)[0];
