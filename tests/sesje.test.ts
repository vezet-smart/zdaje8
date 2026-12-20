import { describe, expect, it } from 'vitest';
import { buildSessions, daySummary, mergeActivity } from '../src/lib/sesje';
import type { Zdarzenie } from '../src/lib/store';

const at = (hhmm: string, day = '2026-12-22') => new Date(`${day}T${hhmm}:00`).toISOString();
const widok = (from: string, to: string, day?: string): Zdarzenie => ({ k: 'widok', at: at(from, day), until: at(to, day) });
const odp = (t: string, key: string, score = 1, day?: string): Zdarzenie => ({ k: 'odp', at: at(t, day), key, score });

describe('sesje nauki', () => {
  it('20 minut z otwartą aplikacją bez odpowiedzi to pusta sesja z 0 min aktywnie', () => {
    const [s, ...rest] = buildSessions([widok('18:00', '18:20')]);
    expect(rest).toHaveLength(0);
    expect(s.empty).toBe(true);
    expect(s.openMin).toBe(20);
    expect(s.activeMin).toBe(0);
    expect(s.tasks).toBe(0);
  });

  it('czas aktywny: odstępy między odpowiedziami, każdy najwyżej 5 min', () => {
    const [s] = buildSessions([
      widok('18:00', '18:30'),
      odp('18:02', 'a#1'),
      odp('18:05', 'a#2', 0),
      odp('18:17', 'a#3'), // 12 min przerwy → liczy się 5
    ]);
    expect(s.activeMin).toBe(2 + 3 + 5);
    expect(s.openMin).toBe(30);
    expect(s.tasks).toBe(3);
    expect(s.correct).toBe(2);
    expect(s.empty).toBe(false);
  });

  it('to samo zadanie dwa razy liczy się raz, z ostatnim wynikiem', () => {
    const [s] = buildSessions([odp('18:00', 'a#1', 0), odp('18:02', 'a#1', 1)]);
    expect(s.tasks).toBe(1);
    expect(s.correct).toBe(1);
    expect(s.keys).toEqual(['a#1']);
  });

  it('przerwa dłuższa niż 15 min dzieli sesje', () => {
    const ss = buildSessions([odp('18:00', 'a#1'), odp('18:10', 'a#2'), odp('18:40', 'a#3')]);
    expect(ss).toHaveLength(2);
    expect(ss.map((s) => s.tasks)).toEqual([2, 1]);
  });

  it('arkusz liczy się czasem pod zegarem i łączy z wcześniejszym otwarciem aplikacji', () => {
    const ss = buildSessions([
      widok('16:00', '16:02'),
      { k: 'arkusz', at: at('17:40'), sheetId: 'cke-2025-maj', total: 21, max: 30, spentSec: 98 * 60 },
    ]);
    expect(ss).toHaveLength(1);
    expect(ss[0].activeMin).toBe(98);
    expect(ss[0].sheets).toEqual([{ sheetId: 'cke-2025-maj', total: 21, max: 30, spentMin: 98 }]);
    expect(ss[0].empty).toBe(false);
  });

  it('minuty na dzień: z sesji, a stary licznik tylko dla dni bez aktywności', () => {
    const ss = buildSessions([odp('18:00', 'a#1'), odp('18:04', 'a#2'), widok('10:00', '10:20', '2026-12-23')]);
    const m = mergeActivity({ '2026-12-01': 25, '2026-12-22': 40 }, ss);
    expect(m).toEqual({ '2026-12-01': 25, '2026-12-22': 4 });
  });

  it('podsumowanie dnia dla ucznia', () => {
    const ev = [odp('18:00', 'a#1'), odp('18:02', 'a#2', 0), odp('09:00', 'a#3', 1, '2026-12-21')];
    expect(daySummary(ev, '2026-12-22')).toEqual({ tasks: 2, correct: 1 });
  });
});
