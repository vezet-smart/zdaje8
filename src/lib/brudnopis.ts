// Brudnopis (B-59): obliczenia pomocnicze ucznia. Leżą tylko w tej przeglądarce, osobno dla każdego ucznia i zadania.
// Celowo poza `store.ts`, bo wszystko, co zapisuje store, idzie do Firestore. Nie trafiają też do AI ani do wyników.
import type { Dzial, Task } from '../data/types';
import { wPiaskownicy } from './store';
import { wlasciciel } from './zaleglosci';

const PREFIKS = 'zdaje8-brudnopis:';
const DNI_MS = 86_400_000;
/** Ćwiczenia pamiętamy krótko, arkusz bywa rozwiązywany na raty. */
export const WAZNOSC_DNI = 7;
export const MAX_WPISOW = 200;

/** Najdłuższy podpis wiersza, np. „zostało”. To ma być etykieta, a nie zdanie. */
export const MAX_PODPIS = 20;

export interface WierszObliczen {
  tex: string;
  /** Słowo lub dwa przed obliczeniem, wpisane zwykłą klawiaturą. */
  podpis?: string;
}

interface Wpis {
  at: number;
  wiersze: WierszObliczen[];
}

/** `sesja` to np. dzień zestawu, a `zadanie` to `task.id` (w szablonach zawiera ziarno, więc nowe liczby to nowy brudnopis). */
export const kluczBrudnopisu = (sesja: string, zadanie: string) => `${PREFIKS}${wlasciciel() ?? 'bez-konta'}:${sesja}:${zadanie}`;

/** Demo i „Widok ucznia” u rodzica: obliczenia tylko w pamięci strony, tak jak cała piaskownica. */
const wPamieci = new Map<string, string>();
const czytaj = (k: string) => (wPiaskownicy() ? wPamieci.get(k) ?? null : localStorage.getItem(k));
const usun = (k: string) => { if (wPiaskownicy()) wPamieci.delete(k); else localStorage.removeItem(k); };

export const pusty = (w: WierszObliczen) => w.tex.trim() === '' && !w.podpis;

export function czytajBrudnopis(klucz: string): WierszObliczen[] {
  try {
    const w = JSON.parse(czytaj(klucz) ?? 'null') as { wiersze?: (WierszObliczen | string)[] } | null;
    if (!Array.isArray(w?.wiersze)) return [];
    // Pierwsza wersja próby zapisywała same teksty, bez podpisów.
    return w.wiersze.map((x) => (typeof x === 'string' ? { tex: x } : x)).filter((x) => typeof x?.tex === 'string');
  } catch {
    return [];
  }
}

export function zapiszBrudnopis(klucz: string, wiersze: WierszObliczen[], teraz = Date.now()) {
  try {
    if (wiersze.every(pusty)) return usun(klucz);
    const wpis = JSON.stringify({ at: teraz, wiersze } satisfies Wpis);
    if (wPiaskownicy()) wPamieci.set(klucz, wpis);
    else localStorage.setItem(klucz, wpis);
  } catch {
    /* brak miejsca: obliczenia zostają na ekranie do zamknięcia strony */
  }
}

const moje = () => Object.keys({ ...localStorage }).filter((k) => k.startsWith(PREFIKS));

/** Usuwa stare i nadmiarowe wpisy. Wywoływane przy otwarciu brudnopisu. */
export function sprzatnijBrudnopisy(teraz = Date.now()) {
  try {
    const wpisy = moje().map((k) => {
      let at = 0;
      try { at = Number((JSON.parse(localStorage.getItem(k) ?? '{}') as Wpis).at) || 0; } catch { /* uszkodzony wpis: do usunięcia */ }
      return { k, at };
    }).sort((a, b) => b.at - a.at);
    wpisy.forEach(({ k, at }, i) => { if (i >= MAX_WPISOW || teraz - at > WAZNOSC_DNI * DNI_MS) localStorage.removeItem(k); });
  } catch {
    /* ignoruj */
  }
}

/** „Zmień konto”: następna osoba przy tym urządzeniu nie widzi cudzych obliczeń. */
export function usunBrudnopisy() {
  wPamieci.clear();
  try {
    for (const k of moje()) localStorage.removeItem(k);
  } catch {
    /* ignoruj */
  }
}

/**
 * Wyrażenia z treści, które uczeń może wstawić jednym dotknięciem, bez żadnych przekształceń.
 * Bierzemy tylko to, co w danych zadania jest już oznaczone jako wzór, a odpowiedzi i wyjaśnień nie czytamy.
 */
export function wyrazeniaZTresci(task: Task): string[] {
  const tekst = [...task.intro, task.kind === 'choice' ? task.stem ?? '' : ''].join('\n');
  const wzory = [...tekst.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map((m) => (m[1] ?? m[2]).trim());
  const godzina = /^\d{1,2}(:|\{:\})\d{2}$/; // „17:31” to nie dzielenie
  const dzialanie = (w: string) => !godzina.test(w) && w.length > 4 && !/\\q?quad|\\text/.test(w) && /[+=:^]|.-|\\cdot|\\sqrt/.test(w);
  return [...new Set(wzory.filter(dzialanie))].slice(0, 3);
}

/** Podpowiedź do zadania, ta sama co pod treścią. Arkusz jej nie podaje, więc w brudnopisie też jej wtedy nie ma. */
export interface PodpowiedzZadania {
  tekst: string;
  otwarta: boolean;
  /** Pierwsze pokazanie. W ćwiczeniach zapisuje, że uczeń skorzystał z pomocy, niezależnie od miejsca kliknięcia. */
  onPokaz: () => void;
}

export interface Klawisz {
  /** Co widać na klawiszu. */
  znak: string;
  /** Co trafia do wiersza. `#?` to puste miejsce do wypełnienia, `#@` bierze to, co stoi przed kursorem. */
  tex: string;
  opis: string;
}

const K = {
  x: { znak: 'x', tex: 'x', opis: 'x' },
  y: { znak: 'y', tex: 'y', opis: 'y' },
  pierwiastek: { znak: '√', tex: '\\sqrt{#?}', opis: 'Pierwiastek' },
  szescienny: { znak: '∛', tex: '\\sqrt[3]{#?}', opis: 'Pierwiastek sześcienny' },
  kwadrat: { znak: '²', tex: '^{2}', opis: 'Do kwadratu' },
  szescian: { znak: '³', tex: '^{3}', opis: 'Do sześcianu' },
  potega: { znak: 'xⁿ', tex: '^{#?}', opis: 'Dowolna potęga' },
  pi: { znak: 'π', tex: '\\pi', opis: 'Pi' },
  stopien: { znak: '°', tex: '^{\\circ}', opis: 'Stopnie' },
  procent: { znak: '%', tex: '\\%', opis: 'Procent' },
} satisfies Record<string, Klawisz>;
export const KLAWISZE = K;

/** Dwa ciemne klawisze. Zależą tylko od działu, więc nie podpowiadają metody w konkretnym zadaniu. */
export const KLAWISZE_DZIALU: Record<Dzial, [Klawisz, Klawisz]> = {
  liczby: [K.x, K.procent],
  'potegi-pierwiastki': [K.pierwiastek, K.potega],
  'wyrazenia-rownania': [K.x, K.y],
  'procenty-proporcje': [K.x, K.procent],
  'figury-plaskie': [K.x, K.pierwiastek],
  bryly: [K.pierwiastek, K.szescian],
  'dane-prawdopodobienstwo': [K.x, K.procent],
};

const znak = (z: string, opis: string, tex = z): Klawisz => ({ znak: z, tex, opis });
/** Druga strona klawiatury: wszystkie pozostałe symbole. */
export const SYMBOLE: Klawisz[] = [
  K.x, K.y, znak('a', 'a'), znak('b', 'b'), znak('h', 'h'),
  K.pierwiastek, K.szescienny, K.szescian, K.potega, K.pi,
  K.stopien, K.procent, znak('≈', 'W przybliżeniu równe', '\\approx'), znak('(', 'Nawias otwierający'), znak(')', 'Nawias zamykający'),
  znak('<', 'Mniejsze', '<'), znak('>', 'Większe', '>'), znak('≤', 'Mniejsze lub równe', '\\le'), znak('≥', 'Większe lub równe', '\\ge'),
];
