// Wskazówki do zadań zamkniętych z arkuszy (B-46). Pokazuje je „Pokaż podpowiedź” w ćwiczeniach, nigdy w pełnym arkuszu.
// Zasada: jeden pierwszy krok, bez wyniku i bez zdradzania, która odpowiedź jest dobra. Klucz: id zadania.
// Zadania otwarte mają swoje w polu `hint`, zadania z szablonów w `podpowiedz`.
export const WSKAZOWKI: Record<string, string> = {
  // Liczby
  'cke-2024-maj-10': 'Najpierw ustal, o której pociąg przyjechałby bez opóźnienia. Dopiero od tej godziny odejmuj czas podróży.',
  'cke-2025-czerwiec-02': 'Wypisz te liczby po kolei i ponumeruj. Pamiętaj, że $6$ ma już numer $1$.',
  // Potęgi i pierwiastki
  'cke-2022-maj-08': 'Znajdź dwie kolejne liczby całkowite: kwadrat jednej jest trochę mniejszy od liczby pod pierwiastkiem, a kwadrat drugiej trochę większy.',
  'cke-2024-czerwiec-10': 'Liczbę mieszaną zamień na ułamek niewłaściwy. W drugim zdaniu podnieś każdą z podanych liczb do sześcianu i porównaj.',
  // Wyrażenia i równania
  'cke-2023-maj-08': 'Zapisuj działania w tej kolejności, w jakiej są w tekście. Kiedy mnożysz cały wcześniejszy wynik, potrzebny jest nawias.',
  'cke-2025-czerwiec-08': 'Pozbądź się ułamka: pomnóż obie strony równania przez $2$. Pamiętaj o każdym składniku, także o $5$.',
  // Procenty i proporcje
  'cke-2022-maj-06': 'Podziel $90$ i $60$ przez tę samą, jak największą liczbę. Dostaniesz tę samą zasadę na małych liczbach.',
  'cke-2023-maj-06': 'O ile sztuk więcej jest grusz niż jabłoni? Ta sama różnica to $40\\%$ liczby jabłoni.',
  // Figury płaskie
  'cke-2022-maj-15': 'Pole: policz jeden trójkąt i sprawdź, ile ich jest. Do obwodu brakuje długości przeciwprostokątnej.',
  'cke-2024-czerwiec-07': 'Suma kątów trójkąta to $180°$. Znasz $\\alpha + \\beta$, więc który kąt policzysz od razu?',
  'cke-2023-maj-12': 'Trójkąt $ECF$ jest prostokątny, a znasz w nim dwa boki. Policz trzeci, potem wróć do boków prostokąta.',
  // Bryły
  'cke-2025-czerwiec-13': 'Sześcian ma jednakowe ściany. Ile ich jest i jakie pole ma jedna?',
  'cke-2023-maj-09': 'Jeden wierzchołek ostrosłupa jest na górze, a reszta w podstawie. Ile podstaw ma graniastosłup?',
  // Dane i prawdopodobieństwo
  'cke-2024-maj-03': 'Średnia razy liczba składników daje ich sumę. Zacznij od sumy trzech liczb.',
  'cke-2024-maj-08': 'Po wyjęciu dwóch balonów w pudełku jest już coś innego niż w tabeli. Które liczby się zmieniły?',
};

/** Wskazówka do zadania zamkniętego: z szablonu albo z listy wyżej. */
export const wskazowka = (t: { id: string; podpowiedz?: string }): string | undefined => t.podpowiedz ?? WSKAZOWKI[t.id];
