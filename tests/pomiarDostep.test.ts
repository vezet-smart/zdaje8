// @vitest-environment node
// Dostęp do pomiaru (etap 3, kryterium 13) na emulatorze Firestore: `npm run test:reguly`.
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { wczytajDoPomiaru } from '../src/lib/pomiarDane';

const BEZ = !process.env.FIRESTORE_EMULATOR_HOST;
let env: RulesTestEnvironment;
const jako = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const dane = (r: string, d: string, k: string) => `rodziny/${r}/dzieci/${d}/dane/${k}`;
const NAUKA = [{ k: 'odp', at: '2026-12-24T10:00:00.000Z', key: 'cke-2025-maj#1', score: 1 }];

describe.skipIf(BEZ)('dostęp do pomiaru', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({ projectId: 'demo-zdaje8-pomiar', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
  });
  afterAll(() => env.cleanup());
  beforeEach(async () => {
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore();
      for (const [r, d] of [['mama', 'ola'], ['tata', 'ewa']]) {
        await setDoc(doc(db, 'users', r), { uid: r, rola: 'rodzic', rodzinaId: r, imie: 'Rodzic' });
        await setDoc(doc(db, 'users', d), { uid: d, rola: 'uczen', rodzinaId: r, imie: 'Dziecko' });
        await setDoc(doc(db, 'rodziny', r), { dzieci: [d] });
        for (const k of ['events', 'attempts', 'xp', 'tasklog', 'progress__cke-2026-maj']) await setDoc(doc(db, dane(r, d, k)), { json: k === 'events' ? JSON.stringify(NAUKA) : '[]' });
      }
      await setDoc(doc(db, 'uprawnieni', 'admin'), { rodziny: ['mama'] });
      await setDoc(doc(db, 'uprawnieni', 'zepsuty'), { inne: 1 });
    });
  });
  it('osoba z listy czyta historię tylko wskazanej rodziny i nic nie zapisze', async () => {
    const db = jako('admin');
    for (const k of ['events', 'attempts']) await assertSucceeds(getDoc(doc(db, dane('mama', 'ola', k))));
    await assertSucceeds(getDoc(doc(db, 'rodziny/mama')));
    for (const k of ['xp', 'tasklog', 'progress__cke-2026-maj']) await assertFails(getDoc(doc(db, dane('mama', 'ola', k))));
    await assertFails(getDocs(collection(db, 'rodziny/mama/dzieci/ola/dane')));
    await assertFails(getDoc(doc(db, 'users/ola'))); // imię
    await assertFails(getDoc(doc(db, 'users/mama')));
    for (const p of ['rodziny/tata', dane('tata', 'ewa', 'events'), dane('tata', 'ewa', 'attempts')]) await assertFails(getDoc(doc(db, p)));
    await assertFails(getDocs(collection(db, 'rodziny')));
    await assertFails(setDoc(doc(db, dane('mama', 'ola', 'events')), { json: '[]' }));
    await assertFails(setDoc(doc(db, 'rodziny/mama'), { dzieci: [] }));
  });
  it('niezalogowany, uczeń, obcy rodzic i konto z zepsutym wpisem nie mają dostępu', async () => {
    for (const kto of [null, 'ewa', 'tata', 'obcy', 'zepsuty']) for (const p of [dane('mama', 'ola', 'events'), dane('mama', 'ola', 'attempts'), 'rodziny/mama']) await assertFails(getDoc(doc(jako(kto), p)));
  });
  it('listy uprawnionych nikt nie zmieni ani nie przejrzy z aplikacji', async () => {
    for (const kto of [null, 'admin', 'mama', 'ola', 'tata']) {
      const db = jako(kto);
      for (const cel of ['admin', 'mama', 'nowy']) {
        await assertFails(setDoc(doc(db, 'uprawnieni', cel), { rodziny: ['mama', 'tata'] }));
        await assertFails(deleteDoc(doc(db, 'uprawnieni', cel)));
      }
      await assertFails(getDocs(collection(db, 'uprawnieni')));
      if (kto !== 'admin') await assertFails(getDoc(doc(db, 'uprawnieni/admin')));
    }
  });
  it('strona wczytuje dane bez imion, a bez wpisu na liście nic', async () => {
    const d = await wczytajDoPomiaru(jako('admin') as never, 'admin');
    expect(d).toEqual([{ opis: 'Rodzina 1, dziecko 1', zdarzenia: NAUKA, podejscia: [] }]);
    expect(await wczytajDoPomiaru(jako('mama') as never, 'mama')).toBeNull();
  });
  it('rodzic i uczeń czytają i zapisują jak dotąd', async () => {
    await assertSucceeds(getDocs(collection(jako('mama'), 'rodziny/mama/dzieci/ola/dane')));
    await assertSucceeds(getDocs(collection(jako('ola'), 'rodziny/mama/dzieci/ola/dane')));
    await assertSucceeds(setDoc(doc(jako('ola'), dane('mama', 'ola', 'events')), { json: '[]' }));
  });
});
