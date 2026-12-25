import type { Los } from '../../lib/los';
import type { Trudnosc } from '../metryka';
import type { RodzinaId } from '../rodziny';
import type { Dzial, Figure } from '../types';

/** Odpowiedź do wyboru: tekst i wartość liczbowa (po niej odrzucamy powtórzone opcje). */
export interface Opcja {
  text: string;
  v: number;
}
export interface ZlaOpcja extends Opcja {
  /** Jaki błąd prowadzi do tej odpowiedzi i jak go poprawić. */
  why: string;
}

/** Wylosowane zadanie, jeszcze bez liter A–D. */
export interface Losowanie {
  intro?: string[];
  figure?: Figure;
  stem: string;
  dobra: Opcja;
  /** Co najmniej 3 różne. Nadmiarowe i powtórzone odpadają. */
  zle: ZlaOpcja[];
  /** Pierwszy krok, bez wyniku. */
  podpowiedz: string;
  explanation: string[];
  /** Odpowiedzi stoją w kolejności `v` (figury I–IV z rysunku), a nie w losowej. */
  poKolei?: true;
  /** Same dane matematyczne, bez historyjki i sformułowania. Dwa zadania o tym samym rdzeniu to dla ucznia ta sama treść. */
  rdzen?: string;
}

export interface Szablon {
  id: string;
  dzial: Dzial;
  /** Jedna z umiejętności z tematy.ts: z niej wynika temat. */
  skill: string;
  /** Sposób rozwiązania z katalogu rodzin. */
  rodzina: RodzinaId;
  /** Nasz szacunek, jak w metryka.ts. */
  trudnosc: Trudnosc;
  /** Zadania CKE, które ten szablon zastępuje w powtórkach. */
  dla: string[];
  /** Dobra odpowiedź nie mówi, jaką umiejętnością uczeń ją zdobył (np. zadanie tekstowe z równaniem albo bez). Zadanie uczy, ale nie jest dowodem i nie wchodzi na miejsce w zestawie dnia. */
  cwiczebny?: true;
  losuj: (los: Los) => Losowanie;
  /** Wszystkie dopuszczalne zestawy danych, po jednym zadaniu na każdy. Testy sprawdzają je po kolei, a nie losowo. */
  przestrzen?: () => ((los: Los) => Losowanie)[];
}
