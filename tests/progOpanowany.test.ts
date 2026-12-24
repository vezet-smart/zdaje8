// @vitest-environment jsdom
// Przejściowy próg „Opanowany” i nagrody jednorazowe (B-49, etap 1).
import { beforeEach, describe, expect, it } from 'vitest';
import { TRENINGOWE } from '../src/data/sheets';
import type { Dzial } from '../src/data/types';
import { allTasks, record, type TaskLog } from '../src/lib/daily';
import { kup, saldo, zdobyte } from '../src/lib/krysztaly';
import { buildMapa, statusDzialu } from '../src/lib/mapa';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { dopiszOdznaki } from '../src/lib/odznaki';
import { store, type Attempt } from '../src/lib/store';
import { dopiszXp, wybierzSciezke } from '../src/lib/xp';
import { scal } from '../src/lib/zaleglosci';

const zDzialu = (d: Dzial) => allTasks(TRENINGOWE).filter((p) => p.task.dzialy[0] === d);
const zrob = (d: Dzial, n: number, score: number, date: string, log: TaskLog = {}) => zDzialu(d).slice(0, n).reduce((l, p) => record(l, p.key, score, date), log);
const DZIS = '2027-01-20';

beforeEach(() => localStorage.clear());

describe('próg działu', () => {
  it('co najmniej 10 różnych zadań', () => {
    expect(buildMapa(zrob('liczby', 9, 1, '2027-01-04')).liczby.status).toBe('w-toku');
    expect(buildMapa(zrob('liczby', 10, 1, '2027-01-04')).liczby.status).toBe('opanowany');
    // to samo zadanie wiele razy to nadal jedno zadanie
    let log = zrob('liczby', 4, 1, '2027-01-04');
    for (const d of ['05', '06', '07']) log = zrob('liczby', 4, 1, `2027-01-${d}`, log);
    expect(buildMapa(log).liczby.status).toBe('w-toku');
  });
  it('85% liczy się ze wszystkich prób, nie tylko z ostatnich', () => {
    expect(statusDzialu(20, 20, 20, 17)).toBe('opanowany');
    expect(statusDzialu(20, 20, 24, 20)).toBe('w-toku'); // 83%
    const log = zrob('liczby', 10, 1, '2027-01-07', zrob('liczby', 10, 0, '2027-01-04'));
    expect(buildMapa(log).liczby).toMatchObject({ ok: 10, status: 'w-toku', poPowtorkach: true });
    expect(buildMapa(zrob('liczby', 9, 1, '2027-01-04')).liczby.poPowtorkach).toBe(false);
  });
  it('ostatnie próby też muszą być dobre, a pozostałe stany się nie zmieniły', () => {
    expect(statusDzialu(12, 9, 100, 95)).toBe('w-toku');
    expect(statusDzialu(0, 0, 0, 0)).toBe('niesprawdzony');
    expect(statusDzialu(4, 1, 4, 1)).toBe('do-cwiczenia');
  });
});

describe('najsłabszy dział', () => {
  it('4 dobre zadania nie wystarczą już, żeby dział wypadł z planu', () => {
    const s = TRENINGOWE[0];
    const w = [{ sheetId: s.id, finishedAt: '2027-01-02T10:00:00.000Z', perTask: Object.fromEntries(s.tasks.map((t) => [t.number, [t.dzialy[0] === 'figury-plaskie' ? 0 : t.points, t.points]])) } as unknown as Attempt];
    expect(najslabszyDzial(w, zrob('figury-plaskie', 4, 1, '2027-01-04'))?.dzial).toBe('figury-plaskie');
    expect(najslabszyDzial(w, zrob('figury-plaskie', 10, 1, '2027-01-04'))).toBeUndefined();
  });
});

describe('nagrody za dział są jednorazowe i nie przepadają', () => {
  const stan = () => { const z = dopiszXp(DZIS); return { xp: z.xp, poziom: z.poziom, krysztaly: zdobyte(DZIS) }; };
  it('utrata i ponowne opanowanie nic nie zabiera i nic nie dodaje', () => {
    const dobry = zrob('liczby', 10, 1, '2027-01-04');
    store.setTaskLog(dobry);
    expect(dopiszOdznaki(DZIS)).toContain('dzial');
    const przed = stan();
    expect(przed).toEqual({ xp: 40, poziom: 0, krysztaly: 30 });
    for (let i = 0; i < 3; i++) {
      store.setTaskLog(zrob('liczby', 5, 0, '2027-01-08', dobry));
      expect(buildMapa(store.getTaskLog()).liczby.status).not.toBe('opanowany');
      expect(stan()).toEqual(przed);
      expect(dopiszOdznaki(DZIS)).toEqual([]);
      store.setTaskLog(dobry);
      expect(buildMapa(store.getTaskLog()).liczby.status).toBe('opanowany');
      expect(stan()).toEqual(przed);
      expect(dopiszOdznaki(DZIS)).toEqual([]);
    }
  });
  it('stare konto: działy zaliczone starym progiem tracą stan, ale XP, forma, kryształy, odznaki i zakupy zostają', () => {
    const D: Dzial[] = ['liczby', 'bryly', 'figury-plaskie', 'wyrazenia-rownania'];
    store.setTaskLog(D.reduce((l, d) => zrob(d, 5, 1, '2026-12-20', l), {} as TaskLog)); // po 5 zadań: stary próg tak, nowy nie
    store.setXp({ ...Object.fromEntries(D.map((d) => [`m:${d}`, 40])), 'a:cke-2025-maj': 90, 'a:cke-2025-czerwiec': 90, '2026-12-21': 72, 'd:2026-12-21': 6 });
    store.setOdznaki({ dzial: '2026-12-20', dzialy4: '2026-12-21' });
    store.setZ8({ tygodnie: 20 });
    wybierzSciezke('neo');
    expect(stan()).toEqual({ xp: 412, poziom: 1, krysztaly: 6 + 40 + 120 + 50 });
    expect(kup('blekit', DZIS)).toBe(true);
    const saldoPo = saldo(DZIS);
    for (const d of D) expect(buildMapa(store.getTaskLog())[d].status).toBe('w-toku');
    dopiszOdznaki(DZIS);
    expect(stan()).toEqual({ xp: 412, poziom: 1, krysztaly: 216 });
    expect(store.getOdznaki()).toMatchObject({ dzial: '2026-12-20', dzialy4: '2026-12-21' });
    expect(store.getZakupy()).toEqual({ blekit: DZIS });
    expect(store.getZ8()).toMatchObject({ sciezka: 'neo', kolor: 'blekit' });
    expect(saldo(DZIS)).toBe(saldoPo);
    // Ponowne opanowanie nowym progiem też nie daje drugiej nagrody.
    store.setTaskLog(D.reduce((l, d) => zrob(d, 12, 1, '2027-01-10', l), store.getTaskLog()));
    expect(buildMapa(store.getTaskLog()).liczby.status).toBe('opanowany');
    expect(stan()).toEqual({ xp: 412, poziom: 1, krysztaly: 216 });
  });
  it('dwa urządzenia: ta sama nagroda z obu liczy się raz, a brak na jednym jej nie kasuje', () => {
    const k = 'zdaje8:xp';
    const m = (z: object, l: object) => JSON.parse(scal({ [k]: JSON.stringify(z) }, { [k]: JSON.stringify(l) })[k]!);
    expect(m({ 'm:liczby': 40 }, { 'm:liczby': 40, 'm:bryly': 40 })).toEqual({ 'm:liczby': 40, 'm:bryly': 40 });
    expect(m({ 'm:liczby': 40 }, { '2027-01-04': 56 })).toEqual({ 'm:liczby': 40, '2027-01-04': 56 });
  });
});
