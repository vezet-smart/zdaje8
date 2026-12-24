// „Dzisiejsze 20 minut”: codzienny zestaw zadań ułożony według badań nad uczeniem się.
//  - powtórki rozłożone w czasie: błędne zadanie wraca po 3 dniach, potem po 7 i 21 (Dunlosky i in. 2013),
//  - przeplatanie: dwa kolejne zadania nigdy z tego samego działu (Rohrer i in. 2020),
//  - poziom trudności tak, żeby trafiać ok. 80% (Rosenshine 2012): słabszy uczeń dostaje łatwiejsze zadania.
import { SHEETS, isProbny } from '../data/sheets';
import type { Dzial, Sheet, Task } from '../data/types';
import { cwiczoneSzablony, nowyZLuk, zKlucza, zMiejsca } from './blizniaki';
import { seeded } from './los';

export type TaskKey = string; // "<sheetId>#<numer>"
export const keyOf = (sheetId: string, n: number): TaskKey => `${sheetId}#${n}`;

/** Stan zadania w powtórkach (system pudełek Leitnera). */
export interface TaskState {
  /** 1 = do powtórki za 3 dni, 2 = za 7 dni, 3 = opanowane (wraca po 21 dniach). */
  box: 1 | 2 | 3;
  due: string; // RRRR-MM-DD
  last: string;
  seen: number;
  correct: number;
}
export type TaskLog = Record<TaskKey, TaskState>;

export interface DailySet {
  date: string;
  keys: TaskKey[];
  /** Wynik zadania: ułamek zdobytych punktów (0–1). */
  done: Record<TaskKey, number>;
}

const BOX_DAYS: Record<1 | 2 | 3, number> = { 1: 3, 2: 7, 3: 21 };
export const DAILY_SIZE = 6;

export { dayKey } from './store';
import { dayKey } from './store';
function addDays(date: string, n: number): string {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/**
 * Zapisuje wynik zadania i ustala termin następnej powtórki.
 * Dobra odpowiedź po podpowiedzi liczy się, ale zadanie wraca już po 7 dniach, żeby sprawdzić je bez pomocy.
 * Dobra odpowiedź drugi raz tego samego dnia niczego nie zmienia: uczeń przed chwilą widział rozwiązanie (B-49).
 */
export function record(log: TaskLog, key: TaskKey, score: number, date: string, zPodpowiedzia = false): TaskLog {
  const ok = score >= 0.99;
  const prev = log[key];
  if (ok && prev?.last === date) return log;
  let box: 1 | 2 | 3;
  if (!ok) box = 1;
  else if (zPodpowiedzia) box = 2;
  else if (!prev) box = 3; // dobrze za pierwszym razem: wraca rzadko
  else box = Math.min(3, prev.box + 1) as 1 | 2 | 3;
  return {
    ...log,
    [key]: {
      box,
      due: addDays(date, BOX_DAYS[box]),
      last: date,
      seen: (prev?.seen ?? 0) + 1,
      correct: (prev?.correct ?? 0) + (ok ? 1 : 0),
    },
  };
}

export interface Pool {
  sheet: Sheet;
  task: Task;
  key: TaskKey;
}

export function allTasks(sheets: Sheet[] = SHEETS): Pool[] {
  return sheets.flatMap((sheet) => sheet.tasks.map((task) => ({ sheet, task, key: keyOf(sheet.id, task.number) })));
}

/** Skuteczność ucznia ogółem i w działach, z historii zadań. */
export function accuracy(log: TaskLog, pool: Pool[]): { overall: number; byDzial: Partial<Record<Dzial, number>> } {
  const per: Partial<Record<Dzial, [number, number]>> = {};
  let ok = 0, all = 0;
  for (const p of pool) {
    const s = log[p.key];
    if (!s) continue;
    const d = p.task.dzialy[0];
    const cur = per[d] ?? [0, 0];
    per[d] = [cur[0] + s.correct, cur[1] + s.seen];
    ok += s.correct;
    all += s.seen;
  }
  const byDzial: Partial<Record<Dzial, number>> = {};
  for (const [d, [a, b]] of Object.entries(per)) byDzial[d as Dzial] = b ? a / b : 0.5;
  return { overall: all ? ok / all : 0.6, byDzial };
}

/** Szacowana szansa, że uczeń rozwiąże zadanie (do doboru trudności). */
function chance(p: Pool, acc: ReturnType<typeof accuracy>): number {
  const base = acc.byDzial[p.task.dzialy[0]] ?? acc.overall;
  const hard = p.task.kind === 'open' ? (p.task.points >= 3 ? 0.55 : 0.75) : 1;
  return base * hard;
}

/**
 * Układa zestaw na dziś:
 *  1. powtórki błędów, których termin minął (najdawniej zaległe najpierw): 2, a przy zaległościach 3 albo 4,
 *  1a. najwyżej jedno zadanie z szablonu: z tematu spoza arkuszy (koło), a gdy go nie ma, z umiejętności fali A,
 *  2. nowe zadania z różnych działów (bez arkuszy próbnych), z szansą powodzenia blisko 80%,
 *     z 2 zadaniami z działu tygodnia (gdy plan go podaje) albo z jednym z najsłabszego działu,
 *  3. gdy nowych brakuje: zadania zrobione dawno, od tych po terminie 21 dni,
 *  4. kolejność tak, żeby dwa kolejne nie były z tego samego działu.
 */
export interface DailyOptions {
  /** Dział tygodnia z planu: do 2 nowych zadań z tego działu zamiast jednego z najsłabszego. */
  focus?: Dzial;
  /** Dołóż zadanie z szablonu: z tematu, którego nie ma w arkuszach do ćwiczeń (co kilka dni jedno), albo z miejsca etapu 4. */
  zLuk?: boolean;
  /** Finisz: tylko zadania, które uczeń już zna. Nowe dopiero, gdy znanych nie wystarcza na zestaw. */
  bezNowych?: boolean;
}

/** Ile powtórek w zestawie: więcej, gdy zaległości rosną, ale zawsze zostają co najmniej 2 miejsca na inne zadania. */
export const ilePowtorek = (zalegle: number) => (zalegle > 12 ? 4 : zalegle > 5 ? 3 : 2);

const MAX_Z_DZIALU = 2;
const MAX_OTWARTYCH = 2;
/** Zadanie sprzed terminu powtórki może wypełnić zestaw najwcześniej po tylu dniach. */
const ODPOCZYNEK = 7;

export function buildDaily(log: TaskLog, date: string, pool: Pool[] = [...allTasks(), ...cwiczoneSzablony(log)], opts: DailyOptions = {}): DailySet {
  const rnd = seeded(date);
  const acc = accuracy(log, pool);
  const chosen: Pool[] = [];
  const used = new Set<TaskKey>();
  const take = (p: Pool) => { chosen.push(p); used.add(p.key); };
  const zDzialu = (d: Dzial) => chosen.filter((c) => c.task.dzialy[0] === d).length;
  const otwarte = () => chosen.filter((c) => c.task.kind === 'open').length;
  const zaDuzoOtwartych = (p: Pool) => p.task.kind === 'open' && otwarte() >= MAX_OTWARTYCH;

  // 1. Powtórki. Najwyżej 2 otwarte i 2 z jednego działu, żeby zestaw nadal trwał ok. 20 minut i był mieszany.
  const poTerminie = pool.filter((p) => log[p.key] && log[p.key].due <= date).sort((a, b) => log[a.key].due.localeCompare(log[b.key].due));
  const bledy = poTerminie.filter((p) => log[p.key].box < 3);
  const limit = ilePowtorek(bledy.length);
  for (const p of bledy) {
    if (chosen.length >= limit) break;
    if (zDzialu(p.task.dzialy[0]) >= MAX_Z_DZIALU || zaDuzoOtwartych(p)) continue;
    take(p);
  }
  // Trzecia powtórka dawnego błędu (po 21 dniach), gdy nie ma pilniejszych.
  const trzecia = poTerminie.find((p) => log[p.key].box === 3 && log[p.key].correct < log[p.key].seen && zDzialu(p.task.dzialy[0]) < MAX_Z_DZIALU && !zaDuzoOtwartych(p));
  if (trzecia && chosen.length < limit) take(trzecia);

  // 1a. Temat bez zadań CKE w ćwiczeniach, np. koło: sam by tu nie trafił.
  const luka = opts.zLuk ? nowyZLuk(log, date) : undefined;
  if (luka) take(luka);
  // 1b. Inaczej jedno miejsce na zadanie z szablonu (B-53). Gdy nic nie pasuje, zestaw układa się jak dotąd.
  else if (opts.zLuk && chosen.length < DAILY_SIZE) {
    const generowane = zMiejsca(log, date, (p) => !used.has(p.key) && zDzialu(p.task.dzialy[0]) < MAX_Z_DZIALU);
    if (generowane) take(generowane);
  }

  // 2. Nowe zadania, a po nich dawno opanowane: stare nie mogą wypierać nowych, dopóki te są (B-49). Bez arkuszy próbnych:
  //    te uczeń ma zobaczyć pierwszy raz na egzaminie próbnym (powtórki błędów z nich zostają).
  const nowe = (p: Pool) => !log[p.key];
  const fresh = pool.filter((p) => !isProbny(p.sheet.id) && (nowe(p) ? !opts.bezNowych : log[p.key].box === 3 && log[p.key].due <= date));
  const najpierwNowe = (a: Pool, b: Pool) => Number(nowe(b)) - Number(nowe(a));
  const best = (d: Dzial) => fresh.filter((p) => p.task.dzialy[0] === d && !used.has(p.key)).sort((a, b) => najpierwNowe(a, b) || Math.abs(chance(a, acc) - 0.8) - Math.abs(chance(b, acc) - 0.8));
  if (opts.focus) {
    for (const p of best(opts.focus)) if (chosen.length < DAILY_SIZE && zDzialu(opts.focus) < MAX_Z_DZIALU && !zaDuzoOtwartych(p)) take(p);
  } else {
    const weak = Object.entries(acc.byDzial).sort((a, b) => a[1] - b[1])[0]?.[0] as Dzial | undefined;
    const weakTask = weak && acc.overall < 0.95 ? fresh.filter((p) => p.task.dzialy[0] === weak && !used.has(p.key) && !zaDuzoOtwartych(p)).sort((a, b) => najpierwNowe(a, b) || chance(b, acc) - chance(a, acc))[0] : undefined;
    if (weakTask && chosen.length < DAILY_SIZE) take(weakTask);
  }

  // Słabszy uczeń (poniżej 60%): bez zadań za 3 pkt i najwyżej jedno otwarte.
  const weakStudent = acc.overall < 0.6;
  const maxOpen = weakStudent ? 1 : MAX_OTWARTYCH;
  const zaTrudne = (p: Pool) => weakStudent && p.task.kind === 'open' && p.task.points >= 3;
  const dobierz = (list: Pool[], naDzial = MAX_Z_DZIALU) => {
    for (const p of list) {
      if (chosen.length >= DAILY_SIZE) return;
      if (used.has(p.key) || zaTrudne(p)) continue;
      if (p.task.kind === 'open' && otwarte() >= maxOpen) continue;
      if (zDzialu(p.task.dzialy[0]) >= naDzial) continue;
      take(p);
    }
  };
  const wedlugSzansy = (list: Pool[]) => list
    .map((p) => ({ p, s: Math.abs(chance(p, acc) - 0.8) + rnd() * 0.25 }))
    .sort((a, b) => najpierwNowe(a.p, b.p) || a.s - b.s)
    .map((x) => x.p);
  dobierz(wedlugSzansy(fresh));

  // 3. Zestaw nadal niepełny: znane zadania sprzed terminu (od najdawniejszych), w finiszu na końcu nowe,
  //    a gdy i to nie wystarcza, bez limitu na dział. Pusty zestaw wyglądałby jak błąd aplikacji.
  if (chosen.length < DAILY_SIZE) {
    const treningowe = pool.filter((p) => !isProbny(p.sheet.id));
    const znane = treningowe.filter((p) => log[p.key] && log[p.key].last < date).sort((a, b) => log[a.key].last.localeCompare(log[b.key].last));
    const odpoczete = znane.filter((p) => addDays(log[p.key].last, ODPOCZYNEK) <= date);
    const noweNaKoniec = wedlugSzansy(treningowe.filter(nowe));
    dobierz(odpoczete);
    dobierz(noweNaKoniec);
    dobierz([...odpoczete, ...noweNaKoniec, ...znane], DAILY_SIZE);
  }

  return { date, keys: interleave(chosen).map((p) => p.key), done: {} };
}

/** Kolejność bez dwóch zadań z tego samego działu pod rząd (jeśli się da). Otwarte na końcu. */
export function interleave(list: Pool[]): Pool[] {
  // Zachłannie, ale najpierw z działu, którego zostało najwięcej: inaczej przy dwóch zadaniach
  // z jednego działu łatwo zostają one na sam koniec, jedno po drugim.
  const rest = [...list];
  const out: Pool[] = [];
  const left = (d: string) => rest.filter((p) => p.task.dzialy[0] === d).length;
  while (rest.length) {
    const prev = out[out.length - 1]?.task.dzialy[0];
    const cands = rest.filter((p) => p.task.dzialy[0] !== prev);
    const pick = (cands.length ? cands : rest).reduce((best, p) => {
      const kb = [Number(best.task.kind === 'open'), -left(best.task.dzialy[0])];
      const kp = [Number(p.task.kind === 'open'), -left(p.task.dzialy[0])];
      return kp[0] < kb[0] || (kp[0] === kb[0] && kp[1] < kb[1]) ? p : best;
    });
    out.push(rest.splice(rest.indexOf(pick), 1)[0]);
  }
  return out;
}

export function findTask(key: TaskKey, pool: Pool[] = allTasks()): Pool | undefined {
  return zKlucza(key) ?? pool.find((p) => p.key === key);
}

/** Podobne zadanie jako przykład przed powtórką: ten sam dział, najlepiej już opanowane (żeby nie zdradzać nowych). */
export function pickExample(target: Pool, log: TaskLog, exclude: TaskKey[], pool: Pool[] = allTasks()): Pool | undefined {
  const d = target.task.dzialy[0];
  const words = (target.task.skill ?? '').toLowerCase().split(/\s+/).filter((w) => w.length > 4);
  const cands = pool.filter((p) => p.key !== target.key && !exclude.includes(p.key) && p.task.dzialy[0] === d);
  const score = (p: Pool) => {
    const s = (p.task.skill ?? '').toLowerCase();
    let v = words.filter((w) => s.includes(w)).length * 3;
    if ((p.task.kind === 'open') === (target.task.kind === 'open')) v += 2;
    if (log[p.key]?.box === 3) v += 2; // już opanowane: przykład nie zdradza nowego zadania
    else if (!log[p.key]) v += 0;
    else v -= 1; // samo do powtórki: lepiej nie
    return v;
  };
  return cands.sort((a, b) => score(b) - score(a) || a.key.localeCompare(b.key))[0];
}
