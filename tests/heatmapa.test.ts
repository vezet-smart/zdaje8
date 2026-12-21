import { describe, expect, it } from 'vitest';
import { ostatnieDni, poziomDla } from '../src/lib/heatmapa';
import { dayKey } from '../src/lib/store';

describe('heatmapa aktywności (B-19)', () => {
  it('progi: 0 = brak, do 15 = 1, do 30 = 2, powyżej 30 = 3', () => {
    expect([0, 1, 14, 15, 16, 30, 31, 90].map(poziomDla)).toEqual([0, 1, 1, 1, 2, 2, 3, 3]);
  });

  it('zwraca 30 dni, najstarszy pierwszy, ostatni to dzisiaj', () => {
    const dzis = new Date('2026-12-21T12:00:00');
    const dni = ostatnieDni({}, dzis);
    expect(dni).toHaveLength(30);
    expect(dni[29].key).toBe(dayKey(dzis));
    expect(dni[0].key).toBe(dayKey(new Date('2026-11-22T12:00:00')));
  });

  it('brak danych daje zero minut, a znane dni dostają poziom', () => {
    const dzis = new Date('2026-12-21T12:00:00');
    const dni = ostatnieDni({ [dayKey(dzis)]: 20, [dayKey(new Date('2026-12-20T12:00:00'))]: 45 }, dzis);
    expect(dni[29]).toMatchObject({ min: 20, poziom: 2 });
    expect(dni[28]).toMatchObject({ min: 45, poziom: 3 });
    expect(dni[0]).toMatchObject({ min: 0, poziom: 0 });
  });

  it('każdy dzień ma czytelną datę do tytułu', () => {
    const dni = ostatnieDni({}, new Date('2026-12-21T12:00:00'));
    expect(dni[29].label).toBe('21.12');
  });
});
