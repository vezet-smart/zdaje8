import { describe, expect, it } from 'vitest';
import { buildTrend, daysLeftLabel, shortDate } from '../src/lib/trend';
import type { Attempt } from '../src/lib/store';

const att = (id: string, finishedAt: string, total: number, max = 30): Attempt => ({
  id, sheetId: id, sheetName: id, finishedAt, total, max,
  perTask: {}, perDzial: {}, perType: { zamkniete: [0, 0], otwarteKrotkie: [0, 0], otwarteDlugie: [0, 0] },
  timeSpentSec: 0, onPaper: false,
});
const EXAM = '2027-05-11';
const NOW = new Date('2026-12-20T12:00:00');

describe('wykres wyników na osi czasu', () => {
  it('oś zaczyna się w dniu pierwszego arkusza i kończy w dniu egzaminu', () => {
    const tr = buildTrend([att('c', '2026-12-19T10:00:00', 28), att('a', '2026-12-01T10:00:00', 21)], EXAM, NOW);
    expect(tr.points.map((p) => p.id)).toEqual(['a', 'c']);
    expect(tr.points[0].t).toBe(0);
    expect(tr.exam).toBe(1);
    expect(tr.points[1].t).toBeGreaterThan(0.1);
    expect(tr.points[1].t).toBeLessThan(0.15);
    expect(tr.points[0].pct).toBeCloseTo(0.7);
  });

  it('liczy dni do egzaminu i pokazuje „dziś”', () => {
    const tr = buildTrend([att('a', '2026-12-01T10:00:00', 21)], EXAM, NOW);
    expect(tr.daysLeft).toBe(142);
    expect(tr.today).toBeGreaterThan(0);
    expect(daysLeftLabel(142)).toBe('za 142 dni');
    expect(daysLeftLabel(1)).toBe('jutro');
    expect(daysLeftLabel(0)).toBe('dziś');
  });

  it('arkusze z jednego dnia są osobnymi punktami, rozsuniętymi symetrycznie', () => {
    const tr = buildTrend([
      att('a', '2026-12-12T09:00:00', 18),
      att('b', '2026-12-12T13:00:00', 20),
      att('c', '2026-12-12T17:00:00', 22),
    ], EXAM, NOW);
    expect(tr.points).toHaveLength(3);
    expect(new Set(tr.points.map((p) => p.t)).size).toBe(1);
    expect(tr.points.map((p) => p.shift)).toEqual([-1, 0, 1]);
  });

  it('bez arkuszy oś biegnie od dziś do egzaminu', () => {
    const tr = buildTrend([], EXAM, NOW);
    expect(tr.points).toHaveLength(0);
    expect(tr.today).toBe(0);
    expect(tr.exam).toBe(1);
    expect(tr.months.map((m) => m.label)).toEqual(['gru', 'sty', 'lut', 'mar', 'kwi', 'maj']);
  });

  it('po egzaminie odliczanie znika, a oś obejmuje późniejsze arkusze', () => {
    const tr = buildTrend([att('a', '2027-05-01T10:00:00', 25), att('b', '2027-05-20T10:00:00', 27)], EXAM, new Date('2027-05-21T12:00:00'));
    expect(tr.daysLeft).toBeNull();
    expect(tr.exam).toBeLessThan(1);
    expect(tr.points[1].t).toBe(1);
  });

  it('krótka data po polsku', () => {
    expect(shortDate('2026-12-15')).toBe('wt 15.12');
  });
});
