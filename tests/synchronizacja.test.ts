// @vitest-environment node
// Synchronizacja na prawdziwym silniku Firestore (emulator), z regułami i prawdziwymi transakcjami: `npm run test:reguly`.
// `zaleglosci.test.ts` sprawdza to samo na atrapie; tu chodzi o serializację, uprawnienia i wyścig dwóch urządzeń.
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const { fb } = vi.hoisted(() => ({ fb: { db: null as unknown } }));
vi.mock('../src/lib/firebase', () => ({ get db() { return fb.db; }, auth: { currentUser: null }, app: {}, firebaseConfig: {} }));

/** Pamięć przeglądarki. Każde urządzenie ma własną. */
class Pamiec {
  [k: string]: unknown;
  getItem(k: string) { return Object.hasOwn(this, k) ? (this[k] as string) : null; }
  setItem(k: string, v: string) { this[k] = String(v); }
  removeItem(k: string) { delete this[k]; }
}
const g = globalThis as unknown as { localStorage: Pamiec };
g.localStorage = new Pamiec();

import { recordOne, markDone, todaySet } from '../src/lib/practice';
import { historiaProb, zapiszPomoc } from '../src/lib/proby';
import { findTask } from '../src/lib/daily';
import { store, type Attempt, type Zdarzenie } from '../src/lib/store';
import { pobierzZdalnie, ustawKontekst, wyslijZaleglosci } from '../src/lib/sync';
import { niewyslane, scal, ustawWlasciciela } from '../src/lib/zaleglosci';
import { dopiszXp, polaczone } from '../src/lib/xp';
import { sumaXp } from '../src/lib/z8';

const BEZ = !process.env.FIRESTORE_EMULATOR_HOST;
const K = { rodzinaId: 'mama', dzieckoUid: 'ola', mozeZapisywac: true };
const A = 'cke-2025-maj#1', B = 'cke-2025-maj#2', C = 'cke-2025-maj#3';
let env: RulesTestEnvironment;
let telefon: Pamiec, komputer: Pamiec;

const odp = () => store.getEvents().filter((e) => e.k === 'odp');
/** Przełącza „urządzenie”, na którym działa kod aplikacji. `offline`: zapisy czekają na liście. */
const na = (p: Pamiec, offline = false) => { g.localStorage = p; ustawWlasciciela('ola'); ustawKontekst(offline ? null : K); };
/** Jak start sesji: najpierw chmura, potem łączenie z zaległościami. */
async function otworz(p: Pamiec) {
  na(p);
  const zdalne = await pobierzZdalnie(K);
  const zalegle = Object.fromEntries(Object.keys(niewyslane()).map((k) => [k, p.getItem(k)]));
  const razem = { ...zdalne, ...scal(zdalne, zalegle) };
  for (const [k, v] of Object.entries(razem)) if (v === null) p.removeItem(k); else p.setItem(k, v);
  await wyslijZaleglosci();
}
const chmura = async (d: string) => JSON.parse(((await getDoc(doc(fb.db as never, `rodziny/mama/dzieci/ola/dane/${d}`))).data() as { json: string }).json);

describe.skipIf(BEZ)('synchronizacja na emulatorze Firestore', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({ projectId: 'demo-zdaje8-sync', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
  });
  afterAll(() => env.cleanup());
  beforeEach(async () => {
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (c) => {
      await setDoc(doc(c.firestore(), 'users', 'mama'), { uid: 'mama', rola: 'rodzic', rodzinaId: 'mama', imie: 'Anna' });
      await setDoc(doc(c.firestore(), 'users', 'ola'), { uid: 'ola', rola: 'uczen', rodzinaId: 'mama', imie: 'Ola' });
      await setDoc(doc(c.firestore(), 'rodziny', 'mama'), { dzieci: ['ola'] });
    });
    fb.db = env.authenticatedContext('ola').firestore();
    telefon = new Pamiec();
    komputer = new Pamiec();
  });

  it('dwa urządzenia offline: nic nie ginie, nic się nie dubluje, rodzaje prób są przeliczone', async () => {
    na(telefon, true);
    zapiszPomoc(C, { przyklad: findTask(B)! });
    recordOne(A, 1, undefined, true);
    await new Promise((r) => setTimeout(r, 5));
    na(komputer, true);
    recordOne(A, 1);
    recordOne(B, 1);
    recordOne(C, 1);
    await otworz(telefon);
    await otworz(komputer);
    await otworz(telefon);
    await otworz(komputer);
    const ev = (await chmura('events')) as Zdarzenie[];
    expect(ev).toHaveLength(5);
    expect(store.getEvents()).toEqual(ev);
    expect(ev.filter((e) => e.k === 'odp')[0]).toMatchObject({ key: A, tresc: A, proba: 'nowe', podpowiedz: true });
    expect(historiaProb(ev, []).map((p) => [p.key, p.rodzaj, p.przyklad])).toEqual([[A, 'nowe', false], [A, 'powtorka', false], [B, 'powtorka', false], [C, 'nowe', true]]);
    expect(niewyslane()).toEqual({});
  });

  it('oba urządzenia online naraz: stara pamięć jednego nie kasuje wyników drugiego', async () => {
    await otworz(telefon);
    recordOne(A, 1);
    await wyslijZaleglosci();
    na(komputer);
    recordOne(B, 1);
    await wyslijZaleglosci();
    na(telefon);
    recordOne(C, 1);
    await wyslijZaleglosci();
    expect(((await chmura('events')) as Zdarzenie[]).map((e) => (e as { key: string }).key).sort()).toEqual([A, B, C]);
    expect(odp()).toHaveLength(3);
  });

  it('stare konto: dane bez nowych pól zostają co do znaku, a nagrody się nie zmniejszają', async () => {
    const stareZd = [{ k: 'odp', at: '2026-12-01T16:01:00.000Z', key: A, score: 1, cw: true }, { k: 'widok', at: '2026-12-01T16:00:00.000Z', until: '2026-12-01T16:20:00.000Z' }];
    const stareP = [{ id: 'a1', sheetId: 'cke-2024-maj', sheetName: 'x', finishedAt: '2026-12-02T10:00:00.000Z', total: 20, max: 30, perTask: { 1: [1, 1] }, perDzial: {}, perType: { zamkniete: [1, 1], otwarteKrotkie: [0, 0], otwarteDlugie: [0, 0] }, timeSpentSec: 60, onPaper: false }] as unknown as Attempt[];
    const xp = { '2026-11-20': 60, 't:2026-11-16': 5, 'm:kolo': 40 }, odznaki = { 'pierwszy-zestaw': '2026-11-20' }, zakupy = { kapelusz: '2026-11-21' }, z8 = { sciezka: 'kosmos', wybrano: '2026-11-20T10:00:00.000Z', tygodnie: 20 };
    for (const [d, v] of Object.entries({ events: stareZd, attempts: stareP, xp, odznaki, zakupy, z8 })) await setDoc(doc(fb.db as never, `rodziny/mama/dzieci/ola/dane/${d}`), { json: JSON.stringify(v) });
    await otworz(telefon);
    const przed = sumaXp(polaczone());
    markDone(todaySet().keys[0], 1);
    recordOne(A, 1);
    dopiszXp();
    await wyslijZaleglosci();
    await otworz(komputer);
    expect(odp().at(-1)).toMatchObject({ key: A, proba: 'powtorka' });
    const ev = (await chmura('events')) as Zdarzenie[];
    for (const e of stareZd) expect(ev).toContainEqual(e);
    expect(await chmura('attempts')).toEqual(stareP);
    expect(await chmura('xp')).toMatchObject(xp);
    expect([await chmura('odznaki'), await chmura('zakupy'), await chmura('z8')]).toEqual([odznaki, zakupy, expect.objectContaining(z8)]);
    expect(sumaXp(polaczone())).toBeGreaterThanOrEqual(przed);
  });

  it('rodzic czyta nowe pola, ale niczego nie zapisze', async () => {
    await otworz(telefon);
    recordOne(A, 1);
    await wyslijZaleglosci();
    fb.db = env.authenticatedContext('mama').firestore();
    const zdalne = await pobierzZdalnie({ ...K, mozeZapisywac: false });
    expect(JSON.parse(zdalne['zdaje8:events'])[0]).toMatchObject({ tresc: A, proba: 'nowe' });
    await expect(setDoc(doc(fb.db as never, 'rodziny/mama/dzieci/ola/dane/events'), { json: '[]' })).rejects.toThrow();
  });
});
