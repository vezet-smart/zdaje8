import type { Sheet } from './types.js';
import maj2026 from './arkusze/cke-2026-maj.js';
import sty2026 from './arkusze/cke-2026-styczen.js';
import cze2026 from './arkusze/cke-2026-czerwiec.js';
import maj2025 from './arkusze/cke-2025-maj.js';
import cze2025 from './arkusze/cke-2025-czerwiec.js';
import cze2024 from './arkusze/cke-2024-czerwiec.js';
import maj2024 from './arkusze/cke-2024-maj.js';
import cze2023 from './arkusze/cke-2023-czerwiec.js';
import maj2023 from './arkusze/cke-2023-maj.js';
import cze2022 from './arkusze/cke-2022-czerwiec.js';
import maj2022 from './arkusze/cke-2022-maj.js';
import maj2021 from './arkusze/cke-2021-maj.js';
import cze2021 from './arkusze/cke-2021-czerwiec.js';
import mar2021 from './arkusze/cke-2021-marzec.js';
import lip2020 from './arkusze/cke-2020-lipiec.js';
import cze2020 from './arkusze/cke-2020-czerwiec.js';
import mar2020 from './arkusze/cke-2020-marzec.js';
import cze2019 from './arkusze/cke-2019-czerwiec.js';
import kwi2019 from './arkusze/cke-2019-kwiecien.js';
import gru2018 from './arkusze/cke-2018-grudzien.js';
import gru2017 from './arkusze/cke-2017-grudzien.js';

import gru2026 from './arkusze/cke-2026-grudzien.js';

// Arkusze ładowane statycznie. Przy kilkunastu arkuszach: import() na żądanie, żeby nie ładować całego banku naraz.
// Pełną listę sesji (także jeszcze nieprzerobionych) trzyma src/data/katalog.ts.
export const SHEETS: Sheet[] = [gru2026, cze2026, maj2026, sty2026, cze2025, maj2025, cze2024, maj2024, cze2023, maj2023, cze2022, maj2022, cze2021, maj2021, mar2021, lip2020, cze2020, mar2020, cze2019, kwi2019, gru2018, gru2017];

/**
 * Arkusze odłożone na egzaminy próbne: 4 najnowsze, od najstarszego (w tej kolejności idą w planie).
 * Nie trafiają do zadań dziennych, do „nowego zadania” na mapie ani do „co ćwiczyć” w raporcie,
 * żeby uczeń zobaczył je pierwszy raz dopiero na egzaminie próbnym.
 */
export const PROBNE_IDS: readonly string[] = ['cke-2026-styczen', 'cke-2026-maj', 'cke-2026-czerwiec', 'cke-2026-grudzien'];

export function isProbny(sheetId: string): boolean {
  return PROBNE_IDS.includes(sheetId);
}

/** Arkusze, z których biorą się zadania do codziennych ćwiczeń. */
export const TRENINGOWE: Sheet[] = SHEETS.filter((s) => !isProbny(s.id));

export function getSheet(id: string): Sheet | undefined {
  return SHEETS.find((s) => s.id === id);
}

/** Czy arkusz jest kompletny (suma punktów zadań = maksimum arkusza). */
export function isComplete(s: Sheet): boolean {
  return s.tasks.reduce((sum, t) => sum + t.points, 0) === s.maxPoints;
}
