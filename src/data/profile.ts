// Przykładowi uczniowie na stronie startowej (B-41, B-42). To zapis tego, co wychodzi z danych przykładowych w demoData.ts,
// bo strona startowa ma nie pobierać arkuszy (B-39). Zgodność z panelami z /przyklad pilnuje tests/landing.test.ts.
import type { DemoKid } from '../lib/demoData';

/** Co było danego dnia: zestaw „Dzisiejsze 20 minut”, pełny arkusz albo nic. */
export type Dzien = 'zestaw' | 'arkusz' | null;

export interface ProfilDemo {
  kid: DemoKid;
  imie: string;
  dopelniacz: string;
  cel: string;
  opis: string;
  /** Punkty z 30 w trzech ostatnich arkuszach, od najstarszego. */
  wyniki: number[];
  /** Ostatnie 7 dni, na końcu dzisiaj. */
  dni: Dzien[];
  /** Dział, w którym w tych arkuszach uciekło najwięcej punktów. */
  dzial: string;
  stracone: number;
  /** Zadanie do rozmowy z ostatniego arkusza. */
  zadanie: number;
  arkusz: string;
}

export const PUNKTY_MAX = 30;

export const PROFILE: ProfilDemo[] = [
  {
    kid: 'tomek', imie: 'Tomek', dopelniacz: 'Tomka', cel: 'chce nadrobić zaległości',
    opis: 'Matematyka nie jest jego mocną stroną, a Tomek nie wie, od czego zacząć. Zdaje8 pomaga mu krok po kroku uzupełniać braki i odzyskiwać punkty.',
    wyniki: [6, 9, 12], dni: [null, 'zestaw', null, null, 'arkusz', null, null],
    dzial: 'figury płaskie', stracone: 25, zadanie: 12, arkusz: 'czerwiec 2026',
  },
  {
    kid: 'ola', imie: 'Ola', dopelniacz: 'Oli', cel: 'walczy o jak najlepszy wynik',
    opis: 'Dobrze radzi sobie z matematyką, ale zależy jej na dostaniu się do wymarzonego liceum. Zdaje8 pomaga jej eliminować błędy i zdobywać ostatnie brakujące punkty.',
    wyniki: [21, 25, 28], dni: ['zestaw', 'zestaw', 'zestaw', 'zestaw', 'arkusz', 'zestaw', null],
    dzial: 'figury płaskie', stracone: 10, zadanie: 18, arkusz: 'czerwiec 2026',
  },
];
