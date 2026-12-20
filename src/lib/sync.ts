// Synchronizacja danych ucznia z Firestore.
// Strony nadal czytają z localStorage (szybko, synchronicznie). Każdy zapis trafia też do Firestore,
// a przy starcie sesji dane ucznia są ściągane do localStorage. Dzięki temu panel rodzica widzi
// wyniki zrobione na innym urządzeniu.
import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from './firebase';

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

/** Wysyła wartość do Firestore. Błąd nie blokuje aplikacji, zapis lokalny już się udał. */
export function zapiszZdalnie(key: string, value: unknown) {
  const k = kontekst;
  if (!k || !k.mozeZapisywac) return;
  setDoc(doc(daneUcznia(k), nazwaDokumentu(key)), { json: JSON.stringify(value) }).catch((err) =>
    console.warn('Zapis do Firestore nie powiódł się:', err),
  );
}

/** Ściąga wszystkie dane ucznia i zapisuje je w localStorage (nadpisując lokalne). */
export async function pobierzZdalnie(k: Kontekst): Promise<void> {
  const snap = await getDocs(daneUcznia(k));
  snap.forEach((d) => {
    const json = (d.data() as { json?: string }).json;
    if (typeof json !== 'string') return;
    try {
      localStorage.setItem(nazwaKlucza(d.id), json);
    } catch {
      /* brak miejsca: zostanie to, co już jest */
    }
  });
}
