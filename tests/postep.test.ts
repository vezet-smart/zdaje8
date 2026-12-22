import { describe, expect, it } from 'vitest';
import { lokalnyWygrywa } from '../src/lib/postep';
import type { SheetProgress } from '../src/lib/store';

const p = (updatedAt: string, oddane?: boolean): SheetProgress => ({
  sheetId: 'a', answers: { 1: 'A' }, secondsLeft: 100, startedAt: '2026-12-22T10:00:00.000Z', updatedAt, oddane,
});
const T1 = '2026-12-22T11:00:00.000Z';
const T2 = '2026-12-22T11:05:00.000Z';

describe('lokalnyWygrywa', () => {
  it('nowszy zapis wygrywa', () => {
    expect(lokalnyWygrywa(p(T2), p(T1), [])).toBe(true);
    expect(lokalnyWygrywa(p(T1), p(T2), [])).toBe(false);
    expect(lokalnyWygrywa(p(T1), p(T1), [])).toBe(false);
  });
  it('postęp, który nie dotarł do chmury, zostaje', () => {
    expect(lokalnyWygrywa(p(T1), null, [])).toBe(true);
    expect(lokalnyWygrywa(p(T2), null, [{ sheetId: 'a', finishedAt: T1 }])).toBe(true);
  });
  it('arkusz dokończony na innym urządzeniu nie wraca jako rozpoczęty', () => {
    expect(lokalnyWygrywa(p(T1), null, [{ sheetId: 'a', finishedAt: T2 }])).toBe(false);
    expect(lokalnyWygrywa(p(T1, true), null, [])).toBe(false);
  });
});
