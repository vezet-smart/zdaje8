import { describe, expect, it } from 'vitest';
import { SHEETS } from '../src/data/sheets';
import type { Dzial } from '../src/data/types';
import { allTasks } from '../src/lib/daily';
import { buildRaport, OKNO_MS, PROG_ODPOWIEDZI } from '../src/lib/raportDzialow';
import type { Attempt, Zdarzenie } from '../src/lib/store';

const NOW = new Date('2027-01-20T12:00:00Z');
const ago = (days: number) => new Date(NOW.getTime() - days * 86400000).toISOString();

// Zadanie z działu głównego „liczby” (albo dowolnego, który ma zadania w bazie).
const pool = allTasks(SHEETS);
const keyFor = (d: Dzial) => pool.find((p) => p.task.dzialy[0] === d)!.key;
const row = (rows: ReturnType<typeof buildRaport>, d: Dzial) => rows.find((r) => r.dzial === d)!;

const odp = (key: string, daysAgo: number, score: number): Zdarzenie => ({ k: 'odp', at: ago(daysAgo), key, score });

describe('raport per dział', () => {
  it('pokazuje wszystkie działy, nawet bez danych', () => {
    const rows = buildRaport([], [], NOW);
    expect(rows).toHaveLength(7);
    expect(row(rows, 'liczby' as Dzial).tydzien.odp).toBe(0);
  });

  it('procent dopiero od 5 odpowiedzi w oknie', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const few = [1, 2, 3, 4].map((i) => odp(k, i, 1));
    expect(row(buildRaport(few, [], NOW), d).tydzien).toEqual({ odp: 4 });
    const five = [...few, odp(k, 5, 0)];
    expect(row(buildRaport(five, [], NOW), d).tydzien).toEqual({ odp: 5, pct: 80 });
    expect(PROG_ODPOWIEDZI).toBe(5);
  });

  it('okno to 7 dni: zdarzenia starsze trafiają do poprzedniego tygodnia', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const evs = [1, 2, 3, 4, 5].map((i) => odp(k, i, 1)); // ostatni tydzień
    const old = [8, 9, 10, 11, 12].map((i) => odp(k, i, 0)); // tydzień wcześniej
    const r = row(buildRaport([...evs, ...old], [], NOW), d);
    expect(r.tydzien).toEqual({ odp: 5, pct: 100 });
    expect(r.poprzedni).toEqual({ odp: 5, pct: 0 });
    expect(r.zmiana).toBe('up');
  });

  it('zmiana: w dół, bez zmian, brak przy za małej próbie', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const down = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 0)), ...[8, 9, 10, 11, 12].map((i) => odp(k, i, 1))];
    expect(row(buildRaport(down, [], NOW), d).zmiana).toBe('down');
    const same = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 1)), ...[8, 9, 10, 11, 12].map((i) => odp(k, i, 1))];
    expect(row(buildRaport(same, [], NOW), d).zmiana).toBe('flat');
    const thin = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 1)), odp(k, 9, 1)];
    expect(row(buildRaport(thin, [], NOW), d).zmiana).toBeUndefined();
  });

  it('odpowiedź liczy się do działu głównego zadania, a klucz nieznany jest pomijany', () => {
    const evs = [odp('nie-ma#1', 1, 1), odp('nie-ma#2', 2, 1)];
    const rows = buildRaport(evs, [], NOW);
    expect(rows.every((r) => r.tydzien.odp === 0)).toBe(true);
  });

  it('punkty z arkuszy z ostatniego tygodnia sumują się per dział', () => {
    const att = {
      id: 'a1',
      sheetId: SHEETS[0].id,
      sheetName: '',
      finishedAt: ago(2),
      total: 0,
      max: 0,
      perDzial: { 'liczby': [3, 4] },
      perTask: {},
      perType: { zamkniete: [0, 0], otwarteKrotkie: [0, 0], otwarteDlugie: [0, 0] },
      timeSpentSec: 0,
      onPaper: false,
    } as unknown as Attempt;
    const old = { ...att, id: 'a2', finishedAt: ago(20) };
    const rows = buildRaport([], [att, old], NOW);
    expect(row(rows, 'liczby' as Dzial).arkusze).toEqual({ got: 3, max: 4 });
    expect(rows.filter((r) => r.arkusze).length).toBe(1);
  });

  it('okno ma 7 dni', () => {
    expect(OKNO_MS).toBe(7 * 86400000);
  });
});
