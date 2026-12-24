// Szablon z policzalną przestrzenią: wszystkie dopuszczalne dane są wypisane, a los wybiera jedne z nich.
// Dzięki temu test sprawdza każdy wariant, a nie próbkę, i wiadomo dokładnie, ile jest różnych zadań.
import { calk, potasuj, zListy, type Los } from '../../lib/los';
import type { Losowanie, Szablon } from './typy';

interface Typ<P> {
  /** Dane, dla których zadanie ma sens i ładne liczby. Liczone przy pierwszym użyciu. */
  dane: () => P[];
  /** Sposoby zapytania o te same dane mają wspólną grupę: po jednym z nich drugi nie jest nową treścią. */
  grupa?: string;
  zadanie: (p: P, los: Los) => Losowanie;
}
export const typ = <P>(t: Typ<P>): Typ<unknown> => t as Typ<unknown>;

export function zPrzestrzeni(opis: Omit<Szablon, 'losuj' | 'przestrzen'>, typy: Record<string, Typ<unknown>>): Szablon {
  const nazwy = Object.keys(typy);
  const pamiec = new Map<string, unknown[]>();
  const dane = (n: string) => {
    if (!pamiec.has(n)) pamiec.set(n, typy[n].dane());
    return pamiec.get(n)!;
  };
  const buduj = (n: string, p: unknown, los: Los): Losowanie => {
    const z = typy[n].zadanie(p, los);
    // Uczeń widzi 3 błędne odpowiedzi. Losowa kolejność sprawia, że raz trafia na jedne pułapki, raz na inne.
    return { ...z, zle: potasuj(los, z.zle), rdzen: `${typy[n].grupa ?? n}|${JSON.stringify(p)}` };
  };
  return {
    ...opis,
    losuj: (los) => {
      const n = zListy(los, nazwy); // najpierw sposób pytania, bo rodzaje mają różną liczbę wariantów
      const d = dane(n);
      return buduj(n, d[calk(los, 0, d.length - 1)], los);
    },
    przestrzen: () => nazwy.flatMap((n) => dane(n).map((p) => (los: Los) => buduj(n, p, los))),
  };
}

export const zakres = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const calkowita = (x: number) => Number.isInteger(x);
/** Liczba po polsku: przecinek dziesiętny. */
export const dz = (x: number) => String(Number(x.toFixed(4))).replace('.', '{,}');
/** Ile różnych złych odpowiedzi zostaje obok dobrej. */
export const rozne = (dobra: number, zle: number[]) => new Set(zle.filter((x) => x !== dobra)).size;
/** 1 książka, 3 książki, 5 książek. */
export const odm = (n: number, [jedna, kilka, wiele]: readonly [string, string, string]) => {
  const d = n % 10, s = n % 100;
  return n === 1 ? jedna : d >= 2 && d <= 4 && (s < 12 || s > 14) ? kilka : wiele;
};
