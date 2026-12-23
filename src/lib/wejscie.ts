// Kto wchodzi na stronę główną: nowa osoba dostaje samą lekką stronę, a ktoś, kto już tu był, od razu całą aplikację (B-39).
/** Nieudane dociąganie w tle nie może odświeżyć strony komuś, kto ją właśnie czyta. */
export const pobieranie = { wTle: false };

const KONTO = 'zdaje8-konto';

/** Zapisywane po sprawdzeniu logowania. Klucz spoza `zdaje8:*`, żeby nie znikał przy czyszczeniu danych ucznia. */
export function zapamietajKonto(jest: boolean) {
  try {
    if (jest) localStorage.setItem(KONTO, '1');
    else localStorage.removeItem(KONTO);
  } catch {
    /* ignoruj */
  }
}

/** Czy w tej przeglądarce ktoś jest zalogowany albo ćwiczył bez konta. Wtedy aplikacja sprawdza logowanie i dosyła zaległe wyniki, jak dotąd. */
export function znanaOsoba(): boolean {
  try {
    return Object.keys(localStorage).some((k) => k.startsWith('zdaje8'));
  } catch {
    return true;
  }
}
