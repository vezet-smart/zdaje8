// Dane do zasad prywatności i regulaminu. Uzupełnia je właściciel, po konsultacji z prawnikiem.
// Dopóki czegoś brakuje, strony mówią wprost, że to wersja robocza.
export const PRAWNE = {
  wersja: 'robocza-2026-12-23',
  /** Imię i nazwisko albo firma, z adresem. */
  administrator: '',
  /** E-mail do spraw danych i usunięcia konta. */
  kontakt: '',
};

export const prawneGotowe = () => Boolean(PRAWNE.administrator && PRAWNE.kontakt) && !PRAWNE.wersja.startsWith('robocza');
