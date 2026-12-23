// Dane demo ucznia (B-45): fikcyjny uczeń z trzema arkuszami i dwoma zestawami, w drodze do pierwszej ewolucji Z8.
// XP i kryształy liczy ta sama mechanika co w aplikacji. Ewolucja jest zapowiedziana jako następny krok, ale
// nawet komplet dobrych odpowiedzi do niej nie wystarcza: zmiana formy jest dopiero na własnym koncie. Kryształów starcza na jeden kolor.
import { SHEETS, isProbny } from '../data/sheets';
import type { Dzial } from '../data/types';
import { keyOf, record, type DailySet } from './daily';
import { addDays, poniedzialek, toDate } from './daty';
import { wpiszArkusz, type Plan } from './demoData';
import { dayKey, store } from './store';
import { dopiszXp } from './xp';
import { PELNY_PLAN } from './z8';

/** Same zadania zamknięte, każde z innego działu: sprawdza je przeglądarka, bez AI. */
export const ZESTAW_DEMO = ['cke-2024-maj#10', 'cke-2023-maj#8', 'cke-2024-maj#3', 'cke-2022-maj#15', 'cke-2022-maj#8', 'cke-2022-maj#6'];

const ARKUSZE: Plan[] = [
  { sheetId: 'cke-2019-kwiecien', daysAgo: 27, minutes: 100, wrong: [2, 4, 5, 7, 8, 10, 12, 13, 14, 15], blank: [18, 19, 20, 21], open: { 16: 1, 17: 1 } },
  { sheetId: 'cke-2025-maj', daysAgo: 16, minutes: 119, wrong: [2, 4, 6, 9, 11, 13, 14], blank: [19, 20, 21], open: { 16: 1, 17: 1, 18: 1 } },
  { sheetId: 'cke-2025-czerwiec', daysAgo: 4, minutes: 114, wrong: [4, 9, 12, 14], blank: [20, 21], open: { 16: 1, 17: 2, 18: 1, 19: 1 } },
];
/** Dobre odpowiedzi w kolejnych zestawach. */
const DOBRE = [4, 4];
/** Najwyżej tyle zestawów w jednym tygodniu, żeby dzisiejszy zawsze zmieścił się w pięciu, za które są XP. */
const W_TYGODNIU = 3;

/** Dni wcześniejszych zestawów, od najstarszego: robocze, poza dniami arkuszy. */
function dniZestawow(dzis: string): string[] {
  const zajete = ARKUSZE.map((a) => addDays(dzis, -a.daysAgo));
  const ile: Record<string, number> = {};
  const dni: string[] = [];
  for (let d = addDays(dzis, -1); dni.length < DOBRE.length; d = addDays(d, -1)) {
    const t = poniedzialek(d);
    if (toDate(d).getDay() % 6 === 0 || zajete.includes(d) || (ile[t] ?? 0) >= W_TYGODNIU) continue;
    ile[t] = (ile[t] ?? 0) + 1;
    dni.unshift(d);
  }
  return dni;
}

/** Zadania do wcześniejszych zestawów: zawsze te same, na zmianę z różnych działów. */
function zadaniaZestawow(): string[] {
  const kolejki = new Map<Dzial, string[]>();
  for (const s of SHEETS) {
    if (isProbny(s.id) || ARKUSZE.some((a) => a.sheetId === s.id)) continue;
    for (const t of s.tasks) {
      const k = keyOf(s.id, t.number);
      if (t.kind === 'open' || ZESTAW_DEMO.includes(k)) continue;
      const d = t.dzialy[0];
      if (!kolejki.has(d)) kolejki.set(d, []);
      kolejki.get(d)!.push(k);
    }
  }
  const out: string[] = [];
  while (out.length < DOBRE.length * 6) for (const q of kolejki.values()) if (q.length) out.push(q.shift()!);
  return out.slice(0, DOBRE.length * 6);
}

/** Wypełnia otwartą piaskownicę. Poza nią nie wolno tego wołać. */
export function wczytajDemoUcznia(teraz = new Date()) {
  const dzis = dayKey(teraz);
  store.setZ8({ tygodnie: PELNY_PLAN });
  for (const a of ARKUSZE) wpiszArkusz(a, teraz);
  const zadania = zadaniaZestawow();
  dniZestawow(dzis).forEach((date, i) => {
    const keys = zadania.slice(i * 6, i * 6 + 6);
    const set: DailySet = { date, keys, done: {} };
    let log = store.getTaskLog();
    keys.forEach((k, j) => {
      const score = (j * 5 + i) % 6 < DOBRE[i] ? 1 : 0; // błędy w różnych miejscach zestawu
      set.done[k] = score;
      log = record(log, k, score, date);
      store.addEvent({ k: 'odp', at: new Date(toDate(date).getTime() + (5 * 60 + j * 2.5) * 60000).toISOString(), key: k, score });
    });
    store.setTaskLog(log);
    store.saveDaily(set);
  });
  store.saveDaily({ date: dzis, keys: ZESTAW_DEMO, done: {} });
  dopiszXp(dzis); // jak w aplikacji: raz zdobyte XP za dział nie znika po późniejszym błędzie
}
