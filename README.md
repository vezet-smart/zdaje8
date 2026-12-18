# zdaje8.pl

Trener egzaminu ósmoklasisty z matematyki: prawdziwe arkusze CKE z zegarem, automatyczne sprawdzanie zadań zamkniętych, ocena zadań otwartych przez AI według kryteriów CKE (ocena orientacyjna, bez zatwierdzania przez rodzica) i panel rodzica z postępami.

## Co już działa (wersja 0.9)

- **Arkusze:** 3 pełne arkusze z 2026 roku, po 20 zadań i 30 pkt każdy: maj (termin główny), czerwiec (termin dodatkowy), styczeń (próbny). Rysunki są narysowane od nowa jako SVG, a wyjaśnienia i wskazówki napisane samodzielnie. Treści zadań i kryteria oceniania pochodzą z materiałów CKE.
- **Tryb arkusza:** zegar 125 minut, zapis postępu co 5 s, „Zapisz i wyjdź”, automatyczne oddanie po czasie, opcja „rozwiązuję na wydrukowanym arkuszu”.
- **Zadania zamknięte:** wybór A–D, P/F, uzupełnianie zdań (A/B + C/D). Punkt tylko za komplet, jak w CKE.
- **Zadania otwarte:** w trakcie arkusza tylko zapis rozwiązania (klawiatura matematyczna z podglądem wzorów). Po oddaniu: zdjęcie kartki albo wpisany tekst → „Sprawdź z AI” → AI pokazuje odczyt, kryteria i przyznaje punkty (jedna ocena na zadanie w podejściu, przycisk „Nie zgadzam się z oceną”). Ręczne punkty tylko w trybie testowym bez klucza AI.
- **Wynik:** kratki punktów (pewne / blisko / brakuje), lista zadań czekających na ocenę.
- **„Dzisiejsze 20 minut”:** codzienny zestaw 6 zadań (`src/lib/daily.ts`). Błędne zadania wracają po 3, 7 i 21 dniach, kolejne zadania są z różnych działów, a trudność jest dobrana tak, żeby uczeń trafiał około 80%. Podstawy: Dunlosky i in. 2013 (ćwiczenie testowe, rozłożenie w czasie), Rohrer i in. 2020 (przeplatanie, RCT w 7. klasie), Rosenshine 2012 (ok. 80% poprawnych). Ograniczenie: bank to na razie 60 zadań z 3 arkuszy, więc zestaw może pokazać zadanie z arkusza, którego uczeń jeszcze nie robił.
- **Przykład przed powtórką:** gdy wraca zadanie z błędem, dziecko najpierw widzi podobne zadanie rozwiązane krok po kroku (Barbieri i in. 2023).
- **„Skąd ten błąd”:** każda zła odpowiedź w każdym zadaniu zamkniętym ma opis, skąd się bierze (`src/data/bledy.ts`, Metcalfe 2017). Test pilnuje, że żadnej nie brakuje.
- **Mapa działów (v0.9):** 7 kafelków w 4 obszarach (Liczby, Algebra, Figury, Dane i zdarzenia losowe) na stronie ucznia i w panelu rodzica. Status: jeszcze nie sprawdzony, do ćwiczenia, w toku, opanowany, liczony z ostatniej próby każdego zadania (`src/lib/mapa.ts`). Uczeń dostaje link do błędnego albo nowego zadania z działu, rodzic widzi umiejętności, które ostatnio nie wyszły. Zadanie liczy się tylko do działu głównego (`dzialy[0]`). „Zadania tekstowe” to teraz tag (`tagi`), a stare nazwy działów z zapisanych wyników są przeliczane (`normalizeDzial`).
- **Raport błędów** po arkuszu dla ucznia i rodzica oraz **dane przykładowe** (Ola i Tomek).
- **Strona ucznia:** dni do egzaminu, seria dni z nauką, cel dzienny, ostatni wynik, najsłabsze działy.
- **Panel rodzica:** wynik ostatniego arkusza, wykres wyników, działy od najsłabszego, minuty nauki w tygodniu, typy zadań, historia, ustawienia (imię, cel, data egzaminu).
- **Strona startowa:** cena 49 zł / 69 zł, tydzień próbny, FAQ. Bez zmyślonych opinii.
- **API `/api/ocena`:** adaptery Claude (Anthropic) i OpenAI, walidacja wejścia, limity rozmiaru, tryb demo bez klucza.
- **Testy:** 85 testów (klucze odpowiedzi wszystkich arkuszy, ocenianie, parsowanie odpowiedzi AI).

## Czego jeszcze nie ma (następne kroki)

1. **Konta (Firebase Auth) i zapis w Firestore.** Teraz postęp jest w `localStorage` (jedno urządzenie). Interfejs `src/lib/store.ts` jest przygotowany do podmiany. Ważne: wynik liczy serwer, nie przeglądarka.
2. **Powiązanie konta ucznia i rodzica** (osobne konta, kod zaproszenia).
3. **Płatności** (jednorazowa opłata) i tydzień próbny z limitem 5 ocen zdjęć. Uwaga: przy działalności nierejestrowanej sprawdź limit przychodu i wymagania operatora płatności.
4. **Dzienny limit zdjęć** w `/api/ocena` (po dodaniu Firebase).
5. **Arkusz z markerami do druku** (lepsze odczytywanie zdjęć).
6. **Więcej arkuszy** (maj 2025 jest w `src/data/arkusze/cke-2025-maj.ts`, ma na razie zadania 1–5).
7. **Test AI na 50 prawdziwych rozwiązaniach** (skrypt poniżej), próg: co najmniej 85% zgodności.

## Uruchomienie lokalnie

Potrzebny Node.js 20 lub nowszy.

```bash
npm install
npm run dev        # aplikacja: http://localhost:5173 (bez oceny AI)
npm test           # testy
npm run build      # wersja produkcyjna do dist/
```

Ocena AI działa tylko z serwerem Vercel:

```bash
npm i -g vercel
vercel dev         # aplikacja + /api/ocena na http://localhost:3000
```

Bez klucza AI endpoint odpowiada w trybie demo: pokazuje kryteria i prosi o ręczne wpisanie punktów.

## Wdrożenie na Vercel

1. Zaimportuj repo z GitHuba do nowego projektu na vercel.com. Framework: Vite (wykryje się sam z `vercel.json`).
2. W **Settings → Environment Variables** dodaj zmienne. **Klucze wpisujesz tylko tam, nigdy w kodzie ani w czacie.**

| Zmienna | Opis |
|---|---|
| `ANTHROPIC_API_KEY` | klucz Claude (console.anthropic.com) |
| `ANTHROPIC_MODEL` | opcjonalnie, domyślnie `claude-sonnet-5-5` |
| `OPENAI_API_KEY` | klucz OpenAI (platform.openai.com) |
| `OPENAI_MODEL` | wymagane przy OpenAI, nazwa modelu z obsługą zdjęć |
| `OPENROUTER_API_KEY` | klucz OpenRouter (openrouter.ai/keys): jeden klucz do wielu modeli |
| `OPENROUTER_MODEL` | wymagane przy OpenRouter, nazwa modelu z openrouter.ai/models (z obsługą zdjęć) |
| `AI_PROVIDER` | `anthropic`, `openai` albo `openrouter`; gdy puste, wybierany jest ten, do którego jest klucz |
| `AI_COMPARE` | `1` tylko na wdrożeniu testowym: pozwala wybrać dostawcę parametrem `?provider=` |

3. Deploy. Strona działa od razu, ocena AI po dodaniu klucza i ponownym wdrożeniu.

## Porównanie dostawców AI („przetestuj kilka i wybierz”)

1. Zbierz zdjęcia prawdziwych rozwiązań i nazwij je: `<arkusz>_<zadanie>_p<punkty>_<dowolnie>.jpg`, np. `cke-2026-maj_19_p2_ola.jpg`. Punkty to ocena człowieka według kryteriów CKE.
2. Na wdrożeniu testowym ustaw oba klucze i `AI_COMPARE=1`.
3. Uruchom:

```bash
node scripts/porownaj-ai.mjs ./zdjecia https://twoj-preview.vercel.app anthropic,openai
```

Z samym kluczem OpenRouter porównujesz modele po nazwie, np. `openrouter:anthropic/<model>,openrouter:openai/<model>`.

Skrypt pokaże zgodność każdego dostawcy z oceną człowieka i zapisze `porownanie-ai.csv`. Na produkcji wyłącz `AI_COMPARE`.

## Struktura

```
api/ocena.ts                 endpoint oceny AI (Vercel)
api/_lib/prompt.ts           polecenie dla modelu i odczyt odpowiedzi
api/_lib/providers.ts        Claude i OpenAI przez fetch
src/data/types.ts            model zadań
src/data/arkusze/*.ts        arkusze (treść, rysunki SVG, klucz, kryteria, wyjaśnienia)
src/data/sheets.ts           lista arkuszy w aplikacji
src/lib/grading.ts           punktacja
src/lib/store.ts             zapis postępu (localStorage → Firebase)
src/lib/mathInput.ts         klawiatura i zamiana zapisu na wzory
src/components/              zadanie, pola odpowiedzi, logo, kratki punktów
src/pages/                   strona startowa, uczeń, lista arkuszy, arkusz, panel rodzica
tests/                       testy vitest
scripts/porownaj-ai.mjs      porównanie dostawców AI
```

## Jak dodać arkusz

1. Skopiuj `src/data/arkusze/cke-2026-maj.ts` i zmień `id`, `name`, `date`.
2. Przepisz zadania z arkusza CKE i kryteria z „Zasad oceniania rozwiązań” (wzory w `$...$`).
3. Rysunki narysuj od nowa jako SVG. Nie kopiuj obrazków z PDF-ów ani rozwiązań z innych serwisów.
4. Dopisz arkusz w `src/data/sheets.ts` i klucz w `tests/arkusze.test.ts`, uruchom `npm test`.

## Prawa do treści

Zadania i kryteria pochodzą z materiałów CKE. Przed startem płatnej wersji sprawdź warunki CKE dotyczące wykorzystania arkuszy w produkcie komercyjnym. Na stronie jest informacja, że serwis nie jest związany z CKE. Wyjaśnienia, wskazówki, rysunki i kod są własne.
