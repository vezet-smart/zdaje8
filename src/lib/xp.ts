// XP i ewolucje robota Z8 (B-31, B-33; liczby i uzasadnienie w `mechanika-nagrod.md`). Liczone z danych, które aplikacja i tak zapisuje, tak jak odznaki.
// Zapisujemy sumy per dzień, arkusz, dział i tydzień, bo zestawy pamiętamy tylko z 60 dni, a dział może się cofnąć.
// XP i kryształy nie kosztują pieniędzy, więc świadomie nie ma ochrony przed dopisaniem ich sobie w przeglądarce.
import { isProbny } from '../data/sheets';
import type { DailySet, TaskLog } from './daily';
import type { Kolor, Tlo } from './krysztaly';
import { buildMapa } from './mapa';
import { poniedzialek, rozwiazany } from './odznaki';
import { currentPlan } from './practice';
import { dayKey, store, type Attempt, type Zdarzenie } from './store';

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
  /** Wygląd za kryształy (B-34). Brak = żółty i bez tła. */
  kolor?: Kolor;
  tlo?: Tlo;
  /** Kiedy ostatnio zmieniono wygląd: przy dwóch urządzeniach wygrywa późniejszy. */
  ubrano?: string;
}

/**
 * Zapis XP: { klucz: liczba }, zawsze tylko w górę.
 * XP: „RRRR-MM-DD” punkty zestawu z dnia, „c:<dzień>” ćwiczenia poza zestawem, „a:<arkusz>”, „m:<dział>”.
 * Nie XP: „t:<poniedziałek>” liczba ukończonych zestawów, „d:<dzień>” dobre odpowiedzi w zestawie (kryształy).
 */
export type ZapisXp = Record<string, number>;

export const ZESTAWY_W_TYGODNIU = 5;
/** Arkusz: 30 za rozwiązanie i do 60 za wynik, żeby nie opłacało się klikać na chybił trafił. */
const ZA_ARKUSZ = 30;
const ZA_WYNIK = 60;
const ZA_CWICZENIE = 2;
const CWICZENIA_DZIENNIE = 10; // XP
const DNI_CWICZEN = 3; // najlepsze dni w tygodniu
const ZA_DZIAL = 40;
const PROGI = [400, 850, 1700, 3100, 4500];
const PELNY_PLAN = 20; // tygodni
const MIN_TYGODNI = 4;

const DZIEN = /^\d{4}-\d{2}-\d{2}$/;
export const ukonczony = (s: DailySet) => s.keys.length > 0 && s.keys.every((k) => s.done[k] !== undefined);

/** 2 za odpowiedź, 8 więcej za dobrą, 12 za ukończenie: 0/6 = 24, 4/6 = 56, 6/6 = 72. */
export function xpZestawu(s: DailySet): number {
  const w = s.keys.map((k) => s.done[k]).filter((x) => x !== undefined);
  return w.length * 2 + dobreOdpowiedzi(s) * 8 + (ukonczony(s) ? 12 : 0);
}

export const dobreOdpowiedzi = (s: DailySet) => s.keys.filter((k) => (s.done[k] ?? 0) >= 0.99).length;

/** Ćwiczenia poza zestawem: 2 XP za dobrą odpowiedź, najwyżej 10 dziennie. Liczy się pierwsza odpowiedź na zadanie w danym dniu, bo potem widać rozwiązanie. */
export function xpCwiczen(zdarzenia: Zdarzenie[]): Record<string, number> {
  const pierwsze = new Set<string>();
  const out: Record<string, number> = {};
  for (const e of zdarzenia) {
    if (e.k !== 'odp' || !e.cw) continue;
    const dzien = dayKey(new Date(e.at));
    const id = `${dzien}|${e.key}`;
    if (pierwsze.has(id)) continue;
    pierwsze.add(id);
    if (e.score >= 0.99) out[dzien] = Math.min(CWICZENIA_DZIENNIE, (out[dzien] ?? 0) + ZA_CWICZENIE);
  }
  return out;
}

export function policzXp({ zestawy, log, wyniki, zdarzenia = [] }: { zestawy: Record<string, DailySet>; log: TaskLog; wyniki: Attempt[]; zdarzenia?: Zdarzenie[] }): ZapisXp {
  const out: ZapisXp = {};
  for (const s of Object.values(zestawy)) {
    const xp = xpZestawu(s);
    if (xp) out[s.date] = xp;
    const dobre = dobreOdpowiedzi(s);
    if (dobre) out[`d:${s.date}`] = dobre;
    if (ukonczony(s)) {
      const t = `t:${poniedzialek(s.date)}`;
      out[t] = (out[t] ?? 0) + 1;
    }
  }
  for (const [d, xp] of Object.entries(xpCwiczen(zdarzenia))) out[`c:${d}`] = xp;
  // Liczy się pierwsze podejście do arkusza: za drugim razem odpowiedzi są już znane.
  for (const a of [...wyniki].sort((x, y) => x.finishedAt.localeCompare(y.finishedAt))) {
    if (rozwiazany(a)) out[`a:${a.sheetId}`] ??= ZA_ARKUSZ + Math.round((ZA_WYNIK * a.total) / a.max);
  }
  for (const d of Object.values(buildMapa(log))) if (d.status === 'opanowany') out[`m:${d.dzial}`] = ZA_DZIAL;
  return out;
}

/** Suma XP. W tygodniu liczy się 5 najlepszych zestawów, więc nie opłaca się robić więcej na siłę. */
export function sumaXp(z: ZapisXp): number {
  let suma = najlepszeWTygodniu(z, '', ZESTAWY_W_TYGODNIU) + najlepszeWTygodniu(z, 'c:', DNI_CWICZEN);
  for (const [k, xp] of Object.entries(z)) if (k.startsWith('a:') || k.startsWith('m:')) suma += xp;
  return suma;
}

/** Suma najlepszych `ile` dni z każdego tygodnia, dla kluczy „<prefiks><dzień>”. */
export function najlepszeWTygodniu(z: ZapisXp, prefiks: string, ile: number): number {
  const tygodnie: Record<string, number[]> = {};
  for (const [k, n] of Object.entries(z)) {
    const dzien = k.slice(prefiks.length);
    if (k.startsWith(prefiks) && DZIEN.test(dzien)) (tygodnie[poniedzialek(dzien)] ??= []).push(n);
  }
  return Object.values(tygodnie).reduce((s, t) => s + t.sort((a, b) => b - a).slice(0, ile).reduce((a, b) => a + b, 0), 0);
}

/** Ostatnia forma wymaga też napisanych egzaminów próbnych, żeby był cel tuż przed egzaminem. */
export const potrzebneProbne = (tygodnie = PELNY_PLAN) => (tygodnie >= 9 ? 3 : tygodnie >= 6 ? 2 : 1);
const napisaneProbne = (z: ZapisXp) => Object.keys(z).filter((k) => k.startsWith('a:') && isProbny(k.slice(2))).length;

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
  /** Egzaminy próbne: napisane i potrzebne do ostatniej formy. */
  probne: { napisane: number; potrzebne: number };
  kolor?: Kolor;
  tlo?: Tlo;
}

export function stanZ8(z: ZapisXp, s: StanZ8, today: string): Z8Teraz {
  const xp = sumaXp(z);
  const p = progi(s.tygodnie);
  const probne = { napisane: napisaneProbne(z), potrzebne: potrzebneProbne(s.tygodnie) };
  const zaXp = p.filter((x) => xp >= x).length;
  const poziom = zaXp === p.length && probne.napisane < probne.potrzebne ? zaXp - 1 : zaXp;
  const nastepny = p[poziom];
  return {
    xp,
    poziom,
    sciezka: s.sciezka,
    nastepny,
    postep: nastepny === undefined ? 1 : Math.min(1, xp / nastepny),
    doWyboru: poziom > 0 && !s.sciezka,
    wTygodniu: z[`t:${poniedzialek(today)}`] ?? 0,
    seria: seriaTygodni(z, today),
    probne,
    kolor: s.kolor,
    tlo: s.tlo,
  };
}

/** Zapisane XP i to, co doszło od ostatniego zapisu. */
export function polaczone(): ZapisXp {
  const out = { ...store.getXp() };
  for (const [k, v] of Object.entries(policzXp({ zestawy: store.getDailyAll(), log: store.getTaskLog(), wyniki: store.getWyniki(), zdarzenia: store.getEvents() }))) out[k] = Math.max(out[k] ?? 0, v);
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

/** Zapis bez zestawu z podanego dnia: różnica mówi, ile dał ten zestaw. */
export function bezZestawu(z: ZapisXp, day: string): ZapisXp {
  const bez = { ...z };
  delete bez[day];
  delete bez[`d:${day}`];
  const t = `t:${poniedzialek(day)}`;
  if (bez[t]) bez[t]--;
  return bez;
}

/** Ile XP dał dzisiejszy zestaw (0, gdy w tym tygodniu było już 5 lepszych). */
export function xpZDnia(day = dayKey()): number {
  const z = polaczone();
  return sumaXp(z) - sumaXp(bezZestawu(z, day));
}

export const nazwaZ8 = (s: Z8Teraz) => (s.sciezka && s.poziom ? SCIEZKI.find((x) => x.id === s.sciezka)!.nazwa : 'Z8');

export const opisXp = (s: Z8Teraz) =>
  s.nastepny === undefined ? `${s.xp} XP, ostatnia forma`
  : s.xp >= s.nastepny ? `${s.xp} XP, brakuje próbnych: ${s.probne.potrzebne - s.probne.napisane}`
  : `${s.xp} z ${s.nastepny} XP`;
