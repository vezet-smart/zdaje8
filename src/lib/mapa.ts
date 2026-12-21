// Mapa działów: stan każdego z 7 kafelków liczony z historii zadań (arkusze, zestaw dzienny, ćwiczenia).
import { SHEETS, isProbny } from '../data/sheets';
import { DZIALY, type Dzial, type Sheet } from '../data/types';
import { allTasks, type Pool, type TaskLog } from './daily';

export type Status = 'niesprawdzony' | 'do-cwiczenia' | 'w-toku' | 'opanowany';

export const STATUS_LABEL: Record<Status, string> = {
  niesprawdzony: 'Jeszcze nie sprawdzony',
  'do-cwiczenia': 'Do ćwiczenia',
  'w-toku': 'W toku',
  opanowany: 'Opanowany',
};

export interface DzialStan {
  dzial: Dzial;
  label: string;
  status: Status;
  /** Zadania z działu, które uczeń już robił. */
  tried: number;
  /** Z nich ostatnio rozwiązane dobrze. */
  ok: number;
  /** Wszystkie zadania z działu w bazie. */
  total: number;
  /** Umiejętności z zadań, które ostatnio poszły źle (do 3). */
  weakSkills: string[];
  /** Zadanie do przećwiczenia: najpierw to, które poszło źle, potem nowe. */
  next?: { sheetId: string; number: number };
}

// Progi. Przy 60 zadaniach w bazie działy mają po kilka zadań, więc progi są łagodne.
// Docelowo (gdy będą szablony): 8 z ostatnich 10 dobrze, w tym 2 na poziomie egzaminu.
export const PROG = { minDoOceny: 4, minOpanowany: 4, opanowany: 0.85, slaby: 0.6 };

/** Ostatnia próba poszła dobrze: zadanie jest w pudełku 2 lub 3 (patrz daily.record). */
const lastOk = (log: TaskLog, key: string) => (log[key]?.box ?? 1) > 1;

/** Etykieta stanu na kafelku i w tabeli rodzica. Poniżej progu 4 odpowiedzi nie oceniamy: „Za mało danych”. */
export function etykietaStatusu(status: Status, tried: number): string {
  if (status === 'niesprawdzony' || status === 'do-cwiczenia' || status === 'opanowany') return STATUS_LABEL[status];
  if (tried < PROG.minOpanowany) return 'Za mało danych';
  return STATUS_LABEL['w-toku'];
}

export function statusOf(tried: number, ok: number): Status {
  if (tried === 0) return 'niesprawdzony';
  const pct = ok / tried;
  if (tried >= PROG.minDoOceny && pct < PROG.slaby) return 'do-cwiczenia';
  if (tried >= PROG.minOpanowany && pct >= PROG.opanowany) return 'opanowany';
  return 'w-toku';
}

export function buildMapa(log: TaskLog, sheets: Sheet[] = SHEETS): Record<Dzial, DzialStan> {
  const pool = allTasks(sheets);
  const out = {} as Record<Dzial, DzialStan>;
  for (const d of Object.keys(DZIALY) as Dzial[]) {
    // Zadanie liczy się tylko do działu głównego, tak jak w raporcie: każde zadanie jest na jednym kafelku.
    const mine = pool.filter((p) => p.task.dzialy[0] === d);
    const tried = mine.filter((p) => log[p.key]);
    const ok = tried.filter((p) => lastOk(log, p.key));
    const bad = tried
      .filter((p) => !lastOk(log, p.key))
      .sort((a, b) => (log[b.key].last < log[a.key].last ? -1 : 1));
    // Do ćwiczenia: najpierw błędne (najdawniej robione), potem nowe, ale nie z arkuszy próbnych.
    const fresh = mine.filter((p) => !log[p.key] && !isProbny(p.sheet.id));
    const pick: Pool | undefined = [...bad].reverse()[0] ?? fresh[0];
    out[d] = {
      dzial: d,
      label: DZIALY[d],
      status: statusOf(tried.length, ok.length),
      tried: tried.length,
      ok: ok.length,
      total: mine.length,
      weakSkills: [...new Set(bad.map((p) => p.task.skill).filter((s): s is string => !!s))].slice(0, 3),
      next: pick && { sheetId: pick.sheet.id, number: pick.task.number },
    };
  }
  return out;
}
