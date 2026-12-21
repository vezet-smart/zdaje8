import { describe, expect, it } from 'vitest';
import { SHEETS, isProbny } from '../src/data/sheets';
import { podobne, ZESTAW_SIZE } from '../src/lib/report';
import { ileZadanWroci, kiedyPowtorki, zestawUrl } from '../src/lib/practice';
import { findTask, keyOf } from '../src/lib/daily';

describe('podobne (Ćwicz teraz)', () => {
  const sheet = SHEETS.find((s) => !isProbny(s.id))!;
  const d = sheet.tasks[0].dzialy[0];
  const out = podobne(SHEETS, sheet.id, d, [sheet.tasks[0].skill ?? '']);
  it('daje zestaw z tego działu, bez pisanego arkusza i próbnych', () => {
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThanOrEqual(ZESTAW_SIZE);
    for (const p of out) {
      expect(p.sheetId).not.toBe(sheet.id);
      expect(isProbny(p.sheetId)).toBe(false);
      expect(findTask(keyOf(p.sheetId, p.number))?.task.dzialy[0]).toBe(d);
    }
  });
  it('miesza arkusze: najwyżej 2 z jednego, gdy są inne', () => {
    const per = new Map<string, number>();
    out.forEach((p) => per.set(p.sheetId, (per.get(p.sheetId) ?? 0) + 1));
    if (per.size > 1) expect(Math.max(...per.values())).toBeLessThanOrEqual(2);
  });
});

describe('kiedyPowtorki', () => {
  it('opisuje najbliższy termin', () => {
    expect(kiedyPowtorki([], '2026-12-21')).toBeUndefined();
    expect(kiedyPowtorki(['2026-12-21'], '2026-12-21')).toBe('już dziś');
    expect(kiedyPowtorki(['2026-12-22'], '2026-12-21')).toBe('od jutra');
    expect(kiedyPowtorki(['2026-12-28', '2026-12-24'], '2026-12-21')).toBe('od czwartku');
    expect(kiedyPowtorki(['2027-01-05'], '2026-12-21')).toBe('od 5.01');
  });
});

describe('zestawUrl', () => {
  it('koduje klucze z #', () => {
    const u = zestawUrl(['a#1', 'b#2']);
    expect(new URLSearchParams(u.split('?')[1]).get('k')).toBe('a#1,b#2');
  });
});

describe('ileZadanWroci', () => {
  it('odmienia', () => {
    expect(ileZadanWroci(1)).toBe('Zadanie z błędem wróci');
    expect(ileZadanWroci(2)).toBe('2 zadania z błędem wrócą');
    expect(ileZadanWroci(7)).toBe('7 zadań z błędem wróci');
    expect(ileZadanWroci(12)).toBe('12 zadań z błędem wróci');
    expect(ileZadanWroci(22)).toBe('22 zadania z błędem wrócą');
  });
});
