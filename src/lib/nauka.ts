// Ile nauki już było, bez oceniania (B-54). Dla ekranów, które przed pierwszym arkuszem nie mają jeszcze wyniku w punktach.
import { buildSessions } from './sesje';
import { store } from './store';
import { polaczone } from './xp';

export interface DotychczasowaNauka {
  /** Ukończone „Dzisiejsze 20 minut” od początku nauki. */
  zestawy: number;
  /** Rozwiązane zadania, liczone tak samo jak w „Historii nauki”. Bez arkuszy. */
  zadania: number;
}

/** Niczego nie zapisuje. Zestawy bierze z zapisu tygodni, bo same zestawy pamiętamy tylko z 60 dni. */
export function dotychczasowaNauka(): DotychczasowaNauka {
  const zestawy = Object.entries(polaczone()).reduce((n, [k, ile]) => (k.startsWith('t:') ? n + ile : n), 0);
  const zadania = buildSessions(store.getEvents()).reduce((n, s) => n + s.tasks, 0);
  return { zestawy, zadania };
}

/** Twarda spacja: liczba nie zostaje sama na końcu wiersza. */
const odmien = (n: number, jeden: string, kilka: string, wiele: string) =>
  `${n}\u00a0${n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele}`;

/** „12 zestawów i 74 zadania”. Bez ukończonego zestawu same zadania. */
export function opisNauki({ zestawy, zadania }: DotychczasowaNauka): string {
  const z = odmien(zadania, 'zadanie', 'zadania', 'zadań');
  return zestawy ? `${odmien(zestawy, 'zestaw', 'zestawy', 'zestawów')} i ${z}` : z;
}
