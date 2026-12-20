import { dayKey, type Attempt } from './store';

const DAY = 86400000;
const MIESIACE = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

export interface TrendPoint {
  id: string;
  /** Pozycja na osi czasu, 0 = początek zakresu, 1 = koniec. */
  t: number;
  /** Przesunięcie w poziomie (w krokach) dla arkuszy z tego samego dnia: -0.5, 0.5 itd. */
  shift: number;
  pct: number;
  total: number;
  max: number;
  date: string; // RRRR-MM-DD
  sheetId: string;
  sheetName: string;
}

export interface Trend {
  points: TrendPoint[];
  /** Podpisy miesięcy na osi X. */
  months: { t: number; label: string }[];
  /** Pozycja „dziś”, jeśli mieści się w zakresie. */
  today: number | null;
  /** Pozycja dnia egzaminu. */
  exam: number;
  /** Dni do egzaminu; null po egzaminie. */
  daysLeft: number | null;
}

const at = (iso: string) => new Date(iso + 'T12:00:00').getTime();

/**
 * Oś czasu wykresu wyników: od dnia pierwszego arkusza (albo dziś, gdy żadnego nie ma) do dnia egzaminu.
 * Po egzaminie zakres kończy się na ostatnim arkuszu, jeśli był później.
 */
export function buildTrend(attempts: Attempt[], examDate: string, now = new Date()): Trend {
  const sorted = [...attempts].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt));
  const todayKey = dayKey(now);
  const days = sorted.map((a) => dayKey(new Date(a.finishedAt)));
  const startKey = days[0] ?? todayKey;
  const start = at(startKey);
  const examT = at(examDate);
  const end = Math.max(examT, ...days.map(at), start + 7 * DAY);
  const pos = (t: number) => (t - start) / (end - start);

  // Arkusze z tego samego dnia rozsuwamy symetrycznie wokół daty.
  const perDay = new Map<string, number>();
  days.forEach((d) => perDay.set(d, (perDay.get(d) ?? 0) + 1));
  const seen = new Map<string, number>();
  const points = sorted.map((a, i) => {
    const d = days[i];
    const k = seen.get(d) ?? 0;
    seen.set(d, k + 1);
    return {
      id: a.id,
      t: pos(at(d)),
      shift: k - ((perDay.get(d) ?? 1) - 1) / 2,
      pct: a.max ? a.total / a.max : 0,
      total: a.total,
      max: a.max,
      date: d,
      sheetId: a.sheetId,
      sheetName: a.sheetName,
    };
  });

  // Podpis na 1. dniu każdego miesiąca w zakresie (pierwszy miesiąc na początku osi).
  const months: Trend['months'] = [];
  const s = new Date(start);
  const m = new Date(s.getFullYear(), s.getMonth(), 1, 12);
  while (m.getTime() <= end) {
    const t = Math.max(0, pos(m.getTime()));
    // Podpis początku osi ustępuje miejsca 1. dniu kolejnego miesiąca, jeśli są za blisko.
    if (months.length && t - months[months.length - 1].t < 0.08) months.pop();
    months.push({ t, label: MIESIACE[m.getMonth()] });
    m.setMonth(m.getMonth() + 1);
  }

  const todayT = pos(at(todayKey));
  const left = Math.round((examT - at(todayKey)) / DAY);
  return {
    points,
    months,
    today: todayT >= 0 && todayT <= 1 ? todayT : null,
    exam: pos(examT),
    daysLeft: left >= 0 ? left : null,
  };
}

/** „za 142 dni”, „jutro”, „dziś”. */
export function daysLeftLabel(n: number): string {
  if (n === 0) return 'dziś';
  if (n === 1) return 'jutro';
  return `za ${n} dni`;
}

/** „wt 15.12” */
export function shortDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  const dni = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
  return `${dni[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}
