// Ćwiczenie wybranego działu (B-28): stan tematów, temat polecany i zestaw zadań z tematu.
import { isProbny } from '../data/sheets';
import { TEMATY, tematZadania, type Temat } from '../data/tematy';
import type { Dzial } from '../data/types';
import { allTasks, type Pool, type TaskKey, type TaskLog } from './daily';
import { statusOf, type Status } from './mapa';
import { ZESTAW_SIZE } from './report';

export interface TematStan {
  temat: Temat;
  status: Status;
  /** Zadania z tematu, które uczeń już robił, i ile z nich ostatnio poszło dobrze. */
  tried: number;
  ok: number;
  /** Jeden temat w dziale: ten, od którego najlepiej zacząć. */
  polecany: boolean;
}

/** Zadania z tematu. Zadania z arkuszy próbnych tylko wtedy, gdy uczeń już je widział. */
function zTematu(dzial: Dzial, temat: Temat, log: TaskLog, pool: Pool[]): Pool[] {
  return pool.filter((p) => p.task.dzialy[0] === dzial && tematZadania(p.task) === temat && (log[p.key] || !isProbny(p.sheet.id)));
}

/** Polecany jest temat z największą liczbą błędów, a gdy błędów nie ma: pierwszy jeszcze nie sprawdzony. */
export function stanTematow(dzial: Dzial, log: TaskLog, pool: Pool[] = allTasks()): TematStan[] {
  const stan = TEMATY[dzial].map((temat) => {
    const tried = zTematu(dzial, temat, log, pool).filter((p) => log[p.key]);
    const ok = tried.filter((p) => log[p.key].box > 1).length;
    return { temat, status: statusOf(tried.length, ok), tried: tried.length, ok };
  });
  const bledy = (s: { tried: number; ok: number }) => s.tried - s.ok;
  const najgorszy = stan.reduce((a, b) => (bledy(b) > bledy(a) ? b : a));
  const wybrany = bledy(najgorszy) > 0 ? najgorszy : stan.find((s) => s.tried === 0);
  return stan.map((s) => ({ ...s, polecany: s === wybrany }));
}

/**
 * Zestaw z tematu: najpierw zadania z błędem (najdawniej robione), potem nowe, na końcu dawno zrobione dobrze.
 * Błędy z dzisiaj idą na koniec, bo uczeń przed chwilą widział ich rozwiązanie.
 * W każdej grupie najpierw zadania zamknięte, a z jednego arkusza najwyżej 2, dopóki są inne.
 * `pomin`: zadania czekające w „Dzisiejszych 20 minutach”, żeby nie robić ich dwa razy.
 */
export function zestawZTematu(dzial: Dzial, tematId: string, log: TaskLog, today: string, pomin: TaskKey[] = [], pool: Pool[] = allTasks(), n = ZESTAW_SIZE): TaskKey[] {
  const temat = TEMATY[dzial].find((t) => t.id === tematId);
  if (!temat) return [];
  const grupa = (p: Pool) => {
    const s = log[p.key];
    if (!s) return 1;
    if (s.last >= today) return 3;
    return s.box === 1 ? 0 : 2;
  };
  const cands = zTematu(dzial, temat, log, pool)
    .filter((p) => !pomin.includes(p.key))
    .sort((a, b) =>
      grupa(a) - grupa(b) ||
      Number(a.task.kind === 'open') - Number(b.task.kind === 'open') ||
      (log[a.key]?.last ?? '').localeCompare(log[b.key]?.last ?? ''));
  const out: Pool[] = [];
  for (const limit of [2, Infinity]) {
    for (const p of cands) {
      if (out.length >= n) break;
      if (out.includes(p) || out.filter((x) => x.sheet.id === p.sheet.id).length >= limit) continue;
      out.push(p);
    }
  }
  return out.sort((a, b) => cands.indexOf(a) - cands.indexOf(b)).map((p) => p.key);
}
