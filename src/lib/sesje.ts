import { dayKey, type Zdarzenie } from './store';

/** Przerwa dłuższa niż ta zaczyna nową sesję. */
export const SESSION_GAP_MS = 15 * 60000;
/** Odstęp między odpowiedziami liczy się do czasu aktywnego najwyżej do tej długości. */
export const ACTIVE_CAP_MS = 5 * 60000;

export interface Sesja {
  start: string; // ISO
  end: string; // ISO
  /** Czas z otwartą aplikacją (od pierwszego do ostatniego zdarzenia). */
  openMin: number;
  /** Czas aktywny: odstępy między odpowiedziami (każdy najwyżej 5 min) plus czas arkuszy pod zegarem. */
  activeMin: number;
  /** Zadania z ćwiczeń i zestawu dziennego (bez arkuszy), ostatnia odpowiedź na zadanie w sesji. */
  tasks: number;
  correct: number;
  /** Klucze zadań w kolejności, do wyliczenia umiejętności. */
  keys: string[];
  sheets: { sheetId: string; total: number; max: number; spentMin: number }[];
  /** Otwarta aplikacja bez żadnej odpowiedzi i bez arkusza. */
  empty: boolean;
}

const T = (iso: string) => new Date(iso).getTime();

/** Składa zdarzenia w sesje, od najstarszej. */
export function buildSessions(events: Zdarzenie[]): Sesja[] {
  // Każde zdarzenie to przedział czasu. Arkusz trwa od (oddanie − czas pod zegarem) do oddania.
  // `pomoc` i `porzucony` to nie nauka: nie zaczynają sesji i nie zmieniają jej czasu.
  const items = events
    .filter((e) => e.k === 'widok' || e.k === 'odp' || e.k === 'arkusz')
    .map((e) => {
      if (e.k === 'widok') return { e, from: T(e.at), to: T(e.until) };
      if (e.k === 'arkusz') return { e, from: T(e.at) - e.spentSec * 1000, to: T(e.at) };
      return { e, from: T(e.at), to: T(e.at) };
    })
    .filter((x) => Number.isFinite(x.from) && Number.isFinite(x.to))
    .sort((a, b) => a.from - b.from || a.to - b.to);

  const groups: (typeof items)[] = [];
  let end = -Infinity;
  for (const it of items) {
    if (!groups.length || it.from - end > SESSION_GAP_MS) groups.push([]);
    groups[groups.length - 1].push(it);
    end = Math.max(end, it.to);
  }

  return groups.map((g) => {
    const start = Math.min(...g.map((x) => x.from));
    const stop = Math.max(...g.map((x) => x.to));
    let activeMs = 0;
    let prev = start;
    const last = new Map<string, number>();
    const sheets: Sesja['sheets'] = [];
    for (const { e } of g) {
      if (e.k === 'odp') {
        const t = T(e.at);
        activeMs += Math.min(Math.max(0, t - prev), ACTIVE_CAP_MS);
        prev = t;
        last.delete(e.key); // kolejność według ostatniej odpowiedzi
        last.set(e.key, e.score);
      } else if (e.k === 'arkusz') {
        activeMs += e.spentSec * 1000;
        prev = Math.max(prev, T(e.at));
        sheets.push({ sheetId: e.sheetId, total: e.total, max: e.max, spentMin: Math.round(e.spentSec / 60) });
      }
    }
    const scores = [...last.values()];
    return {
      start: new Date(start).toISOString(),
      end: new Date(stop).toISOString(),
      openMin: Math.round((stop - start) / 60000),
      activeMin: Math.round(activeMs / 60000),
      tasks: scores.length,
      correct: scores.filter((s) => s >= 0.99).length,
      keys: [...last.keys()],
      sheets,
      empty: scores.length === 0 && sheets.length === 0,
    };
  });
}

/** Minuty aktywne na dzień (dzień = początek sesji). */
export function activeByDay(sessions: Sesja[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) {
    const d = dayKey(new Date(s.start));
    out[d] = (out[d] ?? 0) + s.activeMin;
  }
  return out;
}

/**
 * Minuty nauki na dzień: z sesji tam, gdzie są zdarzenia, a dla starszych dni ze starego licznika
 * (który liczył czas od wejścia do końca zestawu, czyli także bezczynność).
 */
export function mergeActivity(legacy: Record<string, number>, sessions: Sesja[]): Record<string, number> {
  const fromEvents = activeByDay(sessions);
  const out = { ...legacy };
  for (const [d, m] of Object.entries(fromEvents)) if (m > 0) out[d] = m;
  return out;
}

/** Podsumowanie dnia dla ucznia: zadania i poprawne (ostatnia odpowiedź na zadanie w danym dniu). */
export function daySummary(events: Zdarzenie[], day = dayKey()): { tasks: number; correct: number } {
  const last = new Map<string, number>();
  for (const e of events) if (e.k === 'odp' && dayKey(new Date(e.at)) === day) last.set(e.key, e.score);
  const s = [...last.values()];
  return { tasks: s.length, correct: s.filter((x) => x >= 0.99).length };
}
