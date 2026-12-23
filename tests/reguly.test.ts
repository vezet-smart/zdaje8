// Reguły Firestore na emulatorze: `npm run test:reguly` (wymaga Javy). Bez emulatora testy są pomijane.
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const BEZ = !process.env.FIRESTORE_EMULATOR_HOST;
let env: RulesTestEnvironment;
const jako = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const dane = (rodzina: string, dziecko: string, klucz = 'attempts') => `rodziny/${rodzina}/dzieci/${dziecko}/dane/${klucz}`;

describe.skipIf(BEZ)('reguły Firestore', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({ projectId: 'demo-zdaje8', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
  });
  afterAll(() => env.cleanup());
  beforeEach(async () => {
    await env.clearFirestore();
    // Dwie rodziny: mama (ola, jan) i tata (ewa).
    await env.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore();
      for (const r of ['mama', 'tata']) await setDoc(doc(db, 'users', r), { uid: r, rola: 'rodzic', rodzinaId: r, imie: r });
      for (const [d, r] of [['ola', 'mama'], ['jan', 'mama'], ['ewa', 'tata']]) {
        await setDoc(doc(db, 'users', d), { uid: d, rola: 'uczen', rodzinaId: r, imie: d });
        for (const k of ['attempts', 'xp', 'odznaki', 'events']) await setDoc(doc(db, dane(r, d, k)), { json: '{}' });
      }
      await setDoc(doc(db, 'rodziny', 'mama'), { dzieci: ['ola', 'jan'] });
      await setDoc(doc(db, 'rodziny', 'tata'), { dzieci: ['ewa'] });
    });
  });

  it('rodzic czyta dane swoich dzieci, a nie cudzych', async () => {
    const db = jako('mama');
    for (const d of ['ola', 'jan']) {
      await assertSucceeds(getDocs(collection(db, `rodziny/mama/dzieci/${d}/dane`)));
      await assertSucceeds(getDoc(doc(db, 'users', d)));
    }
    await assertFails(getDocs(collection(db, 'rodziny/tata/dzieci/ewa/dane')));
    await assertFails(getDoc(doc(db, dane('tata', 'ewa'))));
    await assertFails(getDoc(doc(db, 'users', 'ewa')));
    await assertFails(getDoc(doc(db, 'rodziny', 'tata')));
  });
  it('uczeń czyta i zapisuje tylko własne dane, także w tej samej rodzinie', async () => {
    const db = jako('ola');
    await assertSucceeds(getDocs(collection(db, 'rodziny/mama/dzieci/ola/dane')));
    await assertSucceeds(setDoc(doc(db, dane('mama', 'ola')), { json: '[]' }));
    for (const [r, d] of [['mama', 'jan'], ['tata', 'ewa']]) {
      await assertFails(getDoc(doc(db, dane(r, d))));
      await assertFails(setDoc(doc(db, dane(r, d)), { json: '[]' }));
    }
    await assertFails(setDoc(doc(db, dane('tata', 'ola')), { json: '[]' })); // własny identyfikator w cudzej rodzinie
    await assertFails(getDoc(doc(db, 'users', 'jan')));
  });
  it('punktów, XP i odznak nie zmieni rodzic, rodzeństwo, obcy ani niezalogowany', async () => {
    for (const kto of ['mama', 'jan', 'tata', 'ewa', 'obcy', null]) for (const k of ['attempts', 'xp', 'odznaki']) {
      await assertFails(setDoc(doc(jako(kto), dane('mama', 'ola', k)), { json: '{"x":1}' }));
      await assertFails(deleteDoc(doc(jako(kto), dane('mama', 'ola', k))));
    }
  });
  it('niezalogowany i konto bez profilu nie widzą niczego', async () => {
    for (const kto of [null, 'obcy']) for (const p of ['users/ola', 'rodziny/mama', dane('mama', 'ola')]) await assertFails(getDoc(doc(jako(kto), p)));
    await assertFails(getDocs(collection(jako('mama'), 'users')));
  });
  it('nikt nie zmieni sobie roli ani rodziny i nie dopisze się do cudzej', async () => {
    await assertFails(updateDoc(doc(jako('ola'), 'users/ola'), { rola: 'rodzic' }));
    await assertFails(updateDoc(doc(jako('tata'), 'users/tata'), { rodzinaId: 'mama' }));
    await assertFails(setDoc(doc(jako('obcy'), 'users/obcy'), { rola: 'uczen', rodzinaId: 'mama' }));
    await assertFails(setDoc(doc(jako('obcy'), 'users/obcy'), { rola: 'rodzic', rodzinaId: 'mama' }));
    await assertFails(setDoc(doc(jako('ola'), 'users/nowy'), { rola: 'uczen', rodzinaId: 'ola' }));
    await assertFails(setDoc(doc(jako('tata'), 'users/nowy'), { rola: 'uczen', rodzinaId: 'mama' }));
    await assertFails(deleteDoc(doc(jako('mama'), 'users/ola')));
  });
  it('dziecko nie zmienia ustawień rodziny, a rodzic ma najwyżej dwoje dzieci', async () => {
    await assertSucceeds(getDoc(doc(jako('ola'), 'rodziny/mama')));
    await assertFails(setDoc(doc(jako('ola'), 'rodziny/mama'), { ustawienia: {} }, { merge: true }));
    await assertSucceeds(setDoc(doc(jako('mama'), 'rodziny/mama'), { ustawienia: { ola: { dailyGoalMin: 30 } } }, { merge: true }));
    await assertFails(setDoc(doc(jako('mama'), 'rodziny/mama'), { dzieci: ['ola', 'jan', 'x'] }));
    await assertFails(setDoc(doc(jako('tata'), 'rodziny/mama'), { dzieci: [] }));
  });
  it('rejestracja: rodzic zakłada swój profil, rodzinę i konto dziecka', async () => {
    const db = jako('nowa');
    await assertSucceeds(setDoc(doc(db, 'users/nowa'), { uid: 'nowa', rola: 'rodzic', rodzinaId: 'nowa', imie: 'N', zasady: { wersja: '1', kiedy: 'x' } }));
    await assertSucceeds(setDoc(doc(db, 'rodziny/nowa'), { dzieci: [] }));
    await assertSucceeds(setDoc(doc(db, 'users/syn'), { uid: 'syn', rola: 'uczen', rodzinaId: 'nowa', imie: 'S' }));
    await assertSucceeds(setDoc(doc(db, 'rodziny/nowa'), { dzieci: ['syn'] }, { merge: true }));
    await assertSucceeds(setDoc(doc(jako('syn'), dane('nowa', 'syn', 'xp')), { json: '{}' }));
  });
  it('zapis ucznia ma tylko pole json, a danych nie da się skasować', async () => {
    const d = doc(jako('ola'), dane('mama', 'ola'));
    await assertFails(setDoc(d, { json: '[]', admin: true }));
    await assertFails(setDoc(d, { json: 5 }));
    await assertFails(deleteDoc(d));
  });
});
