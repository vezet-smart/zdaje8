import type { AnswerMap, Sheet } from '../data/types';
import { scoreSheet } from './grading';
import type { Attempt } from './store';

export function buildAttempt(sheet: Sheet, answers: AnswerMap, timeSpentSec: number, onPaper: boolean): Attempt {
  const res = scoreSheet(sheet, answers);
  const perTask: Attempt['perTask'] = {};
  const perDzial: Attempt['perDzial'] = {};
  const perType: Attempt['perType'] = { zamkniete: [0, 0], otwarteKrotkie: [0, 0], otwarteDlugie: [0, 0] };
  for (const t of sheet.tasks) {
    const r = res.perTask.find((x) => x.number === t.number)!;
    perTask[t.number] = [r.got, r.max];
    for (const d of t.dzialy) {
      const cur = perDzial[d] ?? [0, 0];
      perDzial[d] = [cur[0] + r.got, cur[1] + r.max];
    }
    const key = t.kind !== 'open' ? 'zamkniete' : t.points >= 3 ? 'otwarteDlugie' : 'otwarteKrotkie';
    perType[key] = [perType[key][0] + r.got, perType[key][1] + r.max];
  }
  return {
    id: `${sheet.id}-${Date.now()}`,
    sheetId: sheet.id,
    sheetName: sheet.name,
    finishedAt: new Date().toISOString(),
    total: res.total,
    max: res.max,
    perTask,
    perDzial,
    perType,
    timeSpentSec,
    onPaper,
    answers,
  };
}
