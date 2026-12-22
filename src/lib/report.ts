// Analiza arkusza: które zadania poszły źle, jaki to był błąd i co ćwiczyć.
import type { AnswerMap, ClosedAnswer, Dzial, OpenAnswer, OpenTask, Sheet, Task } from '../data/types';
import { DZIALY } from '../data/types';
import { WRONG_WHY } from '../data/bledy';
import { isProbny } from '../data/sheets';
import { TEMATY } from '../data/tematy';
import { SZABLONY_Z_LUK, kluczSzablonu } from './blizniaki';
import { dayKey } from './store';
import { isAnswered, scoreClosed } from './grading';

export type IssueKind = 'brak' | 'pulapka' | 'zly-wybor' | 'otwarte-czesc' | 'otwarte-zero' | 'do-oceny';

export interface TaskIssue {
  task: Task;
  got: number;
  max: number;
  kind: IssueKind;
  /** Konkretny opis błędu, jeśli umiemy go wskazać (np. pułapka, w którą wpadł uczeń). */
  detail?: string;
  /** Odpowiedź ucznia jako tekst, np. „C” albo „P, F”. */
  chosen?: string;
  correct?: string;
}

export interface FocusArea {
  // practice[].sheetName to krótka nazwa (shortName)
  dzial: Dzial;
  label: string;
  lost: number;
  tasks: number[];
  skills: string[];
  tip: string;
  /** Podobne zadania z innych arkuszy do ćwiczenia. */
  practice: { sheetId: string; sheetName: string; number: number; skill?: string }[];
}

export interface SheetReport {
  issues: TaskIssue[];
  perfect: Task[];
  focus: FocusArea[];
  lostOnTraps: number;
  unansweredTail: boolean;
  summary: string;
}

/** Rada dopisywana, gdy w dziale uciekły punkty głównie w zadaniach tekstowych. */
export const TEKSTOWE_TIP = 'Oznacz literą jedną niewiadomą, resztę zapisz za jej pomocą, ułóż równanie. Na końcu sprawdź wynik w treści.';

/** Jedna rada na dział: krótko, konkretnie, dla ucznia 8. klasy. */
export const DZIAL_TIPS: Record<Dzial, string> = {
  liczby: 'Licz po kolei i zapisuj każdy krok. Przy ułamkach najpierw wspólny mianownik, przy liczbach ujemnych pilnuj znaku.',
  'potegi-pierwiastki': 'Powtórz trzy reguły: przy mnożeniu potęg wykładniki się dodaje, pierwiastek z sumy to nie suma pierwiastków, najpierw potęgi, potem mnożenie i dzielenie.',
  'wyrazenia-rownania': 'Minus przed nawiasem zmienia wszystkie znaki w nawiasie. Po rozwiązaniu równania podstaw wynik i sprawdź.',
  'procenty-proporcje': 'Zawsze pytaj: procent czego? Liczymy go od wielkości, z którą porównujemy. Obniżka o 40% oznacza płacenie 60%. Przy prędkości pilnuj jednostek: minuty zamień na godziny.',
  'figury-plaskie': 'Zacznij od rysunku i podpisz na nim wszystko, co wiesz. Szukaj trójkątów prostokątnych (Pitagoras) i sumy kątów. W układzie współrzędnych rysuj punkty na kratkach.',
  bryly: 'Rozpisz, jakie ściany ma bryła i jakie mają wymiary. Objętość ostrosłupa ma we wzorze 1/3.',
  'dane-prawdopodobienstwo': 'Średnia razy liczba elementów daje sumę. Przy diagramach dokładnie odczytuj osie i zera.',
};

const letters = (a: ClosedAnswer | undefined): string[] =>
  a === undefined ? [] : Array.isArray(a) ? (a as (string | undefined)[]).map((x) => x ?? '') : [String(a)];

function correctOf(t: Task): string {
  if (t.kind === 'choice') return t.answer;
  if (t.kind === 'pair') return t.pairs.map((p) => p.answer).join(', ');
  if (t.kind === 'truefalse') return t.statements.map((s) => s.answer).join(', ');
  return t.finalAnswer;
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/** Opis pułapki z wyjaśnienia, dopasowany do wybranej odpowiedzi, jeśli się da. */
export function trapFor(t: Task, chosen: string[]): string | undefined {
  // 1. Opis dopasowany do konkretnej złej odpowiedzi (src/data/bledy.ts)
  const why = t.bledy ?? WRONG_WHY[t.id];
  if (why) {
    if (t.kind === 'choice' && chosen[0] && chosen[0] !== t.answer && why[chosen[0]]) return why[chosen[0]];
    if (t.kind === 'pair') {
      const i = t.pairs.findIndex((p, k) => chosen[k] && chosen[k] !== p.answer && why[chosen[k]]);
      if (i >= 0) return why[chosen[i]];
    }
    if (t.kind === 'truefalse') {
      const i = t.statements.findIndex((s, k) => chosen[k] && chosen[k] !== s.answer);
      if (i >= 0 && why[String(i + 1)]) return why[String(i + 1)];
    }
  }
  // 2. Pułapka opisana w wyjaśnieniu zadania
  let generic: string | undefined;
  for (const line of t.explanation) {
    const i = line.search(/Pułapka|Uwaga na pułapkę|Uwaga:/);
    if (i < 0) continue;
    const rest = line.slice(i);
    const letter = (/^Pułapka(?: w)? ([A-D])\b/.exec(rest) ?? /odpowiedź ([A-D])\b/.exec(rest))?.[1];
    const text = rest.replace(/^(Pułapka(?: w)?(?: [A-D])?|Uwaga na pułapkę|Uwaga):?\s*/, '');
    if (letter) {
      if (chosen.includes(letter)) return cap(text);
    } else generic ??= cap(text);
  }
  return generic;
}

/** Czego brakło do kolejnego punktu, krótko i bez języka egzaminatora. */
function nextStep(t: OpenTask, got: number): string | undefined {
  const higher = [...t.grading].filter((g) => g.points > got).sort((a, b) => a.points - b.points)[0];
  if (!higher) return undefined;
  if (higher.points === t.points) return `Do ${t.points} pkt potrzebne jest pełne rozwiązanie: poprawna metoda, bezbłędne obliczenia i wynik (${t.finalAnswer}).`;
  const first = higher.description.split(/ LUB |, np\.|\. /)[0].replace(/\.$/, '').trim();
  return `Do ${higher.points} pkt brakło: ${first.charAt(0).toLowerCase()}${first.slice(1)}.`;
}

/** Krótka nazwa arkusza do list, np. „czerwiec 2026” albo „styczeń 2026 (próbny)”. */
export function shortName(s: Sheet): string {
  const m = /,\s*([^,(]+?)\s*(\(|$)/.exec(s.name);
  const base = m ? m[1] : s.name;
  return /próbny/i.test(s.name) ? `${base} (próbny)` : base;
}

/** Liczba zadań w zestawie „Ćwicz teraz” pod raportem. */
export const ZESTAW_SIZE = 5;

/**
 * Podobne zadania do zestawu „Ćwicz teraz”: ten sam dział, bez arkusza, który był pisany, i bez egzaminów próbnych.
 * Gdy błąd był w temacie, którego nie ma w arkuszach (np. koło), zaczynamy od naszych szablonów z tego tematu.
 * Najpierw zadania o podobnej umiejętności, zamknięte (sprawdza je kod), a arkusze na zmianę, żeby nie było 5 zadań z jednego.
 */
export function podobne(all: Sheet[], sheetId: string, d: Dzial, skills: string[], n = ZESTAW_SIZE): FocusArea['practice'] {
  const words = skills.join(' ').toLowerCase().split(/[^a-ząćęłńóśźż0-9]+/).filter((w) => w.length > 4);
  const cands = all
    .filter((s) => s.id !== sheetId && !isProbny(s.id))
    .flatMap((s) => s.tasks.filter((t) => t.dzialy[0] === d).map((t) => ({ s, t })))
    .map(({ s, t }) => {
      const sk = (t.skill ?? '').toLowerCase();
      const score = words.filter((w) => sk.includes(w)).length * 3 + (t.kind === 'open' ? 0 : 2);
      return { s, t, score };
    })
    .sort((a, b) => b.score - a.score || a.s.id.localeCompare(b.s.id) || a.t.number - b.t.number);
  const tematLuki = TEMATY[d].filter((t) => SZABLONY_Z_LUK.some((s) => s.dzial === d && t.skills.includes(s.skill)) && t.skills.some((s) => skills.includes(s)));
  const reszta = skills.some((s) => !tematLuki.some((t) => t.skills.includes(s)));
  const podobienstwo = (skill: string) => words.filter((w) => skill.toLowerCase().includes(w)).length;
  const ziarno = Number(dayKey().replace(/-/g, ''));
  const zLuk = SZABLONY_Z_LUK
    .filter((s) => s.dzial === d && tematLuki.some((t) => t.skills.includes(s.skill)))
    .sort((a, b) => podobienstwo(b.skill) - podobienstwo(a.skill))
    .slice(0, reszta ? 2 : n)
    .map((s) => ({ sheetId: kluczSzablonu(s).split('#')[0], sheetName: 'Ćwiczenie', number: ziarno, skill: s.skill }));
  const out: typeof cands = [];
  const used = new Map<string, number>();
  // Najwyżej 2 zadania z jednego arkusza, dopóki są inne.
  for (const limit of [2, Infinity]) {
    for (const c of cands) {
      if (out.length >= n - zLuk.length) break;
      if (out.includes(c) || (used.get(c.s.id) ?? 0) >= limit) continue;
      out.push(c);
      used.set(c.s.id, (used.get(c.s.id) ?? 0) + 1);
    }
  }
  return [...zLuk, ...out.map(({ s, t }) => ({ sheetId: s.id, sheetName: shortName(s), number: t.number, skill: t.skill }))];
}

export function buildReport(sheet: Sheet, answers: AnswerMap, all: Sheet[] = [sheet]): SheetReport {
  const issues: TaskIssue[] = [];
  const perfect: Task[] = [];
  for (const t of sheet.tasks) {
    const a = answers[t.number];
    if (t.kind === 'open') {
      const oa = a as OpenAnswer | undefined;
      const got = oa?.awarded;
      if (got === t.points) { perfect.push(t); continue; }
      if (!isAnswered(t, a) && got === undefined) { issues.push({ task: t, got: 0, max: t.points, kind: 'brak' }); continue; }
      if (got === undefined) { issues.push({ task: t, got: 0, max: t.points, kind: 'do-oceny' }); continue; }
      issues.push({ task: t, got, max: t.points, kind: got > 0 ? 'otwarte-czesc' : 'otwarte-zero', detail: nextStep(t, got), correct: t.finalAnswer });
      continue;
    }
    const ca = a as ClosedAnswer | undefined;
    const got = scoreClosed(t, ca);
    if (got === t.points) { perfect.push(t); continue; }
    const chosen = letters(ca);
    if (!isAnswered(t, a)) { issues.push({ task: t, got: 0, max: t.points, kind: 'brak', correct: correctOf(t) }); continue; }
    const trap = trapFor(t, chosen);
    issues.push({ task: t, got, max: t.points, kind: trap ? 'pulapka' : 'zly-wybor', detail: trap, chosen: chosen.join(', '), correct: correctOf(t) });
  }

  // Działy, w których uciekło najwięcej punktów
  const byDzial = new Map<Dzial, { lost: number; lostText: number; tasks: number[]; skills: Set<string> }>();
  for (const i of issues) {
    if (i.kind === 'do-oceny') continue;
    const d = i.task.dzialy[0];
    const cur = byDzial.get(d) ?? { lost: 0, lostText: 0, tasks: [], skills: new Set<string>() };
    cur.lost += i.max - i.got;
    if (i.task.tagi?.includes('tekstowe')) cur.lostText += i.max - i.got;
    cur.tasks.push(i.task.number);
    if (i.task.skill) cur.skills.add(i.task.skill);
    byDzial.set(d, cur);
  }
  const focus: FocusArea[] = [...byDzial.entries()]
    .sort((a, b) => b[1].lost - a[1].lost)
    .slice(0, 3)
    .map(([d, v]) => ({
      dzial: d,
      label: DZIALY[d],
      lost: v.lost,
      tasks: v.tasks,
      skills: [...v.skills],
      tip: v.lostText * 2 > v.lost ? `${DZIAL_TIPS[d]} ${TEKSTOWE_TIP}` : DZIAL_TIPS[d],
      practice: podobne(all, sheet.id, d, [...v.skills]),
    }));

  const lostOnTraps = issues.filter((i) => i.kind === 'pulapka').reduce((s, i) => s + i.max - i.got, 0);
  // Brak odpowiedzi w ostatnich zadaniach zwykle oznacza, że zabrakło czasu.
  const missing = issues.filter((i) => i.kind === 'brak').map((i) => i.task.number);
  const last = sheet.tasks.slice(-4).map((t) => t.number);
  const unansweredTail = missing.filter((n) => last.includes(n)).length >= 2;

  const lost = issues.filter((i) => i.kind !== 'do-oceny').reduce((s, i) => s + i.max - i.got, 0);
  const parts: string[] = [];
  if (!issues.length) parts.push('Komplet punktów. Bez błędów.');
  else {
    parts.push(`Uciekło ${lost} pkt w ${issues.filter((i) => i.kind !== 'do-oceny').length} zadaniach.`);
    if (focus[0]) parts.push(`Najwięcej w dziale: ${focus[0].label.toLowerCase()}.`);
    if (lostOnTraps) parts.push(`${lostOnTraps} pkt to typowe błędy w zadaniach zamkniętych. Przy każdym jest wyjaśnienie, skąd się wziął.`);
    if (unansweredTail) parts.push('Ostatnie zadania zostały bez odpowiedzi: prawdopodobnie zabrakło czasu.');
  }
  return { issues, perfect, focus, lostOnTraps, unansweredTail, summary: parts.join(' ') };
}

export const KIND_LABEL: Record<IssueKind, string> = {
  brak: 'Brak odpowiedzi',
  pulapka: 'Typowy błąd',
  'zly-wybor': 'Błędna odpowiedź',
  'otwarte-czesc': 'Część punktów',
  'otwarte-zero': '0 punktów',
  'do-oceny': 'Czeka na ocenę',
};
