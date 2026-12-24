// Eksport pomiaru do kalibracji (etap 3): jeden wiersz na dowód i tylko pola z listy `KOLUMNY`.
// Bez imion, kont, dat, kluczy i treści zadań. Nowe pole wymaga zmiany planu, pilnuje tego tests/opanowanie.test.ts.
import { dniMiedzy, PROG, przebieg, zPrzyszlosci, type NazwaStanu, type Pomiar, type Prog } from './opanowanie';

export const KOLUMNY = ['uczen', 'umiejetnosc', 'rodzina', 'dzien', 'dobrze', 'trudnosc', 'zrodlo', 'pochodzenie', 'nowosc', 'stanPrzed', 'metryka'] as const;
export interface Wiersz {
  /** Losowy numer, inny przy każdym eksporcie. */
  uczen: number;
  umiejetnosc: string;
  rodzina: string;
  /** Liczba dni od pierwszego dowodu ucznia. */
  dzien: number;
  dobrze: 0 | 1;
  trudnosc: number;
  zrodlo: string;
  pochodzenie: string;
  nowosc: string;
  /** Stan umiejętności tuż przed tą odpowiedzią. */
  stanPrzed: NazwaStanu;
  /** Wersja przypisań, z której policzono umiejętność, rodzinę i stan. */
  metryka: number;
}

const losowa = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

/** Numery 1…n w losowej kolejności. */
function numery(n: number, los: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(los() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Uczeń z uciętą historią nie wchodzi do eksportu, a dowody z przyszłości (zły zegar) są pomijane. */
export function wiersze(pomiary: Pomiar[], teraz: Date, prog: Prog = PROG, los: () => number = losowa): Wiersz[] {
  const pelne = pomiary.filter((p) => !p.historiaUcieta);
  const nr = numery(pelne.length, los);
  return pelne.flatMap((p, i) => {
    const pierwszy = p.umiejetnosci.flatMap((u) => u.dowody.slice(0, 1)).reduce<string | null>((a, d) => (a === null || d.dzien < a ? d.dzien : a), null);
    return p.umiejetnosci.flatMap((u) => {
      const stany = przebieg(u.dowody, prog);
      return u.dowody.flatMap((d, j): Wiersz[] => (zPrzyszlosci(d.at, teraz) ? [] : [{
        uczen: nr[i], umiejetnosc: u.skillId, rodzina: d.familyId, dzien: dniMiedzy(pierwszy!, d.dzien), dobrze: d.dobrze ? 1 : 0,
        trudnosc: d.trudnosc, zrodlo: d.zrodlo, pochodzenie: d.pochodzenie, nowosc: d.nowosc, stanPrzed: j ? stany[j - 1].stan : 'brak-danych', metryka: p.wersjaMetryki,
      }]));
    });
  }).sort((a, b) => a.uczen - b.uczen); // sortowanie jest stabilne: kolejność dowodów w umiejętności zostaje
}

export const doCsv = (w: Wiersz[]): string => [KOLUMNY.join(';'), ...w.map((x) => KOLUMNY.map((k) => x[k]).join(';'))].join('\n');
