// Analiza eksportu ze strony pomiaru (etap 3, krok B). Czyste funkcje, bez bazy i bez danych osobowych.
import { KOLUMNY, type Wiersz } from '../src/lib/eksportPomiaru.ts';
import { seeded } from '../src/lib/los.ts';

export function zCsv(csv: string): Wiersz[] {
  const [naglowek, ...linie] = csv.trim().split(/\r?\n/);
  if (naglowek !== KOLUMNY.join(';')) throw new Error('To nie jest eksport ze strony pomiaru albo ma inną wersję');
  const liczby = new Set(['uczen', 'dzien', 'dobrze', 'trudnosc', 'metryka']);
  const w = linie.map((l) => Object.fromEntries(l.split(';').map((v, i) => [KOLUMNY[i], liczby.has(KOLUMNY[i]) ? Number(v) : v])) as unknown as Wiersz);
  // Dane z dwóch wersji metryki mają różne umiejętności i rodziny, więc nie wolno ich liczyć razem.
  if (new Set(w.map((x) => x.metryka)).size > 1) throw new Error('Plik łączy różne wersje metryki. Zrób eksport jeszcze raz.');
  return w;
}

/** Pierwszy następny dowód w umiejętności, z innego dnia niż poprzedni. Najwyżej jeden dziennie na umiejętność. */
export function obserwacje(w: Wiersz[]): Wiersz[] {
  const ostatni = new Map<string, number>();
  return w.filter((x) => {
    const k = `${x.uczen}|${x.umiejetnosc}`;
    const byl = ostatni.get(k);
    ostatni.set(k, x.dzien);
    return byl !== undefined && x.dzien !== byl;
  });
}

export interface Podsumowanie { n: number; uczniow: number; dobre: number; odsetek: number | null; przedzial: [number, number] | null; najwiecejOdJednego: number }

/** Odsetek dobrych z przedziałem 95% z losowania całych uczniów, bo odpowiedzi jednego ucznia zależą od siebie. */
export function podsumuj(o: Wiersz[], losowan = 2000): Podsumowanie {
  const grupy = [...Map.groupBy(o, (x) => x.uczen).values()].map((g) => ({ n: g.length, d: g.reduce((a, x) => a + x.dobrze, 0) }));
  const n = o.length, dobre = grupy.reduce((a, g) => a + g.d, 0);
  const los = seeded('bootstrap');
  const proby = grupy.length < 2 ? [] : Array.from({ length: losowan }, () => {
    let sn = 0, sd = 0;
    for (let i = 0; i < grupy.length; i++) { const g = grupy[Math.floor(los() * grupy.length)]; sn += g.n; sd += g.d; }
    return sd / sn;
  }).sort((a, b) => a - b);
  return {
    n, uczniow: grupy.length, dobre, odsetek: n ? dobre / n : null,
    przedzial: proby.length ? [proby[Math.floor(losowan * 0.025)], proby[Math.floor(losowan * 0.975)]] : null,
    najwiecejOdJednego: n ? Math.max(...grupy.map((g) => g.n)) / n : 0,
  };
}
