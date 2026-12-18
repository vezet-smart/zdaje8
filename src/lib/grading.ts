import type { AnswerMap, ClosedAnswer, OpenAnswer, Sheet, Task } from '../data/types';

/** Punkty za zadanie zamknięte. Zgodnie z CKE: 1 pkt tylko za komplet poprawnych wyborów. */
export function scoreClosed(task: Task, answer: ClosedAnswer): number {
  if (answer === undefined) return 0;
  switch (task.kind) {
    case 'choice':
      return answer === task.answer ? task.points : 0;
    case 'truefalse': {
      if (!Array.isArray(answer)) return 0;
      return task.statements.every((s, i) => answer[i] === s.answer) ? task.points : 0;
    }
    case 'pair': {
      if (!Array.isArray(answer)) return 0;
      return task.pairs.every((p, i) => answer[i] === p.answer) ? task.points : 0;
    }
    default:
      return 0;
  }
}

export function isAnswered(task: Task, answer: AnswerMap[number]): boolean {
  if (answer === undefined) return false;
  if (task.kind === 'open') {
    const a = answer as OpenAnswer;
    return Boolean(a.text?.trim()) || a.awarded !== undefined;
  }
  if (task.kind === 'choice') return typeof answer === 'string';
  const arr = answer as string[];
  const need = task.kind === 'truefalse' ? task.statements.length : task.pairs.length;
  return Array.isArray(arr) && arr.filter(Boolean).length === need;
}

export interface SheetResult {
  total: number;
  max: number;
  percent: number;
  perTask: { number: number; got: number; max: number; pending: boolean }[];
  /** Zadania otwarte, które czekają na ocenę (AI lub rodzic). */
  pendingOpen: number[];
}

export function scoreSheet(sheet: Sheet, answers: AnswerMap): SheetResult {
  const perTask = sheet.tasks.map((t) => {
    const a = answers[t.number];
    if (t.kind === 'open') {
      const oa = a as OpenAnswer | undefined;
      const pending = Boolean(oa?.text?.trim()) && oa?.awarded === undefined;
      return { number: t.number, got: oa?.awarded ?? 0, max: t.points, pending };
    }
    return { number: t.number, got: scoreClosed(t, a as ClosedAnswer), max: t.points, pending: false };
  });
  const total = perTask.reduce((s, x) => s + x.got, 0);
  const max = sheet.maxPoints;
  return {
    total,
    max,
    percent: Math.round((total / max) * 100),
    perTask,
    pendingOpen: perTask.filter((x) => x.pending).map((x) => x.number),
  };
}

/**
 * Kratki „19/30”: pewne = zdobyte; blisko = punkty z zadań, gdzie uczeń zdobył część punktów
 * albo zadań zamkniętych z działów, które idą mu dobrze (heurystyka do dopracowania z danymi);
 * brakuje = reszta.
 */
export function pointsSplit(result: SheetResult): { sure: number; near: number; missing: number } {
  const sure = result.total;
  const near = result.perTask
    .filter((x) => x.got > 0 && x.got < x.max)
    .reduce((s, x) => s + (x.max - x.got), 0);
  const nearClamped = Math.min(near, result.max - sure);
  return { sure, near: nearClamped, missing: result.max - sure - nearClamped };
}

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}
