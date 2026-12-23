/**
 * Arkusze odłożone na egzaminy próbne: 4 najnowsze, od najstarszego (w tej kolejności idą w planie).
 * Nie trafiają do zadań dziennych, do „nowego zadania” na mapie ani do „co ćwiczyć” w raporcie,
 * żeby uczeń zobaczył je pierwszy raz dopiero na egzaminie próbnym.
 */
export const PROBNE_IDS: readonly string[] = ['cke-2026-styczen', 'cke-2026-maj', 'cke-2026-czerwiec', 'cke-2026-grudzien'];

export function isProbny(sheetId: string): boolean {
  return PROBNE_IDS.includes(sheetId);
}
