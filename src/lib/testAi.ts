// Moduł testowy oceny AI (B-23): liczenie zgodności AI z oceną człowieka. Czyste funkcje, testowane w vitest.
import type { GradeResult } from './aiClient';

/** Ocena człowieka: punkty albo „tego nie da się ocenić” (nieczytelne, ucięte, inne zadanie). */
export type OcenaCzlowieka = number | 'nieczytelne';

export interface WynikAI {
  at: string;
  ms: number;
  provider: string;
  points: number;
  unreadable: boolean;
  wrongTask?: boolean;
  cropped?: boolean;
  transcription: string;
  criteria: { description: string; met: boolean; comment: string }[];
  feedback: string;
  /** Człowiek zaznaczył, że AI źle przepisało kartkę. */
  zlyOdczyt?: boolean;
}

export interface Probka {
  id: string;
  created: string;
  sheetId: string;
  taskNumber: number;
  maxPoints: number;
  image?: string;
  text?: string;
  czlowiek?: OcenaCzlowieka;
  wyniki: WynikAI[];
}

export type Porownanie = 'zgodne' | 'zawyzone' | 'zanizone' | 'odrzucone';

/** Warunki akceptacji oceny AI. */
export const AKCEPTACJA = { probki: 50, zgodnosc: 0.85, zawyzone: 0.05 };

export function porownaj(czlowiek: OcenaCzlowieka, ai: Pick<WynikAI, 'points' | 'unreadable'>): Porownanie {
  if (czlowiek === 'nieczytelne') return ai.unreadable || ai.points === 0 ? 'zgodne' : 'zawyzone';
  if (ai.unreadable) return 'odrzucone';
  if (ai.points === czlowiek) return 'zgodne';
  return ai.points > czlowiek ? 'zawyzone' : 'zanizone';
}

export interface Podsumowanie {
  provider: string;
  probki: number;
  zgodne: number;
  zawyzone: number;
  zanizone: number;
  odrzucone: number;
  zlyOdczyt: number;
  /** Próbki ocenione tym modelem więcej niż raz i ile z nich dostało za każdym razem to samo. */
  powtorzone: number;
  powtarzalne: number;
  sredniCzasMs: number;
  spelnia: boolean;
}

/**
 * Podsumowanie na model. Do zgodności liczy się tylko PIERWSZA ocena próbki danym modelem,
 * żeby ponawianie do skutku nie poprawiało wyniku. Kolejne służą do sprawdzenia powtarzalności.
 */
export function podsumuj(probki: Probka[]): Podsumowanie[] {
  const modele = [...new Set(probki.flatMap((p) => p.wyniki.map((w) => w.provider)))].sort();
  return modele.map((provider) => {
    const s: Podsumowanie = {
      provider, probki: 0, zgodne: 0, zawyzone: 0, zanizone: 0, odrzucone: 0,
      zlyOdczyt: 0, powtorzone: 0, powtarzalne: 0, sredniCzasMs: 0, spelnia: false,
    };
    let czas = 0;
    let wywolania = 0;
    for (const p of probki) {
      const w = p.wyniki.filter((x) => x.provider === provider);
      if (!w.length || p.czlowiek === undefined) continue;
      s.probki++;
      s[porownaj(p.czlowiek, w[0])]++;
      if (w[0].zlyOdczyt) s.zlyOdczyt++;
      if (w.length > 1) {
        s.powtorzone++;
        if (w.every((x) => x.points === w[0].points && x.unreadable === w[0].unreadable)) s.powtarzalne++;
      }
      for (const x of w) { czas += x.ms; wywolania++; }
    }
    s.sredniCzasMs = wywolania ? Math.round(czas / wywolania) : 0;
    s.spelnia =
      s.probki >= AKCEPTACJA.probki &&
      s.zgodne / s.probki >= AKCEPTACJA.zgodnosc &&
      s.zawyzone / s.probki <= AKCEPTACJA.zawyzone;
    return s;
  });
}

export function zapiszWynik(r: GradeResult, ms: number, at: string): WynikAI {
  return {
    at, ms, provider: r.provider, points: r.points, unreadable: r.unreadable, wrongTask: r.wrongTask, cropped: r.cropped,
    transcription: r.transcription, criteria: r.criteria, feedback: r.feedback,
  };
}

/** CSV do Excela (średnik, bez zdjęć): jeden wiersz na jedno wywołanie AI. */
export function doCsv(probki: Probka[]): string {
  const pole = (v: unknown) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`; // Excel nie ma wykonać treści jako formuły
    return `"${s.replace(/"/g, '""')}"`;
  };
  const wiersze: unknown[][] = [
    ['probka', 'arkusz', 'zadanie', 'max', 'czlowiek', 'model', 'nr_oceny', 'ai', 'porownanie', 'zly_odczyt', 'czas_ms', 'odczyt', 'komentarz'],
  ];
  for (const p of probki) {
    const nr: Record<string, number> = {};
    for (const w of p.wyniki) {
      nr[w.provider] = (nr[w.provider] ?? 0) + 1;
      wiersze.push([
        p.id, p.sheetId, p.taskNumber, p.maxPoints, p.czlowiek ?? '', w.provider, nr[w.provider],
        w.wrongTask ? 'inne zadanie' : w.unreadable ? 'nieczytelne' : w.points, p.czlowiek === undefined ? '' : porownaj(p.czlowiek, w),
        w.zlyOdczyt ? 'tak' : '', w.ms, w.transcription, w.feedback,
      ]);
    }
  }
  return wiersze.map((r) => r.map(pole).join(';')).join('\r\n');
}

/** Odczyt kopii zapasowej. Rzuca błąd, gdy plik nie jest kopią próbek. */
export function zKopii(json: string): Probka[] {
  const o: unknown = JSON.parse(json);
  const ok = (p: Partial<Probka> | null) =>
    !!p && typeof p.id === 'string' && typeof p.created === 'string' && typeof p.sheetId === 'string' &&
    typeof p.taskNumber === 'number' && typeof p.maxPoints === 'number' && Array.isArray(p.wyniki) &&
    (p.image === undefined || (typeof p.image === 'string' && p.image.startsWith('data:image/')));
  if (!Array.isArray(o) || !o.every(ok)) throw new Error('To nie jest kopia próbek z modułu testowego.');
  return o as Probka[];
}
