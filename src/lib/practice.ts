// Łączy logikę zestawu dziennego z zapisem postępu.
import type { AnswerMap, OpenAnswer, Sheet } from '../data/types';
import { buildDaily, keyOf, record, type DailySet, type TaskKey } from './daily';
import { scoreClosed, isAnswered } from './grading';
import { dayKey, store } from './store';
import { buildPlan, type Plan } from './plan';
import { buildSessions, mergeActivity } from './sesje';

/** Plan do egzaminu z bieżących danych ucznia. */
export function currentPlan(today = dayKey()): Plan {
  return buildPlan({
    examDate: store.getProfile().examDate,
    today,
    attempts: store.getAttempts(),
    log: store.getTaskLog(),
    activity: activityMinutes(),
  });
}

/** Zestaw na dziś: ten sam przez cały dzień, układany przy pierwszym wejściu. */
export function todaySet(date = dayKey()): DailySet {
  const existing = store.getDailyAll()[date];
  if (existing) return existing;
  // Dział tygodnia z planu dostaje 2 zadania w zestawie (tylko w fazie podstaw).
  const set = buildDaily(store.getTaskLog(), date, undefined, { focus: currentPlan(date).focus });
  store.saveDaily(set);
  return set;
}

/** Wynik zadania z zestawu dziennego (score 0–1). */
export function markDone(key: TaskKey, score: number, date = dayKey()) {
  const set = todaySet(date);
  if (set.done[key] === undefined) store.setTaskLog(record(store.getTaskLog(), key, score, date));
  store.addEvent({ k: 'odp', at: new Date().toISOString(), key, score });
  store.saveDaily({ ...set, done: { ...set.done, [key]: score } });
}

/** Wynik pojedynczego zadania poza zestawem (tryb „Rozwiąż jeszcze raz”). */
export function recordOne(key: TaskKey, score: number, date = dayKey()) {
  store.setTaskLog(record(store.getTaskLog(), key, score, date));
  store.addEvent({ k: 'odp', at: new Date().toISOString(), key, score });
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
