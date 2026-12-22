// Automatyczna ocena wpisanych rozwiązań zadań otwartych zaraz po oddaniu arkusza (B-05).
import type { AnswerMap, OpenAnswer, SavedGrade, Sheet } from '../data/types';
import type { GradeResult } from './aiClient';

/** Zadania otwarte z wpisanym rozwiązaniem, które nie mają jeszcze punktów. */
export function doOceny(sheet: Sheet, answers: AnswerMap): number[] {
  return sheet.tasks
    .filter((t) => {
      if (t.kind !== 'open') return false;
      const a = answers[t.number] as OpenAnswer | undefined;
      return Boolean(a?.text?.trim()) && a?.awarded === undefined;
    })
    .map((t) => t.number);
}

/** Zadania otwarte bez punktów (np. rozwiązane na kartce, bez zdjęcia). */
export function bezOceny(sheet: Sheet, answers: AnswerMap): number[] {
  return sheet.tasks
    .filter((t) => t.kind === 'open' && (answers[t.number] as OpenAnswer | undefined)?.awarded === undefined)
    .map((t) => t.number);
}

/** Wynik AI w postaci do zapisu w odpowiedzi. */
export function doZapisu(r: GradeResult): SavedGrade {
  return { transcription: r.transcription, criteria: r.criteria, feedback: r.feedback, provider: r.provider };
}

export type WynikZadania = { ok: true; result: GradeResult } | { ok: false; error: unknown };

/**
 * Ocenia zadania po `limit` naraz. Błąd jednego zadania nie zatrzymuje reszty.
 * `onDone` dostaje wynik każdego zadania zaraz po jego ocenie.
 */
export async function ocenWszystkie(
  numbers: number[],
  grade: (n: number) => Promise<GradeResult>,
  onDone: (n: number, w: WynikZadania) => void,
  limit = 3,
): Promise<void> {
  const queue = [...numbers];
  const worker = async () => {
    for (let n = queue.shift(); n !== undefined; n = queue.shift()) {
      try {
        onDone(n, { ok: true, result: await grade(n) });
      } catch (error) {
        onDone(n, { ok: false, error });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, queue.length) }, worker));
}

/** Wynik można pokazać, gdy każde zadanie otwarte ma punkty (z AI, wpisane w trybie testowym albo 0 za „Nie mam rozwiązania”). */
export function gotoweDoWyniku(sheet: Sheet, answers: AnswerMap): boolean {
  return bezOceny(sheet, answers).length === 0;
}

/** Czy arkusz ma zadania otwarte (bez nich po oddaniu od razu idzie wynik). */
export function maOtwarte(sheet: Sheet): boolean {
  return sheet.tasks.some((t) => t.kind === 'open');
}
