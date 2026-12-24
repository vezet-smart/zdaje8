// Ile różnych zadań potrafi wylosować każdy szablon (treść według `idTresci`, bez trafień w liczby zadania CKE).
// Policzone z 2000 losowań. Dla szablonów z setkami zadań to liczba zaniżona, co nie szkodzi: tam zadań i tak nie zabraknie.
// Nowy albo zmieniony szablon: tests/opanowanie.test.ts poda właściwą liczbę.
export const SUFIT_SZABLONOW: Record<string, number> = {
  'ta-sama-podstawa': 1282,
  'potega-potegi': 651,
  'zmiana-podstawy': 240,
  'rozne-podstawy': 140,
  'potega-i-znak': 54,
  'potega-ulamka': 17,
  'najwiekszy-szescian': 429,
  'pierwiastek-sumy': 27,
  'pierwiastek-mieszana': 16,
  'dwa-pierwiastki': 72,
  'wlaczanie': 41,
  'miedzy-liczbami': 143,
  'ile-liczb': 1750,
  'dlugosc-okregu': 20,
  'pole-kola': 20,
  'promien-z-dlugosci': 22,
  'promien-z-pola': 18,
  'pole-figury-z-kolem': 23,
  'obwod-figury-z-polokregiem': 40,
  'kolo-w-praktyce': 12,
};
