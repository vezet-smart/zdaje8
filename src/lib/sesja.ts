// Start sesji po zalogowaniu: ustala, czyje dane są w tej przeglądarce, i ściąga je z Firestore.
import type { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { pobierzProfil, wylogujSie, type Profil } from './auth';
import { kontekstAktywny, pobierzZdalnie, ustawKontekst, zapiszZdalnie, type Kontekst } from './sync';
import { odlozPostep, przywrocPostep } from './lokalnyPostep';
import { imieDziecka, ktoreDziecko, type KontoAktywne } from './konto';
import { store } from './store';
import { ustawieniaDziecka, type Ustawienia } from './ustawienia';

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

/** Czyści dane z tej przeglądarki (w tym dane przykładowe), żeby nie mieszać ich z kontem. */
function wyczyscLokalne() {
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

let biezaca: { uid: string | null; sesja: Promise<Profil | null> } | null = null;

/**
 * Po zalogowaniu sesję startuje i ekran logowania, i nasłuch Firebase. Równoległe starty
 * dla tego samego konta łączymy w jeden, żeby jeden nie wyzerował wyniku drugiego.
 */
export function startSesji(user: User | null = auth.currentUser): Promise<Profil | null> {
  const uid = user?.uid ?? null;
  if (biezaca && biezaca.uid === uid) return biezaca.sesja;
  const sesja = uruchomSesje(user).finally(() => {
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

/** Czyści przeglądarkę i ściąga dane jednego dziecka. Kontekst ustawiany na końcu, gdy dane już są. */
async function wczytajDziecko(k: Kontekst, imie: string | null) {
  ustawKontekst(null);
  const odlozone = k.mozeZapisywac ? odlozPostep(k.dzieckoUid) : {};
  wyczyscLokalne();
  let doWyslania: string[] = [];
  try {
    await pobierzZdalnie(k);
  } finally {
    // Także gdy pobieranie się nie uda: rozpoczęty arkusz zostaje w przeglądarce.
    if (k.mozeZapisywac) doWyslania = przywrocPostep(k.dzieckoUid, odlozone);
  }
  await wczytajUstawienia(k);
  ustawImieDziecka(imie);
  ustawKontekst(k);
  for (const key of doWyslania) zapiszZdalnie(key, JSON.parse(localStorage.getItem(key) ?? 'null'));
}

/** Cel dzienny i data egzaminu wybrane przez rodzica. Bez nich aplikacja działa na wartościach domyślnych. */
async function wczytajUstawienia(k: Kontekst) {
  try {
    const rodzina = await getDoc(doc(db, 'rodziny', k.rodzinaId));
    store.setProfile({ ...store.getProfile(), ...ustawieniaDziecka(rodzina.data(), k.dzieckoUid) });
  } catch (err) {
    console.warn('Nie udało się wczytać ustawień rodzica:', err);
  }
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
  await wylogujSie();
  ustawKontekst(null);
  konto = null;
  dzieci = [];
  wyczyscLokalne();
}
