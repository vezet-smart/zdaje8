// XP i ewolucje robota Z8 (B-31). Liczone z danych, które aplikacja i tak zapisuje, tak jak odznaki.
// Zapisujemy sumy per dzień, arkusz, dział i tydzień, bo zestawy pamiętamy tylko z 60 dni, a dział może się cofnąć.
// XP nic nie kupuje, więc świadomie nie ma ochrony przed dopisaniem ich sobie w przeglądarce.
import type { DailySet, TaskLog } from './daily';
import { buildMapa } from './mapa';
import { poniedzialek, rozwiazany } from './odznaki';
import { currentPlan } from './practice';
import { dayKey, store, type Attempt } from './store';

export const SCIEZKI = [
  { id: 'orbit', nazwa: 'ORBIT', opis: 'Statek, który uczy się latać' },
  { id: 'lumi', nazwa: 'LUMI', opis: 'Kwiat z kryształu i światła' },
  { id: 'neo', nazwa: 'NEO', opis: 'Robot, który staje na nogi' },
] as const;
export type Sciezka = (typeof SCIEZKI)[number]['id'];

export interface StanZ8 {
  sciezka?: Sciezka;
  /** Kiedy wybrano ścieżkę: przy dwóch urządzeniach wygrywa późniejszy wybór. */
  wybrano?: string;
  /** Tygodnie nauki do egzaminu, ustalone raz. Kto zaczyna później, ma niższe progi. */
  tygodnie?: number;
}

/**
 * Zapis XP: { klucz: liczba }, zawsze tylko w górę.
 * „RRRR-MM-DD” punkty zestawu z dnia, „a:<arkusz>”, „m:<dział>”, „t:<poniedziałek>” liczba ukończonych zestawów (nie XP).
 */
export type ZapisXp = Record<string, number>;

export const ZESTAWY_W_TYGODNIU = 5;
const ZA_ARKUSZ = 90;
const ZA_DZIAL = 40;
const PROGI = [400, 850, 1700, 3100, 4500];
const PELNY_PLAN = 20; // tygodni
const MIN_TYGODNI = 4;

const DZIEN = /^\d{4}-\d{2}-\d{2}$/;
const ukonczony = (s: DailySet) => s.keys.length > 0 && s.keys.every((k) => s.done[k] !== undefined);

/** 2 za odpowiedź, 8 więcej za dobrą, 12 za ukończenie: 0/6 = 24, 4/6 = 56, 6/6 = 72. */
export function xpZestawu(s: DailySet): number {
  const w = s.keys.map((k) => s.done[k]).filter((x) => x !== undefined);
  return w.length * 2 + w.filter((x) => x >= 0.99).length * 8 + (ukonczony(s) ? 12 : 0);
}

export function policzXp({ zestawy, log, wyniki }: { zestawy: Record<string, DailySet>; log: TaskLog; wyniki: Attempt[] }): ZapisXp {
  const out: ZapisXp = {};
  for (const s of Object.values(zestawy)) {
    const xp = xpZestawu(s);
    if (xp) out[s.date] = xp;
    if (ukonczony(s)) {
      const t = `t:${poniedzialek(s.date)}`;
      out[t] = (out[t] ?? 0) + 1;
    }
  }
  for (const a of wyniki) if (rozwiazany(a)) out[`a:${a.sheetId}`] = ZA_ARKUSZ;
  for (const d of Object.values(buildMapa(log))) if (d.status === 'opanowany') out[`m:${d.dzial}`] = ZA_DZIAL;
  return out;
}

/** Suma XP. W tygodniu liczy się 5 najlepszych zestawów, więc nie opłaca się robić więcej na siłę. */
export function sumaXp(z: ZapisXp): number {
  let suma = 0;
  const tygodnie: Record<string, number[]> = {};
  for (const [k, xp] of Object.entries(z)) {
    if (DZIEN.test(k)) (tygodnie[poniedzialek(k)] ??= []).push(xp);
    else if (!k.startsWith('t:')) suma += xp;
  }
  for (const t of Object.values(tygodnie)) suma += t.sort((a, b) => b - a).slice(0, ZESTAWY_W_TYGODNIU).reduce((a, b) => a + b, 0);
  return suma;
}

export function progi(tygodnie = PELNY_PLAN): number[] {
  const f = Math.min(PELNY_PLAN, Math.max(MIN_TYGODNI, tygodnie)) / PELNY_PLAN;
  return PROGI.map((p) => Math.round((p * f) / 10) * 10);
}

/** Tygodnie z rzędu z 5 zestawami. Bieżący liczy się, gdy jest pełny. Jeden słabszy tydzień nie przerywa serii, dwa już tak. */
export function seriaTygodni(z: ZapisXp, today: string): number {
  const d = new Date(poniedzialek(today) + 'T12:00:00');
  const pelny = () => (z[`t:${dayKey(d)}`] ?? 0) >= ZESTAWY_W_TYGODNIU;
  let n = pelny() ? 1 : 0;
  for (let slabe = 0; slabe < 2; ) {
    d.setDate(d.getDate() - 7);
    if (pelny()) { n++; slabe = 0; } else slabe++;
  }
  return n;
}

export interface Z8Teraz {
  xp: number;
  /** 0 = Origin, 1–5 = forma na ścieżce. */
  poziom: number;
  sciezka?: Sciezka;
  /** Próg następnej formy; brak przy ostatniej. */
  nastepny?: number;
  /** Ułamek następnego progu, 0–1: pasek mówi to samo co „900 z 1700 XP”. */
  postep: number;
  /** Można już wybrać ścieżkę, a jeszcze jej nie ma. */
  doWyboru: boolean;
  wTygodniu: number;
  seria: number;
}

export function stanZ8(z: ZapisXp, s: StanZ8, today: string): Z8Teraz {
  const xp = sumaXp(z);
  const p = progi(s.tygodnie);
  const poziom = p.filter((x) => xp >= x).length;
  const nastepny = p[poziom];
  return {
    xp,
    poziom,
    sciezka: s.sciezka,
    nastepny,
    postep: nastepny === undefined ? 1 : xp / nastepny,
    doWyboru: poziom > 0 && !s.sciezka,
    wTygodniu: z[`t:${poniedzialek(today)}`] ?? 0,
    seria: seriaTygodni(z, today),
  };
}

function polaczone(): ZapisXp {
  const out = { ...store.getXp() };
  for (const [k, v] of Object.entries(policzXp({ zestawy: store.getDailyAll(), log: store.getTaskLog(), wyniki: store.getWyniki() }))) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

const tygodnieTeraz = (today: string) => Math.min(PELNY_PLAN, currentPlan(today).weeksTotal);

/** Stan robota z bieżących danych. Niczego nie zapisuje. */
export function mojZ8(today = dayKey()): Z8Teraz {
  const s = store.getZ8();
  return stanZ8(polaczone(), { ...s, tygodnie: s.tygodnie ?? tygodnieTeraz(today) }, today);
}

/** Zapisuje nowe XP i zwraca stan robota po zapisie. */
export function dopiszXp(today = dayKey()): Z8Teraz {
  const s = store.getZ8();
  if (s.tygodnie === undefined) store.setZ8({ ...s, tygodnie: tygodnieTeraz(today) });
  const stare = store.getXp();
  const nowe = polaczone();
  if (Object.keys(nowe).some((k) => nowe[k] !== stare[k])) store.setXp(nowe);
  return mojZ8(today);
}

export function wybierzSciezke(sciezka: Sciezka) {
  store.setZ8({ ...store.getZ8(), sciezka, wybrano: new Date().toISOString() });
}

/** Ile XP dał dzisiejszy zestaw (0, gdy w tym tygodniu było już 5 lepszych). */
export function xpZDnia(day = dayKey()): number {
  const z = polaczone();
  const bez = { ...z };
  delete bez[day];
  return sumaXp(z) - sumaXp(bez);
}

export const nazwaZ8 = (s: Z8Teraz) => (s.sciezka && s.poziom ? SCIEZKI.find((x) => x.id === s.sciezka)!.nazwa : 'Z8');

export const opisXp = (s: Z8Teraz) => (s.nastepny === undefined ? `${s.xp} XP, ostatnia forma` : `${s.xp} z ${s.nastepny} XP`);
