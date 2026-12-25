// Start sesji po zalogowaniu: ustala, czyje dane są w tej przeglądarce, i ściąga je z Firestore.
import type { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { pobierzProfil, wylogujSie, type Profil } from './auth';
import { kontekstAktywny, pobierzZdalnie, ustawKontekst, wyslijZaleglosci, zapiszZdalnie, type Kontekst } from './sync';
import { odlozZaleglosci, przejmijStaryFormat, scal, ustawWlasciciela, wlasciciel, wyczyscZaleglosci, zaleglosci } from './zaleglosci';
import { imieDziecka, ktoreDziecko, type KontoAktywne } from './konto';
import { pozaPiaskownica, store } from './store';
import { ustawieniaDziecka, type Ustawienia } from './ustawienia';
import { usunBrudnopisy } from './brudnopis';
import { usunZdjecia } from './zdjecie';

let konto: KontoAktywne | null = null;

export interface DzieckoRodziny {
  uid: string;
  imie: string;
}

let dzieci: DzieckoRodziny[] = [];

/** Kto jest zalogowany w tej przeglądarce (null: nikt albo konto bez profilu). */
export function kontoAktywne(): KontoAktywne | null {
  return konto;
}

/**
 * Czyści dane z tej przeglądarki (w tym dane przykładowe), żeby nie mieszać ich z kontem.
 * Niepotwierdzone zapisy ucznia idą wcześniej do schowka i wrócą przy jego następnym logowaniu tutaj.
 */
function wyczyscLokalne() {
  odlozZaleglosci();
  ustawWlasciciela(null);
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('zdaje8:')) localStorage.removeItem(k);
    }
  } catch {
    /* ignoruj */
  }
}

/**
 * Imię dziecka z konta trafia do profilu, żeby powitanie i panel rodzica pokazywały to samo imię
 * na każdym urządzeniu. Wywoływane przed ustawieniem kontekstu, więc nie wysyła profilu do Firestore.
 */
function ustawImieDziecka(imie: string | null) {
  const p = store.getProfile();
  const nowe = imieDziecka(imie, p.childName);
  if (nowe !== p.childName) store.setProfile({ ...p, childName: nowe });
}

let nieudana = false;

/** Ostatni start sesji się nie powiódł (np. brak internetu), więc na ekranie nie ma danych z konta. */
export const sesjaNieudana = () => nieudana;

let biezaca: { uid: string | null; sesja: Promise<Profil | null> } | null = null;

/**
 * Po zalogowaniu sesję startuje i ekran logowania, i nasłuch Firebase. Równoległe starty
 * dla tego samego konta łączymy w jeden, żeby jeden nie wyzerował wyniku drugiego.
 */
export function startSesji(user: User | null = auth.currentUser): Promise<Profil | null> {
  const uid = user?.uid ?? null;
  if (biezaca && biezaca.uid === uid) return biezaca.sesja;
  const sesja: Promise<Profil | null> = uruchomSesje(user)
    .then(
      (p) => {
        if (biezaca?.sesja === sesja) nieudana = false;
        return p;
      },
      (err) => {
        if (biezaca?.sesja === sesja) nieudana = true;
        throw err;
      },
    )
    .finally(() => {
      if (biezaca?.sesja === sesja) biezaca = null;
    });
  biezaca = { uid, sesja };
  return sesja;
}

async function uruchomSesje(user: User | null): Promise<Profil | null> {
  ustawKontekst(null);
  konto = null;
  dzieci = [];
  if (!user) return null;
  const profil = await pobierzProfil(user.uid);
  if (!profil) return null;
  konto = { rola: profil.rola, imie: profil.imie };

  if (profil.rola === 'uczen') {
    await wczytajDziecko({ rodzinaId: profil.rodzinaId, dzieckoUid: user.uid, mozeZapisywac: true }, profil.imie);
    return profil;
  }

  const rodzina = await getDoc(doc(db, 'rodziny', profil.rodzinaId));
  const uids = (rodzina.data()?.dzieci ?? []) as string[];
  dzieci = await Promise.all(
    uids.map(async (uid) => {
      try {
        return { uid, imie: (await pobierzProfil(uid))?.imie ?? '' };
      } catch (err) {
        console.warn('Nie udało się odczytać imienia dziecka:', err);
        return { uid, imie: '' };
      }
    }),
  );
  const wybrane = ktoreDziecko(uids, zapamietaneDziecko());
  if (!wybrane) {
    wyczyscLokalne();
    return profil;
  }
  await wczytajDziecko(
    { rodzinaId: profil.rodzinaId, dzieckoUid: wybrane, mozeZapisywac: false },
    dzieci.find((d) => d.uid === wybrane)?.imie ?? null,
  );
  return profil;
}

/**
 * Ściąga dane jednego dziecka i zastępuje nimi dane w przeglądarce. Kontekst ustawiany na końcu, gdy dane już są.
 * Niepotwierdzone zapisy ucznia łączymy z tym, co jest w chmurze, i wysyłamy ponownie (B-26).
 */
async function wczytajDziecko(k: Kontekst, imie: string | null) {
  ustawKontekst(null);
  przejmijStaryFormat();
  const uid = k.dzieckoUid;
  let zdalne: Record<string, string>;
  try {
    zdalne = await pobierzZdalnie(k);
  } catch (err) {
    // Bez internetu uczeń ćwiczy dalej na swoich danych z tej przeglądarki. Cudzych nie pokazujemy.
    if (!k.mozeZapisywac || wlasciciel() !== uid) wyczyscLokalne();
    throw err;
  }
  const rodzina = await pobierzRodzine(k);
  // Od czyszczenia do ustawienia kontekstu bez `await`: odpowiedź kliknięta w tym czasie mogłaby zginąć.
  wyczyscLokalne();
  const polaczone = k.mozeZapisywac ? scal(zdalne, zaleglosci(uid)) : {};
  for (const [key, json] of Object.entries({ ...zdalne, ...polaczone })) {
    try {
      if (json === null) localStorage.removeItem(key);
      else localStorage.setItem(key, json);
    } catch {
      /* brak miejsca: zostanie to, co już jest */
    }
  }
  pozaPiaskownica(() => {
    store.setProfile({ ...store.getProfile(), ...ustawieniaDziecka(rodzina, uid) });
    ustawImieDziecka(imie);
  });
  wczytanoO = Date.now();
  if (k.mozeZapisywac) ustawWlasciciela(uid);
  ustawKontekst(k);
  for (const key of Object.keys(polaczone)) zapiszZdalnie(key);
  // Dopiero teraz: zapisy są znowu na liście niepotwierdzonych.
  if (k.mozeZapisywac) wyczyscZaleglosci(uid);
}

let wczytanoO = 0;
const NIEAKTUALNE_PO_MS = 60_000;

/**
 * Panel rodzica bywa otwarty całymi dniami. Po powrocie do niego ściąga nowe wyniki dziecka.
 * Najpierw pobiera, potem podmienia, więc bez internetu na ekranie zostają poprzednie dane. Zwraca, czy coś się zmieniło.
 */
export async function odswiezDziecko(teraz = Date.now()): Promise<boolean> {
  const k = kontekstAktywny();
  if (!k || k.mozeZapisywac || teraz - wczytanoO < NIEAKTUALNE_PO_MS) return false;
  const zdalne = await pobierzZdalnie(k);
  if (kontekstAktywny() !== k) return false; // w międzyczasie zmieniono dziecko albo konto
  wczytanoO = teraz;
  const PROFIL = 'zdaje8:profile';
  for (const key of Object.keys({ ...localStorage })) if (key.startsWith('zdaje8:') && key !== PROFIL && !(key in zdalne)) localStorage.removeItem(key);
  for (const [key, json] of Object.entries(zdalne)) if (key !== PROFIL) localStorage.setItem(key, json);
  return true;
}

/** Cel dzienny i data egzaminu wybrane przez rodzica. Bez nich aplikacja działa na wartościach domyślnych. */
async function pobierzRodzine(k: Kontekst): Promise<unknown> {
  try {
    return (await getDoc(doc(db, 'rodziny', k.rodzinaId))).data();
  } catch (err) {
    console.warn('Nie udało się wczytać ustawień rodzica:', err);
    return undefined;
  }
}

/** Internet wrócił: wysyła zaległości. Gdy aplikacja wystartowała bez internetu, najpierw kończy start sesji ucznia. */
export async function poPowrocieSieci(): Promise<void> {
  if (kontekstAktywny()) return wyslijZaleglosci();
  if (auth.currentUser && wlasciciel() === auth.currentUser.uid) await startSesji();
}

/** Bez internetu Firestore czeka w nieskończoność, a rodzic ma wiedzieć, że zapisu nie potwierdzono. */
const LIMIT_ZAPISU_MS = 10_000;

/** Rodzic zapisuje ustawienia aktywnego dziecka. Rzuca błąd, gdy serwer nie potwierdził zapisu. */
export async function zapiszUstawienia(u: Ustawienia): Promise<void> {
  const k = kontekstAktywny();
  if (!k || k.mozeZapisywac) throw new Error('Ustawienia zapisuje tylko rodzic.');
  let limit: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      setDoc(
        doc(db, 'rodziny', k.rodzinaId),
        { ustawienia: { [k.dzieckoUid]: { dailyGoalMin: u.dailyGoalMin, examDate: u.examDate } } },
        { merge: true },
      ),
      new Promise((_, odrzuc) => { limit = setTimeout(() => odrzuc(new Error('Brak potwierdzenia zapisu.')), LIMIT_ZAPISU_MS); }),
    ]);
  } finally {
    clearTimeout(limit);
  }
}

/** Dzieci rodziny zalogowanego rodzica (pusta lista dla konta dziecka). */
export function dzieciRodziny(): DzieckoRodziny[] {
  return dzieci;
}

/** UID dziecka, którego dane są teraz w tej przeglądarce. */
export function aktywneDziecko(): string | null {
  return kontekstAktywny()?.dzieckoUid ?? null;
}

/** Rodzic przełącza dziecko w panelu. Wybór zostaje zapamiętany na tym urządzeniu. */
export async function wybierzDziecko(uid: string): Promise<void> {
  const k = kontekstAktywny();
  const d = dzieci.find((x) => x.uid === uid);
  if (!k || k.mozeZapisywac || !d) return;
  zapamietajDziecko(uid);
  await wczytajDziecko({ rodzinaId: k.rodzinaId, dzieckoUid: uid, mozeZapisywac: false }, d.imie);
}

// Klucz spoza `zdaje8:*`, żeby wybór nie znikał przy czyszczeniu danych.
const KLUCZ_WYBORU = 'zdaje8-wybrane-dziecko';

function zapamietaneDziecko(): string | null {
  try {
    return localStorage.getItem(KLUCZ_WYBORU);
  } catch {
    return null;
  }
}

function zapamietajDziecko(uid: string) {
  try {
    localStorage.setItem(KLUCZ_WYBORU, uid);
  } catch {
    /* ignoruj */
  }
}

/**
 * „Zmień konto”: wylogowanie i wyczyszczenie danych z tej przeglądarki,
 * żeby następna osoba przy tym urządzeniu nie widziała cudzych wyników.
 */
export async function wylogujIWyczysc(): Promise<void> {
  // Ostatnia szansa na wysłanie. Co się nie uda, czeka w schowku na następne logowanie tego ucznia tutaj.
  await Promise.race([wyslijZaleglosci(), new Promise((r) => setTimeout(r, 4000))]);
  await wylogujSie();
  usunZdjecia();
  usunBrudnopisy();
  nieudana = false;
  ustawKontekst(null);
  konto = null;
  dzieci = [];
  wyczyscLokalne();
}
