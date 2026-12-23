// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getSheet } from '../src/data/sheets';
import type { AnswerMap, Task } from '../src/data/types';
import { buildAttempt } from '../src/lib/attempt';
import type { DailySet, TaskLog } from '../src/lib/daily';
import { clearDemo, loadDemo } from '../src/lib/demoData';
import { dopiszOdznaki, mojeOdznaki, ODZNAKI, policzOdznaki } from '../src/lib/odznaki';
import { store, type Attempt } from '../src/lib/store';
import { scal } from '../src/lib/zaleglosci';

const today = '2027-01-31';
const pusto = { zestawy: {}, log: {} as TaskLog, wyniki: [] as Attempt[], today };
const zestaw = (date: string, zrobione = 6): DailySet => {
  const keys = Array.from({ length: 6 }, (_, i) => `x#${i}` as const);
  return { date, keys, done: Object.fromEntries(keys.slice(0, zrobione).map((k) => [k, 0])) };
};
const zestawy = (...dni: string[]) => Object.fromEntries(dni.map((d) => [d, zestaw(d)]));
const wpis = (box: 1 | 2 | 3, correct: number, seen: number, last = '2027-01-10') => ({ box, correct, seen, last, due: last });
const logZ = (n: number, w: ReturnType<typeof wpis>): TaskLog => Object.fromEntries(Array.from({ length: n }, (_, i) => [`obcy#${i}`, w]));

const dobra = (t: Task): AnswerMap[number] =>
  t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer) : t.kind === 'truefalse' ? t.statements.map((s) => s.answer) : { text: 'x', awarded: t.points, source: 'ai' };
/** Podejście z odpowiedzią w pierwszych `ile` zadaniach. */
function podejscie(sheetId: string, ile: number, dzien: string): Attempt {
  const sheet = getSheet(sheetId)!;
  const answers: AnswerMap = Object.fromEntries(sheet.tasks.slice(0, ile).map((t) => [t.number, dobra(t)]));
  return { ...buildAttempt(sheet, answers, 60, true), id: `${sheetId}-${dzien}`, finishedAt: `${dzien}T12:00:00.000Z` };
}
const A = 'cke-2025-maj', B = 'cke-2025-czerwiec';

beforeEach(() => localStorage.clear());

describe('progi', () => {
  it('bez danych nie ma odznak', () => expect(policzOdznaki(pusto)).toEqual({}));
  it('zestaw liczy się dopiero w całości, także z błędami', () => {
    expect(policzOdznaki({ ...pusto, zestawy: { a: zestaw('2027-01-04', 5) } })).toEqual({});
    expect(policzOdznaki({ ...pusto, zestawy: zestawy('2027-01-04') })).toEqual({ zestaw: '2027-01-04' });
  });
  it('dobry tydzień: 5 zestawów od poniedziałku do niedzieli, nie 4 i nie na przełomie', () => {
    const d = ['2027-01-04', '2027-01-05', '2027-01-07', '2027-01-09'];
    expect(policzOdznaki({ ...pusto, zestawy: zestawy(...d) }).tydzien).toBeUndefined();
    expect(policzOdznaki({ ...pusto, zestawy: zestawy(...d, '2027-01-11') }).tydzien).toBeUndefined();
    expect(policzOdznaki({ ...pusto, zestawy: zestawy(...d, '2027-01-10') }).tydzien).toBe('2027-01-10');
  });
  it('10 poprawionych błędów, a nie 9 i nie zadania dobre od razu ani znowu złe', () => {
    expect(policzOdznaki({ ...pusto, log: logZ(9, wpis(2, 1, 2)) }).bledy).toBeUndefined();
    expect(policzOdznaki({ ...pusto, log: logZ(10, wpis(2, 1, 2)) }).bledy).toBe('2027-01-10');
    expect(policzOdznaki({ ...pusto, log: logZ(20, wpis(3, 2, 2)) }).bledy).toBeUndefined();
    expect(policzOdznaki({ ...pusto, log: logZ(20, wpis(1, 1, 3)) }).bledy).toBeUndefined();
  });
  it('opanowany dział', () => {
    const liczby = getSheet(A)!.tasks.concat(getSheet(B)!.tasks).filter((t) => t.dzialy[0] === 'liczby');
    expect(liczby.length).toBeGreaterThanOrEqual(4);
    const log = Object.fromEntries([A, B].flatMap((s) => getSheet(s)!.tasks.filter((t) => t.dzialy[0] === 'liczby').map((t) => [`${s}#${t.number}`, wpis(3, 1, 1)])));
    expect(policzOdznaki({ ...pusto, log }).dzial).toBe(today);
  });
  it('arkusz: co najmniej połowa zadań z odpowiedzią, „Nie mam rozwiązania” się nie liczy', () => {
    const n = getSheet(A)!.tasks.length;
    const pol = Math.ceil(n / 2);
    expect(policzOdznaki({ ...pusto, wyniki: [podejscie(A, 0, '2027-01-05')] }).arkusz).toBeUndefined();
    const malo = podejscie(A, pol - 1, '2027-01-05');
    for (const t of getSheet(A)!.tasks) if (t.kind === 'open') malo.answers![t.number] = { awarded: 0, source: 'brak' };
    expect(policzOdznaki({ ...pusto, wyniki: [malo] }).arkusz).toBeUndefined();
    expect(policzOdznaki({ ...pusto, wyniki: [podejscie(A, pol, '2027-01-05')] }).arkusz).toBe('2027-01-05');
  });
  it('lepszy wynik: tylko w innym arkuszu niż poprzedni i nie w powtarzanym', () => {
    const wynik = (...w: Attempt[]) => policzOdznaki({ ...pusto, wyniki: [...w].reverse() }).wynik;
    expect(wynik(podejscie(A, 12, '2027-01-05'), podejscie(B, 18, '2027-01-12'))).toBe('2027-01-12');
    expect(wynik(podejscie(A, 18, '2027-01-05'), podejscie(B, 12, '2027-01-12'))).toBeUndefined();
    expect(wynik(podejscie(A, 12, '2027-01-05'), podejscie(A, 18, '2027-01-12'))).toBeUndefined();
    expect(wynik(podejscie(A, 14, '2027-01-05'), podejscie(B, 12, '2027-01-12'), podejscie(A, 19, '2027-01-19'))).toBeUndefined();
  });
});

describe('zapis', () => {
  it('ogłasza odznakę raz i nie zabiera jej, gdy dane znikną', () => {
    store.saveDaily(zestaw('2027-01-04'));
    expect(dopiszOdznaki(today)).toEqual(['zestaw']);
    expect(dopiszOdznaki(today)).toEqual([]);
    localStorage.removeItem('zdaje8:daily');
    expect(mojeOdznaki(today)).toEqual({ zestaw: '2027-01-04' });
  });
  it('łączy odznaki z dwóch urządzeń i zostawia wcześniejszą datę', () => {
    const k = 'zdaje8:odznaki';
    const w = scal({ [k]: JSON.stringify({ zestaw: '2027-01-08', dzial: '2027-01-09' }) }, { [k]: JSON.stringify({ zestaw: '2027-01-04', arkusz: '2027-01-10' }) });
    expect(JSON.parse(w[k]!)).toEqual({ zestaw: '2027-01-04', dzial: '2027-01-09', arkusz: '2027-01-10' });
  });
  it('arkusz czekający na ocenę zadań otwartych jeszcze się nie liczy', () => {
    const a = podejscie(A, 20, '2027-01-05');
    store.addAttempt(a);
    store.saveProgress({ sheetId: A, answers: {}, secondsLeft: 0, startedAt: '', updatedAt: '', oddane: true, attemptId: a.id });
    expect(mojeOdznaki(today).arkusz).toBeUndefined();
    store.clearProgress(A);
    expect(mojeOdznaki(today).arkusz).toBe('2027-01-05');
  });
  it('dane przykładowe nie zostawiają odznak', () => {
    loadDemo('ola');
    expect(dopiszOdznaki().length).toBeGreaterThan(0);
    clearDemo();
    expect(mojeOdznaki()).toEqual({});
  });
  it('identyfikatory są różne', () => expect(new Set(ODZNAKI.map((o) => o.id)).size).toBe(6));
});
