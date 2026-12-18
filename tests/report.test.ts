import { describe, expect, it } from 'vitest';
import { buildReport } from '../src/lib/report';
import { SHEETS, getSheet } from '../src/data/sheets';

const s = getSheet('cke-2026-maj')!;

describe('buildReport', () => {
  it('rozpoznaje pułapkę dopasowaną do wybranej odpowiedzi', () => {
    const r = buildReport(s, { 1: 'D', 13: 'C', 2: 'A' }, SHEETS);
    const i1 = r.issues.find((i) => i.task.number === 1)!;
    expect(i1.kind).toBe('pulapka');
    expect(i1.detail).toContain('procent');
    expect(r.issues.find((i) => i.task.number === 13)!.kind).toBe('pulapka');
    expect(r.issues.find((i) => i.task.number === 2)!.detail).toContain('dzielnik');
  });
  it('dla zadania otwartego podaje, czego brakło do kolejnego punktu', () => {
    const r = buildReport(s, { 15: { text: '...', awarded: 1, source: 'rodzic' } }, SHEETS);
    const i = r.issues.find((x) => x.task.number === 15)!;
    expect(i.kind).toBe('otwarte-czesc');
    expect(i.detail).toMatch(/pełne rozwiązanie.*57/);
  });
  it('wykrywa puste ostatnie zadania i podpowiada podobne z innych arkuszy', () => {
    const r = buildReport(s, {}, SHEETS);
    expect(r.unansweredTail).toBe(true);
    expect(r.focus.length).toBeGreaterThan(0);
    expect(r.focus[0].practice.every((p) => p.sheetId !== s.id)).toBe(true);
  });
  it('komplet punktów nie daje błędów', () => {
    const a: Record<number, unknown> = {};
    for (const t of s.tasks) {
      if (t.kind === 'choice') a[t.number] = t.answer;
      else if (t.kind === 'pair') a[t.number] = t.pairs.map((p) => p.answer);
      else if (t.kind === 'truefalse') a[t.number] = t.statements.map((x) => x.answer);
      else a[t.number] = { text: 'ok', awarded: t.points, source: 'rodzic' };
    }
    const r = buildReport(s, a as never, SHEETS);
    expect(r.issues).toHaveLength(0);
  });
});

import { WRONG_WHY } from '../src/data/bledy';
describe('opisy błędów', () => {
  it('każda zła odpowiedź w każdym zadaniu zamkniętym ma opis', () => {
    const missing: string[] = [];
    for (const sh of SHEETS) for (const t of sh.tasks) {
      const w = WRONG_WHY[t.id] ?? {};
      if (t.kind === 'choice') t.options.filter((o) => o.label !== t.answer).forEach((o) => { if (!w[o.label]) missing.push(`${t.id} ${o.label}`); });
      if (t.kind === 'pair') t.pairs.forEach((p) => p.options.filter((o) => o.label !== p.answer).forEach((o) => { if (!w[o.label]) missing.push(`${t.id} ${o.label}`); }));
      if (t.kind === 'truefalse') t.statements.forEach((_, i) => { if (!w[String(i + 1)]) missing.push(`${t.id} zdanie ${i + 1}`); });
    }
    expect(missing).toEqual([]);
  });
  it('raport podaje opis dla zdania P/F', () => {
    const r = buildReport(s, { 10: ['P', 'F'] }, SHEETS);
    expect(r.issues.find((i) => i.task.number === 10)!.detail).toContain('Pole');
  });
});
