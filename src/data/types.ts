// Model danych zadań. Tekst może zawierać wzory: $...$ (w linii) i $$...$$ (osobno).

/**
 * Działy na mapie ucznia: 7 kafelków w 4 obszarach (nazwy obszarów jak w nowej podstawie,
 * zakres według podstawy z 2024 r., na której opiera się egzamin w 2027 r.).
 * Symetria zostaje w figurach płaskich: była na egzaminie w czerwcu 2026 (zadanie 13).
 */
export type Dzial =
  | 'liczby'
  | 'potegi-pierwiastki'
  | 'wyrazenia-rownania'
  | 'procenty-proporcje'
  | 'figury-plaskie'
  | 'bryly'
  | 'dane-prawdopodobienstwo';

/** Tagi poprzeczne, niezależne od działu. */
export type Tag = 'tekstowe' | 'wykres' | 'uzasadnienie';

export interface Figure {
  /** Ścieżka do pliku w /public/figures albo inline SVG (zaczyna się od "<svg"). */
  src: string;
  alt: string;
  width?: number;
}

export interface Option {
  label: string; // A, B, C, D, E
  text: string;
}

interface TaskBase {
  id: string;
  number: number;
  points: number;
  /** Pierwszy dział jest główny (mapa, raport, przeplatanie w zestawie dziennym). */
  dzialy: Dzial[];
  tagi?: Tag[];
  /** Co sprawdza zadanie, w słowach ucznia (do raportu „co ćwiczyć”). */
  skill?: string;
  /** Akapity treści przed poleceniem. */
  intro: string[];
  figure?: Figure;
  /** Tabela danych (komórki mogą zawierać $...$). */
  table?: { head: string[]; rows: string[][] };
  /** Polecenie, np. „Wybierz właściwą odpowiedź spośród podanych.” */
  instruction: string;
  /** Wyjaśnienie krok po kroku pokazywane po sprawdzeniu. */
  explanation: string[];
  /** Pierwszy krok bez wyniku, na życzenie ucznia. Zadania z szablonów; te z arkuszy mają je w wskazowki.ts. */
  podpowiedz?: string;
  /** Opis błędu przy złej odpowiedzi (litera → tekst). Zadania z arkuszy mają je w bledy.ts. */
  bledy?: Record<string, string>;
}

/** Jedna odpowiedź spośród A–D (lub A–E). */
export interface ChoiceTask extends TaskBase {
  kind: 'choice';
  stem?: string;
  options: Option[];
  answer: string;
  /** Tylko zadania z szablonów: same dane matematyczne (patrz blizniaki/typy.ts). */
  rdzen?: string;
}

/** Ocena prawdziwości zdań P/F. */
export interface TrueFalseTask extends TaskBase {
  kind: 'truefalse';
  statements: { text: string; answer: 'P' | 'F' }[];
}

/** Uzupełnianie zdań: wybór z pary A/B oraz z pary C/D (albo T/N i uzasadnienie 1/2/3). Tekst zawiera znacznik ___ w miejscu luki. */
export interface PairTask extends TaskBase {
  kind: 'pair';
  pairs: { text: string; options: Option[]; answer: string }[];
}

export interface GradingRule {
  points: number;
  description: string;
}

/** Zadanie otwarte oceniane według zasad CKE. */
export interface OpenTask extends TaskBase {
  kind: 'open';
  hint: string;
  /** Kryteria oceniania przepisane z zasad CKE. */
  grading: GradingRule[];
  /** Wzorcowe sposoby rozwiązania. */
  solutions: { label: string; steps: string[] }[];
  /** Wynik końcowy (do szybkiego podglądu i do kontekstu AI). */
  finalAnswer: string;
}

export type Task = ChoiceTask | TrueFalseTask | PairTask | OpenTask;

export interface Sheet {
  id: string; // np. "cke-2025-maj"
  name: string; // np. "Egzamin ósmoklasisty, maj 2025"
  date: string; // ISO
  source: string; // np. "CKE"
  durationMin: number;
  maxPoints: number;
  tasks: Task[];
}

/** Odpowiedź ucznia na jedno zadanie. */
export type ClosedAnswer = string | string[] | undefined; // choice: "B"; truefalse: ["P","F"]; pair: ["B","C"]
export interface OpenAnswer {
  text?: string;
  /** Punkty po ocenie AI (albo wpisane ręcznie w trybie testowym bez klucza AI). */
  awarded?: number;
  /** 'rodzic' tylko w starszych zapisach, sprzed rezygnacji z zatwierdzania przez rodzica. */
  source?: 'ai' | 'reczne' | 'rodzic' | 'brak';
  /** Uczeń albo rodzic zgłosił, że nie zgadza się z oceną AI. Na razie zapis lokalny, wysyłka po dodaniu kont. */
  disputed?: boolean;
  /** Szczegóły oceny AI zapisane razem z punktami, żeby były widoczne po odświeżeniu (bez zdjęcia). */
  grade?: SavedGrade;
}

export interface SavedGrade {
  transcription: string;
  criteria: { description: string; met: boolean; comment: string }[];
  feedback: string;
  provider: string;
  /** Odpowiedź AI była niespójna: uczeń ma ją sprawdzić uważniej. */
  niepewna?: boolean;
}
export type AnswerMap = Record<number, ClosedAnswer | OpenAnswer>;

export const DZIALY: Record<Dzial, string> = {
  liczby: 'Liczby i działania',
  'potegi-pierwiastki': 'Potęgi i pierwiastki',
  'wyrazenia-rownania': 'Wyrażenia i równania',
  'procenty-proporcje': 'Procenty i proporcje',
  'figury-plaskie': 'Figury płaskie',
  bryly: 'Bryły',
  'dane-prawdopodobienstwo': 'Dane i prawdopodobieństwo',
};

/** Co mieści się w dziale, krótko (podpis na kafelku). */
export const DZIAL_OPIS: Record<Dzial, string> = {
  liczby: 'ułamki, kolejność działań, oś liczbowa, podzielność',
  'potegi-pierwiastki': 'działania na potęgach i pierwiastkach',
  'wyrazenia-rownania': 'wyrażenia z literami, równania',
  'procenty-proporcje': 'procenty, proporcje, prędkość',
  'figury-plaskie': 'kąty, wielokąty, koło, Pitagoras, symetria, układ współrzędnych',
  bryly: 'graniastosłupy, ostrosłupy, objętość, pole',
  'dane-prawdopodobienstwo': 'diagramy, średnia, prawdopodobieństwo',
};

export type Obszar = 'liczby' | 'algebra' | 'figury' | 'dane';

export const OBSZARY: { id: Obszar; nazwa: string; dzialy: Dzial[] }[] = [
  { id: 'liczby', nazwa: 'Liczby', dzialy: ['liczby', 'potegi-pierwiastki'] },
  { id: 'algebra', nazwa: 'Algebra', dzialy: ['wyrazenia-rownania', 'procenty-proporcje'] },
  { id: 'figury', nazwa: 'Figury', dzialy: ['figury-plaskie', 'bryly'] },
  { id: 'dane', nazwa: 'Dane i zdarzenia losowe', dzialy: ['dane-prawdopodobienstwo'] },
];

export const TAGI: Record<Tag, string> = {
  tekstowe: 'Zadanie tekstowe',
  wykres: 'Odczyt z wykresu lub tabeli',
  uzasadnienie: 'Uzasadnienie',
};

/** Nazwy działów z wersji przed 0.9 (zapisane w starszych wynikach). „Zadania tekstowe” są teraz tagiem. */
const STARE: Record<string, Dzial | undefined> = {
  procenty: 'procenty-proporcje',
  planimetria: 'figury-plaskie',
  'uklad-wspolrzednych': 'figury-plaskie',
  'statystyka-prawdopodobienstwo': 'dane-prawdopodobienstwo',
  'zadania-tekstowe': undefined,
};

/** Zamienia nazwę działu (także starą) na obecną. Zwraca undefined, gdy to już nie jest dział. */
export function normalizeDzial(d: string): Dzial | undefined {
  if (d in DZIALY) return d as Dzial;
  return STARE[d];
}

/** Sumuje punkty według działów, przeliczając stare nazwy. */
export function normalizePerDzial(per: Record<string, [number, number]>): Partial<Record<Dzial, [number, number]>> {
  const out: Partial<Record<Dzial, [number, number]>> = {};
  for (const [k, [g, m]] of Object.entries(per)) {
    const d = normalizeDzial(k);
    if (!d) continue;
    const cur = out[d] ?? [0, 0];
    out[d] = [cur[0] + g, cur[1] + m];
  }
  return out;
}
