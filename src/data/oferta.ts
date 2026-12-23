// Jedyne miejsce z cenami i warunkami oferty (B-39). Strony biorą wszystko stąd, więc zmiana ceny to zmiana jednej liczby.
// Kwoty są ROBOCZE (z briefu, 23.12.2026). Ostateczny cennik to otwarty temat, patrz B-39 w backlogu.
export const OFERTA = {
  /** Płatny pakiet do dnia egzaminu, w złotych. `potem`: cena po starcie (rozważane też 59,99). */
  egzamin: { cena: 39.99, potem: 49.99 },
  /** Ten sam pakiet na krócej. */
  okres: { cena: 19.99, dni: 30 },
  /** `dziala` włączyć dopiero, gdy okres próbny naprawdę jest w kodzie. Do tego czasu strona o nim nie mówi. */
  probny: { dni: 14, dziala: false },
  /** Czy da się już zapłacić. */
  platnosci: false,
};

/** „39,99 zł”, „49 zł”. */
export const zl = (kwota: number) => `${kwota.toFixed(Number.isInteger(kwota) ? 0 : 2).replace('.', ',')}\u00a0zł`;

/** Napis na głównych przyciskach strony startowej. */
export const napisStart = (o: typeof OFERTA = OFERTA) => (o.probny.dziala ? `Wypróbuj ${o.probny.dni} dni za darmo` : 'Zacznij za darmo');
