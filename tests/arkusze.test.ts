import { describe, expect, it } from 'vitest';
import { SHEETS, isComplete } from '../src/data/sheets';

// Sprawdzenie spójności danych: błąd w kluczu odpowiedzi to najgorszy możliwy błąd w tej aplikacji.
const all = SHEETS;

describe.each(all)('arkusz $id', (sheet) => {
  it('ma unikalne numery i id zadań', () => {
    expect(new Set(sheet.tasks.map((t) => t.number)).size).toBe(sheet.tasks.length);
    expect(new Set(sheet.tasks.map((t) => t.id)).size).toBe(sheet.tasks.length);
  });

  it('każda odpowiedź istnieje wśród opcji', () => {
    for (const t of sheet.tasks) {
      if (t.kind === 'choice') expect(t.options.map((o) => o.label), `zad. ${t.number}`).toContain(t.answer);
      if (t.kind === 'pair') for (const p of t.pairs) expect(p.options.map((o) => o.label), `zad. ${t.number}`).toContain(p.answer);
    }
  });

  it('zadania otwarte mają kryteria od maksimum do 0 i rozwiązanie', () => {
    for (const t of sheet.tasks) {
      if (t.kind !== 'open') continue;
      const pts = t.grading.map((g) => g.points);
      expect(Math.max(...pts), `zad. ${t.number}`).toBe(t.points);
      expect(pts, `zad. ${t.number}`).toContain(0);
      expect(t.solutions.length, `zad. ${t.number}`).toBeGreaterThan(0);
    }
  });

  it('zadania zamknięte mają wyjaśnienie', () => {
    for (const t of sheet.tasks) if (t.kind !== 'open') expect(t.explanation.length, `zad. ${t.number}`).toBeGreaterThan(0);
  });
});

describe('lista arkuszy', () => {
  it('zawiera tylko kompletne arkusze (30 pkt)', () => {
    for (const s of SHEETS) expect(isComplete(s), s.id).toBe(true);
  });
});

// Klucz CKE maj 2026 (wersja X), przepisany z „Zasad oceniania rozwiązań”.
describe('klucz maj 2026', () => {
  const key: Record<number, string> = { 1: 'A', 2: 'B', 3: 'C', 4: 'A', 5: 'D', 6: 'AC', 7: 'B', 8: 'BD', 9: 'D', 10: 'PP', 11: 'C', 12: 'PP', 13: 'D', 14: 'A' };
  const s = SHEETS.find((x) => x.id === 'cke-2026-maj')!;
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
});

describe('klucz styczeń 2026 (próbny)', () => {
  const key: Record<number, string> = { 1: 'FP', 2: 'D', 3: 'A', 4: 'C', 5: 'AD', 6: 'B', 7: 'B', 8: 'D', 9: 'BC', 10: 'C', 11: 'PP', 12: 'C', 13: 'AC', 14: 'B' };
  const s = SHEETS.find((x) => x.id === 'cke-2026-styczen')!;
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
});

describe('klucz czerwiec 2026 (termin dodatkowy)', () => {
  const key: Record<number, string> = { 1: 'A', 2: 'AD', 3: 'C', 4: 'B', 5: 'D', 6: 'C', 7: 'B', 8: 'BD', 9: 'C', 10: 'D', 11: 'FP', 12: 'A', 13: 'PF', 14: 'D' };
  const s = SHEETS.find((x) => x.id === 'cke-2026-czerwiec')!;
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
});

// Klucz CKE maj 2025 (wersja X), przepisany z „Zasad oceniania rozwiązań”.
describe('klucz maj 2025', () => {
  const key: Record<number, string> = { 1: 'BD', 2: 'C', 3: 'B', 4: 'BC', 5: 'A', 6: 'A', 7: 'FF', 8: 'D', 9: 'B', 10: 'D', 11: 'PP', 12: 'FP', 13: 'A', 14: 'C', 15: 'D' };
  const s = SHEETS.find((x) => x.id === 'cke-2025-maj')!;
  it('ma 21 zadań: 15 zamkniętych i 6 otwartych', () => {
    expect(s.tasks).toHaveLength(21);
    expect(s.tasks.filter((t) => t.kind === 'open').map((t) => t.number)).toEqual([16, 17, 18, 19, 20, 21]);
  });
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
  it('wyniki zadań otwartych zgodne z CKE', () => {
    const fin = Object.fromEntries(s.tasks.filter((t) => t.kind === 'open').map((t) => [t.number, t.kind === 'open' ? t.finalAnswer : '']));
    expect(fin[16]).toContain('1/10');
    expect(fin[17]).toContain('42');
    expect(fin[18]).toContain('132°');
    expect(fin[19]).toContain('6');
    expect(fin[20]).toContain('105');
    expect(fin[21]).toContain('132');
  });
});

// Klucz CKE czerwiec 2025 (termin dodatkowy), przepisany z „Zasad oceniania rozwiązań”.
describe('klucz czerwiec 2025', () => {
  const key: Record<number, string> = { 1: 'B', 2: 'C', 3: 'A', 4: 'FP', 5: 'PP', 6: 'BC', 7: 'C', 8: 'C', 9: 'PF', 10: 'A', 11: 'D', 12: 'AD', 13: 'B', 14: 'PF', 15: 'D' };
  const s = SHEETS.find((x) => x.id === 'cke-2025-czerwiec')!;
  it('ma 21 zadań i 30 pkt', () => {
    expect(s.tasks).toHaveLength(21);
    expect(s.tasks.reduce((a, t) => a + t.points, 0)).toBe(30);
  });
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
  it('wyniki zadań otwartych zgodne z CKE', () => {
    const fin = (n: number) => { const t = s.tasks.find((x) => x.number === n)!; return t.kind === 'open' ? t.finalAnswer : ''; };
    expect(fin(16)).toContain('0,96');
    expect(fin(17)).toContain('96 zł');
    expect(fin(18)).toContain('22 min');
    expect(fin(19)).toContain('135');
    expect(fin(20)).toContain('60');
    expect(fin(21)).toContain('24,5');
  });
});

// Klucze CKE starszych arkuszy (wersja X tam, gdzie były wersje), przepisane z „Zasad oceniania”,
// oraz wyniki zadań otwartych (fragment, który musi wystąpić w finalAnswer).
const KEYS: Record<string, { key: string; open: Record<number, string> }> = {
  'cke-2022-maj': { key: 'PP A B A3 A AC C C C B D B D C PP', open: { 16: '3', 17: '90', 18: '10', 19: '6400' } },
  'cke-2022-czerwiec': { key: 'FP AD A D PP C PP B B C A B3 C D AD', open: { 16: '200', 17: '3 czerwone, 4 zielone, 5 niebieskich', 18: '9', 19: '75' } },
  'cke-2023-maj': { key: 'PP D C B AD D BD A B A PF B PP B3 FP', open: { 16: '80', 17: '210', 18: '10', 19: '225' } },
  'cke-2023-czerwiec': { key: 'PP D C BC FP A C B AD A C PP PP C BC', open: { 16: '90', 17: '40', 18: '28', 19: '75' } },
  'cke-2024-maj': { key: 'PP B PF AC A C PP C D D PF A B PP BC', open: { 16: '600', 17: '650', 18: '2472', 19: '2 cm' } },
  'cke-2021-czerwiec': { key: 'C B BD C BD E PP A2 AC C C PP B A PF', open: { 16: '1,2 kg', 17: '24', 18: '57', 19: '120' } },
  'cke-2017-grudzien': { key: 'A AD PP C PP B PF C BD NB C B FP BC D FP', open: { 17: '52', 18: '1 i 1', 19: '216', 20: '7 po 3', 21: '14', 22: '11' } },
  'cke-2018-grudzien': { key: 'D BD PP C FF C B3 BD D FF C FP A AD FF', open: { 16: '0,8', 17: '36', 18: '19', 19: '3 cm', 20: '11', 21: '76 km' } },
  'cke-2019-kwiecien': { key: 'PP C B D BC E PP C B FP B A B C B', open: { 16: '12', 17: '15 minut', 18: 'Nie', 19: '36', 20: '75 m', 21: '4 cm' } },
  'cke-2019-czerwiec': { key: 'C PP B B C FP BD C PP C FP FP FP C B', open: { 16: '48 zł', 17: '15', 18: '110°', 19: '10 normalnych', 20: '42', 21: '12√2' } },
  'cke-2020-marzec': { key: 'FP D B FP A D D PP C C PP BD C PF C', open: { 16: '6 km', 17: '15 zł', 18: '25 cm', 19: '12 km/h', 20: '12', 21: '20%' } },
  'cke-2020-czerwiec': { key: 'AD D C PP C B E B C D PP AD A D A', open: { 16: '90°', 17: '7 możliwości', 18: '16', 19: '462', 20: '652', 21: '100' } },
  'cke-2020-lipiec': { key: 'C D C A PP A C AD AC D B BD PP B FP', open: { 16: 'β = 2α', 17: '4', 18: '576', 19: '9', 20: '502', 21: '5%' } },
  'cke-2021-marzec': { key: 'B PP D A C PF D BC A3 FP PP A PF B C', open: { 16: '1/7', 17: '6 minut', 18: '16', 19: '66' } },
  'cke-2021-maj': { key: 'FP B BC A A3 AD A BC A D BC D B C B', open: { 16: '13/12', 17: '17:56', 18: '3,60', 19: '9,6' } },
  'cke-2024-czerwiec': { key: 'D B FP BD D B2 PP AC PP AC B C A C A', open: { 16: '4/11', 17: '168', 18: '24', 19: '63' } },
};
describe.each(Object.entries(KEYS))('klucz %s', (id, k) => {
  const s = SHEETS.find((x) => x.id === id)!;
  it('arkusz jest na liście i jest kompletny', () => {
    expect(s, id).toBeDefined();
    expect(isComplete(s)).toBe(true);
  });
  it.each(k.key.split(' ').map((a, i) => [i + 1, a] as const))('zadanie %s = %s', (n, a) => {
    const t = s.tasks.find((x) => x.number === n)!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(a);
  });
  it('wyniki zadań otwartych', () => {
    for (const [n, frag] of Object.entries(k.open)) {
      const t = s.tasks.find((x) => x.number === Number(n))!;
      expect(t.kind === 'open' ? t.finalAnswer : '', `zad. ${n}`).toContain(frag);
    }
  });
});

import { KATALOG, katalogWgLat } from '../src/data/katalog';
describe('katalog arkuszy', () => {
  it('każdy arkusz z SHEETS jest w katalogu', () => {
    for (const s of SHEETS) expect(KATALOG.map((k) => k.id), s.id).toContain(s.id);
  });
  it('id w katalogu są unikalne, lata idą od najnowszego', () => {
    expect(new Set(KATALOG.map((k) => k.id)).size).toBe(KATALOG.length);
    const lata = katalogWgLat().map((g) => g.rok);
    expect(lata).toEqual([...lata].sort((a, b) => b - a));
  });
});

// Klucz grudzień 2026 (próbny, 21 zadań): rozwiązany samodzielnie. Do porównania z zasadami oceniania CKE OMAP-100-2612.
describe('klucz grudzień 2026 (próbny)', () => {
  const key: Record<number, string> = { 1: 'FF', 2: 'B', 3: 'B', 4: 'D', 5: 'A', 6: 'AC', 7: 'C', 8: 'C', 9: 'FP', 10: 'B', 11: 'C', 12: 'A', 13: 'BC', 14: 'C', 15: 'AD' };
  const s = SHEETS.find((x) => x.id === 'cke-2026-grudzien')!;
  it('ma 21 zadań: 15 zamkniętych i 6 otwartych', () => {
    expect(s.tasks.length).toBe(21);
    expect(s.tasks.filter((t) => t.kind === 'open').map((t) => t.number)).toEqual([16, 17, 18, 19, 20, 21]);
  });
  it.each(Object.entries(key))('zadanie %s = %s', (n, k) => {
    const t = s.tasks.find((x) => x.number === Number(n))!;
    const got = t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer).join('') : t.kind === 'truefalse' ? t.statements.map((x) => x.answer).join('') : '';
    expect(got).toBe(k);
  });
});
