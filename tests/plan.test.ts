import { describe, expect, it } from 'vitest';
import { PROBNE_IDS, SHEETS, TRENINGOWE, isProbny } from '../src/data/sheets';
import { allTasks, buildDaily, keyOf, record, type TaskLog } from '../src/lib/daily';
import { arkuszNaWeekend, buildPlan } from '../src/lib/plan';
import type { Attempt } from '../src/lib/store';

const EXAM = '2027-05-11';
const attempt = (sheetId: string, date: string, total = 20): Attempt =>
  ({ id: sheetId + date, sheetId, sheetName: sheetId, finishedAt: date + 'T10:00:00.000Z', total, max: 30, perTask: {}, perDzial: {} }) as Attempt;

/** Podejście, w którym cały dział poszedł na 0 punktów, a reszta na komplet. */
const stracone = (sheetId: string, date: string, dzial: string): Attempt => ({
  ...attempt(sheetId, date),
  perTask: Object.fromEntries(SHEETS.find((s) => s.id === sheetId)!.tasks.map((t) => [t.number, [t.dzialy[0] === dzial ? 0 : t.points, t.points]])),
});

describe('arkusze próbne', () => {
  it('4 najnowsze arkusze są odłożone, reszta jest do ćwiczeń', () => {
    expect(PROBNE_IDS).toHaveLength(4);
    for (const id of PROBNE_IDS) expect(SHEETS.map((s) => s.id)).toContain(id);
    expect(TRENINGOWE.length).toBe(SHEETS.length - 4);
    expect(TRENINGOWE.some((s) => isProbny(s.id))).toBe(false);
  });
  it('zestaw dzienny nie bierze nowych zadań z arkuszy próbnych', () => {
    const pool = allTasks();
    for (const d of ['2026-12-21', '2027-01-05', '2027-02-14', '2027-03-30']) {
      const set = buildDaily({}, d, pool);
      expect(set.keys.length).toBeGreaterThan(0);
      for (const k of set.keys) expect(isProbny(k.split('#')[0]), k).toBe(false);
    }
  });
  it('błędy z egzaminu próbnego wracają w powtórkach', () => {
    const log: TaskLog = record({}, keyOf('cke-2026-maj', 3), 0, '2026-12-10');
    const set = buildDaily(log, '2026-12-18', allTasks());
    expect(set.keys).toContain(keyOf('cke-2026-maj', 3));
  });
  it('dział tygodnia dostaje 2 zadania', () => {
    const pool = allTasks();
    const set = buildDaily({}, '2027-01-12', pool, { focus: 'bryly' });
    const n = set.keys.filter((k) => pool.find((p) => p.key === k)!.task.dzialy[0] === 'bryly').length;
    expect(n).toBe(2);
  });
});

describe('buildPlan', () => {
  it('bez arkusza: diagnoza i polecany arkusz treningowy', () => {
    const p = buildPlan({ examDate: EXAM, today: '2026-12-20', attempts: [], log: {} });
    expect(p.faza).toBe('diagnoza');
    expect(p.polecanyArkusz?.powod).toBe('diagnoza');
    expect(isProbny(p.polecanyArkusz!.sheet.id)).toBe(false);
    expect(p.daysLeft).toBe(142);
    expect(p.week).toBe(1);
    expect(p.weeksTotal).toBe(21);
  });
  it('fazy: podstawy, mieszanie od 10 tygodni, finisz od 3 tygodni, potem po egzaminie', () => {
    const a = [attempt('cke-2025-czerwiec', '2026-12-20')];
    const f = (today: string) => buildPlan({ examDate: EXAM, today, attempts: a, log: {} }).faza;
    expect(f('2027-01-10')).toBe('podstawy');
    expect(f('2027-03-01')).toBe('podstawy');
    expect(f('2027-03-02')).toBe('mieszanie');
    expect(f('2027-04-19')).toBe('mieszanie');
    expect(f('2027-04-20')).toBe('finisz');
    expect(f('2027-05-11')).toBe('finisz');
    expect(f('2027-05-12')).toBe('po-egzaminie');
  });
  it('egzaminy próbne w soboty: 27.02, 20.03, 10.04, 1.05, od najstarszego arkusza', () => {
    const p = buildPlan({ examDate: EXAM, today: '2026-12-20', attempts: [], log: {} });
    expect(p.probne.map((x) => x.date)).toEqual(['2027-02-27', '2027-03-20', '2027-04-10', '2027-05-01']);
    expect(p.probne.map((x) => x.sheet.id)).toEqual([...PROBNE_IDS]);
    for (const x of p.probne) expect(new Date(x.date + 'T12:00:00').getDay()).toBe(6);
    expect(p.nastepnyProbny?.date).toBe('2027-02-27');
  });
  it('zaległy próbny przesuwa się na najbliższą sobotę, kolejne nie nachodzą na siebie', () => {
    const p = buildPlan({ examDate: EXAM, today: '2027-04-14', attempts: [attempt('cke-2025-czerwiec', '2027-01-02')], log: {} });
    const d = p.probne.map((x) => x.date);
    expect(d).toEqual(['2027-04-17', '2027-04-24', '2027-05-01', '2027-05-08']);
  });
  it('napisany próbny ma wynik i datę oddania; w dniu terminu jest polecany', () => {
    const a = [attempt('cke-2025-czerwiec', '2026-12-20'), attempt('cke-2026-styczen', '2027-02-27', 22)];
    const p = buildPlan({ examDate: EXAM, today: '2027-03-20', attempts: a, log: {} });
    expect(p.probne[0]).toMatchObject({ status: 'zrobiony', wynik: { total: 22, max: 30 }, date: '2027-02-27' });
    expect(p.probne[1].status).toBe('dzis');
    expect(p.polecanyArkusz).toMatchObject({ powod: 'probny' });
    expect(p.polecanyArkusz!.sheet.id).toBe('cke-2026-maj');
  });
  it('dział tygodnia: najwięcej straconych punktów w arkuszach, inaczej po kolei', () => {
    const a = [attempt('cke-2025-czerwiec', '2026-12-20')];
    const bez = buildPlan({ examDate: EXAM, today: '2026-12-21', attempts: a, log: {} });
    expect(bez.focus).toBe('figury-plaskie');
    expect(bez.focusPowod).toBe('kolejnosc');
    const slabe = [stracone('cke-2025-czerwiec', '2026-12-20', 'bryly')];
    const slaby = buildPlan({ examDate: EXAM, today: '2026-12-21', attempts: slabe, log: {} });
    expect(slaby.focus).toBe('bryly');
    expect(slaby.focusPowod).toBe('slaby');
    // Podejście czekające na ocenę nie decyduje o słabym dziale.
    expect(buildPlan({ examDate: EXAM, today: '2026-12-21', attempts: slabe, wyniki: [], log: {} }).focusPowod).toBe('kolejnosc');
    expect(buildPlan({ examDate: EXAM, today: '2027-03-10', attempts: slabe, log: {} }).focus).toBeUndefined();
  });
  it('pula liczy tylko nowe zadania z arkuszy treningowych', () => {
    const p = buildPlan({ examDate: EXAM, today: '2026-12-20', attempts: [], log: {} });
    expect(p.pula.wszystkie).toBe(TRENINGOWE.reduce((n, s) => n + s.tasks.length, 0));
    expect(p.pula.nowe).toBe(p.pula.wszystkie);
  });
});

describe('arkuszNaWeekend', () => {
  const plan = (today: string, a: Attempt[]) => buildPlan({ examDate: EXAM, today, attempts: a, log: {} });
  it('na start pierwszy arkusz, potem kolejny po 2 tygodniach', () => {
    expect(arkuszNaWeekend(plan('2026-12-22', []))?.id).toBe(TRENINGOWE[0].id);
    const a = [attempt(TRENINGOWE[0].id, '2027-01-02')];
    expect(arkuszNaWeekend(plan('2027-01-10', a), a[0].finishedAt)).toBeUndefined();
    expect(arkuszNaWeekend(plan('2027-01-16', a), a[0].finishedAt)?.id).toBe(TRENINGOWE[1].id);
  });
  it('nie dokłada arkusza w tygodniu przed egzaminem próbnym ani w jego dniu', () => {
    const a = [attempt(TRENINGOWE[0].id, '2027-01-02')];
    expect(arkuszNaWeekend(plan('2027-02-22', a), a[0].finishedAt)).toBeUndefined();
    expect(arkuszNaWeekend(plan('2027-02-27', a), a[0].finishedAt)).toBeUndefined();
  });
});
