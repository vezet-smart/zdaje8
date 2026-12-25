// Przełączniki etapu 4 (B-53). Każdy działa osobno i żaden nie zmienia zapisanej historii.
export const GENERATORY = {
  /** Szablony fali A w powtórkach, w ćwiczeniu tematu i w zestawie. Wyłączone: stare odpowiedzi nadal się odczytują, nowe zadania się nie pojawiają. */
  falaA: true,
  /** Szablony fali B w powtórkach i w ćwiczeniu tematu. Wyłączone: jak wyżej. Na miejsce w zestawie dnia nie wchodzą nigdy. */
  falaB: true,
  /** Szablony fali C, z rysunkami. Zasady jak w fali B. */
  falaC: false,
  /** Jedno miejsce w zestawie dnia na zadanie z szablonu fali A. Wyłączone: zestaw układa się dokładnie jak przed etapem 4. */
  miejsce: true,
  /** Po tylu odpowiedziach na zadania z szablonów danej umiejętności (dobrych i złych, razem z powtórkami) miejsce wraca do zwykłych zadań. */
  limit: 8,
};
