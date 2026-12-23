// Automatyczna ocena wpisanych rozwiązań zadań otwartych zaraz po oddaniu arkusza (B-05).
import type { AnswerMap, OpenAnswer, SavedGrade, Sheet } from '../data/types';
import type { GradeResult } from './aiClient';
import { scoreSheet } from './grading';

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
  return { transcription: r.transcription, criteria: r.criteria, feedback: r.feedback, provider: r.provider, ...(r.niepewna ? { niepewna: true } : {}) };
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

export type StatusOceny = 'ocenione' | 'czeka' | 'brak' | 'blad';

export const STATUS_OCENY: Record<StatusOceny, string> = {
  ocenione: 'Ocenione',
  czeka: 'Oczekuje na ocenę',
  brak: 'Brak odpowiedzi',
  blad: 'Błąd techniczny oceny',
};

/** `blad`: ostatnia próba oceny skończyła się awarią (brak sieci, błąd serwera), a nie błędem ucznia. */
export function statusOceny(a: OpenAnswer | undefined, blad = false): StatusOceny {
  if (a?.awarded !== undefined) return a.source === 'brak' ? 'brak' : 'ocenione';
  return blad ? 'blad' : 'czeka';
}

export interface WynikCzesciowy {
  /** Punkty z zadań, które mają już wynik: zamknięte, ocenione i oddane jako puste. */
  total: number;
  max: number;
  zamkniete: [number, number];
  otwarte: [number, number];
  /** Zadania otwarte bez wyniku. Nie są błędne, więc nie wchodzą do `max`. */
  czeka: number[];
}

export function wynikCzesciowy(sheet: Sheet, answers: AnswerMap): WynikCzesciowy {
  const { perTask } = scoreSheet(sheet, answers);
  const czeka = bezOceny(sheet, answers);
  const suma = (otwarte: boolean): [number, number] =>
    sheet.tasks.reduce<[number, number]>(([g, m], t, i) =>
      (t.kind === 'open') === otwarte && !czeka.includes(t.number) ? [g + perTask[i].got, m + t.points] : [g, m], [0, 0]);
  const zamkniete = suma(false), otwarte = suma(true);
  return { total: zamkniete[0] + otwarte[0], max: zamkniete[1] + otwarte[1], zamkniete, otwarte, czeka };
}

/** Czy arkusz ma zadania otwarte (bez nich po oddaniu od razu idzie wynik). */
export function maOtwarte(sheet: Sheet): boolean {
  return sheet.tasks.some((t) => t.kind === 'open');
}
