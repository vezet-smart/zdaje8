import { describe, expect, it } from 'vitest';
import { scoreClosed, scoreSheet, pointsSplit } from '../src/lib/grading';
import { SHEETS } from '../src/data/sheets';
import type { AnswerMap } from '../src/data/types';

const s = SHEETS.find((x) => x.id === 'cke-2026-maj')!; // testy pisane pod maj 2026
const t = (n: number) => s.tasks.find((x) => x.number === n)!;

describe('scoreClosed', () => {
  it('wybór: tylko poprawna litera', () => {
    expect(scoreClosed(t(1), 'A')).toBe(1);
    expect(scoreClosed(t(1), 'B')).toBe(0);
    expect(scoreClosed(t(1), undefined)).toBe(0);
  });
  it('P/F i pary: punkt tylko za komplet', () => {
    expect(scoreClosed(t(10), ['P', 'P'])).toBe(1);
    expect(scoreClosed(t(10), ['P', 'F'])).toBe(0);
    expect(scoreClosed(t(6), ['A', 'C'])).toBe(1);
    expect(scoreClosed(t(6), ['A'])).toBe(0);
  });
});

describe('scoreSheet', () => {
  it('liczy otwarte dopiero po przyznaniu punktów', () => {
    const a: AnswerMap = { 1: 'A', 15: { text: 'x = 38' }, 17: { text: '...', awarded: 2 } };
    const r = scoreSheet(s, a);
    expect(r.total).toBe(3);
    expect(r.pendingOpen).toEqual([15]);
    expect(pointsSplit(r)).toEqual({ sure: 3, near: 1, missing: 26 });
  });
});
