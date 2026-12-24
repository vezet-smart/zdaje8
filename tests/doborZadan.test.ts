// Dobór zadań po audycie silnika (B-49, etap 1).
import { describe, expect, it } from 'vitest';
import { isProbny, PROBNE_IDS, TRENINGOWE } from '../src/data/sheets';
import { allTasks, buildDaily, DAILY_SIZE, ilePowtorek, interleave, record, type TaskLog } from '../src/lib/daily';
import { buildPlan, probnyNaPozniej } from '../src/lib/plan';
import type { Attempt } from '../src/lib/store';

const pool = allTasks();
const trening = pool.filter((p) => !isProbny(p.sheet.id));
const zadanie = (k: string) => pool.find((p) => p.key === k)!;
const zrob = (log: TaskLog, lista: typeof pool, score: number, date: string) => lista.reduce((l, p) => record(l, p.key, score, date), log);
const DZIS = '2027-02-10';

describe('record: najwyżej jeden awans dziennie', () => {
  it('błąd i dwie dobre odpowiedzi tego samego dnia zostawiają zadanie w pudełku 1', () => {
    const blad = record({}, 'a#1', 0, DZIS);
    const potem = record(record(blad, 'a#1', 1, DZIS), 'a#1', 1, DZIS);
    expect(potem).toEqual(blad);
    expect(record(potem, 'a#1', 1, '2027-02-13')['a#1']).toMatchObject({ box: 2, seen: 2, correct: 1 });
  });
  it('błąd po dobrej odpowiedzi tego samego dnia się liczy', () => {
    expect(record(record({}, 'a#1', 1, DZIS), 'a#1', 0, DZIS)['a#1']).toMatchObject({ box: 1, seen: 2, correct: 1 });
  });
});

describe('powtórki', () => {
  it('liczba zależy od zaległości, zawsze zostają 2 miejsca', () => {
    expect([0, 5, 6, 12, 13, 300].map(ilePowtorek)).toEqual([2, 2, 3, 3, 4, 4]);
  });
  it.each([[4, 2], [9, 3], [60, 4]])('%i zaległych: %i powtórki w zestawie', (n, ile) => {
    const log = zrob({}, interleave(trening.filter((p) => p.task.kind !== 'open')).slice(0, n), 0, '2027-01-10');
    const set = buildDaily(log, DZIS, pool);
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(set.keys.filter((k) => log[k])).toHaveLength(ile);
  });
  it('same zaległe zadania otwarte: najwyżej 2 otwarte w zestawie', () => {
    const log = zrob({}, trening.filter((p) => p.task.kind === 'open'), 0, '2027-01-10');
    const set = buildDaily(log, DZIS, pool);
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(set.keys.filter((k) => zadanie(k).task.kind === 'open').length).toBeLessThanOrEqual(2);
  });
  it('dział tygodnia nie omija limitu zadań otwartych', () => {
    const log = zrob({}, trening.filter((p) => p.task.kind === 'open' && p.task.dzialy[0] !== 'bryly'), 0, '2027-01-10');
    const bryly = trening.filter((p) => p.task.dzialy[0] === 'bryly' && p.task.kind !== 'open');
    const set = buildDaily(zrob(log, bryly, 1, '2027-02-01'), DZIS, pool, { focus: 'bryly' });
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(set.keys.filter((k) => zadanie(k).task.kind === 'open').length).toBeLessThanOrEqual(2);
  });
  it('dawny błąd wraca trzeci raz po 21 dniach, gdy nie ma pilniejszych', () => {
    const p = trening[0];
    let log = record({}, p.key, 0, '2027-01-05');
    log = record(log, p.key, 1, '2027-01-08');
    log = record(log, p.key, 1, '2027-01-15');
    expect(buildDaily(log, '2027-02-04', pool).keys).not.toContain(p.key);
    expect(buildDaily(log, '2027-02-05', pool).keys).toContain(p.key);
  });
});

describe('nowe zadania', () => {
  it('mają pierwszeństwo przed dawno rozwiązanymi dobrze', () => {
    const log = zrob({}, trening.slice(0, 200), 1, '2027-01-01'); // wszystkie po terminie 21 dni
    for (const focus of [undefined, 'bryly'] as const) {
      const set = buildDaily(log, DZIS, pool, { focus });
      expect(set.keys).toHaveLength(DAILY_SIZE);
      expect(set.keys.filter((k) => log[k])).toEqual([]);
    }
  });
  it('w finiszu ich nie ma, gdy uczeń zna dość zadań', () => {
    const log = zrob({}, trening.slice(0, 200), 1, '2027-03-01');
    const set = buildDaily(log, '2027-04-25', pool, { bezNowych: true });
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(set.keys.every((k) => log[k])).toBe(true);
  });
  it('kto zaczyna dopiero w finiszu, i tak dostaje pełny zestaw', () => {
    const set = buildDaily({}, '2027-04-25', pool, { bezNowych: true });
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(set.keys.some((k) => isProbny(k.split('#')[0]))).toBe(false);
  });
  it('po zrobieniu całej puli zestaw nadal ma 6 zadań', () => {
    const log = zrob({}, trening, 1, '2027-02-09');
    const set = buildDaily(log, DZIS, pool);
    expect(set.keys).toHaveLength(DAILY_SIZE);
    expect(new Set(set.keys).size).toBe(DAILY_SIZE);
  });
});

describe('egzamin próbny przed terminem', () => {
  const plan = (today: string, attempts: Attempt[] = []) => buildPlan({ examDate: '2027-05-11', today, attempts, log: {} });
  it('ostrzega tylko przed terminem i tylko przy próbnych', () => {
    expect(probnyNaPozniej(plan('2027-01-10'), PROBNE_IDS[0])).toBe('2027-02-27');
    expect(probnyNaPozniej(plan('2027-02-27'), PROBNE_IDS[0])).toBeUndefined();
    expect(probnyNaPozniej(plan('2027-01-10'), TRENINGOWE[0].id)).toBeUndefined();
    const napisany = { id: 'x', sheetId: PROBNE_IDS[0], finishedAt: '2027-01-05T10:00:00.000Z', total: 20, max: 30, perTask: {} } as Attempt;
    expect(probnyNaPozniej(plan('2027-01-10', [napisany]), PROBNE_IDS[0])).toBeUndefined();
  });
});
