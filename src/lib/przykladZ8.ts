// Przykładowy tydzień ucznia na stronie startowej (B-36, B-39). XP i próg liczy ta sama mechanika co w aplikacji.
import type { DailySet } from './daily';
import { stanZ8, xpZestawu, type Z8Teraz, type ZapisXp } from './xp';

const zestaw = (date: string, wyniki: number[]): DailySet => {
  const keys = [1, 2, 3, 4, 5, 6].map((n) => `przyklad#${n}`);
  return { date, keys, done: Object.fromEntries(wyniki.map((w, i) => [keys[i], w])) };
};
const PIATEK = '2027-01-15';
const ZROBIONE = ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14'].map((d) => zestaw(d, [1, 1, 0, 1, 1, 0]));
const stan = (dzis: DailySet): Z8Teraz => stanZ8(Object.fromEntries([...ZROBIONE, dzis].map((s) => [s.date, xpZestawu(s)])) as ZapisXp, {}, PIATEK);

/** Zestaw w połowie: 3 z 6 zadań. */
export const W_TRAKCIE = zestaw(PIATEK, [1, 1, 0]);
export const Z8_PRZYKLAD = stan(W_TRAKCIE);

/** Ten sam zestaw po czwartym zadaniu, czyli po demo na stronie. */
export function poDemo(dobrze: boolean): { xp: number; stan: Z8Teraz } {
  const po = zestaw(PIATEK, [1, 1, 0, dobrze ? 1 : 0]);
  return { xp: xpZestawu(po) - xpZestawu(W_TRAKCIE), stan: stan(po) };
}
