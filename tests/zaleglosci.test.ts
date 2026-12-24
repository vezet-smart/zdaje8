// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { baza, siec } = vi.hoisted(() => ({ baza: new Map<string, Record<string, unknown>>(), siec: { jest: true, zapis: true } }));
const { auth } = vi.hoisted(() => ({ auth: { currentUser: null as unknown } }));
vi.mock('../src/lib/firebase', () => ({ auth, db: {}, app: {}, firebaseConfig: {} }));
vi.mock('firebase/auth', () => ({ signOut: async () => undefined }));
vi.mock('firebase/firestore', () => {
  const snap = (p: string) => ({ id: p.split('/').pop()!, exists: () => baza.has(p), data: () => baza.get(p) });
  const online = () => { if (!siec.jest) throw new Error('offline'); };
  return {
    doc: (a: unknown, ...s: string[]) => [...(typeof a === 'string' ? [a] : []), ...s].join('/'),
    collection: (_: unknown, ...s: string[]) => s.join('/'),
    getDoc: async (p: string) => { online(); return snap(p); },
    getDocsFromServer: async (c: string) => { online(); return [...baza.keys()].filter((k) => k.startsWith(c + '/')).map(snap); },
    setDoc: async (p: string, d: Record<string, unknown>) => { online(); baza.set(p, d); },
    runTransaction: async (_: unknown, f: (t: unknown) => Promise<unknown>) => {
      const zapisy: [string, Record<string, unknown>][] = [];
      const bezSieci = () => { if (!siec.jest || !siec.zapis) throw new Error('unavailable'); };
      bezSieci();
      const w = await f({ get: async (p: string) => snap(p), set: (p: string, d: Record<string, unknown>) => zapisy.push([p, d]) });
      bezSieci();
      zapisy.forEach(([p, d]) => baza.set(p, d));
      return w;
    },
    arrayUnion: (x: unknown) => [x],
  };
});

import type { User } from 'firebase/auth';
import { poPowrocieSieci, sesjaNieudana, startSesji, wylogujIWyczysc } from '../src/lib/sesja';
import { StanKonta } from '../src/components/StanKonta';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { store, type SheetProgress } from '../src/lib/store';
import { markDone, recordOne, todaySet } from '../src/lib/practice';
import { historiaProb } from '../src/lib/proby';
import { scal } from '../src/lib/zaleglosci';
import { ustawPrzyklad } from '../src/lib/demoData';
import { buildAttempt } from '../src/lib/attempt';
import { getSheet } from '../src/data/sheets';

const login = (uid: string) => startSesji({ uid } as User);
const chwila = () => new Promise((r) => setTimeout(r, 5));
const wChmurze = (uid: string, d: string) => JSON.parse((baza.get(`rodziny/mama/dzieci/${uid}/dane/${d}`)?.json as string) ?? 'null');
const odp = () => store.getEvents().filter((e) => e.k === 'odp');
const A = 'cke-2025-maj#1', B = 'cke-2025-maj#2', C = 'cke-2025-maj#3';

beforeEach(() => {
  localStorage.clear();
  baza.clear();
  siec.jest = true;
  siec.zapis = true;
  auth.currentUser = null;
  baza.set('users/mama', { uid: 'mama', rola: 'rodzic', rodzinaId: 'mama', imie: 'Anna' });
  for (const u of ['ola', 'jan']) baza.set(`users/${u}`, { uid: u, rola: 'uczen', rodzinaId: 'mama', imie: u });
  baza.set('rodziny/mama', { dzieci: ['ola', 'jan'] });
});

describe('ćwiczenia bez internetu', () => {
  it('internet znika w trakcie: wyniki przetrwają odświeżenie i trafiają do rodzica', async () => {
    await login('ola');
    recordOne(A, 1);
    const zad = todaySet().keys[0];
    await chwila();
    siec.zapis = false;
    recordOne(B, 0);
    markDone(zad, 1);
    siec.zapis = true;
    await login('ola');
    expect(odp()).toHaveLength(3);
    expect(todaySet().done[zad]).toBe(1);
    expect(store.getTaskLog()[B as never]).toMatchObject({ box: 1 });
    await chwila();
    expect(wChmurze('ola', 'events').filter((e: { k: string }) => e.k === 'odp')).toHaveLength(3);
    await login('mama');
    expect(odp()).toHaveLength(3);
  });

  it('start bez internetu: dziecko widzi swoje dane, a nowe wyniki wysyłają się później', async () => {
    await login('ola');
    recordOne(A, 1);
    await chwila();
    siec.jest = false;
    await expect(login('ola')).rejects.toThrow();
    expect(odp()).toHaveLength(1);
    recordOne(B, 1);
    siec.jest = true;
    await login('ola');
    expect(odp()).toHaveLength(2);
    await chwila();
    expect(wChmurze('ola', 'events')).toHaveLength(2);
  });

  it('wyniki z drugiego urządzenia i z telefonu bez internetu zostają obie', async () => {
    await login('ola');
    recordOne(A, 1);
    await chwila();
    siec.zapis = false;
    recordOne(B, 1);
    // Drugie urządzenie dopisało w tym czasie C.
    const ev = wChmurze('ola', 'events');
    baza.set('rodziny/mama/dzieci/ola/dane/events', { json: JSON.stringify([...ev, { k: 'odp', at: new Date().toISOString(), key: C, score: 0 }]) });
    siec.zapis = true;
    await login('ola');
    expect(odp().map((e) => (e as { key: string }).key).sort()).toEqual([A, B, C]);
  });

  it('pola opisujące próbę przechodzą przez tryb offline, chmurę i panel rodzica (etap 2)', async () => {
    await login('ola');
    recordOne(A, 1);
    await chwila();
    siec.zapis = false;
    recordOne(B, 0, undefined, true);
    recordOne(A, 1);
    // Drugie urządzenie też zrobiło w tym czasie B i też uznało je za nowe.
    baza.set('rodziny/mama/dzieci/ola/dane/events', { json: JSON.stringify([...wChmurze('ola', 'events'), { k: 'odp', at: '2026-12-01T10:00:00.000Z', key: B, score: 1, cw: true, tresc: B, proba: 'nowe' }]) });
    siec.zapis = true;
    await login('ola');
    await chwila();
    await login('mama');
    expect(odp()).toHaveLength(4);
    expect(odp()).toContainEqual(expect.objectContaining({ key: B, score: 0, tresc: B, proba: 'nowe', podpowiedz: true }));
    expect(historiaProb(store.getEvents(), []).map((p) => [p.key, p.rodzaj])).toEqual([[B, 'nowe'], [A, 'nowe'], [B, 'powtorka'], [A, 'powtorka']]);
  });

  it('oba urządzenia online: telefon ze starymi danymi nie kasuje wyników z komputera', async () => {
    await login('ola');
    recordOne(A, 1);
    await chwila();
    const D = 'rodziny/mama/dzieci/ola/dane/';
    baza.set(D + 'events', { json: JSON.stringify([...wChmurze('ola', 'events'), { k: 'odp', at: new Date().toISOString(), key: C, score: 0 }]) });
    baza.set(D + 'tasklog', { json: JSON.stringify({ ...wChmurze('ola', 'tasklog'), [C]: { box: 1, due: '', last: '2026-12-22', seen: 1, correct: 0 } }) });
    recordOne(B, 1);
    await chwila();
    expect(wChmurze('ola', 'events')).toHaveLength(3);
    expect(Object.keys(wChmurze('ola', 'tasklog')).sort()).toEqual([A, B, C]);
    expect(odp()).toHaveLength(3); // telefon też już widzi wynik z komputera
  });

  it('powrót internetu wysyła zaległości bez ponownego otwierania aplikacji', async () => {
    auth.currentUser = { uid: 'ola' };
    await login('ola');
    siec.zapis = false;
    recordOne(A, 1);
    await chwila();
    expect(wChmurze('ola', 'events')).toBeNull();
    siec.zapis = true;
    await poPowrocieSieci();
    expect(wChmurze('ola', 'events')).toHaveLength(1);
    // Także po starcie bez internetu.
    siec.jest = false;
    await expect(login('ola')).rejects.toThrow();
    recordOne(B, 1);
    siec.jest = true;
    await poPowrocieSieci();
    await chwila();
    expect(wChmurze('ola', 'events')).toHaveLength(2);
  });

  it('odpowiedź kliknięta w trakcie wysyłania nie ginie', async () => {
    await login('ola');
    recordOne(A, 1);
    recordOne(B, 1);
    await Promise.resolve();
    recordOne(C, 1);
    await chwila();
    expect(odp()).toHaveLength(3);
    expect(wChmurze('ola', 'events')).toHaveLength(3);
    expect(localStorage.getItem('zdaje8-niewyslane')).toBe('{}');
  });

  it('zmiana konta bez internetu: nic nie ginie i nic nie trafia do innego dziecka', async () => {
    await login('ola');
    siec.zapis = false;
    recordOne(A, 1);
    await wylogujIWyczysc();
    siec.zapis = true;
    await login('jan');
    expect(odp()).toHaveLength(0);
    await login('mama');
    recordOne(B, 1); // rodzic w „Widoku ucznia”
    await login('ola');
    expect(odp().map((e) => (e as { key: string }).key)).toEqual([A]);
    await chwila();
    expect(wChmurze('jan', 'events')).toBeNull();
    expect(Object.keys(localStorage).filter((k) => k.startsWith('zdaje8-zalegle'))).toEqual([]);
  });

  it('gdy wszystko dotarło, chmura jest jedynym źródłem', async () => {
    await login('ola');
    recordOne(A, 1);
    await chwila();
    expect(localStorage.getItem('zdaje8-niewyslane')).toBe('{}');
    baza.set('rodziny/mama/dzieci/ola/dane/events', { json: '[]' });
    await login('ola');
    expect(store.getEvents()).toEqual([]);
  });
});

describe('zgodność z układem i przykładowym panelem', () => {
  it('sieć wraca, gdy otwarty jest przykładowy panel: dane się nie mieszają', async () => {
    baza.set('rodziny/mama', { dzieci: ['ola', 'jan'], ustawienia: { ola: { dailyGoalMin: 35, examDate: '2027-05-11' } } });
    auth.currentUser = { uid: 'ola' };
    await login('ola');
    siec.jest = false;
    await expect(login('ola')).rejects.toThrow();
    recordOne(A, 1);
    ustawPrzyklad('tomek');
    siec.jest = true;
    await poPowrocieSieci();
    await chwila();
    expect(store.getProfile().childName).toBe('Tomek');
    ustawPrzyklad(null);
    expect(store.getProfile()).toMatchObject({ childName: 'ola', dailyGoalMin: 35 });
    expect(odp()).toHaveLength(1);
    expect(wChmurze('ola', 'events')).toHaveLength(1);
    expect(wChmurze('ola', 'attempts')).toBeNull();
  });

  it('aktualizacja ze starszej wersji: niewysłany arkusz zostaje, także gdy pierwszy start jest bez internetu', async () => {
    localStorage.setItem('zdaje8-uczen', 'ola'); // dawny format, bez cudzysłowu
    const p = { sheetId: 'cke-2026-maj', answers: { 1: 'B' }, secondsLeft: 5, startedAt: '', updatedAt: '2026-12-22T11:00:00.000Z' };
    localStorage.setItem('zdaje8:progress:cke-2026-maj', JSON.stringify(p));
    // Bez internetu profilu nie da się pobrać, dane w przeglądarce mają zostać nietknięte.
    siec.jest = false;
    await expect(login('ola')).rejects.toThrow();
    expect(store.getProgress('cke-2026-maj')?.answers).toEqual({ 1: 'B' });
    siec.jest = true;
    await login('ola');
    expect(store.getProgress('cke-2026-maj')?.answers).toEqual({ 1: 'B' });
    await chwila();
    expect(wChmurze('ola', 'progress__cke-2026-maj').answers).toEqual({ 1: 'B' });
  });
});

describe('scalanie arkusza', () => {
  const K = 'zdaje8:progress:cke-2026-maj', P = 'zdaje8:attempts';
  const pr = (updatedAt: string, o: Partial<SheetProgress> = {}) => JSON.stringify({ sheetId: 'cke-2026-maj', answers: {}, secondsLeft: 1, startedAt: '', updatedAt, ...o });
  const a = (id: string, total: number) => ({ ...buildAttempt(getSheet('cke-2026-maj')!, {}, 1, false), id, total });

  it('wygrywa nowszy zapis', () => {
    expect(scal({ [K]: pr('1') }, { [K]: pr('2') })[K]).toBe(pr('2'));
    expect(scal({ [K]: pr('3') }, { [K]: pr('2') })).toEqual({});
  });
  it('kolejne podejście rozpoczęte bez internetu zostaje, choć w chmurze jest null po poprzednim', () => {
    expect(scal({ [K]: 'null' }, { [K]: pr('2') })[K]).toBe(pr('2'));
  });
  it('ocena dokończona na innym urządzeniu nie wraca do „czeka”, a wynik zostaje pełny', () => {
    const w = scal({ [K]: 'null', [P]: JSON.stringify([a('x', 20)]) }, { [K]: pr('2', { oddane: true, attemptId: 'x' }), [P]: JSON.stringify([a('x', 9)]) });
    expect(K in w).toBe(false);
    expect(JSON.parse(w[P]!)[0].total).toBe(20);
  });
  it('arkusz zakończony bez internetu znika też z chmury', () => {
    expect(scal({ [K]: pr('1', { oddane: true, attemptId: 'x' }) }, { [K]: null, [P]: JSON.stringify([a('x', 9)]) })[K]).toBeNull();
  });
  it('dwa urządzenia: nowsza powtórka i dłuższa sesja', () => {
    const L = 'zdaje8:tasklog', E = 'zdaje8:events', t = (last: string, box: number) => ({ box, due: '', last, seen: 1, correct: 1 });
    const w = scal(
      { [L]: JSON.stringify({ [A]: t('2026-12-23', 2), [B]: t('2026-12-20', 1) }), [E]: JSON.stringify([{ k: 'widok', at: '1', until: '5' }]) },
      { [L]: JSON.stringify({ [A]: t('2026-12-22', 1), [B]: t('2026-12-22', 3) }), [E]: JSON.stringify([{ k: 'widok', at: '1', until: '3' }]) },
    );
    expect(JSON.parse(w[L]!)).toMatchObject({ [A]: { box: 2 }, [B]: { box: 3 } });
    expect(JSON.parse(w[E]!)).toEqual([{ k: 'widok', at: '1', until: '5' }]);
  });
});

describe('komunikat, gdy dane konta się nie wczytają (B-24)', () => {
  const pasek = () => renderToStaticMarkup(createElement(StanKonta, { onPonow: () => undefined }));
  const start = async (uid: string) => { auth.currentUser = { uid }; await login(uid).catch(() => undefined); };

  it('rodzic widzi komunikat i przycisk, a po udanej próbie znika', async () => {
    siec.jest = false;
    await start('mama');
    expect(sesjaNieudana()).toBe(true);
    expect(pasek()).toContain('Spróbuj ponownie');
    siec.jest = true;
    await start('mama');
    expect(pasek()).toBe('');
  });
  it('dziecko na swoim urządzeniu wie, że może ćwiczyć, a po powrocie sieci komunikat znika', async () => {
    await start('ola');
    expect(pasek()).toBe('');
    siec.jest = false;
    await start('ola');
    expect(pasek()).toContain('Możesz ćwiczyć dalej');
    expect(pasek()).not.toContain('<button');
    siec.jest = true;
    await poPowrocieSieci();
    expect(pasek()).toBe('');
  });
  it('bez logowania nie ma komunikatu', async () => {
    auth.currentUser = null;
    await startSesji(null);
    expect(pasek()).toBe('');
  });
});
