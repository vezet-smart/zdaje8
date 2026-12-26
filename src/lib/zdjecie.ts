// Zdjęcie kartki przed oceną (B-24): przetrwa odświeżenie strony i słaby zasięg.
// Leży tylko w tej karcie przeglądarki (sessionStorage), osobno dla każdego ucznia. Znika po ocenie,
// po „Nie mam rozwiązania”, po zmianie konta i po zamknięciu karty. Do chmury nie trafia.
import { wlasciciel } from './zaleglosci';

const PREFIKS = 'zdaje8-zdjecie:';
const klucz = (sheetId: string, zadanie: number) => `${PREFIKS}${wlasciciel() ?? 'bez-konta'}:${sheetId}#${zadanie}`;

export function czytajZdjecie(sheetId: string, zadanie: number): string | null {
  try {
    return sessionStorage.getItem(klucz(sheetId, zadanie));
  } catch {
    return null;
  }
}

/** Gdy brakuje miejsca, usuwa też poprzednie zdjęcie: po odświeżeniu nie może wrócić nieaktualne. */
export function zapiszZdjecie(sheetId: string, zadanie: number, obraz: string | null) {
  try {
    sessionStorage.removeItem(klucz(sheetId, zadanie));
    if (obraz) sessionStorage.setItem(klucz(sheetId, zadanie), obraz);
  } catch {
    /* brak miejsca: zdjęcie zostaje na ekranie do odświeżenia */
  }
}

export function usunZdjecia() {
  try {
    for (const k of Object.keys({ ...sessionStorage })) if (k.startsWith(PREFIKS)) sessionStorage.removeItem(k);
  } catch {
    /* ignoruj */
  }
}
