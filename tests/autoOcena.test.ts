import { describe, expect, it } from 'vitest';
import { bezOceny, doOceny, doZapisu, ocenWszystkie } from '../src/lib/autoOcena';
import { SHEETS } from '../src/data/sheets';
import type { AnswerMap } from '../src/data/types';
import type { GradeResult } from '../src/lib/aiClient';

const s = SHEETS.find((x) => x.id === 'cke-2026-maj')!;
const open = s.tasks.filter((t) => t.kind === 'open').map((t) => t.number);

const wynik = (points: number): GradeResult => ({
  points,
  maxPoints: 2,
  transcription: 'x = 38',
  criteria: [{ description: 'Poprawny wynik', met: true, comment: '' }],
  feedback: 'Dobrze',
  unreadable: false,
  provider: 'test',
  demo: false,
});

describe('doOceny / bezOceny', () => {
  it('bierze tylko otwarte z tekstem i bez punktów', () => {
    const [a, b, c] = open;
    const ans: AnswerMap = { 1: 'A', [a]: { text: 'x = 38' }, [b]: { text: '  ' }, [c]: { text: '...', awarded: 1 } };
    expect(doOceny(s, ans)).toEqual([a]);
  });
  it('bezOceny: wszystkie otwarte bez punktów, także puste', () => {
    const [a, , c] = open;
    const ans: AnswerMap = { [a]: { text: 'x' }, [c]: { awarded: 0 } };
    expect(bezOceny(s, ans)).toEqual(open.filter((n) => n !== c));
  });
});

describe('ocenWszystkie', () => {
  it('błąd jednego zadania nie zatrzymuje reszty', async () => {
    const got: Record<number, boolean> = {};
    await ocenWszystkie(
      [1, 2, 3, 4],
      async (n) => {
        if (n === 2) throw new Error('offline');
        return wynik(1);
      },
      (n, w) => {
        got[n] = w.ok;
      },
    );
    expect(got).toEqual({ 1: true, 2: false, 3: true, 4: true });
  });

  it('nie przekracza limitu równoległości', async () => {
    let active = 0;
    let max = 0;
    await ocenWszystkie(
      [1, 2, 3, 4, 5, 6, 7],
      async () => {
        active++;
        max = Math.max(max, active);
        await new Promise((r) => setTimeout(r, 5));
        active--;
        return wynik(1);
      },
      () => undefined,
      3,
    );
    expect(max).toBe(3);
  });

  it('pusta lista nic nie robi', async () => {
    let calls = 0;
    await ocenWszystkie([], async () => (calls++, wynik(0)), () => undefined);
    expect(calls).toBe(0);
  });
});

describe('doZapisu', () => {
  it('zapisuje odczyt, kryteria i komentarz, bez punktów', () => {
    expect(doZapisu(wynik(2))).toEqual({
      transcription: 'x = 38',
      criteria: [{ description: 'Poprawny wynik', met: true, comment: '' }],
      feedback: 'Dobrze',
      provider: 'test',
    });
  });
});

describe('gotoweDoWyniku / maOtwarte (B-06)', () => {
  it('wynik dopiero, gdy każde otwarte ma punkty, także 0 za „Nie mam rozwiązania”', async () => {
    const { gotoweDoWyniku, maOtwarte } = await import('../src/lib/autoOcena');
    expect(maOtwarte(s)).toBe(true);
    const czesc: AnswerMap = Object.fromEntries(open.slice(1).map((n) => [n, { awarded: 1, source: 'ai' }]));
    expect(gotoweDoWyniku(s, czesc)).toBe(false);
    const wszystko: AnswerMap = { ...czesc, [open[0]]: { awarded: 0, source: 'brak' } };
    expect(gotoweDoWyniku(s, wszystko)).toBe(true);
  });
  it('arkusz bez otwartych nie ma ekranu ocen', async () => {
    const { maOtwarte } = await import('../src/lib/autoOcena');
    expect(maOtwarte({ ...s, tasks: s.tasks.filter((t) => t.kind !== 'open') })).toBe(false);
  });
});
