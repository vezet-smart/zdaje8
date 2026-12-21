// Konta rodzica i ucznia (Firebase Auth) oraz profile w Firestore.
// Rodzic zakłada konto sam. Konto dziecka zakłada rodzic z panelu, przez drugą instancję Firebase,
// żeby nie wylogować rodzica.
import { initializeApp, deleteApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { arrayUnion, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, firebaseConfig } from './firebase';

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

/** Rejestracja rodzica: tworzy konto i profil rodziny. */
export async function zarejestrujRodzica(email: string, haslo: string, imie: string): Promise<void> {
  const cred = await createUserWithEmailAndPassword(auth, email, haslo);
  const profil: Profil = { uid: cred.user.uid, rola: 'rodzic', rodzinaId: cred.user.uid, imie };
  await setDoc(doc(db, 'users', cred.user.uid), profil);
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
    await setDoc(doc(db, 'users', cred.user.uid), profil);
    // merge: rodzina założona przed tym krokiem może nie mieć jeszcze dokumentu
    await setDoc(doc(db, 'rodziny', rodzic.rodzinaId), { dzieci: arrayUnion(cred.user.uid) }, { merge: true });
    await signOut(drugiAuth);
  } finally {
    await deleteApp(drugaApp);
  }
}
