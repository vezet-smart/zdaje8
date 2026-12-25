// Wspólne klocki szablonów fali B (B-53): jednostki, odmiana i dobór danych.
import { dz, odm, typ } from './przestrzen';
import type { Losowanie, Opcja, ZlaOpcja } from './typy';
import type { Los } from '../../lib/los';

/** Liczba po polsku, od 10 000 z odstępem: 15 000. */
export const li = (x: number) => { const [c, u] = dz(x).split('{,}'); return (c.length > 4 ? c.replace(/\B(?=(\d{3})+$)/g, '\\,') : c) + (u ? `{,}${u}` : ''); };
/** Liczba z najwyżej `m` miejscami po przecinku. */
export const ladna = (x: number, m = 0) => Math.abs(x * 10 ** m - Math.round(x * 10 ** m)) < 1e-7;
export const nwd = (a: number, b: number): number => (b ? nwd(b, a % b) : a);
export const op = (v: number, text: string): Opcja => ({ v, text });
/** Zła odpowiedź. Gdy błąd daje brzydką albo niedodatnią liczbę, odpada. */
export const zla = (v: number, tekst: (v: number) => string, why: string, miejsca = 0): ZlaOpcja[] => (v > 1e-9 && ladna(v, miejsca) ? [{ v, text: tekst(v), why }] : []);

const predkosc = (licznik: string, mianownik: string) => (x: number) => `$${li(x)}\\ \\frac{\\text{${licznik}}}{\\text{${mianownik}}}$`;
export const kmh = predkosc('km', 'h');
export const ms = predkosc('m', 's');
export const mmin = predkosc('m', 'min');
export const kmmin = predkosc('km', 'min');
export const cms = predkosc('cm', 's');
export const cmmin = predkosc('cm', 'min');
export const jedn = (j: string) => (x: number) => `$${li(x)}$ ${j}`;

export const GODZINY = ['godzinę', 'godziny', 'godzin'] as const;
export const MINUTY = ['minutę', 'minuty', 'minut'] as const;
/** „1 godzinę i 24 minuty”, „45 minut”, „2 godziny”. */
export const trwa = (min: number) => {
  const h = Math.floor(min / 60), m = min % 60;
  return [h && `$${h}$ ${odm(h, GODZINY)}`, m && `$${m}$ ${odm(m, MINUTY)}`].filter(Boolean).join(' i ');
};
export const godzina = (min: number) => `$${Math.floor(min / 60)}{:}${String(min % 60).padStart(2, '0')}$`;

const ileZlych = (z: Losowanie) => new Set(z.zle.map((x) => x.v.toFixed(6)).filter((v) => v !== z.dobra.v.toFixed(6))).size;
/** Rodzaj zadania, w którym zostają tylko dane dające co najmniej 3 różne typowe błędy. */
export const typB = <P>(t: { grupa?: string; dane: () => P[]; zadanie: (p: P, los: Los) => Losowanie }) =>
  typ<P>({ ...t, dane: () => t.dane().filter((p) => [0, 0.5, 0.99].every((x) => ileZlych(t.zadanie(p, () => x)) >= 3)) });
/** Co k-ty element: przy dużej przestrzeni wystarcza równomierna część. */
export const coKtory = <T>(k: number, xs: T[]) => xs.filter((_, i) => i % k === 0);
/** Wszystkie pary albo trójki wartości. */
export const pary = <A, B>(a: readonly A[], b: readonly B[]): [A, B][] => a.flatMap((x) => b.map((y): [A, B] => [x, y]));
export const trojki = <A, B, C>(a: readonly A[], b: readonly B[], c: readonly C[]): [A, B, C][] => a.flatMap((x) => pary(b, c).map(([y, z]): [A, B, C] => [x, y, z]));
/** Zestawy liczb z zadań CKE z rysunkiem: z arkuszy próbnych (na początku) i z ćwiczeń tej samej umiejętności. Szablony fali C ich nie używają. */
const ZAJETE = new Set(['6,8', '5,6,10', '6,10,11', '9,10,12', '5,15', '6,10', '5,13', '30,50', '40,50', '13,24', '17,30', '5,8', '12,16', '3,4,5', '3,5,7', '5,6,7', '5,7,9', '4,5,7,12', '5,12', '3,12', '3,6']);
export const wolne = (...x: number[]) => !ZAJETE.has([...new Set(x)].sort((a, b) => a - b).join());
/** Numery figur na rysunku. */
export const RZYM = ['I', 'II', 'III', 'IV'] as const;
/** Trójki pitagorejskie a < b < c, c najwyżej `max`. */
export const trojkiPit = (max: number) => {
  const t: [number, number, number][] = [];
  for (let c = 5; c <= max; c++) for (let a = 1; a < c; a++) { const b = Math.sqrt(c * c - a * a); if (b > a && Number.isInteger(b)) t.push([a, b, c]); }
  return t;
};
