// Rozpoczęty arkusz nie może zginąć przy odświeżeniu strony. Start sesji czyści przeglądarkę i ściąga dane
// z Firestore, a ostatni zapis mógł jeszcze nie dotrzeć do chmury (słaby internet, zamknięta karta).
import type { SheetProgress } from './store';

const PREFIKS = 'zdaje8:progress:';
/** Czyje dane ucznia są w tej przeglądarce. Klucz spoza `zdaje8:*`, żeby nie znikał przy czyszczeniu. */
const WLASCICIEL = 'zdaje8-uczen';

function odczytaj(raw: string | null): SheetProgress | null {
  try {
    const p = raw ? (JSON.parse(raw) as SheetProgress | null) : null;
    return p && typeof p.updatedAt === 'string' ? p : null;
  } catch {
    return null;
  }
}

/** Rozpoczęte arkusze tego ucznia z przeglądarki (pusto, gdy ostatnio był tu ktoś inny). */
export function odlozPostep(uid: string): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    if (localStorage.getItem(WLASCICIEL) !== uid) return out;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const raw = k?.startsWith(PREFIKS) ? localStorage.getItem(k) : null;
      if (k && odczytaj(raw)) out[k] = raw!;
    }
  } catch {
    /* ignoruj */
  }
  return out;
}

/**
 * Po ściągnięciu danych z chmury: przywraca arkusze, których lokalna wersja jest nowsza albo których w chmurze nie ma.
 * `null` w chmurze znaczy, że arkusz zakończono (np. na innym urządzeniu), więc go nie wskrzeszamy.
 * Zwraca klucze do wysłania do chmury.
 */
export function przywrocPostep(uid: string, odlozone: Record<string, string>): string[] {
  const klucze: string[] = [];
  try {
    for (const [k, raw] of Object.entries(odlozone)) {
      const zdalne = localStorage.getItem(k);
      if (zdalne === 'null') continue;
      const z = odczytaj(zdalne);
      if (z && z.updatedAt >= odczytaj(raw)!.updatedAt) continue;
      localStorage.setItem(k, raw);
      klucze.push(k);
    }
    localStorage.setItem(WLASCICIEL, uid);
  } catch {
    /* ignoruj */
  }
  return klucze;
}
