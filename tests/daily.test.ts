import { describe, expect, it } from 'vitest';
import { accuracy, allTasks, buildDaily, keyOf, record, type TaskLog } from '../src/lib/daily';

const pool = allTasks();

describe('record (powtórki)', () => {
  it('błąd wraca za 3 dni, potem 7, potem opanowane', () => {
    let log: TaskLog = record({}, 'a#1', 0, '2026-12-01');
    expect(log['a#1']).toMatchObject({ box: 1, due: '2026-12-04' });
    log = record(log, 'a#1', 1, '2026-12-04');
    expect(log['a#1']).toMatchObject({ box: 2, due: '2026-12-11' });
    log = record(log, 'a#1', 1, '2026-12-11');
    expect(log['a#1']).toMatchObject({ box: 3, due: '2027-01-01' });
    log = record(log, 'a#1', 0.5, '2027-01-01');
    expect(log['a#1'].box).toBe(1);
  });
});

describe('buildDaily', () => {
  it('6 zadań, bez dwóch z tego samego działu pod rząd', () => {
    const set = buildDaily({}, '2026-12-18', pool);
    expect(set.keys).toHaveLength(6);
    const dz = set.keys.map((k) => pool.find((p) => p.key === k)!.task.dzialy[0]);
    for (let i = 1; i < dz.length; i++) expect(dz[i]).not.toBe(dz[i - 1]);
  });
  it('zaległe powtórki są na liście', () => {
    let log: TaskLog = {};
    log = record(log, keyOf('cke-2026-maj', 3), 0, '2026-12-10');
    log = record(log, keyOf('cke-2026-maj', 11), 0, '2026-12-10');
    const set = buildDaily(log, '2026-12-18', pool);
    expect(set.keys).toContain(keyOf('cke-2026-maj', 3));
    expect(set.keys).toContain(keyOf('cke-2026-maj', 11));
  });
  it('ten sam dzień daje ten sam zestaw', () => {
    expect(buildDaily({}, '2026-12-18', pool).keys).toEqual(buildDaily({}, '2026-12-18', pool).keys);
  });
  it('słabszy uczeń nie dostaje zadań za 3 pkt i najwyżej jedno otwarte', () => {
    let log: TaskLog = {};
    for (const p of pool.slice(0, 20)) log = record(log, p.key, 0, '2026-11-01'); // same błędy, dawno
    for (const p of pool.slice(0, 20)) log = record(log, p.key, 1, '2026-11-02');
    for (const p of pool.slice(20, 40)) log = record(log, p.key, 0, '2026-12-17');
    expect(accuracy(log, pool).overall).toBeLessThan(0.6);
    const set = buildDaily(log, '2026-12-18', pool);
    const tasks = set.keys.map((k) => pool.find((p) => p.key === k)!.task);
    expect(tasks.filter((t) => t.kind === 'open').length).toBeLessThanOrEqual(1);
    expect(tasks.some((t) => t.kind === 'open' && t.points >= 3)).toBe(false);
  });
});

import { pickExample } from '../src/lib/daily';
describe('pickExample', () => {
  it('przykład z tego samego działu, inne zadanie, spoza dzisiejszego zestawu', () => {
    const target = pool.find((p) => p.key === keyOf('cke-2026-maj', 13))!;
    const ex = pickExample(target, {}, [keyOf('cke-2026-cze', 12)], pool)!;
    expect(ex.key).not.toBe(target.key);
    expect(ex.key).not.toBe(keyOf('cke-2026-cze', 12));
    expect(ex.task.dzialy[0]).toBe(target.task.dzialy[0]);
  });
});
