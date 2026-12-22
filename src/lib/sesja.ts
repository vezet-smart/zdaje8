// Start sesji po zalogowaniu: ustala, czyje dane są w tej przeglądarce, i ściąga je z Firestore.
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { pobierzProfil, wylogujSie, type Profil } from './auth';
import { kontekstAktywny, pobierzZdalnie, ustawKontekst, type Kontekst } from './sync';
import { imieDziecka, ktoreDziecko, type KontoAktywne } from './konto';
import { lokalnePostepy, lokalnyWygrywa } from './postep';
import { store } from './store';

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
  // Niewysłany postęp arkusza ratujemy tylko na koncie dziecka, którego dane są w tej przeglądarce.
  const postepy = k.mozeZapisywac && wlascicielDanych() === k.dzieckoUid ? lokalnePostepy() : [];
  wyczyscLokalne();
  try {
    await pobierzZdalnie(k);
  } catch (err) {
    postepy.forEach((p) => store.przywrocPostep(p));
    throw err;
  }
  ustawImieDziecka(imie);
  ustawKontekst(k);
  if (k.mozeZapisywac) ustawWlasciciela(k.dzieckoUid);
  const podejscia = store.getAttempts();
  for (const p of postepy) {
    if (lokalnyWygrywa(p, store.getProgress(p.sheetId), podejscia)) store.przywrocPostep(p);
  }
}

// Klucz spoza `zdaje8:*`: czyje dane są w tej przeglądarce (UID dziecka).
const KLUCZ_WLASCICIELA = 'zdaje8-dane-dziecka';

function wlascicielDanych(): string | null {
  try {
    return localStorage.getItem(KLUCZ_WLASCICIELA);
  } catch {
    return null;
  }
}

function ustawWlasciciela(uid: string | null) {
  try {
    if (uid) localStorage.setItem(KLUCZ_WLASCICIELA, uid);
    else localStorage.removeItem(KLUCZ_WLASCICIELA);
  } catch {
    /* ignoruj */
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
  ustawWlasciciela(null);
}
