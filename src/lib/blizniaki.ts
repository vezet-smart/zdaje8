// Zadania z szablonów (B-12, B-28): ten sam typ co w arkuszu CKE, ale z nowymi liczbami.
//
// Klucz `szablon-<id>#<ziarno>` wystarcza, żeby odtworzyć zadanie, więc nic poza kluczem nie zapisujemy.
// W powtórkach cały szablon ma jeden wpis, `szablon-<id>#0`: liczy się umiejętność, a nie konkretne liczby.
import { ALGEBRA } from '../data/blizniaki/algebra';
import { DIAGRAMY } from '../data/blizniaki/diagramy';
import { CZAS_JEDNOSTKI } from '../data/blizniaki/czasJednostki';
import { OBJETOSC } from '../data/blizniaki/objetosc';
import { PITAGORAS } from '../data/blizniaki/pitagoras';
import { POLE_POWIERZCHNI } from '../data/blizniaki/polePowierzchni';
import { SIATKI } from '../data/blizniaki/siatki';
import { WLASNOSCI } from '../data/blizniaki/wlasnosci';
import { MODELE } from '../data/blizniaki/modele';
import { KOLO } from '../data/blizniaki/kolo';
import { POTEGI } from '../data/blizniaki/potegi';
import { PREDKOSC } from '../data/blizniaki/predkosc';
import { PROPORCJE } from '../data/blizniaki/proporcje';
import type { Szablon } from '../data/blizniaki/typy';
import { ZMIANA_PROCENT } from '../data/blizniaki/zmianaProcent';
import { TRENINGOWE } from '../data/sheets';
import { TEMATY, tematZadania } from '../data/tematy';
import type { ChoiceTask, Sheet } from '../data/types';
import { RODZINY } from '../data/rodziny';
import type { Pool, TaskKey, TaskLog } from './daily';
import { GENERATORY } from './generatory';
import { potasuj, seeded } from './los';

/** Szablony fali A (B-53). */
export const FALA_A: Szablon[] = [...ALGEBRA, ...MODELE, ...ZMIANA_PROCENT];
/** Tylko te wchodzą na miejsce w zestawie dnia i do limitu. Zadania ćwiczebne zostają w powtórkach i w „Poćwicz wybrany dział”. */
export const POMIAROWE: Szablon[] = FALA_A.filter((s) => !s.cwiczebny);
/** Szablony fali B (B-53): tylko powtórki i „Poćwicz wybrany dział”. Na miejsce w zestawie dnia nie wchodzą. */
export const FALA_B: Szablon[] = [...PROPORCJE, ...PREDKOSC, ...CZAS_JEDNOSTKI];
/** Szablony fali C (B-53), z rysunkami: tylko powtórki i „Poćwicz wybrany dział”. */
export const FALA_C: Szablon[] = [...PITAGORAS, ...DIAGRAMY, ...OBJETOSC, ...POLE_POWIERZCHNI, ...SIATKI, ...WLASNOSCI];
/** Wszystkie znane szablony: także wyłączone, bo historia ucznia musi się dalej odczytywać. */
export const SZABLONY: Szablon[] = [...POTEGI, ...KOLO, ...FALA_A, ...FALA_B, ...FALA_C];
/** Szablony, z których układamy nowe zadania. */
export const czynneSzablony = (): Szablon[] => SZABLONY.filter((s) => (GENERATORY.falaA || !FALA_A.includes(s)) && (GENERATORY.falaB || !FALA_B.includes(s)) && (GENERATORY.falaC || !FALA_C.includes(s)));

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
    if (z.poKolei) opcje.sort((a, b) => a.v - b.v);
    return {
      id: `${PREFIKS}${s.id}-${ziarno}`, number: 1, points: 1, kind: 'choice', dzialy: [s.dzial], skill: s.skill,
      intro: z.intro ?? [], figure: z.figure, instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.', stem: z.stem,
      options: opcje.map((o, i) => ({ label: LITERY[i], text: o.text })),
      answer: LITERY[opcje.findIndex((o) => !o.why)],
      bledy: Object.fromEntries(opcje.flatMap((o, i) => (o.why ? [[LITERY[i], o.why]] : []))),
      podpowiedz: z.podpowiedz,
      explanation: z.explanation,
      ...(z.rdzen && { rdzen: z.rdzen }),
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
  czynneSzablony().map((s) => kluczSzablonu(s)).filter((k) => log[k]).map((k) => zKlucza(k)!);

/** Bliźniak zadania do powtórki: ten sam przez cały dzień, przy następnej powtórce inne liczby. */
export function blizniak(key: TaskKey, date: string): Pool | undefined {
  const s = szablonZKlucza(key) ?? czynneSzablony().find((x) => x.dla.includes(key));
  if (!s) return undefined;
  // Zadanie #0 bywa przykładem przed bliźniakiem, więc bliźniak nie może mieć tych samych liczb.
  const wzor = tresc(zSzablonu(s, '0'));
  for (let i = 0; ; i++) {
    const p = pool(s, key, `${key}|${date}${i ? `|${i}` : ''}`);
    if (tresc(p.task as ChoiceTask) !== wzor) return p;
  }
}
/** Co odróżnia jedno zadanie z szablonu od drugiego: dane matematyczne, a w starszych szablonach cała treść. */
export const tresc = (t: ChoiceTask) => t.rdzen ?? [...t.intro, t.stem].join('|');

/**
 * Szablony z tematów, do których nie mamy w ćwiczeniach żadnego zadania CKE (dziś „Koło i okrąg”).
 * Bez nich uczeń zobaczyłby taki temat pierwszy raz dopiero na egzaminie próbnym.
 */
export const SZABLONY_Z_LUK: Szablon[] = SZABLONY.filter((s) => {
  const temat = TEMATY[s.dzial].find((t) => t.skills.includes(s.skill));
  return !TRENINGOWE.some((a) => a.tasks.some((t) => t.dzialy[0] === s.dzial && tematZadania(t) === temat));
});

/** Czy to zadanie z tematu spoza arkuszy do ćwiczeń. */
export const zLuki = (key: TaskKey) => SZABLONY_Z_LUK.some((s) => kluczSzablonu(s) === kluczPowtorki(key));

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

const umiejetnosc = (s: Szablon) => RODZINY[s.rodzina].skillId;
const UMIEJETNOSCI_FALI = [...new Set(POMIAROWE.map(umiejetnosc))].map((id) => POMIAROWE.filter((s) => umiejetnosc(s) === id));

/**
 * Zadanie z szablonu na jedno miejsce w zestawie dnia (B-53): umiejętność najdawniej ćwiczona na szablonach, a w niej najdawniej ćwiczony szablon.
 * O wyborze decyduje tylko kolejność, a nie wyniki ucznia, stan opanowania ani trudność. `pasuje` pilnuje układu zestawu.
 */
export function zMiejsca(log: TaskLog, date: string, pasuje: (p: Pool) => boolean): Pool | undefined {
  if (!GENERATORY.miejsce || !GENERATORY.falaA) return undefined;
  const stan = (s: Szablon) => log[kluczSzablonu(s)];
  const ostatnio = (xs: Szablon[]) => xs.reduce((m, s) => { const l = stan(s)?.last ?? ''; return l > m ? l : m; }, '');
  const grupy = UMIEJETNOSCI_FALI
    .filter((g) => g.reduce((n, s) => n + (stan(s)?.seen ?? 0), 0) < GENERATORY.limit)
    .sort((a, b) => ostatnio(a).localeCompare(ostatnio(b)));
  for (const g of grupy) {
    // Szablon z błędem czeka na swoją powtórkę, a ten sam szablon nie wraca tego samego dnia.
    const s = g.filter((x) => stan(x)?.box !== 1 && (stan(x)?.last ?? '') < date).sort((a, b) => (stan(a)?.last ?? '').localeCompare(stan(b)?.last ?? ''))[0];
    const p = s && zKlucza(kluczSzablonu(s))!;
    if (p && pasuje(p)) return p;
  }
  return undefined;
}
