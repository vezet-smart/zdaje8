// Konta rodzica i ucznia (Firebase Auth) oraz profile w Firestore.
// Rodzic zakłada konto sam. Konto dziecka zakłada rodzic z panelu, przez drugą instancję Firebase,
// żeby nie wylogować rodzica.
import { initializeApp, deleteApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { arrayUnion, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, firebaseConfig } from './firebase';

import { PRAWNE } from '../data/prawne';
import { MAX_DZIECI, moznaDodacDziecko, type Rola } from './konto';

export type { Rola };

export interface Profil {
  uid: string;
  rola: Rola;
  /** UID konta rodzica, czyli identyfikator rodziny. */
  rodzinaId: string;
  imie: string;
}

export function obserwujLogowanie(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function pobierzProfil(uid: string): Promise<Profil | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as Profil) : null;
}

export async function zalogujSie(email: string, haslo: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, haslo);
}

export async function wylogujSie(): Promise<void> {
  await signOut(auth);
}

/**
 * Rejestracja rodzica: tworzy konto i profil rodziny.
 * Gdy poprzednia próba urwała się po założeniu konta, a przed zapisem profilu, ta sama rejestracja ją dokańcza.
 */
export async function zarejestrujRodzica(email: string, haslo: string, imie: string): Promise<void> {
  let cred: UserCredential;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, haslo);
  } catch (err) {
    if ((err as { code?: string }).code !== 'auth/email-already-in-use') throw err;
    const jest = await signInWithEmailAndPassword(auth, email, haslo).catch(() => { throw err; });
    if (await pobierzProfil(jest.user.uid)) {
      await signOut(auth);
      throw err;
    }
    cred = jest;
  }
  const profil: Profil = { uid: cred.user.uid, rola: 'rodzic', rodzinaId: cred.user.uid, imie };
  // Która wersja zasad była pokazana przy zakładaniu konta.
  await setDoc(doc(db, 'users', cred.user.uid), { ...profil, zasady: { wersja: PRAWNE.wersja, kiedy: new Date().toISOString() } });
  await setDoc(doc(db, 'rodziny', cred.user.uid), { dzieci: [] });
}

/**
 * Rodzic zakłada konto dziecka. Druga instancja Firebase tworzy użytkownika,
 * a główna sesja rodzica zostaje bez zmian.
 */
export async function zalozKontoDziecka(
  rodzic: Profil,
  email: string,
  haslo: string,
  imie: string,
): Promise<void> {
  // Limit sprawdzamy przed założeniem konta w Auth, żeby nie zostało konto bez rodziny.
  const rodzina = await getDoc(doc(db, 'rodziny', rodzic.rodzinaId));
  const liczba = ((rodzina.data()?.dzieci ?? []) as string[]).length;
  if (!moznaDodacDziecko(liczba)) {
    throw new Error(`Rodzina może mieć najwyżej ${MAX_DZIECI} dzieci.`);
  }
  const nazwa = 'uczen-' + Date.now();
  const drugaApp = initializeApp(firebaseConfig, nazwa);
  try {
    const drugiAuth = getAuth(drugaApp);
    const cred = await createUserWithEmailAndPassword(drugiAuth, email, haslo);
    const profil: Profil = { uid: cred.user.uid, rola: 'uczen', rodzinaId: rodzic.rodzinaId, imie };
    try {
      await setDoc(doc(db, 'users', cred.user.uid), profil);
    } catch (err) {
      await deleteUser(cred.user).catch(() => undefined); // bez profilu adres byłby zajęty przez konto, na które nie da się wejść
      throw err;
    }
    // merge: rodzina założona przed tym krokiem może nie mieć jeszcze dokumentu
    await setDoc(doc(db, 'rodziny', rodzic.rodzinaId), { dzieci: arrayUnion(cred.user.uid) }, { merge: true });
    await signOut(drugiAuth);
  } finally {
    await deleteApp(drugaApp);
  }
}
