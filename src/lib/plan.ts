// „Plan do egzaminu”: w którym tygodniu jest uczeń, jaka to faza, jaki dział ma na celowniku
// i kiedy pisze kolejny egzamin próbny. Czysta funkcja: dane wchodzą parametrami, więc łatwo ją testować.
//
// Fazy (liczone wstecz od dnia egzaminu):
//   diagnoza  — dopóki uczeń nie rozwiązał żadnego pełnego arkusza (jeden arkusz treningowy z zegarem),
//   podstawy  — do 10 tygodni przed egzaminem: co tydzień jeden dział na celowniku,
//   mieszanie — od 10 do 3 tygodni przed egzaminem: wszystkie działy przemieszane, próbne co 3 tygodnie,
//   finisz    — ostatnie 3 tygodnie: ostatni egzamin próbny i powtórki błędów.
// Egzaminy próbne to 4 najnowsze arkusze (PROBNE_IDS), w soboty: ok. 10, 31, 52 i 73 dni przed egzaminem.
import { PROBNE_IDS, TRENINGOWE, getSheet } from '../data/sheets';
import type { Dzial, Sheet } from '../data/types';
import { allTasks, type TaskLog } from './daily';
import { najslabszyDzial } from './najslabszy';
import { dayKey, type Attempt } from './store';

export type Faza = 'diagnoza' | 'podstawy' | 'mieszanie' | 'finisz' | 'po-egzaminie';

export const FAZY: Record<Faza, { nazwa: string; uczen: string; rodzic: string }> = {
  diagnoza: {
    nazwa: 'Diagnoza',
    uczen: 'Codziennie 20 minut, a w weekend jeden pełny arkusz z zegarem. Po nim plan dobierze działy do ćwiczenia.',
    rodzic: 'Dziecko zaczyna od jednego pełnego arkusza (125 minut, najlepiej w weekend). Wynik pokaże, od których działów zacząć.',
  },
  podstawy: {
    nazwa: 'Podstawy',
    uczen: 'Codziennie 20 minut. W tym tygodniu w zestawie będzie więcej zadań z jednego działu.',
    rodzic: 'Dziecko ćwiczy 20 minut dziennie, od poniedziałku do piątku. Co tydzień jeden dział dostaje więcej zadań, zaczynając od najsłabszego.',
  },
  mieszanie: {
    nazwa: 'Mieszanie',
    uczen: 'Codziennie 20 minut, zadania ze wszystkich działów na zmianę. Co 3 tygodnie egzamin próbny.',
    rodzic: 'Zadania ze wszystkich działów na zmianę, jak na egzaminie. Co 3 tygodnie w sobotę pełny egzamin próbny.',
  },
  finisz: {
    nazwa: 'Finisz',
    uczen: 'Ostatni egzamin próbny i powtórki błędów. Nic nowego, tylko to, co już umiesz, ma wychodzić pewnie.',
    rodzic: 'Ostatnie tygodnie: egzamin próbny i powtórki błędów. Bez nowych tematów. Dzień przed egzaminem wolne.',
  },
  'po-egzaminie': {
    nazwa: 'Po egzaminie',
    uczen: 'Egzamin za tobą. Trzymamy kciuki za wynik!',
    rodzic: 'Egzamin już się odbył. Wyniki CKE ogłasza w lipcu.',
  },
};

/** Kolejność działów tygodnia, gdy żaden nie jest wyraźnie słaby: od największej liczby punktów na egzaminie. */
export const KOLEJNOSC_DZIALOW: Dzial[] = ['figury-plaskie', 'wyrazenia-rownania', 'procenty-proporcje', 'bryly', 'liczby', 'potegi-pierwiastki', 'dane-prawdopodobienstwo'];

/** Ile dni przed egzaminem wypadają kolejne próbne (przesuwane na poprzednią sobotę). */
const PROBNE_DNI_PRZED = [73, 52, 31, 10];
const MIESZANIE_OD = 70; // dni przed egzaminem
const FINISZ_OD = 21;
/** Szacunek: tyle nowych zadań uczeń robi w tygodniu (ok. 4 dziennie, 5 dni). */
export const NOWE_NA_TYDZIEN = 20;

export interface Probny {
  sheet: Sheet;
  /** RRRR-MM-DD: zaplanowana sobota albo dzień, w którym arkusz został oddany. */
  date: string;
  status: 'zrobiony' | 'dzis' | 'zaplanowany';
  wynik?: { total: number; max: number };
}

export interface Plan {
  examDate: string;
  today: string;
  daysLeft: number;
  /** Numer tygodnia nauki (od pierwszej aktywności) i liczba tygodni do egzaminu. */
  week: number;
  weeksTotal: number;
  faza: Faza;
  /** Odcinki faz na osi czasu (od startu do egzaminu). */
  odcinki: { faza: Faza; od: string; do: string }[];
  /** Dział tygodnia (tylko w fazie podstaw). */
  focus?: Dzial;
  focusPowod?: 'slaby' | 'kolejnosc';
  probne: Probny[];
  /** Najbliższy jeszcze nienapisany egzamin próbny. */
  nastepnyProbny?: Probny;
  /** Arkusz, który warto otworzyć teraz: diagnoza, próbny na dziś albo kolejny treningowy. */
  polecanyArkusz?: { sheet: Sheet; powod: 'diagnoza' | 'probny' | 'trening' };
  pula: { nowe: number; wszystkie: number; tygodnie: number };
}

export interface PlanInput {
  examDate: string;
  today?: string;
  attempts: Attempt[];
  /** Podejścia z pełnym wynikiem (bez czekających na ocenę). Domyślnie wszystkie. */
  wyniki?: Attempt[];
  log: TaskLog;
  activity?: Record<string, number>;
}

const DAY = 86400000;
const toDate = (d: string) => new Date(d + 'T12:00:00');
function addDays(d: string, n: number): string {
  const x = toDate(d);
  x.setDate(x.getDate() + n);
  return dayKey(x);
}
const diffDays = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);
/** Sobota w tym samym tygodniu albo wcześniej (dla soboty: ten sam dzień). */
function saturdayOnOrBefore(d: string): string {
  const day = toDate(d).getDay(); // 0 nd … 6 sob
  return addDays(d, -((day + 1) % 7));
}
function nextSaturday(d: string): string {
  const day = toDate(d).getDay();
  return addDays(d, (6 - day + 7) % 7);
}

export function buildPlan({ examDate, today = dayKey(), attempts, wyniki = attempts, log, activity = {} }: PlanInput): Plan {
  const daysLeft = Math.max(0, diffDays(today, examDate));
  const fin = addDays(examDate, -FINISZ_OD);
  const mix = addDays(examDate, -MIESZANIE_OD);

  // Start nauki: pierwsza aktywność albo pierwszy arkusz; bez historii — dziś.
  const starts = [...Object.keys(activity), ...attempts.map((a) => a.finishedAt.slice(0, 10)), today].sort();
  const start = starts[0] < today ? starts[0] : today;
  const week = Math.floor(diffDays(start, today) / 7) + 1;
  const weeksTotal = Math.max(week, Math.ceil(diffDays(start, examDate) / 7));

  const solvedFull = attempts.length > 0;
  let faza: Faza;
  if (today > examDate) faza = 'po-egzaminie';
  else if (today >= fin) faza = 'finisz';
  else if (!solvedFull) faza = 'diagnoza';
  else if (today >= mix) faza = 'mieszanie';
  else faza = 'podstawy';

  const odcinki: Plan['odcinki'] = [];
  if (start < mix) odcinki.push({ faza: 'podstawy', od: start, do: mix });
  if (start < fin) odcinki.push({ faza: 'mieszanie', od: start > mix ? start : mix, do: fin });
  odcinki.push({ faza: 'finisz', od: start > fin ? start : fin, do: examDate });

  // Egzaminy próbne: zrobione mają datę oddania, reszta idealną sobotę albo, gdy ta minęła, kolejne wolne soboty.
  const latest = (id: string) => attempts.filter((a) => a.sheetId === id).sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))[0];
  const probne: Probny[] = [];
  let najwczesniej = today; // kolejny próbny najwcześniej tego dnia
  PROBNE_IDS.forEach((id, i) => {
    const sheet = getSheet(id);
    if (!sheet) return;
    const a = latest(id);
    if (a) {
      probne.push({ sheet, date: a.finishedAt.slice(0, 10), status: 'zrobiony', wynik: { total: a.total, max: a.max } });
      return;
    }
    let date = saturdayOnOrBefore(addDays(examDate, -PROBNE_DNI_PRZED[i]));
    if (date < najwczesniej) date = nextSaturday(najwczesniej);
    najwczesniej = addDays(date, 7);
    probne.push({ sheet, date, status: date === today ? 'dzis' : 'zaplanowany' });
  });
  const nastepnyProbny = probne.find((p) => p.status !== 'zrobiony');

  // Dział tygodnia: ten, w którym uciekło najwięcej punktów w ostatnich arkuszach, inaczej po kolei według punktów na egzaminie.
  let focus: Dzial | undefined;
  let focusPowod: Plan['focusPowod'];
  if (faza === 'podstawy') {
    const slaby = najslabszyDzial(wyniki, log);
    if (slaby) {
      focus = slaby.dzial;
      focusPowod = 'slaby';
    } else {
      focus = KOLEJNOSC_DZIALOW[(week - 1) % KOLEJNOSC_DZIALOW.length];
      focusPowod = 'kolejnosc';
    }
  }

  // Arkusz do otwarcia teraz.
  const zrobione = new Set(attempts.map((a) => a.sheetId));
  const trening = TRENINGOWE.find((s) => !zrobione.has(s.id));
  let polecanyArkusz: Plan['polecanyArkusz'];
  if (faza === 'diagnoza' && trening) polecanyArkusz = { sheet: trening, powod: 'diagnoza' };
  else if (nastepnyProbny && nastepnyProbny.date <= today) polecanyArkusz = { sheet: nastepnyProbny.sheet, powod: 'probny' };
  else if (trening && faza !== 'finisz' && faza !== 'po-egzaminie') polecanyArkusz = { sheet: trening, powod: 'trening' };

  // Ile nowych zadań zostało do ćwiczeń (z arkuszy treningowych).
  const pool = allTasks(TRENINGOWE);
  const nowe = pool.filter((p) => !log[p.key]).length;

  return {
    examDate,
    today,
    daysLeft,
    week,
    weeksTotal,
    faza,
    odcinki,
    focus,
    focusPowod,
    probne,
    nastepnyProbny,
    polecanyArkusz,
    pula: { nowe, wszystkie: pool.length, tygodnie: Math.floor(nowe / NOWE_NA_TYDZIEN) },
  };
}

/** Tyle dni po ostatnim arkuszu proponujemy następny. */
export const PRZERWA_MIEDZY_ARKUSZAMI = 14;

/** Pełny arkusz treningowy do zaproponowania na weekend: pierwszy na start, potem co ok. 2 tygodnie. */
export function arkuszNaWeekend(plan: Plan, ostatni?: string): Sheet | undefined {
  const p = plan.polecanyArkusz;
  if (!p || p.powod === 'probny') return undefined;
  if (p.powod === 'diagnoza') return p.sheet;
  // Tuż przed egzaminem próbnym nie dokładamy drugiego arkusza.
  if (plan.nastepnyProbny && diffDays(plan.today, plan.nastepnyProbny.date) < 7) return undefined;
  return ostatni && diffDays(ostatni.slice(0, 10), plan.today) >= PRZERWA_MIEDZY_ARKUSZAMI ? p.sheet : undefined;
}

export const jestWeekend = (d: string) => [0, 6].includes(toDate(d).getDay());
export const dniDo = (plan: Plan, d: string) => diffDays(plan.today, d);

/** Krótka data do osi próbnych, np. „27 lut”. */
export function dataKrotka(d: string): string {
  return toDate(d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
}

/** Data po polsku, np. „sobota, 27 lutego”. */
export function dataPl(d: string, withDay = true): string {
  return toDate(d).toLocaleDateString('pl-PL', withDay ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' });
}
