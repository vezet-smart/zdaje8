// XP i ewolucje robota Z8 (B-31, B-33; liczby i uzasadnienie w `mechanika-nagrod.md`). Liczone z danych, które aplikacja i tak zapisuje, tak jak odznaki.
// Zapisujemy sumy per dzień, arkusz, dział i tydzień, bo zestawy pamiętamy tylko z 60 dni, a dział może się cofnąć.
// XP i kryształy nie kosztują pieniędzy, więc świadomie nie ma ochrony przed dopisaniem ich sobie w przeglądarce.
import type { DailySet, TaskLog } from './daily';
import { buildMapa } from './mapa';
import { poniedzialek } from './daty';
import { rozwiazany } from './odznaki';
import { currentPlan } from './practice';
import { dayKey, store, type Attempt, type Zdarzenie } from './store';
import { dobreOdpowiedzi, PELNY_PLAN, stanZ8, sumaXp, ukonczony, xpZestawu, type Sciezka, type Z8Teraz, type ZapisXp } from './z8';

export { SCIEZKI, ZESTAWY_W_TYGODNIU, dobreOdpowiedzi, najlepszeWTygodniu, nazwaZ8, opisXp, potrzebneProbne, progi, seriaTygodni, stanZ8, sumaXp, ukonczony, xpZestawu } from './z8';
export type { Sciezka, StanZ8, ZapisXp, Z8Teraz } from './z8';

/** Arkusz: 30 za rozwiązanie i do 60 za wynik, żeby nie opłacało się klikać na chybił trafił. */
const ZA_ARKUSZ = 30;
const ZA_WYNIK = 60;
const ZA_CWICZENIE = 2;
const CWICZENIA_DZIENNIE = 10; // XP
const ZA_DZIAL = 40;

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
