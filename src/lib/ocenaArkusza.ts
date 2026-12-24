// Zapis ocen zadań otwartych w oddanym arkuszu, niezależnie od tego, czy ekran ocen jest jeszcze otwarty.
import type { AnswerMap, OpenAnswer, Sheet } from '../data/types';
import { buildAttempt } from './attempt';
import { store } from './store';

const ZDARZENIE = 'zdaje8-ocena';

/** Przelicza zapisane podejście. Czas, sposób rozwiązywania i chwila oddania zostają z oddania, a nie z chwili oceny. */
export function przeliczPodejscie(sheet: Sheet, answers: AnswerMap, id: string) {
  const stare = store.getAttempts().find((a) => a.id === id);
  if (!stare) return undefined;
  const nowe = { ...buildAttempt(sheet, answers, stare.timeSpentSec, stare.onPaper), id, finishedAt: stare.finishedAt, ...(stare.widziane && { widziane: stare.widziane }) };
  store.updateAttempt(nowe);
  return nowe;
}

/**
 * Ocena przyszła, gdy ucznia mogło już nie być na ekranie ocen („Dokończę później”). Bez tego zapisu przepadałaby
 * razem ze zdjęciem. Zadanie, które ma już punkty, zostaje bez zmian.
 */
export function zapiszOcene(sheet: Sheet, attemptId: string, n: number, a: OpenAnswer) {
  const p = store.getProgress(sheet.id);
  if (a.awarded === undefined || !p?.oddane || p.attemptId !== attemptId) return;
  const bylo = p.answers[n] as OpenAnswer | undefined;
  if (bylo?.awarded !== undefined) return;
  const answers = { ...p.answers, [n]: { ...bylo, ...a } };
  store.saveProgress({ ...p, answers });
  przeliczPodejscie(sheet, answers, attemptId);
  window.dispatchEvent(new Event(ZDARZENIE));
}

/** Oceny zapisane w tle, których nie ma jeszcze na ekranie. */
export function dolaczOceny(sheetId: string, attemptId: string, naEkranie: AnswerMap): AnswerMap {
  const p = store.getProgress(sheetId);
  if (!p?.oddane || p.attemptId !== attemptId) return naEkranie;
  const nowe = Object.entries(p.answers).filter(([n, a]) => (a as OpenAnswer)?.source === 'ai' && (naEkranie[Number(n)] as OpenAnswer | undefined)?.awarded === undefined);
  return nowe.length ? { ...naEkranie, ...Object.fromEntries(nowe) } : naEkranie;
}

export function sluchajOcen(f: () => void): () => void {
  window.addEventListener(ZDARZENIE, f);
  return () => window.removeEventListener(ZDARZENIE, f);
}
