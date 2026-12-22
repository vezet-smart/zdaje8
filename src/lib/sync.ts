// Synchronizacja danych ucznia z Firestore.
// Strony nadal czytają z localStorage (szybko, synchronicznie). Każdy zapis trafia też do Firestore,
// a przy starcie sesji dane ucznia są ściągane do localStorage. Dzięki temu panel rodzica widzi
// wyniki zrobione na innym urządzeniu.
import { collection, doc, getDocsFromServer, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { oznacz, potwierdz } from './zaleglosci';

export interface Kontekst {
  rodzinaId: string;
  /** UID konta ucznia, którego dane są w tej przeglądarce. */
  dzieckoUid: string;
  /** Rodzic tylko czyta. Uczeń czyta i zapisuje. */
  mozeZapisywac: boolean;
}

let kontekst: Kontekst | null = null;

export function ustawKontekst(k: Kontekst | null) {
  kontekst = k;
}

export function kontekstAktywny(): Kontekst | null {
  return kontekst;
}

/** `zdaje8:progress:cke-2026-maj` → `progress__cke-2026-maj` (identyfikator dokumentu bez dwukropków). */
function nazwaDokumentu(key: string): string {
  return key.replace(/^zdaje8:/, '').replace(/:/g, '__');
}

function nazwaKlucza(doc: string): string {
  return 'zdaje8:' + doc.replace(/__/g, ':');
}

function daneUcznia(k: Kontekst) {
  return collection(db, 'rodziny', k.rodzinaId, 'dzieci', k.dzieckoUid, 'dane');
}

/**
 * Wysyła wartość do Firestore. Błąd nie blokuje aplikacji, zapis lokalny już się udał.
 * Dopóki chmura nie potwierdzi, zapis jest na liście zaległości i przetrwa zamknięcie aplikacji (B-26).
 */
export function zapiszZdalnie(key: string, value: unknown) {
  const k = kontekst;
  if (k && !k.mozeZapisywac) return;
  const znacznik = oznacz(key);
  // Bez kontekstu: aplikacja wystartowała bez internetu. Wyślemy przy następnym udanym starcie.
  if (!k) return;
  setDoc(doc(daneUcznia(k), nazwaDokumentu(key)), { json: JSON.stringify(value) }).then(
    () => potwierdz(key, znacznik),
    (err) => console.warn('Zapis do Firestore nie powiódł się:', err),
  );
}

/** Ściąga wszystkie dane ucznia: { klucz w localStorage: JSON }. Niczego jeszcze nie zapisuje. */
export async function pobierzZdalnie(k: Kontekst): Promise<Record<string, string>> {
  // FromServer: zwykłe getDocs bez internetu zwraca pustą listę zamiast błędu i nowe zapisy skasowałyby historię w chmurze.
  const snap = await getDocsFromServer(daneUcznia(k));
  const out: Record<string, string> = {};
  snap.forEach((d) => {
    const json = (d.data() as { json?: string }).json;
    if (typeof json === 'string') out[nazwaKlucza(d.id)] = json;
  });
  return out;
}
