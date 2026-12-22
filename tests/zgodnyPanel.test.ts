// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Firestore w pamięci: ścieżka dokumentu → dane.
const { baza, awaria } = vi.hoisted(() => ({ baza: new Map<string, Record<string, unknown>>(), awaria: { zapis: false } }));
vi.mock('../src/lib/firebase', () => ({ auth: {}, db: {}, app: {}, firebaseConfig: {} }));
vi.mock('firebase/firestore', () => {
  type Ob = Record<string, unknown>;
  const scal = (a: Ob, b: Ob): Ob => {
    const o = { ...a };
    for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) ? scal((o[k] as Ob) ?? {}, v as Ob) : v;
    return o;
  };
  const snap = (p: string) => ({ id: p.split('/').pop()!, exists: () => baza.has(p), data: () => baza.get(p) });
  return {
    doc: (a: unknown, ...s: string[]) => [...(typeof a === 'string' ? [a] : []), ...s].join('/'),
    collection: (_: unknown, ...s: string[]) => s.join('/'),
    getDoc: async (p: string) => snap(p),
    getDocsFromServer: async (c: string) => [...baza.keys()].filter((k) => k.startsWith(c + '/')).map(snap),
    setDoc: async (p: string, d: Ob, o?: { merge?: boolean }) => {
      if (awaria.zapis) throw new Error('offline');
      baza.set(p, o?.merge ? scal(baza.get(p) ?? {}, d) : d);
    },
    runTransaction: async (_: unknown, f: (t: unknown) => Promise<unknown>) => {
      if (awaria.zapis) throw new Error('offline');
      return f({ get: async (p: string) => snap(p), set: (p: string, d: Ob) => baza.set(p, d) });
    },
    arrayUnion: (x: unknown) => [x],
  };
});

import type { User } from 'firebase/auth';
import { startSesji, wybierzDziecko, zapiszUstawienia } from '../src/lib/sesja';
import { store, EXAM_DATE, type SheetProgress } from '../src/lib/store';
import { bladUstawien, ustawieniaDziecka } from '../src/lib/ustawienia';
import { buildAttempt } from '../src/lib/attempt';
import { getSheet } from '../src/data/sheets';

/** Logowanie po wysłaniu poprzednich zapisów. */
const login = async (uid: string) => { await new Promise((r) => setTimeout(r, 5)); return startSesji({ uid } as User); };

beforeEach(() => {
  localStorage.clear();
  baza.clear();
  awaria.zapis = false;
  baza.set('users/mama', { uid: 'mama', rola: 'rodzic', rodzinaId: 'mama', imie: 'Anna' });
  baza.set('users/ola', { uid: 'ola', rola: 'uczen', rodzinaId: 'mama', imie: 'Ola' });
  baza.set('users/jan', { uid: 'jan', rola: 'uczen', rodzinaId: 'mama', imie: 'Jan' });
  baza.set('rodziny/mama', { dzieci: ['ola', 'jan'] });
});

describe('ustawienia rodzica', () => {
  it('docierają do dziecka i zostają u rodzica po odświeżeniu, osobno dla każdego dziecka', async () => {
    await login('mama');
    await zapiszUstawienia({ dailyGoalMin: 30, examDate: '2027-06-10' });
    await wybierzDziecko('jan');
    expect(store.getProfile()).toMatchObject({ dailyGoalMin: 20, examDate: EXAM_DATE });
    await zapiszUstawienia({ dailyGoalMin: 45, examDate: EXAM_DATE });
    expect(baza.get('rodziny/mama')!.dzieci).toEqual(['ola', 'jan']);

    await login('mama');
    expect(store.getProfile()).toMatchObject({ childName: 'Jan', dailyGoalMin: 45 });
    await login('ola');
    expect(store.getProfile()).toMatchObject({ childName: 'Ola', dailyGoalMin: 30, examDate: '2027-06-10' });
  });
  it('błąd zapisu nie udaje sukcesu, a dziecko nie zmienia ustawień', async () => {
    await login('mama');
    awaria.zapis = true;
    await expect(zapiszUstawienia({ dailyGoalMin: 30, examDate: EXAM_DATE })).rejects.toThrow();
    awaria.zapis = false;
    await login('ola');
    await expect(zapiszUstawienia({ dailyGoalMin: 5, examDate: EXAM_DATE })).rejects.toThrow();
  });
  it('złe wartości: komunikat przy zapisie, pominięcie przy odczycie', () => {
    expect(bladUstawien({ dailyGoalMin: 20, examDate: EXAM_DATE })).toBeNull();
    expect(bladUstawien({ dailyGoalMin: 0, examDate: EXAM_DATE })).toMatch('od 5 do 180');
    expect(bladUstawien({ dailyGoalMin: 20, examDate: '' })).toMatch('datę');
    expect(ustawieniaDziecka({ ustawienia: { ola: { dailyGoalMin: 999, examDate: 'jutro' } } }, 'ola')).toEqual({});
    expect(ustawieniaDziecka(undefined, 'ola')).toEqual({});
  });
});

describe('oddany arkusz bez ocen', () => {
  const sheet = getSheet('cke-2026-maj')!;
  const oddaj = () => {
    const a = buildAttempt(sheet, {}, 60, false);
    const p: SheetProgress = { sheetId: sheet.id, answers: {}, secondsLeft: 1, startedAt: '', updatedAt: '', oddane: true, attemptId: a.id };
    store.addAttempt(a);
    store.saveProgress(p);
    return a;
  };
  it('czeka poza wynikami, po ocenie do nich wraca', () => {
    const stary = { ...buildAttempt(sheet, {}, 60, false), id: 'stary' };
    store.addAttempt(stary);
    const a = oddaj();
    expect(store.getCzekajace().map((x) => x.id)).toEqual([a.id]);
    expect(store.getWyniki().map((x) => x.id)).toEqual(['stary']);
    store.clearProgress(sheet.id);
    expect(store.getCzekajace()).toEqual([]);
    expect(store.getWyniki()).toHaveLength(2);
  });
  it('rodzic widzi to samo co dziecko', async () => {
    await login('ola');
    const a = oddaj();
    await login('mama');
    expect(store.getCzekajace().map((x) => x.id)).toEqual([a.id]);
    await login('ola');
    store.clearProgress(sheet.id);
    await login('mama');
    expect(store.getWyniki().map((x) => x.id)).toEqual([a.id]);
  });
  it('odpowiedź, której chmura nie dostała, przetrwa odświeżenie u dziecka', async () => {
    await login('ola');
    awaria.zapis = true;
    store.saveProgress({ sheetId: sheet.id, answers: { 1: 'C' }, secondsLeft: 50, startedAt: '', updatedAt: '' });
    await Promise.resolve();
    awaria.zapis = false;
    await login('ola');
    expect(store.getProgress(sheet.id)?.answers).toEqual({ 1: 'C' });
    await login('mama');
    expect(store.getProgress(sheet.id)?.answers).toEqual({ 1: 'C' });
  });
});
