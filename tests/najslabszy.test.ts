import { describe, expect, it } from 'vitest';
import { getSheet } from '../src/data/sheets';
import { keyOf, record, type TaskLog } from '../src/lib/daily';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { opisWynikow } from '../src/lib/wynikiOpis';
import type { Attempt } from '../src/lib/store';

/** Podejście z zerami w podanych działach i kompletem w reszcie. */
const arkusz = (id: string, date: string, dzialy: string[] = []): Attempt => {
  const sheet = getSheet(id)!;
  return {
    id: id + date, sheetId: id, sheetName: sheet.name, finishedAt: `${date}T10:00:00.000Z`, total: 20, max: 30, perDzial: {},
    perTask: Object.fromEntries(sheet.tasks.map((t) => [t.number, [dzialy.includes(t.dzialy[0]) ? 0 : t.points, t.points]])),
  } as unknown as Attempt;
};

describe('najslabszyDzial', () => {
  it('bez wyników albo bez strat nie wskazuje działu', () => {
    expect(najslabszyDzial([], {})).toBeUndefined();
    expect(najslabszyDzial([arkusz('cke-2026-maj', '2026-12-01')], {})).toBeUndefined();
  });
  it('sumuje straty z 3 ostatnich arkuszy, starsze pomija', () => {
    const w = [
      arkusz('cke-2025-czerwiec', '2026-10-01', ['figury-plaskie']),
      arkusz('cke-2026-styczen', '2026-11-01', ['bryly']),
      arkusz('cke-2026-maj', '2026-11-10', ['bryly']),
      arkusz('cke-2026-czerwiec', '2026-11-20', ['bryly']),
    ];
    expect(najslabszyDzial(w, {})).toMatchObject({ dzial: 'bryly', arkusze: 3 });
  });
  it('pomija dział opanowany w ćwiczeniach', () => {
    const w = [arkusz('cke-2026-maj', '2026-12-01', ['figury-plaskie'])];
    expect(najslabszyDzial(w, {})?.dzial).toBe('figury-plaskie');
    let log: TaskLog = {};
    for (const id of ['cke-2025-czerwiec', 'cke-2025-maj']) {
      for (const t of getSheet(id)!.tasks.filter((x) => x.dzialy[0] === 'figury-plaskie')) log = record(log, keyOf(id, t.number), 1, '2026-12-10');
    }
    expect(najslabszyDzial(w, log)).toBeUndefined();
  });
});

describe('opisWynikow', () => {
  const w = (total: number, date: string, max = 30) => ({ id: date, total, max, finishedAt: `${date}T10:00:00.000Z` }) as Attempt;
  it('„rosną” tylko, gdy żaden wynik po drodze nie spadł', () => {
    expect(opisWynikow([w(12, '2026-12-20'), w(6, '2026-11-28'), w(9, '2026-12-10')])!.tytul).toBe('Wyniki rosną: +6 pkt');
    expect(opisWynikow([w(6, '2026-11-01'), w(15, '2026-11-10'), w(12, '2026-11-20')])!.tytul).toBe('Ostatni wynik: +6 pkt od 1 lis');
    expect(opisWynikow([w(15, '2026-11-01'), w(12, '2026-11-20')])!.tytul).toBe('Ostatni wynik: −3 pkt od 1 lis');
  });
  it('arkusze 25 i 30 pkt porównuje w procentach', () => {
    const o = opisWynikow([w(15, '2026-11-01', 25), w(21, '2026-11-20', 30)])!;
    expect(o.tytul).toBe('Wyniki rosną: +10 pkt proc.');
    expect(o.slupki.map((x) => x.label)).toEqual(['60%', '70%']);
  });
  it('jeden wynik i brak wyników', () => {
    expect(opisWynikow([])).toBeUndefined();
    expect(opisWynikow([w(12, '2026-12-20')])!.tytul).toBe('Pierwszy wynik: 12 z 30 pkt');
  });
});
