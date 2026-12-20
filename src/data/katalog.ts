// Katalog wszystkich arkuszy CKE z matematyki na egzamin ósmoklasisty (od pierwszego arkusza przykładowego).
// Strona /arkusze pokazuje je pogrupowane po latach. Arkusz jest do rozwiązania, gdy jego `id` jest w SHEETS.
// Pozostałe są oznaczone jako „w przygotowaniu”.

export type RodzajSesji = 'glowny' | 'dodatkowy' | 'probny' | 'przykladowy' | 'diagnostyczny';

export interface SesjaCke {
  /** Takie samo id jak w SHEETS, gdy arkusz jest przerobiony, np. "cke-2025-maj". */
  id: string;
  rok: number;
  /** Miesiąc w mianowniku, np. „maj”, „grudzień”. */
  miesiac: string;
  /** Do sortowania w obrębie roku. */
  nrMiesiaca: number;
  rodzaj: RodzajSesji;
}

export const RODZAJ: Record<RodzajSesji, string> = {
  glowny: 'termin główny',
  dodatkowy: 'termin dodatkowy',
  probny: 'arkusz próbny',
  przykladowy: 'arkusz przykładowy',
  diagnostyczny: 'test diagnostyczny',
};

export const KATALOG: SesjaCke[] = [
  { id: 'cke-2026-grudzien', rok: 2026, miesiac: 'grudzień', nrMiesiaca: 12, rodzaj: 'probny' },
  { id: 'cke-2026-czerwiec', rok: 2026, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2026-maj', rok: 2026, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2026-styczen', rok: 2026, miesiac: 'styczeń', nrMiesiaca: 1, rodzaj: 'probny' },
  { id: 'cke-2025-czerwiec', rok: 2025, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2025-maj', rok: 2025, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2024-czerwiec', rok: 2024, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2024-maj', rok: 2024, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2023-czerwiec', rok: 2023, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2023-maj', rok: 2023, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2022-czerwiec', rok: 2022, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2022-maj', rok: 2022, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2021-czerwiec', rok: 2021, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2021-maj', rok: 2021, miesiac: 'maj', nrMiesiaca: 5, rodzaj: 'glowny' },
  { id: 'cke-2021-marzec', rok: 2021, miesiac: 'marzec', nrMiesiaca: 3, rodzaj: 'diagnostyczny' },
  { id: 'cke-2020-lipiec', rok: 2020, miesiac: 'lipiec', nrMiesiaca: 7, rodzaj: 'dodatkowy' },
  { id: 'cke-2020-czerwiec', rok: 2020, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'glowny' },
  { id: 'cke-2020-marzec', rok: 2020, miesiac: 'marzec', nrMiesiaca: 3, rodzaj: 'probny' },
  { id: 'cke-2019-czerwiec', rok: 2019, miesiac: 'czerwiec', nrMiesiaca: 6, rodzaj: 'dodatkowy' },
  { id: 'cke-2019-kwiecien', rok: 2019, miesiac: 'kwiecień', nrMiesiaca: 4, rodzaj: 'glowny' },
  { id: 'cke-2018-grudzien', rok: 2018, miesiac: 'grudzień', nrMiesiaca: 12, rodzaj: 'probny' },
  { id: 'cke-2017-grudzien', rok: 2017, miesiac: 'grudzień', nrMiesiaca: 12, rodzaj: 'przykladowy' },
];

/** Katalog pogrupowany po latach, od najnowszego; w roku od najpóźniejszej sesji. */
export function katalogWgLat(k: SesjaCke[] = KATALOG): { rok: number; sesje: SesjaCke[] }[] {
  const lata = [...new Set(k.map((s) => s.rok))].sort((a, b) => b - a);
  return lata.map((rok) => ({ rok, sesje: k.filter((s) => s.rok === rok).sort((a, b) => b.nrMiesiaca - a.nrMiesiaca) }));
}
