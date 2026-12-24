// Odczyt danych do pomiaru (etap 3). Tylko do odczytu i tylko rodziny z dokumentu `uprawnieni/{uid}`.
// Prawdziwą ochroną są reguły Firestore: bez wpisu na liście serwer odmówi, cokolwiek zrobi przeglądarka.
import { doc, getDocFromServer, type Firestore } from 'firebase/firestore';
import type { Attempt, Zdarzenie } from './store';

export interface DaneUcznia {
  /** „Rodzina 1, dziecko 2”: bez imion i identyfikatorów. */
  opis: string;
  zdarzenia: Zdarzenie[];
  podejscia: Attempt[];
}

/** `null`: to konto nie ma dostępu do pomiaru. */
export async function wczytajDoPomiaru(db: Firestore, uid: string): Promise<DaneUcznia[] | null> {
  const lista = (await getDocFromServer(doc(db, 'uprawnieni', uid))).data() as { rodziny?: string[] } | undefined;
  if (!lista?.rodziny) return null;
  const tablica = async <T>(...sciezka: string[]): Promise<T[]> => {
    const json = ((await getDocFromServer(doc(db, 'rodziny', ...sciezka))).data() as { json?: string } | undefined)?.json;
    const v: unknown = json ? JSON.parse(json) : [];
    return Array.isArray(v) ? (v as T[]) : [];
  };
  const wynik: DaneUcznia[] = [];
  for (const [i, rodzina] of lista.rodziny.entries()) {
    const dzieci = ((await getDocFromServer(doc(db, 'rodziny', rodzina))).data() as { dzieci?: string[] } | undefined)?.dzieci ?? [];
    for (const [j, dziecko] of dzieci.entries()) {
      wynik.push({
        opis: `Rodzina ${i + 1}, dziecko ${j + 1}`,
        zdarzenia: await tablica<Zdarzenie>(rodzina, 'dzieci', dziecko, 'dane', 'events'),
        podejscia: await tablica<Attempt>(rodzina, 'dzieci', dziecko, 'dane', 'attempts'),
      });
    }
  }
  return wynik;
}
