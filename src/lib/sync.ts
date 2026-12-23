// Synchronizacja danych ucznia z Firestore.
// Strony nadal czytają z localStorage (szybko, synchronicznie). Każdy zapis trafia też do Firestore,
// a przy starcie sesji dane ucznia są ściągane do localStorage. Dzięki temu panel rodzica widzi
// wyniki zrobione na innym urządzeniu.
import { collection, doc, getDocsFromServer, runTransaction } from 'firebase/firestore';
import { db } from './firebase';
import { niewyslane, oznacz, PODEJSCIA, potwierdz, scal, wlasciciel } from './zaleglosci';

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
 * Zapis do wysłania. Lokalny już się udał, więc błąd nie blokuje aplikacji.
 * Dopóki chmura nie potwierdzi, klucz jest na liście zaległości i przetrwa zamknięcie aplikacji (B-26).
 */
export function zapiszZdalnie(key: string) {
  if (kontekst && !kontekst.mozeZapisywac) return;
  oznacz(key);
  void wyslijZaleglosci();
}

const PONOWIENIE_MS = 30_000;
/** Serwer odpowiedział, ale tego zapisu nie przyjął. */
const ODRZUCONE = new Set(['permission-denied', 'invalid-argument', 'resource-exhausted']);
let wToku: Promise<void> | null = null;
let ponowienie: ReturnType<typeof setTimeout> | undefined;

/**
 * Wysyła niepotwierdzone zapisy, po jednym kluczu. Każdy najpierw łączy się z tym, co jest w chmurze,
 * więc urządzenie ze starymi danymi nie skasuje wyników z drugiego urządzenia.
 */
export function wyslijZaleglosci(): Promise<void> {
  return (wToku ??= wyslij()); // trwająca pętla zabierze też klucze dopisane w trakcie
}

async function wyslij() {
  await null; // najpierw `wToku` musi się ustawić
  clearTimeout(ponowienie);
  const odrzucone = new Map<string, string>();
  try {
    for (;;) {
      const k = kontekst;
      const nastepny = Object.entries(niewyslane()).find(([key, z]) => odrzucone.get(key) !== z);
      if (!k || !k.mozeZapisywac || !nastepny || wlasciciel() !== k.dzieckoUid) break;
      try {
        await wyslijKlucz(k, ...nastepny);
      } catch (err) {
        // Bez sieci nie ma sensu próbować dalej. Odrzucony pojedynczy zapis (np. za duży) nie może zatrzymać pozostałych.
        if (!ODRZUCONE.has((err as { code?: string }).code ?? '')) throw err;
        console.warn('Serwer odrzucił zapis', nastepny[0], err);
        odrzucone.set(...nastepny);
      }
    }
  } catch (err) {
    console.warn('Zapis do Firestore nie powiódł się, ponowię:', err);
    ponowienie = setTimeout(() => void wyslijZaleglosci(), PONOWIENIE_MS);
  } finally {
    if (odrzucone.size) ponowienie = setTimeout(() => void wyslijZaleglosci(), PONOWIENIE_MS);
    // W tym samym kroku co ostatnie sprawdzenie listy: zapis dodany chwilę później uruchomi nowe wysyłanie.
    wToku = null;
  }
}

async function wyslijKlucz(k: Kontekst, key: string, znacznik: string) {
  const lokalne = { [key]: localStorage.getItem(key), [PODEJSCIA]: localStorage.getItem(PODEJSCIA) };
  const wynik = await runTransaction(db, async (t) => {
    const zdalne: Record<string, string> = {};
    // Podejścia mówią, czy arkusz dokończono na innym urządzeniu.
    for (const x of new Set([key, PODEJSCIA])) {
      const json = ((await t.get(doc(daneUcznia(k), nazwaDokumentu(x)))).data() as { json?: string } | undefined)?.json;
      if (typeof json === 'string') zdalne[x] = json;
    }
    const w = scal(zdalne, lokalne);
    if (key in w && (w[key] ?? 'null') !== zdalne[key]) t.set(doc(daneUcznia(k), nazwaDokumentu(key)), { json: w[key] ?? 'null' });
    return w[key];
  });
  // Dane z drugiego urządzenia widać od razu, o ile nic nowego nie zapisano w trakcie wysyłania.
  if (potwierdz(key, znacznik) && kontekst === k && typeof wynik === 'string') localStorage.setItem(key, wynik);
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
