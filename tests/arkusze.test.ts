import { describe, expect, it } from 'vitest';
import { SHEETS, isComplete } from '../src/data/sheets';
import maj2025 from '../src/data/arkusze/cke-2025-maj';

// Sprawdzenie spójności danych: błąd w kluczu odpowiedzi to najgorszy możliwy błąd w tej aplikacji.
const all = [...SHEETS, maj2025];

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
