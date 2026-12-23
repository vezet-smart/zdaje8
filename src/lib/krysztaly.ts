// Kryształy i wygląd Z8 (B-34; liczby w `mechanika-nagrod.md`). Kupuje się za nie tylko wygląd robota, nigdy naukę.
// Suma zdobytych wynika z zapisu XP, a zapisujemy same zakupy. Dlatego kryształów nie da się policzyć podwójnie.
import { KOLORY, TLA, type Kolor, type Tlo } from './z8';
import { ZESTAWY_W_TYGODNIU, bezZestawu, mojZ8, najlepszeWTygodniu, polaczone, stanZ8, type ZapisXp } from './xp';
import { dayKey, store } from './store';

export { ileKrysztalow, KOLORY, TLA, type Kolor, type Tlo } from './z8';

const ZA_TYDZIEN = 10;
const ZA_ARKUSZ = 20;
const ZA_DZIAL = 30;
const ZA_FORME = 50;

export type Rzecz = Kolor | Tlo;
/** Rzecz → dzień zakupu (RRRR-MM-DD). */
export type Zakupy = Partial<Record<Rzecz, string>>;

const CENY = Object.fromEntries([...KOLORY, ...TLA].map((r) => [r.id, r.cena])) as Record<Rzecz, number>;

/**
 * Wszystkie zdobyte kryształy: 1 za dobrą odpowiedź (5 najlepszych zestawów w tygodniu), 10 za 5 zestawów w tygodniu,
 * 20 za arkusz, 30 za opanowany dział, 50 za formę Z8. Ćwiczenie działu ich nie daje.
 */
export function zdobyteKrysztaly(z: ZapisXp, poziom: number): number {
  let n = najlepszeWTygodniu(z, 'd:', ZESTAWY_W_TYGODNIU) + poziom * ZA_FORME;
  for (const [k, v] of Object.entries(z)) {
    if (k.startsWith('t:') && v >= ZESTAWY_W_TYGODNIU) n += ZA_TYDZIEN;
    else if (k.startsWith('a:')) n += ZA_ARKUSZ;
    else if (k.startsWith('m:')) n += ZA_DZIAL;
  }
  return n;
}

export const zdobyte = (today = dayKey()) => zdobyteKrysztaly(polaczone(), mojZ8(today).poziom);

/** Ile zostało. Po zakupach na dwóch urządzeniach bez internetu rzeczy zostają, a saldo stoi na zerze, aż się odrobi. */
export function saldo(today = dayKey()): number {
  const wydane = Object.keys(store.getZakupy()).reduce((s, r) => s + (CENY[r as Rzecz] ?? 0), 0);
  return Math.max(0, zdobyte(today) - wydane);
}

/** Ile kryształów dał zestaw z tego dnia, razem z pełnym tygodniem i nową formą. */
export function krysztalyZDnia(day = dayKey()): number {
  const z = polaczone();
  const ile = (x: ZapisXp) => zdobyteKrysztaly(x, stanZ8(x, store.getZ8(), day).poziom);
  return ile(z) - ile(bezZestawu(z, day));
}

/** Kupuje i od razu zakłada. Kupiona rzecz drugi raz nic nie kosztuje. */
export function kup(rzecz: Rzecz, today = dayKey()): boolean {
  const mam = store.getZakupy();
  if (!mam[rzecz]) {
    if (saldo(today) < CENY[rzecz]) return false;
    store.setZakupy({ ...mam, [rzecz]: today });
  }
  zaloz(TLA.some((t) => t.id === rzecz) ? { tlo: rzecz as Tlo } : { kolor: rzecz as Kolor });
  return true;
}

/** Zmienia wygląd. `undefined` wraca do żółtego albo zdejmuje tło. */
export function zaloz(co: { kolor?: Kolor } | { tlo?: Tlo }) {
  store.setZ8({ ...store.getZ8(), ...co, ubrano: new Date().toISOString() });
}
