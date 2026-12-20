// Start sesji po zalogowaniu: ustala, czyje dane są w tej przeglądarce, i ściąga je z Firestore.
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { pobierzProfil, type Profil } from './auth';
import { pobierzZdalnie, ustawKontekst, type Kontekst } from './sync';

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

export async function startSesji(user: User | null = auth.currentUser): Promise<Profil | null> {
  if (!user) {
    ustawKontekst(null);
    return null;
  }
  const profil = await pobierzProfil(user.uid);
  if (!profil) {
    ustawKontekst(null);
    return null;
  }

  let dzieckoUid: string | null = null;
  if (profil.rola === 'uczen') {
    dzieckoUid = user.uid;
  } else {
    const rodzina = await getDoc(doc(db, 'rodziny', profil.rodzinaId));
    const dzieci = (rodzina.data()?.dzieci ?? []) as string[];
    dzieckoUid = dzieci[0] ?? null;
  }

  wyczyscLokalne();
  if (!dzieckoUid) {
    ustawKontekst(null);
    return profil;
  }
  const k: Kontekst = {
    rodzinaId: profil.rodzinaId,
    dzieckoUid,
    mozeZapisywac: profil.rola === 'uczen',
  };
  await pobierzZdalnie(k);
  ustawKontekst(k);
  return profil;
}
