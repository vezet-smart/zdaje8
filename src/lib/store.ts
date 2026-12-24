// Magazyn postępu: localStorage jako szybka pamięć podręczna, zapisy są też wysyłane do Firestore (sync.ts).
// WAŻNE przy Firebase: wyniki liczy i zapisuje serwer, nie przeglądarka (inaczej uczeń może dopisać punkty).

import { dayKey, EXAM_DATE } from './daty';
import type { AnswerMap, OpenAnswer } from '../data/types';
import type { DailySet, TaskLog } from './daily';
import type { Zdobyte } from './odznaki';
import type { Zakupy } from './krysztaly';
import type { StanZ8, ZapisXp } from './xp';
import { kontekstAktywny, zapiszZdalnie } from './sync';

export { dayKey, EXAM_DATE };


export interface SheetProgress {
  sheetId: string;
  answers: AnswerMap;
  secondsLeft: number;
  startedAt: string;
  updatedAt: string;
  /** Arkusz oddany, czeka na ocenę zadań otwartych (B-06). Odpowiedzi są już zamknięte. */
  oddane?: boolean;
  /** Podejście zapisane przy oddaniu, aktualizowane przy kolejnych ocenach. */
  attemptId?: string;
}

export interface Attempt {
  id: string;
  sheetId: string;
  sheetName: string;
  finishedAt: string;
  total: number;
  max: number;
  /** Punkty per zadanie (numer -> [zdobyte, max]). */
  perTask: Record<number, [number, number]>;
  /** Punkty per dział (do raportu „gdzie uciekają punkty”). */
  perDzial: Record<string, [number, number]>;
  /** Punkty per typ zadania: zamknięte / otwarte krótkie (≤2) / otwarte długie (3). */
  perType: { zamkniete: [number, number]; otwarteKrotkie: [number, number]; otwarteDlugie: [number, number] };
  timeSpentSec: number;
  onPaper: boolean;
  /** Odpowiedzi ucznia (do raportu błędów). Starsze podejścia mogą ich nie mieć. */
  answers?: AnswerMap;
  /** Numery zadań widzianych przed tym podejściem. Bez tego pola (podejścia sprzed etapu 2) nie wiemy. */
  widziane?: number[];
}

export interface Profile {
  childName: string;
  dailyGoalMin: number;
  examDate: string; // ISO
}

const K = {
  profile: 'zdaje8:profile',
  progress: (id: string) => `zdaje8:progress:${id}`,
  attempts: 'zdaje8:attempts',
  activity: 'zdaje8:activity', // { "2026-12-18": minuty }
  taskLog: 'zdaje8:tasklog',
  daily: 'zdaje8:daily', // { "2026-12-18": DailySet }
  events: 'zdaje8:events', // Zdarzenie[] (sesje nauki)
  odznaki: 'zdaje8:odznaki', // { odznaka: dzień zdobycia }
  xp: 'zdaje8:xp', // ZapisXp
  z8: 'zdaje8:z8', // StanZ8
  zakupy: 'zdaje8:zakupy', // { rzecz: dzień zakupu } (B-34)
};

/** nowe: pierwsza taka treść, wariant: znany typ z nowymi liczbami, powtorka: dokładnie ta sama treść. */
export type RodzajProby = 'nowe' | 'wariant' | 'powtorka';

/** Skąd punkty za zadanie otwarte, jak w `OpenAnswer.source`. */
export type Ocena = NonNullable<OpenAnswer['source']>;

/**
 * Zdarzenia, z których składamy sesje nauki (B-02).
 * - `widok`: aplikacja otwarta i widoczna od `at` do `until` (bez odpowiedzi to jeszcze nie nauka),
 * - `odp`: odpowiedź na zadanie (ćwiczenia, zestaw dzienny), `score` 0–1; `cw`: poza zestawem dziennym (XP za ćwiczenia),
 *   Od etapu 2 (starsze zapisy tych pól nie mają): `tresc` to zadanie faktycznie pokazane na ekranie (proby.ts), `proba` jej
 *   rodzaj w chwili odpowiedzi, `podpowiedz`: uczeń ją otworzył, `przyklad`: treść rozwiązanego przykładu pokazanego przed zadaniem,
 *   `ocena`: kto przyznał punkty za zadanie otwarte (`reczne` to samoocena ucznia, `brak`: nie miał rozwiązania),
 * - `arkusz`: oddany arkusz; `spentSec` to czas pod zegarem,
 * - `pomoc`: uczeń zobaczył przykład (`przyklad`: jego treść) albo podpowiedź do zadania `key`. Zapisuje się w chwili pokazania,
 *   więc zostaje także wtedy, gdy zamknie aplikację bez odpowiedzi,
 * - `porzucony`: arkusz zaczęty od nowa; `zadania`: numery, na które uczeń zdążył odpowiedzieć.
 */
export type Zdarzenie =
  | { k: 'widok'; at: string; until: string }
  | { k: 'odp'; at: string; key: string; score: number; cw?: true; tresc?: string; proba?: RodzajProby; podpowiedz?: true; przyklad?: string; ocena?: Ocena }
  | { k: 'pomoc'; at: string; key: string; przyklad?: string; podpowiedz?: true }
  | { k: 'porzucony'; at: string; sheetId: string; zadania: number[] }
  | { k: 'arkusz'; at: string; sheetId: string; total: number; max: number; spentSec: number };

const SEEN_JOIN_MS = 2 * 60000;
/** Tyle ostatnich zdarzeń pamiętamy. Ta sama liczba obowiązuje przy łączeniu urządzeń (zaleglosci.ts). */
export const MAX_EVENTS = 3000;

/**
 * Piaskownica przykładowego panelu (B-27): gdy jest otwarta, store czyta i pisze tylko w pamięci.
 * Dane Oli i Tomka nie trafiają wtedy ani do przeglądarki, ani na konto.
 */
let piaskownica: Map<string, string> | null = null;

export function otworzPiaskownice(dane?: Iterable<[string, string]>) {
  piaskownica = new Map(dane);
}

/** Kopia piaskownicy: demo ucznia pamięta postęp, gdy ktoś zajrzy na inną stronę i wróci. */
export const zrzutPiaskownicy = () => (piaskownica ? [...piaskownica] : undefined);

let podglad = false;

/**
 * „Widok ucznia” na koncie rodzica: pełna aplikacja na kopii danych dziecka w pamięci.
 * Odpowiedzi klikane przez rodzica nie mogą wyglądać w panelu jak nauka dziecka.
 */
export function ustawPodgladRodzica(wlacz: boolean) {
  if (wlacz === podglad) return;
  podglad = wlacz;
  if (wlacz) otworzPiaskownice(Object.entries({ ...localStorage }).filter(([k]) => k.startsWith('zdaje8:')) as [string, string][]);
  else zamknijPiaskownice();
}

/** Rodzic tylko czyta dane dziecka. Wyjątkiem jest profil (cel dzienny i data egzaminu, zapisywane osobno). */
const tylkoOdczyt = (key: string) => key !== 'zdaje8:profile' && kontekstAktywny()?.mozeZapisywac === false;
export function zamknijPiaskownice() {
  piaskownica = null;
}
/** Zapis prawdziwych danych, gdy na ekranie jest przykładowy panel (np. sieć wróciła i kończy się start sesji). Bez `await` w środku. */
export function pozaPiaskownica(f: () => void) {
  const p = piaskownica;
  piaskownica = null;
  try {
    f();
  } finally {
    piaskownica = p;
  }
}
export function wPiaskownicy(): boolean {
  return piaskownica !== null;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = piaskownica ? piaskownica.get(key) : localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (piaskownica) {
    piaskownica.set(key, JSON.stringify(value));
    return;
  }
  if (tylkoOdczyt(key)) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* tryb prywatny albo brak miejsca: postęp zostaje tylko w pamięci */
  }
  zapiszZdalnie(key);
}

export const store = {
  getProfile(): Profile {
    const p = read<Profile>(K.profile, { childName: '', dailyGoalMin: 20, examDate: EXAM_DATE });
    // Stara domyślna data (25.05) była błędna: matematyka w 2027 r. jest 11 maja (harmonogram CKE).
    return p.examDate === '2027-05-25' ? { ...p, examDate: EXAM_DATE } : p;
  },
  setProfile(p: Profile) {
    write(K.profile, p);
  },
  getProgress(sheetId: string): SheetProgress | null {
    return read<SheetProgress | null>(K.progress(sheetId), null);
  },
  saveProgress(p: SheetProgress) {
    write(K.progress(p.sheetId), { ...p, updatedAt: new Date().toISOString() });
  },
  clearProgress(sheetId: string) {
    if (piaskownica) {
      piaskownica.delete(K.progress(sheetId));
      return;
    }
    if (tylkoOdczyt(K.progress(sheetId))) return;
    try {
      localStorage.removeItem(K.progress(sheetId));
    } catch {
      /* ignoruj */
    }
    zapiszZdalnie(K.progress(sheetId));
  },
  getAttempts(): Attempt[] {
    return read<Attempt[]>(K.attempts, []);
  },
  /** Oddany arkusz, w którym zadania otwarte nie mają jeszcze oceny (B-25). Punkty są wtedy zaniżone. */
  czekaNaOcene(a: Attempt): boolean {
    const p = this.getProgress(a.sheetId);
    return Boolean(p?.oddane && p.attemptId === a.id);
  },
  /** Podejścia z pełnym wynikiem. Tylko z nich liczymy wyniki, wykres i raporty. */
  getWyniki(): Attempt[] {
    return this.getAttempts().filter((a) => !this.czekaNaOcene(a));
  },
  getCzekajace(): Attempt[] {
    return this.getAttempts().filter((a) => this.czekaNaOcene(a));
  },
  addAttempt(a: Attempt) {
    write(K.attempts, [a, ...this.getAttempts()].slice(0, 100));
  },
  updateAttempt(a: Attempt) {
    write(
      K.attempts,
      this.getAttempts().map((x) => (x.id === a.id ? a : x)),
    );
  },
  getActivity(): Record<string, number> {
    return read<Record<string, number>>(K.activity, {});
  },
  addMinutes(minutes: number, day = new Date()) {
    const key = dayKey(day);
    const act = this.getActivity();
    act[key] = Math.round(((act[key] ?? 0) + minutes) * 10) / 10;
    write(K.activity, act);
  },
  getEvents(): Zdarzenie[] {
    return read<Zdarzenie[]>(K.events, []);
  },
  addEvent(e: Zdarzenie) {
    write(K.events, [...this.getEvents(), e].slice(-MAX_EVENTS));
  },
  /** Aplikacja jest widoczna: przedłuża ostatni „widok” albo zaczyna nowy. */
  seen(now = new Date()) {
    const ev = this.getEvents();
    // Pokazana pomoc nie dzieli „widoku” na dwa: czas przy aplikacji ma się liczyć tak samo jak bez niej.
    let i = ev.length - 1;
    while (ev[i]?.k === 'pomoc' || ev[i]?.k === 'porzucony') i--;
    const last = ev[i];
    const t = now.toISOString();
    if (last?.k === 'widok' && now.getTime() - new Date(last.until).getTime() <= SEEN_JOIN_MS) {
      ev[i] = { ...last, until: t };
      write(K.events, ev);
    } else this.addEvent({ k: 'widok', at: t, until: t });
  },
  getTaskLog(): TaskLog {
    return read<TaskLog>(K.taskLog, {});
  },
  setTaskLog(l: TaskLog) {
    write(K.taskLog, l);
  },
  getOdznaki(): Zdobyte {
    return read<Zdobyte>(K.odznaki, {});
  },
  setOdznaki(o: Zdobyte) {
    write(K.odznaki, o);
  },
  getXp(): ZapisXp {
    return read<ZapisXp>(K.xp, {});
  },
  setXp(x: ZapisXp) {
    write(K.xp, x);
  },
  getZakupy(): Zakupy {
    return read<Zakupy>(K.zakupy, {});
  },
  setZakupy(z: Zakupy) {
    write(K.zakupy, z);
  },
  getZ8(): StanZ8 {
    return read<StanZ8>(K.z8, {});
  },
  setZ8(s: StanZ8) {
    write(K.z8, s);
  },
  getDailyAll(): Record<string, DailySet> {
    return read<Record<string, DailySet>>(K.daily, {});
  },
  saveDaily(d: DailySet) {
    const all = this.getDailyAll();
    all[d.date] = d;
    // Trzymamy 60 ostatnich dni
    const keep = Object.keys(all).sort().slice(-60);
    write(K.daily, Object.fromEntries(keep.map((k) => [k, all[k]])));
  },
};

export function daysUntil(iso: string, today = new Date()): number {
  const t = new Date(iso + 'T09:00:00');
  return Math.max(0, Math.ceil((t.getTime() - today.getTime()) / 86400000));
}
