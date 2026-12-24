// Łączy logikę zestawu dziennego z zapisem postępu.
import type { AnswerMap, OpenAnswer, Sheet } from '../data/types';
import { kluczPowtorki } from './blizniaki';
import { buildDaily, findTask, keyOf, record, type DailySet, type TaskKey } from './daily';
import { scoreClosed, isAnswered } from './grading';
import { opisProby, type Pokaz } from './proby';
import { dayKey, store, type Ocena } from './store';
import { buildPlan, type Plan } from './plan';
import { buildSessions, mergeActivity } from './sesje';

/** Plan do egzaminu z bieżących danych ucznia. */
export function currentPlan(today = dayKey()): Plan {
  return buildPlan({
    examDate: store.getProfile().examDate,
    today,
    attempts: store.getAttempts(),
    wyniki: store.getWyniki(),
    log: store.getTaskLog(),
    activity: activityMinutes(),
  });
}

/** Zestaw na dziś: ten sam przez cały dzień, układany przy pierwszym wejściu. */
export function todaySet(date = dayKey()): DailySet {
  const existing = store.getDailyAll()[date];
  if (existing) return existing;
  // Dział tygodnia z planu dostaje 2 zadania w zestawie (tylko w fazie podstaw).
  // W finiszu nie ma nowych tematów ani nowych zadań: „tylko to, co już umiesz” (plan.ts).
  const plan = currentPlan(date);
  const koniec = plan.faza === 'finisz' || plan.faza === 'po-egzaminie';
  const set = buildDaily(store.getTaskLog(), date, undefined, { focus: plan.focus, zLuk: !koniec, bezNowych: koniec });
  store.saveDaily(set);
  return set;
}

/** Wynik zadania z zestawu dziennego (score 0–1). `pokaz` opisuje próbę i nie wpływa na powtórki ani nagrody. */
export function markDone(key: TaskKey, score: number, date = dayKey(), zPodpowiedzia = false, pokaz?: Omit<Pokaz, 'key'>) {
  const set = todaySet(date);
  const opis = pokaz && opisProby({ key, ...pokaz });
  if (set.done[key] === undefined) store.setTaskLog(record(store.getTaskLog(), key, score, date, zPodpowiedzia));
  store.addEvent({ k: 'odp', at: new Date().toISOString(), key, score, ...opis });
  store.saveDaily({ ...set, done: { ...set.done, [key]: score } });
}

/** Wynik pojedynczego zadania poza zestawem (tryb „Rozwiąż jeszcze raz”). */
export function recordOne(key: TaskKey, score: number, date = dayKey(), zPodpowiedzia = false, ocena?: Ocena) {
  const zadanie = findTask(key);
  const opis = zadanie && opisProby({ key, zadanie, podpowiedz: zPodpowiedzia, ocena });
  store.setTaskLog(record(store.getTaskLog(), kluczPowtorki(key), score, date, zPodpowiedzia));
  store.addEvent({ k: 'odp', at: new Date().toISOString(), key, score, cw: true, ...opis });
}

/** Po arkuszu: każde ocenione zadanie trafia do historii, a błędne wrócą w powtórkach. */
export function recordSheet(sheet: Sheet, answers: AnswerMap, date = dayKey()) {
  let log = store.getTaskLog();
  for (const t of sheet.tasks) {
    const a = answers[t.number];
    let score: number | undefined;
    if (t.kind === 'open') {
      const aw = (a as OpenAnswer | undefined)?.awarded;
      if (aw !== undefined) score = aw / t.points;
      else if (!isAnswered(t, a)) score = 0;
    } else score = scoreClosed(t, a as never) / t.points;
    if (score !== undefined) log = record(log, keyOf(sheet.id, t.number), score, date);
  }
  store.setTaskLog(log);
}

/** Podsumowanie codziennych zestawów z ostatnich N dni (dla rodzica). */
export function dailyStats(days = 7, today = new Date()) {
  const all = store.getDailyAll();
  const list = Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1 - i));
    const k = dayKey(d);
    const s = all[k];
    const done = s ? Object.keys(s.done).length : 0;
    return { date: k, done, total: s?.keys.length ?? 0, complete: !!s && done >= s.keys.length && s.keys.length > 0 };
  });
  return { list, completeDays: list.filter((x) => x.complete).length };
}

/** Minuty nauki na dzień: czas aktywny z sesji (B-02), dla starszych dni stary licznik. */
export function activityMinutes(): Record<string, number> {
  return mergeActivity(store.getActivity(), buildSessions(store.getEvents()));
}

/** Adres zestawu „Ćwicz teraz” z raportu: /zestaw?k=klucz1,klucz2,… */
export function zestawUrl(keys: string[]): string {
  return `/zestaw?${new URLSearchParams({ k: keys.join(',') }).toString()}`;
}

const DNI = ['niedzieli', 'poniedziałku', 'wtorku', 'środy', 'czwartku', 'piątku', 'soboty'];

/** „od czwartku” / „od jutra” / „już dziś”: najbliższy termin powtórki zadań z błędem z tego arkusza. */
export function kiedyPowtorki(dues: string[], today = dayKey()): string | undefined {
  const next = dues.filter(Boolean).sort()[0];
  if (!next) return undefined;
  if (next <= today) return 'już dziś';
  const d = new Date(next + 'T12:00:00');
  const t = new Date(today + 'T12:00:00');
  const days = Math.round((d.getTime() - t.getTime()) / 86400000);
  if (days === 1) return 'od jutra';
  if (days < 7) return `od ${DNI[d.getDay()]}`;
  return `od ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** „Zadanie z błędem wróci”, „3 zadania z błędem wrócą”, „7 zadań z błędem wróci”. */
export function ileZadanWroci(n: number): string {
  if (n === 1) return 'Zadanie z błędem wróci';
  const d = n % 10, dd = n % 100;
  const kilka = d >= 2 && d <= 4 && (dd < 12 || dd > 14);
  return kilka ? `${n} zadania z błędem wrócą` : `${n} zadań z błędem wróci`;
}
