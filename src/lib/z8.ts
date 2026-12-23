// Zasady robota Z8: ścieżki, progi, XP zestawu i stan. Same obliczenia, bez arkuszy, zapisu i Firebase,
// bo korzysta z nich także lekka strona startowa (B-39). Dane ucznia dokłada `xp.ts`, zakupy `krysztaly.ts`.
import { isProbny } from '../data/probne';
import type { DailySet } from './daily';
import { dayKey, poniedzialek } from './daty';

export const KOLORY = [
  { id: 'blekit', nazwa: 'Błękit', cena: 60 },
  { id: 'zielen', nazwa: 'Zieleń', cena: 60 },
  { id: 'roz', nazwa: 'Róż', cena: 60 },
] as const;
export const TLA = [
  { id: 'kratka', nazwa: 'Kratka', cena: 150 },
  { id: 'kropki', nazwa: 'Kropki', cena: 150 },
  { id: 'promienie', nazwa: 'Promienie', cena: 150 },
  { id: 'noc', nazwa: 'Noc', cena: 150 },
] as const;
export type Kolor = (typeof KOLORY)[number]['id'];
export type Tlo = (typeof TLA)[number]['id'];

export const SCIEZKI = [
  { id: 'orbit', nazwa: 'ORBIT', opis: 'Statek, który uczy się latać' },
  { id: 'lumi', nazwa: 'LUMI', opis: 'Kwiat z kryształu i światła' },
  { id: 'neo', nazwa: 'NEO', opis: 'Robot, który staje na nogi' },
] as const;
export type Sciezka = (typeof SCIEZKI)[number]['id'];

export interface StanZ8 {
  sciezka?: Sciezka;
  /** Kiedy wybrano ścieżkę: przy dwóch urządzeniach wygrywa późniejszy wybór. */
  wybrano?: string;
  /** Tygodnie nauki do egzaminu, ustalone raz. Kto zaczyna później, ma niższe progi. */
  tygodnie?: number;
  /** Wygląd za kryształy (B-34). Brak = żółty i bez tła. */
  kolor?: Kolor;
  tlo?: Tlo;
  /** Kiedy ostatnio zmieniono wygląd: przy dwóch urządzeniach wygrywa późniejszy. */
  ubrano?: string;
}

/**
 * Zapis XP: { klucz: liczba }, zawsze tylko w górę.
 * XP: „RRRR-MM-DD” punkty zestawu z dnia, „c:<dzień>” ćwiczenia poza zestawem, „a:<arkusz>”, „m:<dział>”.
 * Nie XP: „t:<poniedziałek>” liczba ukończonych zestawów, „d:<dzień>” dobre odpowiedzi w zestawie (kryształy).
 */
export type ZapisXp = Record<string, number>;

export const ZESTAWY_W_TYGODNIU = 5;
const DNI_CWICZEN = 3; // najlepsze dni w tygodniu
const PROGI = [400, 850, 1700, 3100, 4500];
export const PELNY_PLAN = 20; // tygodni
const MIN_TYGODNI = 4;

const DZIEN = /^\d{4}-\d{2}-\d{2}$/;
export const ukonczony = (s: DailySet) => s.keys.length > 0 && s.keys.every((k) => s.done[k] !== undefined);

/** 2 za odpowiedź, 8 więcej za dobrą, 12 za ukończenie: 0/6 = 24, 4/6 = 56, 6/6 = 72. */
export function xpZestawu(s: DailySet): number {
  const w = s.keys.map((k) => s.done[k]).filter((x) => x !== undefined);
  return w.length * 2 + dobreOdpowiedzi(s) * 8 + (ukonczony(s) ? 12 : 0);
}

export const dobreOdpowiedzi = (s: DailySet) => s.keys.filter((k) => (s.done[k] ?? 0) >= 0.99).length;

/** Suma XP. W tygodniu liczy się 5 najlepszych zestawów, więc nie opłaca się robić więcej na siłę. */
export function sumaXp(z: ZapisXp): number {
  let suma = najlepszeWTygodniu(z, '', ZESTAWY_W_TYGODNIU) + najlepszeWTygodniu(z, 'c:', DNI_CWICZEN);
  for (const [k, xp] of Object.entries(z)) if (k.startsWith('a:') || k.startsWith('m:')) suma += xp;
  return suma;
}

/** Suma najlepszych `ile` dni z każdego tygodnia, dla kluczy „<prefiks><dzień>”. */
export function najlepszeWTygodniu(z: ZapisXp, prefiks: string, ile: number): number {
  const tygodnie: Record<string, number[]> = {};
  for (const [k, n] of Object.entries(z)) {
    const dzien = k.slice(prefiks.length);
    if (k.startsWith(prefiks) && DZIEN.test(dzien)) (tygodnie[poniedzialek(dzien)] ??= []).push(n);
  }
  return Object.values(tygodnie).reduce((s, t) => s + t.sort((a, b) => b - a).slice(0, ile).reduce((a, b) => a + b, 0), 0);
}

/** Ostatnia forma wymaga też napisanych egzaminów próbnych, żeby był cel tuż przed egzaminem. */
export const potrzebneProbne = (tygodnie = PELNY_PLAN) => (tygodnie >= 9 ? 3 : tygodnie >= 6 ? 2 : 1);
const napisaneProbne = (z: ZapisXp) => Object.keys(z).filter((k) => k.startsWith('a:') && isProbny(k.slice(2))).length;

export function progi(tygodnie = PELNY_PLAN): number[] {
  const f = Math.min(PELNY_PLAN, Math.max(MIN_TYGODNI, tygodnie)) / PELNY_PLAN;
  return PROGI.map((p) => Math.round((p * f) / 10) * 10);
}

/** Tygodnie z rzędu z 5 zestawami. Bieżący liczy się, gdy jest pełny. Jeden słabszy tydzień nie przerywa serii, dwa już tak. */
export function seriaTygodni(z: ZapisXp, today: string): number {
  const d = new Date(poniedzialek(today) + 'T12:00:00');
  const pelny = () => (z[`t:${dayKey(d)}`] ?? 0) >= ZESTAWY_W_TYGODNIU;
  let n = pelny() ? 1 : 0;
  for (let slabe = 0; slabe < 2; ) {
    d.setDate(d.getDate() - 7);
    if (pelny()) { n++; slabe = 0; } else slabe++;
  }
  return n;
}

export interface Z8Teraz {
  xp: number;
  /** 0 = Origin, 1–5 = forma na ścieżce. */
  poziom: number;
  sciezka?: Sciezka;
  /** Próg następnej formy; brak przy ostatniej. */
  nastepny?: number;
  /** Ułamek następnego progu, 0–1: pasek mówi to samo co „900 z 1700 XP”. */
  postep: number;
  /** Można już wybrać ścieżkę, a jeszcze jej nie ma. */
  doWyboru: boolean;
  wTygodniu: number;
  seria: number;
  /** Egzaminy próbne: napisane i potrzebne do ostatniej formy. */
  probne: { napisane: number; potrzebne: number };
  kolor?: Kolor;
  tlo?: Tlo;
}

export function stanZ8(z: ZapisXp, s: StanZ8, today: string): Z8Teraz {
  const xp = sumaXp(z);
  const p = progi(s.tygodnie);
  const probne = { napisane: napisaneProbne(z), potrzebne: potrzebneProbne(s.tygodnie) };
  const zaXp = p.filter((x) => xp >= x).length;
  const poziom = zaXp === p.length && probne.napisane < probne.potrzebne ? zaXp - 1 : zaXp;
  const nastepny = p[poziom];
  return {
    xp,
    poziom,
    sciezka: s.sciezka,
    nastepny,
    postep: nastepny === undefined ? 1 : Math.min(1, xp / nastepny),
    doWyboru: poziom > 0 && !s.sciezka,
    wTygodniu: z[`t:${poniedzialek(today)}`] ?? 0,
    seria: seriaTygodni(z, today),
    probne,
    kolor: s.kolor,
    tlo: s.tlo,
  };
}

export const nazwaZ8 = (s: Z8Teraz) => (s.sciezka && s.poziom ? SCIEZKI.find((x) => x.id === s.sciezka)!.nazwa : 'Z8');

export const opisXp = (s: Z8Teraz) =>
  s.nastepny === undefined ? `${s.xp} XP, ostatnia forma`
  : s.xp >= s.nastepny ? `${s.xp} XP, brakuje próbnych: ${s.probne.potrzebne - s.probne.napisane}`
  : `${s.xp} z ${s.nastepny} XP`;

/** „1 kryształ”, „3 kryształy”, „12 kryształów”. */
export function ileKrysztalow(n: number): string {
  const d = n % 10, dd = n % 100;
  return `${n} ${n === 1 ? 'kryształ' : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? 'kryształy' : 'kryształów'}`;
}
