// Ustawienia, które rodzic wybiera dla dziecka (B-25). Zapisane w dokumencie `rodziny/{id}`,
// pole `ustawienia.{uid dziecka}`: rodzic zapisuje, dziecko tylko czyta (firestore.rules).

export interface Ustawienia {
  dailyGoalMin: number;
  /** RRRR-MM-DD */
  examDate: string;
}

export const CEL_MIN = 5;
export const CEL_MAX = 180;

function dobraData(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s + 'T12:00:00').getTime());
}

function dobryCel(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= CEL_MIN && n <= CEL_MAX;
}

/** Komunikat dla rodzica albo null, gdy można zapisać. */
export function bladUstawien(u: Ustawienia): string | null {
  if (!dobryCel(u.dailyGoalMin)) return `Dzienny cel musi być liczbą od ${CEL_MIN} do ${CEL_MAX} minut.`;
  if (!dobraData(u.examDate)) return 'Podaj datę egzaminu.';
  return null;
}

/** Ustawienia jednego dziecka z dokumentu rodziny. Brakujące albo błędne pola pomijamy (zostają domyślne). */
export function ustawieniaDziecka(rodzina: unknown, uid: string): Partial<Ustawienia> {
  const u = (rodzina as { ustawienia?: Record<string, Partial<Ustawienia>> } | undefined)?.ustawienia?.[uid];
  return {
    ...(dobryCel(u?.dailyGoalMin) ? { dailyGoalMin: u.dailyGoalMin } : {}),
    ...(dobraData(u?.examDate) ? { examDate: u.examDate } : {}),
  };
}
