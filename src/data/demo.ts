// Kopie dwóch zadań na stronę startową, żeby nie pobierała całego banku arkuszy (B-39).
// Zgodność z arkuszami i z liczbami niżej pilnuje tests/landing.test.ts.
import type { ChoiceTask, OpenTask } from './types';

export const DEMO = { arkusz: 'cke-2022-czerwiec', numer: 9, nazwa: 'egzamin ósmoklasisty, czerwiec 2022 (termin dodatkowy)' };
export const DEMO_ZADANIE: ChoiceTask = {
  id: 'cke-2022-czerwiec-09', skill: 'Cena przed obniżką', number: 9, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
  intro: ['Biuro podróży w ramach oferty promocyjnej obniżyło cenę wycieczki o $20\\%$. Pani Anna skorzystała z promocji i za wycieczkę zapłaciła $1500$ zł.'],
  instruction: 'Jaka była cena wycieczki przed obniżką? Wybierz właściwą odpowiedź spośród podanych.',
  options: [{ label: 'A', text: '$1800$ zł' }, { label: 'B', text: '$1875$ zł' }, { label: 'C', text: '$2000$ zł' }, { label: 'D', text: '$2175$ zł' }],
  answer: 'B',
  explanation: [
    'Po obniżce o $20\\%$ płacimy $80\\%$ ceny: $0{,}8 \\cdot x = 1500$.',
    '$x = 1500 : 0{,}8 = 1875$ zł.',
    'Pułapka: dodanie $20\\%$ do $1500$ zł daje $1800$ zł, ale procent obniżki liczy się od ceny pierwotnej.',
  ],
  bledy: {
    A: '$1800$ zł to $1500$ zł plus $20\\%$ z $1500$. Ale $20\\%$ obniżki liczy się od ceny przed obniżką: $1500 : 0{,}8 = 1875$.',
    C: 'Sprawdź: $2000$ zł po obniżce o $20\\%$ to $1600$ zł, nie $1500$ zł.',
    D: 'Sprawdź: $2175 \\cdot 0{,}8 = 1740$ zł. Cena przed obniżką to $1500 : 0{,}8 = 1875$ zł.',
  },
};

export const OCENIANE = { arkusz: 'cke-2023-maj', numer: 16 };
export const OCENIANE_ZADANIE: OpenTask = {
  id: 'cke-2023-maj-16', skill: 'Układanie równania z treści zadania', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
  intro: ['Cena biletu do teatru jest o $64$ zł większa od ceny biletu do kina. Za $4$ bilety do teatru i $5$ biletów do kina zapłacono łącznie $400$ zł.'],
  instruction: 'Oblicz cenę jednego biletu do teatru. Zapisz obliczenia.',
  hint: 'Oznacz cenę biletu do kina przez $x$. Bilet do teatru kosztuje wtedy $x + 64$.',
  grading: [
    { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 80 zł. LUB próby i błędy z uwzględnieniem 80 zł, prawidłowe obliczenia i wynik.' },
    { points: 1, description: 'Poprawne równanie z jedną niewiadomą, np. 4x + 5(x − 64) = 400 albo 4(x + 64) + 5x = 400. LUB dwa równania, np. 4t + 5k = 400 oraz t = k + 64. LUB poprawne wyrażenie, np. (400 + 5 · 64) : 9 albo (400 − 4 · 64) : 9. LUB próby i błędy dla co najmniej dwóch cen bez 80 zł. LUB zapisanie kosztów 80 zł (kino) i 320 zł (teatr) przy cenach 16 zł i 80 zł.' },
    { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
  ],
  solutions: [
    { label: 'Równanie', steps: [
      '$x$ – cena biletu do kina, $x + 64$ – do teatru.',
      '$4(x + 64) + 5x = 400$, czyli $9x + 256 = 400$, $9x = 144$, $x = 16$.',
      'Bilet do teatru: $16 + 64 = 80$ zł.',
      'Sprawdzenie: $4 \\cdot 80 + 5 \\cdot 16 = 320 + 80 = 400$.',
    ] },
  ],
  finalAnswer: '80 zł',
  explanation: [],
};

/** Ile jest w środku. Po dodaniu arkusza test poda nowe liczby. */
export const BAZA = { arkusze: 22, zadania: 442, od: 2017, do: 2026 };
