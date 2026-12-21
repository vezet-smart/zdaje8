// Czyste reguły konta (bez Firebase), żeby dało się je testować.

export type Rola = 'rodzic' | 'uczen';

/** Kto jest zalogowany w tej przeglądarce. */
export interface KontoAktywne {
  rola: Rola;
  imie: string;
}

export type TrasaRodzica = 'logowanie' | 'uczen' | 'panel';

/**
 * Co pokazać pod /rodzic.
 * - wersja demo: panel bez logowania (podgląd działa bez kont),
 * - nikt nie jest zalogowany: ekran logowania,
 * - konto dziecka: strona ucznia (dziecko nie widzi panelu rodzica),
 * - konto rodzica: panel.
 */
export function trasaRodzica(rola: Rola | null, demo: boolean): TrasaRodzica {
  if (demo) return 'panel';
  if (rola === null) return 'logowanie';
  return rola === 'uczen' ? 'uczen' : 'panel';
}

/** Imię dziecka do powitania i panelu: imię z konta wygrywa z imieniem wpisanym lokalnie. */
export function imieDziecka(zKonta: string | null | undefined, lokalne: string): string {
  const z = (zKonta ?? '').trim();
  return z || lokalne;
}

/** Tekst w nagłówku: „Wiktor” albo „Anna (rodzic)”. */
export function etykietaKonta(konto: KontoAktywne): string {
  const imie = konto.imie.trim() || (konto.rola === 'rodzic' ? 'Rodzic' : 'Uczeń');
  return konto.rola === 'rodzic' && konto.imie.trim() ? `${imie} (rodzic)` : imie;
}

/** Ile dzieci może mieć jedna rodzina (pakiet rodzinny). */
export const MAX_DZIECI = 2;

export function moznaDodacDziecko(liczbaDzieci: number): boolean {
  return liczbaDzieci < MAX_DZIECI;
}

/** Które dziecko pokazać rodzicowi: zapamiętane, jeśli nadal jest w rodzinie, inaczej pierwsze. */
export function ktoreDziecko(uids: string[], zapamietane: string | null): string | null {
  if (zapamietane && uids.includes(zapamietane)) return zapamietane;
  return uids[0] ?? null;
}
