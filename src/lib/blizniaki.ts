// Zadania z szablonów (B-12, B-28): ten sam typ co w arkuszu CKE, ale z nowymi liczbami.
//
// Klucz `szablon-<id>#<ziarno>` wystarcza, żeby odtworzyć zadanie, więc nic poza kluczem nie zapisujemy.
// W powtórkach cały szablon ma jeden wpis, `szablon-<id>#0`: liczy się umiejętność, a nie konkretne liczby.
import { KOLO } from '../data/blizniaki/kolo';
import { POTEGI } from '../data/blizniaki/potegi';
import type { Szablon } from '../data/blizniaki/typy';
import { TRENINGOWE } from '../data/sheets';
import { TEMATY, tematZadania } from '../data/tematy';
import type { ChoiceTask, Sheet } from '../data/types';
import type { Pool, TaskKey, TaskLog } from './daily';
import { potasuj, seeded } from './los';

export const SZABLONY: Szablon[] = [...POTEGI, ...KOLO];

const PREFIKS = 'szablon-';
const szablonZKlucza = (key: TaskKey) => (key.startsWith(PREFIKS) ? SZABLONY.find((s) => s.id === key.slice(PREFIKS.length).split('#')[0]) : undefined);
export const kluczSzablonu = (s: Szablon, ziarno = 0): TaskKey => `${PREFIKS}${s.id}#${ziarno}`;
export const jestSzablonem = (key: TaskKey) => key.startsWith(PREFIKS);
/** Klucz do powtórek: dla szablonu wspólny, dla zadania z arkusza bez zmian. */
export const kluczPowtorki = (key: TaskKey): TaskKey => (jestSzablonem(key) ? `${key.split('#')[0]}#0` : key);

const LITERY = ['A', 'B', 'C', 'D'];

/** Buduje zadanie ABCD. To samo ziarno daje to samo zadanie. */
export function zSzablonu(s: Szablon, ziarno: string): ChoiceTask {
  const los = seeded(`${s.id}|${ziarno}`);
  for (;;) {
    const z = s.losuj(los);
    const zle: typeof z.zle = [];
    for (const o of z.zle) if (zle.length < 3 && ![z.dobra, ...zle].some((x) => Math.abs(x.v - o.v) < 1e-9 * Math.max(1, Math.abs(o.v)))) zle.push(o);
    if (zle.length < 3) continue; // te liczby dają powtórzone odpowiedzi: losujemy dalej
    const opcje = potasuj(los, [{ ...z.dobra, why: undefined }, ...zle]);
    return {
      id: `${PREFIKS}${s.id}-${ziarno}`, number: 1, points: 1, kind: 'choice', dzialy: [s.dzial], skill: s.skill,
      intro: z.intro ?? [], figure: z.figure, instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.', stem: z.stem,
      options: opcje.map((o, i) => ({ label: LITERY[i], text: o.text })),
      answer: LITERY[opcje.findIndex((o) => !o.why)],
      bledy: Object.fromEntries(opcje.flatMap((o, i) => (o.why ? [[LITERY[i], o.why]] : []))),
      podpowiedz: z.podpowiedz,
      explanation: z.explanation,
    };
  }
}

const pool = (s: Szablon, key: TaskKey, ziarno: string): Pool => {
  const task = zSzablonu(s, ziarno);
  const sheet: Sheet = { id: `${PREFIKS}${s.id}`, name: 'Ćwiczenie', date: '', source: 'zdaje8', durationMin: 0, maxPoints: 1, tasks: [task] };
  return { sheet, task, key };
};

/** Zadanie z klucza `szablon-…`, także sprzed wielu dni (historia nauki). */
export function zKlucza(key: TaskKey): Pool | undefined {
  const s = szablonZKlucza(key);
  return s && pool(s, key, key.split('#')[1] ?? '0');
}

/** Szablony, które uczeń już ćwiczył: wchodzą do powtórek i na mapę działów jak zwykłe zadania. */
export const cwiczoneSzablony = (log: TaskLog): Pool[] =>
  SZABLONY.map((s) => kluczSzablonu(s)).filter((k) => log[k]).map((k) => zKlucza(k)!);

/** Bliźniak zadania do powtórki: ten sam przez cały dzień, przy następnej powtórce inne liczby. */
export function blizniak(key: TaskKey, date: string): Pool | undefined {
  const s = szablonZKlucza(key) ?? SZABLONY.find((x) => x.dla.includes(key));
  if (!s) return undefined;
  // Zadanie #0 bywa przykładem przed bliźniakiem, więc bliźniak nie może mieć tych samych liczb.
  const wzor = tresc(zSzablonu(s, '0'));
  for (let i = 0; ; i++) {
    const p = pool(s, key, `${key}|${date}${i ? `|${i}` : ''}`);
    if (tresc(p.task as ChoiceTask) !== wzor) return p;
  }
}
const tresc = (t: ChoiceTask) => [...t.intro, t.stem].join('|');

/**
 * Szablony z tematów, do których nie mamy w ćwiczeniach żadnego zadania CKE (dziś „Koło i okrąg”).
 * Bez nich uczeń zobaczyłby taki temat pierwszy raz dopiero na egzaminie próbnym.
 */
export const SZABLONY_Z_LUK: Szablon[] = SZABLONY.filter((s) => {
  const temat = TEMATY[s.dzial].find((t) => t.skills.includes(s.skill));
  return !TRENINGOWE.some((a) => a.tasks.some((t) => t.dzialy[0] === s.dzial && tematZadania(t) === temat));
});

/** Tyle dni przerwy między nowymi szablonami z luk, żeby nowy temat wchodził po trochu. */
const PRZERWA_LUK = 3;

/** Następny nowy szablon z luk do zestawu dziennego, o ile poprzedni nie był przed chwilą. */
export function nowyZLuk(log: TaskLog, date: string): Pool | undefined {
  const dni = (od: string) => Math.round((Date.parse(date) - Date.parse(od)) / 86400000);
  const stany = SZABLONY_Z_LUK.map((s) => log[kluczSzablonu(s)]);
  // Liczy się tylko pierwsza próba (seen = 1). Powtórki nie wstrzymują kolejnych.
  if (stany.some((x) => x?.seen === 1 && dni(x.last) < PRZERWA_LUK)) return undefined;
  const s = SZABLONY_Z_LUK.find((_, i) => !stany[i]);
  return s && zKlucza(kluczSzablonu(s));
}
