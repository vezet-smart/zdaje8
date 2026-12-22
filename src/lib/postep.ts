// Ratowanie postępu arkusza przy starcie sesji (B-24).
// Start sesji czyści przeglądarkę i ściąga dane z Firestore. Jeśli ostatni zapis nie dotarł do chmury
// (słaby zasięg, zamknięta karta), nowsze odpowiedzi są tylko w tej przeglądarce i nie mogą zniknąć.
import type { Attempt, SheetProgress } from './store';

const PREFIX = 'zdaje8:progress:';

/** Czy lokalny postęp ma zastąpić ten z chmury (`null`: w chmurze go nie ma). */
export function lokalnyWygrywa(
  lokalny: SheetProgress,
  zdalny: SheetProgress | null,
  podejscia: Pick<Attempt, 'sheetId' | 'finishedAt'>[],
): boolean {
  if (zdalny) return lokalny.updatedAt > zdalny.updatedAt;
  // Oddany arkusz bez postępu w chmurze został dokończony na innym urządzeniu.
  if (lokalny.oddane) return false;
  return !podejscia.some((a) => a.sheetId === lokalny.sheetId && a.finishedAt > lokalny.updatedAt);
}

/** Postępy arkuszy zapisane w tej przeglądarce. */
export function lokalnePostepy(): SheetProgress[] {
  const out: SheetProgress[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(PREFIX)) continue;
      const p = JSON.parse(localStorage.getItem(k) ?? 'null') as SheetProgress | null;
      if (p?.sheetId && p.updatedAt) out.push(p);
    }
  } catch {
    /* uszkodzony zapis: zostaje wersja z chmury */
  }
  return out;
}
