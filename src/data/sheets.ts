import type { Sheet } from './types.js';
import maj2026 from './arkusze/cke-2026-maj.js';
import sty2026 from './arkusze/cke-2026-styczen.js';
import cze2026 from './arkusze/cke-2026-czerwiec.js';
import maj2025 from './arkusze/cke-2025-maj.js';
import cze2025 from './arkusze/cke-2025-czerwiec.js';
import gru2026 from './arkusze/cke-2026-grudzien.js';

// Arkusze ładowane statycznie. Przy kilkunastu arkuszach: import() na żądanie, żeby nie ładować całego banku naraz.
// Pełną listę sesji (także jeszcze nieprzerobionych) trzyma src/data/katalog.ts.
export const SHEETS: Sheet[] = [gru2026, cze2026, maj2026, sty2026, cze2025, maj2025];

export function getSheet(id: string): Sheet | undefined {
  return SHEETS.find((s) => s.id === id);
}

/** Czy arkusz jest kompletny (suma punktów zadań = maksimum arkusza). */
export function isComplete(s: Sheet): boolean {
  return s.tasks.reduce((sum, t) => sum + t.points, 0) === s.maxPoints;
}
