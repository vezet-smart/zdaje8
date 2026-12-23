// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getSheet } from '../src/data/sheets';
import type { AnswerMap } from '../src/data/types';
import { buildAttempt } from '../src/lib/attempt';
import type { DailySet, TaskLog } from '../src/lib/daily';
import { clearDemo, loadDemo } from '../src/lib/demoData';
import { store } from '../src/lib/store';
import { dopiszXp, mojZ8, policzXp, progi, seriaTygodni, stanZ8, sumaXp, wybierzSciezke, xpZDnia, xpZestawu } from '../src/lib/xp';
import { scal } from '../src/lib/zaleglosci';

const zestaw = (date: string, dobre: number, zrobione = 6): DailySet => {
  const keys = Array.from({ length: 6 }, (_, i) => `x#${i}`);
  return { date, keys, done: Object.fromEntries(keys.slice(0, zrobione).map((k, i) => [k, i < dobre ? 1 : 0])) };
};
const dzien = (n: number) => `2027-01-${String(n).padStart(2, '0')}`; // 4.01.2027 to poniedziałek
beforeEach(() => localStorage.clear());

describe('punkty', () => {
  it.each([[0, 6, 24], [4, 6, 56], [6, 6, 72], [0, 0, 0], [5, 5, 50]])('%s dobrych z %s zrobionych = %s XP', (d, z, xp) => {
    expect(xpZestawu(zestaw(dzien(4), d, z))).toBe(xp);
  });
  it('część punktów w zadaniu otwartym to jeszcze nie dobra odpowiedź', () => {
    const s = zestaw(dzien(4), 0);
    s.done['x#0'] = 0.5;
    expect(xpZestawu(s)).toBe(24);
  });
  it('w tygodniu liczy się 5 najlepszych zestawów, w następnym od nowa', () => {
    const t = { [dzien(4)]: 24, [dzien(5)]: 72, [dzien(6)]: 72, [dzien(7)]: 72, [dzien(8)]: 72, [dzien(9)]: 72 };
    expect(sumaXp(t)).toBe(360);
    expect(sumaXp({ ...t, [dzien(10)]: 24 })).toBe(360);
    expect(sumaXp({ ...t, [dzien(11)]: 24 })).toBe(384);
  });
  it('arkusz daje XP raz i tylko z odpowiedzią w połowie zadań', () => {
    const sheet = getSheet('cke-2025-maj')!;
    const odp = (n: number): AnswerMap => Object.fromEntries(sheet.tasks.slice(0, n).map((t) => [t.number, t.kind === 'choice' ? 'A' : t.kind === 'pair' ? t.pairs.map((p) => p.answer) : t.kind === 'truefalse' ? t.statements.map((s) => s.answer) : { text: 'x', awarded: 0 }]));
    const a = (n: number) => buildAttempt(sheet, odp(n), 60, false);
    const xp = (...n: number[]) => sumaXp(policzXp({ zestawy: {}, log: {}, wyniki: n.map(a) }));
    expect(xp(2)).toBe(0);
    expect(xp(20)).toBe(90);
    expect(xp(20, 20)).toBe(90);
  });
  it('opanowany dział daje 40 XP i zostają, gdy dział spadnie', () => {
    const log = Object.fromEntries(['cke-2025-maj', 'cke-2025-czerwiec'].flatMap((s) => getSheet(s)!.tasks.filter((t) => t.dzialy[0] === 'liczby').map((t) => [`${s}#${t.number}`, { box: 3, correct: 1, seen: 1, last: dzien(4), due: dzien(25) }]))) as TaskLog;
    store.setTaskLog(log);
    expect(dopiszXp(dzien(5)).xp).toBe(40);
    store.setTaskLog({});
    expect(dopiszXp(dzien(5)).xp).toBe(40);
  });
});

describe('formy', () => {
  it('progi skalują się do czasu nauki i nigdy nie rosną ponad pełny plan', () => {
    expect(progi()).toEqual([400, 850, 1700, 3100, 4500]);
    expect(progi(30)).toEqual(progi(20));
    expect(progi(10)).toEqual([200, 430, 850, 1550, 2250]);
    expect(progi(1)).toEqual(progi(4));
  });
  it.each([4, 10, 15, 20])('przy %s tygodniach ostatnia forma jest osiągalna: 5 zestawów po 4/6', (t) => {
    expect(t * 5 * 56).toBeGreaterThanOrEqual(progi(t)[4]);
  });
  it('granica pierwszej formy i ostatnia forma', () => {
    const s = (xp: number) => stanZ8({ 'a:x': xp }, { tygodnie: 20 }, dzien(4));
    expect(s(399)).toMatchObject({ poziom: 0, nastepny: 400, doWyboru: false });
    expect(s(400)).toMatchObject({ poziom: 1, nastepny: 850, postep: 400 / 850, doWyboru: true });
    expect(s(9999)).toMatchObject({ poziom: 5, nastepny: undefined, postep: 1 });
  });
  it('tygodnie ustalają się raz', () => {
    dopiszXp('2027-04-20');
    const t = store.getZ8().tygodnie;
    expect(t).toBeLessThan(5);
    store.setProfile({ ...store.getProfile(), examDate: '2027-06-20' });
    dopiszXp('2027-04-20');
    wybierzSciezke('neo');
    expect(store.getZ8()).toMatchObject({ tygodnie: t, sciezka: 'neo' });
  });
});

describe('seria tygodni', () => {
  const t = (...pn: string[]) => Object.fromEntries(pn.map((d) => [`t:${d}`, 5]));
  it('liczy pełne tygodnie, bieżący niepełny jej nie zeruje', () => {
    expect(seriaTygodni({}, dzien(20))).toBe(0);
    expect(seriaTygodni(t(dzien(4), dzien(11)), dzien(20))).toBe(2);
    expect(seriaTygodni(t(dzien(4), dzien(11), dzien(18)), dzien(24))).toBe(3);
    expect(seriaTygodni({ [`t:${dzien(11)}`]: 4 }, dzien(20))).toBe(0);
  });
  it('jeden słabszy tydzień nie przerywa, dwa z rzędu tak', () => {
    expect(seriaTygodni(t('2026-12-28', dzien(11)), dzien(20))).toBe(2);
    expect(seriaTygodni(t('2026-12-21', dzien(11)), dzien(20))).toBe(1);
  });
});

describe('zapis', () => {
  it('XP nie znikają razem ze starymi zestawami', () => {
    for (let i = 4; i <= 8; i++) store.saveDaily(zestaw(dzien(i), 6));
    expect(dopiszXp(dzien(8))).toMatchObject({ xp: 360, wTygodniu: 5, seria: 1 });
    localStorage.removeItem('zdaje8:daily');
    expect(mojZ8(dzien(8))).toMatchObject({ xp: 360, wTygodniu: 5, seria: 1 });
  });
  it('szósty zestaw w tygodniu dodaje tylko różnicę', () => {
    for (let i = 4; i <= 8; i++) store.saveDaily(zestaw(dzien(i), i === 4 ? 0 : 6));
    expect(xpZDnia(dzien(8))).toBe(72);
    store.saveDaily(zestaw(dzien(9), 6));
    expect(xpZDnia(dzien(9))).toBe(48);
    store.saveDaily(zestaw(dzien(10), 0));
    expect(xpZDnia(dzien(10))).toBe(0);
  });
  it('dwa urządzenia: większa wartość z dnia, późniejszy wybór ścieżki, pierwsze progi', () => {
    const js = JSON.stringify;
    const w = scal(
      { 'zdaje8:xp': js({ [dzien(4)]: 72, [dzien(5)]: 24 }), 'zdaje8:z8': js({ tygodnie: 20, sciezka: 'neo', wybrano: '2027-01-05' }) },
      { 'zdaje8:xp': js({ [dzien(4)]: 10, [dzien(6)]: 56 }), 'zdaje8:z8': js({ tygodnie: 18, sciezka: 'lumi', wybrano: '2027-01-06' }) },
    );
    expect(JSON.parse(w['zdaje8:xp']!)).toEqual({ [dzien(4)]: 72, [dzien(5)]: 24, [dzien(6)]: 56 });
    expect(JSON.parse(w['zdaje8:z8']!)).toMatchObject({ tygodnie: 20, sciezka: 'lumi' });
  });
  it('dane przykładowe nie zostawiają XP', () => {
    loadDemo('ola');
    expect(dopiszXp().xp).toBeGreaterThan(0);
    clearDemo();
    expect(mojZ8().xp).toBe(0);
  });
});
