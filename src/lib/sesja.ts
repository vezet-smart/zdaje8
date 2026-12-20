// Start sesji po zalogowaniu: ustala, czyje dane są w tej przeglądarce, i ściąga je z Firestore.
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { pobierzProfil, wylogujSie, type Profil } from './auth';
import { pobierzZdalnie, ustawKontekst, type Kontekst } from './sync';
import { imieDziecka, type KontoAktywne } from './konto';
import { store } from './store';

let konto: KontoAktywne | null = null;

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
  if (!user) return null;
  const profil = await pobierzProfil(user.uid);
  if (!profil) return null;
  konto = { rola: profil.rola, imie: profil.imie };

  let dzieckoUid: string | null = null;
  if (profil.rola === 'uczen') {
    dzieckoUid = user.uid;
  } else {
    const rodzina = await getDoc(doc(db, 'rodziny', profil.rodzinaId));
    const dzieci = (rodzina.data()?.dzieci ?? []) as string[];
    dzieckoUid = dzieci[0] ?? null;
  }

  wyczyscLokalne();
  if (!dzieckoUid) return profil;
  const k: Kontekst = {
    rodzinaId: profil.rodzinaId,
    dzieckoUid,
    mozeZapisywac: profil.rola === 'uczen',
  };
  await pobierzZdalnie(k);

  let imie: string | null = null;
  if (profil.rola === 'uczen') {
    imie = profil.imie;
  } else {
    try {
      imie = (await pobierzProfil(dzieckoUid))?.imie ?? null;
    } catch (err) {
      console.warn('Nie udało się odczytać imienia dziecka:', err);
    }
  }
  ustawImieDziecka(imie);

  ustawKontekst(k);
  return profil;
}

/**
 * „Zmień konto”: wylogowanie i wyczyszczenie danych z tej przeglądarki,
 * żeby następna osoba przy tym urządzeniu nie widziała cudzych wyników.
 */
export async function wylogujIWyczysc(): Promise<void> {
  await wylogujSie();
  ustawKontekst(null);
  konto = null;
  wyczyscLokalne();
}
