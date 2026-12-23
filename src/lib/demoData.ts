import { kontekstAktywny } from './sync';
import { wlasciciel } from './zaleglosci';
// Przykładowe dane: dwoje uczniów po 3 arkuszach, żeby rodzic od razu zobaczył panel i raport.
// Ola: idzie jej dobrze (21 → 25 → 28 pkt), drobne pułapki w geometrii.
// Tomek: dużo pracy przed nim (6 → 9 → 12 pkt), braki w kilku działach, brakuje mu czasu, uczy się nieregularnie.
import { getSheet } from '../data/sheets';
import type { AnswerMap, OpenAnswer, Task } from '../data/types';
import { buildAttempt } from './attempt';
import { dayKey, otworzPiaskownice, store, wPiaskownicy, zamknijPiaskownice, zrzutPiaskownicy } from './store';
import { wczytajDemoUcznia } from './demoUcznia';
import { buildDaily, record } from './daily';
import { recordSheet } from './practice';

const FLAG = 'zdaje8:demo';

export interface Plan {
  sheetId: string;
  daysAgo: number;
  minutes: number;
  wrong: number[];
  blank: number[];
  open: Record<number, number>;
}

export type DemoKid = 'ola' | 'tomek';

export const DEMO_KIDS: Record<DemoKid, { name: string; label: string; plans: Plan[]; minutes: number[] }> = {
  ola: {
    name: 'Ola',
    label: 'idzie jej dobrze',
    plans: [
      { sheetId: 'cke-2026-styczen', daysAgo: 24, minutes: 118, wrong: [1, 9, 12], blank: [], open: { 15: 2, 16: 2, 17: 2, 18: 1, 19: 2, 20: 1 } },
      { sheetId: 'cke-2026-maj', daysAgo: 12, minutes: 112, wrong: [11, 13], blank: [], open: { 15: 2, 16: 3, 17: 2, 18: 2, 19: 2, 20: 2 } },
      { sheetId: 'cke-2026-czerwiec', daysAgo: 2, minutes: 104, wrong: [14], blank: [], open: { 15: 2, 16: 3, 17: 3, 18: 1, 19: 3, 20: 3 } },
    ],
    minutes: [25, 0, 20, 30, 0, 15, 20, 25, 20, 0, 35, 20, 25, 0, 30, 25, 20, 0, 15, 30, 20, 20, 25, 30, 20, 15, 25, 20],
  },
  tomek: {
    name: 'Tomek',
    label: 'dużo pracy przed nim',
    plans: [
      { sheetId: 'cke-2026-styczen', daysAgo: 24, minutes: 125, wrong: [1, 2, 4, 5, 7, 9, 11, 12, 14], blank: [17, 19, 20], open: { 15: 0, 16: 1, 18: 0 } },
      { sheetId: 'cke-2026-maj', daysAgo: 12, minutes: 125, wrong: [1, 3, 5, 8, 11, 12, 13, 14], blank: [18, 19, 20], open: { 15: 1, 16: 1, 17: 1 } },
      { sheetId: 'cke-2026-czerwiec', daysAgo: 2, minutes: 125, wrong: [2, 4, 8, 12, 13, 14], blank: [19, 20], open: { 15: 2, 16: 1, 17: 1, 18: 0 } },
    ],
    minutes: [0, 0, 15, 0, 0, 0, 20, 0, 0, 10, 0, 0, 0, 25, 0, 0, 0, 15, 0, 0, 0, 0, 10, 0, 0, 20, 0, 15],
  },
};


/** Błędna odpowiedź: jeśli zadanie ma opisaną pułapkę, wybieramy właśnie ją (tak mylą się prawdziwi uczniowie). */
function wrongAnswer(t: Task): AnswerMap[number] {
  const trap = t.explanation.join(' ').match(/Pułapka(?: w)? ([A-D])\b/)?.[1];
  if (t.kind === 'choice') return trap && trap !== t.answer ? trap : t.options.find((o) => o.label !== t.answer)!.label;
  if (t.kind === 'pair') {
    const picked = t.pairs.map((p) => (trap && trap !== p.answer && p.options.some((o) => o.label === trap) ? trap : p.answer));
    if (picked.every((x, i) => x === t.pairs[i].answer)) picked[0] = t.pairs[0].options.find((o) => o.label !== t.pairs[0].answer)!.label;
    return picked;
  }
  if (t.kind === 'truefalse') return t.statements.map((s, i) => (i === 0 ? (s.answer === 'P' ? 'F' : 'P') : s.answer));
  return undefined;
}

function rightAnswer(t: Task): AnswerMap[number] {
  if (t.kind === 'choice') return t.answer;
  if (t.kind === 'pair') return t.pairs.map((p) => p.answer);
  if (t.kind === 'truefalse') return t.statements.map((s) => s.answer);
  return undefined;
}

export function hasDemo(): boolean {
  try {
    return localStorage.getItem(FLAG) !== null;
  } catch {
    return false;
  }
}

/** Który uczeń z danych przykładowych jest wczytany (albo null). */
export function demoKid(): DemoKid | null {
  try {
    const v = localStorage.getItem(FLAG);
    return v === 'ola' || v === 'tomek' ? v : v === '1' ? 'ola' : null;
  } catch {
    return null;
  }
}

/** Rozwiązany arkusz: podejście i zdarzenie do historii. Zadania do powtórek dopisuje `recordSheet`. */
function dodajArkusz(p: Plan, now: Date): AnswerMap | undefined {
  const sheet = getSheet(p.sheetId);
  if (!sheet) return undefined;
  const answers: AnswerMap = {};
  for (const t of sheet.tasks) {
    if (p.blank.includes(t.number)) continue;
    if (t.kind === 'open') {
      const pts = p.open[t.number];
      if (pts !== undefined) answers[t.number] = { text: '(rozwiązanie na kartce)', awarded: pts, source: 'ai' } satisfies OpenAnswer;
      continue;
    }
    answers[t.number] = p.wrong.includes(t.number) ? wrongAnswer(t) : rightAnswer(t);
  }
  const day = new Date(now);
  day.setDate(day.getDate() - p.daysAgo);
  day.setHours(17, 30, 0, 0);
  const a = buildAttempt(sheet, answers, p.minutes * 60, true);
  store.addAttempt({ ...a, id: `demo-${p.sheetId}`, finishedAt: day.toISOString() });
  store.addEvent({ k: 'arkusz', at: day.toISOString(), sheetId: p.sheetId, total: a.total, max: a.max, spentSec: p.minutes * 60 });
  return answers;
}

/** Arkusz razem z historią zadań (demo ucznia). */
export function wpiszArkusz(p: Plan, now: Date) {
  const answers = dodajArkusz(p, now);
  const day = new Date(now);
  day.setDate(day.getDate() - p.daysAgo);
  if (answers) recordSheet(getSheet(p.sheetId)!, answers, dayKey(day));
}

export function loadDemo(kid: DemoKid = 'ola') {
  // W piaskownicy (B-27) dane są tylko w pamięci, więc można je pokazać także zalogowanemu.
  if (!wPiaskownicy()) {
    if (kontekstAktywny() || wlasciciel()) return; // dane przykładowe nie trafiają na konto prawdziwego dziecka
    if (hasDemo()) clearDemo();
  }
  const cfg = DEMO_KIDS[kid];
  const now = new Date();
  const sheetDays = new Map<number, { sheetId: string; answers: AnswerMap }>();
  for (const p of cfg.plans) {
    const answers = dodajArkusz(p, now);
    if (!answers) continue;
    sheetDays.set(p.daysAgo, { sheetId: p.sheetId, answers });
  }
  // Dzień po dniu (bez dzisiaj): arkusze trafiają do historii zadań, a w pozostałe dni nauki
  // uczeń robi „Dzisiejsze 20 minut”. Ola trafia ok. 85% zadań, Tomek ok. 55%.
  const pattern = cfg.minutes;
  const hit = kid === 'ola' ? 0.85 : 0.55;
  let n = 0;
  for (let ago = pattern.length - 1; ago >= 1; ago--) {
    const d = new Date(now);
    d.setDate(d.getDate() - ago);
    const date = dayKey(d);
    const sh = sheetDays.get(ago);
    if (sh) {
      const sheet = getSheet(sh.sheetId);
      if (sheet) recordSheet(sheet, sh.answers, date);
    } else if (pattern[pattern.length - 1 - ago] > 0) {
      let log = store.getTaskLog();
      const set = buildDaily(log, date);
      const t0 = new Date(d);
      t0.setHours(17, 30, 0, 0);
      store.addEvent({ k: 'widok', at: t0.toISOString(), until: new Date(t0.getTime() + set.keys.length * 150000 + 60000).toISOString() });
      set.keys.forEach((k, j) => {
        n++;
        const score = ((n * 37) % 100) / 100 < hit ? 1 : 0;
        set.done[k] = score;
        log = record(log, k, score, date);
        store.addEvent({ k: 'odp', at: new Date(t0.getTime() + (j + 1) * (120000 + ((n * 53) % 90) * 1000)).toISOString(), key: k, score });
      });
      store.setTaskLog(log);
      store.saveDaily(set);
    }
  }
  // Wieczór z otwartą aplikacją bez żadnego zadania (żeby rodzic zobaczył, jak to wygląda w historii).
  const idle = new Date(now);
  idle.setDate(idle.getDate() - 2);
  idle.setHours(20, 5, 0, 0);
  store.addEvent({ k: 'widok', at: idle.toISOString(), until: new Date(idle.getTime() + 20 * 60000).toISOString() });
  const prof = store.getProfile();
  if (!prof.childName) store.setProfile({ ...prof, childName: cfg.name });
  if (wPiaskownicy()) return;
  try {
    localStorage.setItem(FLAG, kid);
  } catch {
    /* ignoruj */
  }
}

/** Co jest w piaskownicy: panel rodzica Oli albo Tomka albo demo ucznia (B-45). */
export type Przyklad = DemoKid | 'uczen';
let przyklad: Przyklad | null = null;
let dzienDemo = '';
let odlozone: { dzien: string; dane: [string, string][] } | undefined;

/** Otwarte demo ucznia: nic nie może wtedy wywołać płatnej oceny AI. */
export const wDemoUcznia = () => przyklad === 'uczen';

/** Które dane przykładowe pokazać pod tym adresem. Poza przykładami: null. */
export function przykladNaStronie(pathname: string, search: string): Przyklad | null {
  return /^\/demo(\/|$)/.test(pathname) ? 'uczen' : przykladZAdresu(pathname, search);
}

/** Uczeń z adresu /przyklad?u=… (domyślnie Ola). Poza tą stroną: null. */
export function przykladZAdresu(pathname: string, search: string): DemoKid | null {
  if (!/^\/przyklad(\/|$)/.test(pathname)) return null; // także podstrony, np. /przyklad/arkusze
  return new URLSearchParams(search).get('u') === 'tomek' ? 'tomek' : 'ola';
}

/**
 * Przykładowy panel rodzica (B-27). `null` zamyka piaskownicę i wracają prawdziwe dane.
 * Wołane przed narysowaniem strony, żeby żadna inna strona nie zobaczyła danych przykładowych.
 */
export function ustawPrzyklad(kto: Przyklad | null) {
  const dzis = dayKey();
  if (kto === przyklad && (kto !== 'uczen' || dzienDemo === dzis)) return;
  if (przyklad === 'uczen') odlozone = { dzien: dzienDemo, dane: zrzutPiaskownicy() ?? [] };
  przyklad = kto;
  if (!kto) return zamknijPiaskownice();
  if (kto !== 'uczen') {
    otworzPiaskownice();
    return loadDemo(kto);
  }
  // Zestaw demo jest ułożony na dziś, więc następnego dnia zaczyna się od nowa.
  dzienDemo = dzis;
  if (odlozone?.dzien === dzis) return otworzPiaskownice(odlozone.dane);
  otworzPiaskownice();
  wczytajDemoUcznia();
}

export function clearDemo() {
  if (kontekstAktywny() || wlasciciel()) return;
  try {
    const attempts = store.getAttempts().filter((a) => !a.id.startsWith('demo-'));
    localStorage.setItem('zdaje8:attempts', JSON.stringify(attempts));
    localStorage.removeItem('zdaje8:activity');
    localStorage.removeItem('zdaje8:tasklog');
    localStorage.removeItem('zdaje8:daily');
    localStorage.removeItem('zdaje8:events');
    localStorage.removeItem('zdaje8:odznaki');
    localStorage.removeItem('zdaje8:xp');
    localStorage.removeItem('zdaje8:z8');
    localStorage.removeItem('zdaje8:zakupy');
    const prof = store.getProfile();
    if (prof.childName === 'Ola' || prof.childName === 'Tomek') store.setProfile({ ...prof, childName: '' });
    localStorage.removeItem(FLAG);
  } catch {
    /* ignoruj */
  }
}
