// Mapa działów: stan każdego z 7 kafelków liczony z historii zadań (arkusze, zestaw dzienny, ćwiczenia).
import { SHEETS } from '../data/sheets';
import { DZIALY, type Dzial, type Sheet } from '../data/types';
import { cwiczoneSzablony } from './blizniaki';
import { allTasks, type TaskLog } from './daily';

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
  /** Ostatnie próby wystarczyłyby na „opanowany”, ale za dużo zadań wyszło dopiero w powtórce. */
  poPowtorkach: boolean;
  /** Wszystkie zadania z działu w bazie. */
  total: number;
  /** Umiejętności z zadań, które ostatnio poszły źle (do 3). */
  weakSkills: string[];
}

// Progi. Przy 60 zadaniach w bazie działy mają po kilka zadań, więc progi są łagodne.
// Docelowo (gdy będą szablony): 8 z ostatnich 10 dobrze, w tym 2 na poziomie egzaminu.
// Dział „Opanowany” (B-49, rozwiązanie PRZEJŚCIOWE do pomiaru umiejętności z etapu 6): co najmniej 10 różnych zadań
// i 85% dobrych odpowiedzi ze wszystkich prób. Sama ostatnia próba nie wystarcza, bo powtórkę można znać na pamięć.
export const PROG_DZIALU = { minZadan: 10, dobrych: 0.85 };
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

/** Status całego działu: jak `statusOf`, ale „opanowany” dopiero przy progu z `PROG_DZIALU`. */
export function statusDzialu(tried: number, ok: number, proby: number, dobre: number): Status {
  const s = statusOf(tried, ok);
  return s === 'opanowany' && (tried < PROG_DZIALU.minZadan || dobre / proby < PROG_DZIALU.dobrych) ? 'w-toku' : s;
}

export function buildMapa(log: TaskLog, sheets: Sheet[] = SHEETS): Record<Dzial, DzialStan> {
  const pool = [...allTasks(sheets), ...cwiczoneSzablony(log)];
  const out = {} as Record<Dzial, DzialStan>;
  for (const d of Object.keys(DZIALY) as Dzial[]) {
    // Zadanie liczy się tylko do działu głównego, tak jak w raporcie: każde zadanie jest na jednym kafelku.
    const mine = pool.filter((p) => p.task.dzialy[0] === d);
    const tried = mine.filter((p) => log[p.key]);
    const ok = tried.filter((p) => lastOk(log, p.key));
    const suma = (co: 'seen' | 'correct') => tried.reduce((n, p) => n + log[p.key][co], 0);
    const bad = tried
      .filter((p) => !lastOk(log, p.key))
      .sort((a, b) => (log[b.key].last < log[a.key].last ? -1 : 1));
    const status = statusDzialu(tried.length, ok.length, suma('seen'), suma('correct'));
    out[d] = {
      dzial: d,
      label: DZIALY[d],
      status,
      tried: tried.length,
      ok: ok.length,
      poPowtorkach: status === 'w-toku' && tried.length >= PROG_DZIALU.minZadan && ok.length / tried.length >= PROG.opanowany,
      total: mine.length,
      weakSkills: [...new Set(bad.map((p) => p.task.skill).filter((s): s is string => !!s))].slice(0, 3),
    };
  }
  return out;
}
