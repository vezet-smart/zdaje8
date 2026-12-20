// Opisy typowych błędów: dlaczego ktoś wybiera daną złą odpowiedź i jak to poprawić.
// Klucz: id zadania. Wewnątrz: litera złej odpowiedzi (wybór, pary) albo numer zdania 1/2 (prawda/fałsz).
// Napisane od zera na podstawie przeliczenia każdej złej odpowiedzi. Podstawa: Metcalfe 2017 –
// błąd pomaga w nauce, gdy dostajemy wyjaśnienie rozumowania, które do niego doprowadziło.
export const WRONG_WHY: Record<string, Record<string, string>> = {
  // ===== czerwiec 2025 =====
  'cke-2025-czerwiec-01': {
    A: 'Sprawdź: $244 + 46 = 290$, a $290 : 5 = 58$, nie $60$. Suma pięciu dni musi wynosić $5 \\cdot 60 = 300$.',
    C: 'Sprawdź: $244 + 75 = 319$, a $319 : 5 = 63{,}8$. Do średniej $60$ potrzeba razem $5 \\cdot 60 = 300$ stron.',
    D: 'Sprawdź: $244 + 76 = 320$, a $320 : 5 = 64$. Do średniej $60$ potrzeba razem $300$ stron.',
  },
  'cke-2025-czerwiec-02': {
    A: '$\\frac{3}{2}$ to trzecia liczba: $6$, $3$, $\\frac{3}{2}$. Wypisz dalej aż do piątej.',
    B: '$\\frac{3}{4}$ to czwarta liczba. Pierwsza jest $6$, więc piąta powstaje po czterech połowieniach: $\\frac{3}{8}$.',
    D: '$\\frac{3}{16}$ to szósta liczba. Liczba $6$ jest już pierwsza, więc połowimy tylko $4$ razy.',
  },
  'cke-2025-czerwiec-03': {
    B: '$5$ nagrań to $1250$ sekund, a Martyna miała $1200$ sekund. Piąte nagranie nie skończyłoby się w całości.',
    C: '$8$ to mniej więcej $20 : 2{,}5$. Najpierw zamień minuty na sekundy: $20$ min $= 1200$ s, a $1200 : 250 = 4{,}8$.',
    D: '$12$ nagrań to $3000$ s, czyli $50$ minut. Zamień $20$ minut na sekundy: $1200$ s.',
  },
  'cke-2025-czerwiec-04': {
    '1': '$9$ to nie $3$, tylko $3^2$. Zatem $9^4 = 3^8$, a $3^8 : 3^2 = 3^6$.',
    '2': '$3^5 \\cdot 3^2 = 3^7$ (wykładniki się dodaje). Trzy razy więcej: $3 \\cdot 3^7 = 3^8$, więc zdanie jest prawdziwe.',
  },
  'cke-2025-czerwiec-05': {
    '1': '$69 + 83 = 152$, a $152 = 4 \\cdot 38$. Suma dzieli się przez $4$.',
    '2': '$69$ dzieli się przez $3$ (suma cyfr $6 + 9 = 15$). Gdy jeden czynnik dzieli się przez $3$, cały iloczyn też.',
  },
  'cke-2025-czerwiec-06': {
    A: '$\\frac{1}{18}$ to szansa na jedną konkretną kartę. Kwadratów są $4$ karty: $\\frac{4}{18} = \\frac{2}{9}$.',
    D: 'Do kart z obwodem mniejszym od $18$ cm doliczony został trójkąt. Jego obwód to dokładnie $18$ cm, a $18$ nie jest mniejsze od $18$.',
  },
  'cke-2025-czerwiec-07': {
    A: '$6$ km to $\\frac{1}{3}$ trasy. Cała trasa ma $18$ km, a jej połowa $9$ km.',
    B: '$8$ km to $\\frac{2}{3}$ z $12$. Ale $12$ km to już $\\frac{2}{3}$ trasy, więc cała trasa jest dłuższa: $18$ km.',
    D: 'Najpierw policz całą trasę: $\\frac{1}{3}$ to $6$ km, cała to $18$ km, połowa to $9$ km.',
  },
  'cke-2025-czerwiec-08': {
    A: 'Sprawdź: dla $x = 2$ lewa strona to $5 - \\frac{1}{2} = 4\\frac{1}{2}$, a prawa $2$. Pomnóż obie strony przez $2$: $10 + 1 - x = 4x - 4$.',
    B: 'Sprawdź: dla $x = 2\\frac{1}{2}$ lewa strona to $4\\frac{1}{4}$, a prawa $3$. Pewnie zgubiony nawias przy $2(x - 1)$.',
    D: 'Przy mnożeniu przez $2$ trzeba pomnożyć każdy wyraz, także $5$ i prawą stronę: $10 + 1 - x = 4x - 4$.',
  },
  'cke-2025-czerwiec-09': {
    '1': 'Pole rombu to połowa iloczynu przekątnych: $64 : 2 = 32$. Zdanie jest prawdziwe.',
    '2': 'Kwadrat ma pole $8 \\cdot 8 = 64$, a romb $32$. Pole rombu to połowa iloczynu przekątnych, nie cały iloczyn.',
  },
  'cke-2025-czerwiec-10': {
    B: 'Wniosek 2 jest fałszywy: trójkąt o kątach $120°$, $30°$, $30°$ jest rozwartokątny i równoramienny. Wniosek 3 jest prawdziwy.',
    C: 'Wniosek 1 jest prawdziwy, a wniosek 2 nie: istnieje trójkąt o kątach $120°$, $30°$, $30°$.',
    D: 'Wniosek 2 jest fałszywy. W trójkącie równoramiennym rozwarty może być kąt między ramionami, np. $120°$, $30°$, $30°$.',
  },
  'cke-2025-czerwiec-11': {
    A: 'Ola jest o $2$ lata starsza od Kasi, nie od Ani. Kasia ma $3x$, więc Ola $3x + 2$.',
    B: 'Zabrakło Oli albo Kasi. Wiek trzech osób: $x + 3x + (3x + 2) = 7x + 2$.',
    C: 'Ola ma $3x + 2$, a nie $x + 2$: jest starsza od Kasi, nie od Ani.',
  },
  'cke-2025-czerwiec-12': {
    B: 'Zabrakło dzielenia przez $2$ we wzorze na pole trapezu: $\\frac{(1 + 9) \\cdot 6}{2} = 30$.',
    C: 'Najdłuższy jest ukośny bok. Z twierdzenia Pitagorasa dla przyprostokątnych $6$ i $8$ ma on $10$ cm.',
  },
  'cke-2025-czerwiec-13': {
    A: '$25$ cm$^2$ to pole jednej ściany. Krawędź ma $5$ cm, więc objętość to $5^3 = 125$ cm$^3$.',
    C: '$625 = 25^2$. Objętość to krawędź do sześcianu, a krawędź ma $5$ cm, nie $25$.',
    D: '$750 = 150 \\cdot 5$. Objętość to $a^3$, gdzie $a = 5$ cm.',
  },
  'cke-2025-czerwiec-14': {
    '1': '$AB$ i $DC$ są poziome i oba mają długość $4$. Dwa przeciwległe boki równoległe i równe, więc to zawsze równoległobok.',
    '2': 'Romb ma wszystkie boki równe. $|AB| = 4$, a $|AD|^2 = 2^2 + 4^2 = 20$, czyli $|AD| \\neq 4$.',
  },
  'cke-2025-czerwiec-15': {
    A: '$12$ wychodzi, gdy $c$ policzone jako $2$ dm. Skoro $1$ dm to $\\frac{2}{5}$ krawędzi $c$, to $c = 2{,}5$ dm.',
    B: '$18$ wychodzi, gdy $c$ policzone jako $3$ dm. Skoro $1$ dm to $\\frac{2}{5}$ krawędzi $c$, to $c = 1 : \\frac{2}{5} = 2{,}5$ dm.',
    C: 'Policz każdą krawędź osobno: $a = 3$ dm, $b = 2$ dm, $c = 1 : \\frac{2}{5} = 2{,}5$ dm. Objętość: $3 \\cdot 2 \\cdot 2{,}5 = 15$ dm$^3$.',
  },
  // ===== maj 2025 =====
  'cke-2025-maj-01': {
    A: '$45\\%$ z $180$ zł to $81$ zł, a w styczniu i lutym Aldona odłożyła $50 + 40 = 90$ zł, czyli połowę, $50\\%$.',
    C: 'Marzec to o $10$ zł więcej niż styczeń. To nie jest $10\\%$: procent liczymy względem stycznia, $\\frac{10}{50} = 20\\%$.',
  },
  'cke-2025-maj-02': {
    A: 'Wynik ma zły znak i jest o $\\frac{1}{15}$ za duży. W nawiasie: $\\frac{36}{15} - \\frac{80}{15} = -\\frac{44}{15}$, a minus podzielony przez minus daje plus.',
    B: 'Odejmowanie jest dobrze ($-\\frac{44}{15}$), ale zgubiony znak przy dzieleniu: liczba ujemna podzielona przez $(-2)$ daje wynik dodatni.',
    D: 'Znak jest dobry, ale w nawiasie jest błąd rachunkowy. Sprowadź do mianownika $15$: $2{,}4 = \\frac{36}{15}$, $5\\frac{1}{3} = \\frac{80}{15}$, różnica to $-\\frac{44}{15}$, a połowa z $\\frac{44}{15}$ to $\\frac{22}{15} = 1\\frac{7}{15}$.',
  },
  'cke-2025-maj-03': {
    A: '$91 = 7 \\cdot 13$, więc $91$ dzieli się przez $7$ bez reszty (reszta $0$).',
    C: '$95 = 91 + 4$, więc reszta z dzielenia przez $7$ to $4$.',
    D: '$97 = 91 + 6$, więc reszta z dzielenia przez $7$ to $6$.',
  },
  'cke-2025-maj-04': {
    A: '$3$ to różnica średnich ($9 - 6$). Pytanie dotyczy sum: $4 \\cdot 9 = 36$ i $2 \\cdot 6 = 12$, różnica $24$.',
    D: '$7{,}5$ to średnia dwóch średnich. Grupy mają różną liczbę liczb, więc liczymy od sum: $\\frac{36 + 12}{6} = 8$.',
  },
  'cke-2025-maj-05': {
    B: 'Zły znak przy $c$. Przenosząc $c$ na drugą stronę, zmieniamy znak: $L - 2b - c = 2a$.',
    C: 'Przy przenoszeniu zmieniony znak tylko przy $c$, a $2b$ nie. Do tego zapomniane dzielenie przez $2$.',
    D: 'Przekształcenie dobre aż do $2a = L - 2b - c$. Brakuje ostatniego kroku: dzielenia obu stron przez $2$.',
  },
  'cke-2025-maj-06': {
    B: 'Odwrócona zależność z czarnymi. Białych jest o $3$ mniej niż czarnych, więc czarnych jest o $3$ więcej: $4x + 3$, a nie $4x - 3$.',
    C: 'Zamienione kolory: fioletowe to $x$, a białych jest $4$ razy więcej, czyli $4x$. Przy $x$ białych i $4x$ fioletowych wychodzi $6x + 3$.',
    D: 'Dwa błędy: zamienione białe z fioletowymi i odwrócona zależność z czarnymi (czarnych jest o $3$ więcej niż białych).',
  },
  'cke-2025-maj-07': {
    '1': 'Porównaj ułamki: $\\frac{1}{36}$ jest większe od $\\frac{1}{48}$ (mniejszy mianownik przy tym samym liczniku). Odejmujemy od większej liczby mniejszą, więc $K > 0$.',
    '2': '$L = 36 - 48 = -12$, czyli liczba ujemna. $K$ jest dodatnie, więc to $K$ jest większe od $L$.',
  },
  'cke-2025-maj-08': {
    A: 'Podzielone zostały podstawy i wykładniki ($8 : 4 = 2$, $6 : 3 = 2$). Tak nie wolno. Najpierw zapisz obie liczby jako potęgi dwójki: $2^{18} : 2^6$.',
    B: 'Odjęte zostały wykładniki $6 - 3$, choć podstawy były różne ($8$ i $4$). Wykładniki odejmujemy dopiero przy tej samej podstawie: $2^{18} : 2^6 = 2^{12}$.',
    C: 'Coś poszło nie tak przy zamianie na potęgi dwójki. $8^6 = (2^3)^6 = 2^{18}$, $4^3 = (2^2)^3 = 2^6$, różnica wykładników to $12$.',
  },
  'cke-2025-maj-09': {
    A: 'Sprawdź: w $50$ sekund przy $5$ m na sekundę rowerzysta przejechałby $250$ m, a nie $100$ m.',
    C: '$500$ to $100 \\cdot 5$. Czas liczymy dzieląc drogę przez prędkość: $100 : 5 = 20$ s.',
    D: 'Sprawdź: w $200$ sekund przy $5$ m na sekundę rowerzysta przejechałby $1000$ m. Czas to $100 : 5 = 20$ s.',
  },
  'cke-2025-maj-10': {
    A: '$26$ to $72 - 46$. Przy liczeniu losów od jednego numeru do drugiego trzeba dodać $1$. Do tego pytanie dotyczy losów pustych: od $10$ do $45$, czyli $36$.',
    B: '$27$ to liczba wygrywających losów od $46$ do $72$. Pytanie dotyczy pustych: od $10$ do $45$, czyli $36$.',
    C: 'Losów od $10$ do $45$ jest $45 - 10 + 1 = 36$, a nie $35$. Gdy liczysz numery od–do, dodaj $1$, bo liczą się oba końce.',
  },
  'cke-2025-maj-11': {
    '1': 'Pole liczymy z przyprostokątnych $DB = 30$ i $BC$, a nie z $DC = 50$ (to przeciwprostokątna). Z Pitagorasa $BC = 40$, więc pole $= \\frac{1}{2} \\cdot 30 \\cdot 40 = 600$.',
    '2': 'Trójkąty $ADC$ i $DBC$ mają równe podstawy ($30$ cm) i wspólną wysokość $BC$, więc mają równe pola. Cały trójkąt $ABC$ to suma obu, czyli dwa razy więcej niż $ADC$.',
  },
  'cke-2025-maj-12': {
    '1': 'Jedna część to $(83 - 56) : 3 = 9$. Od $83$ do $C$ są jeszcze $2$ części: $83 + 18 = 101$, liczba nieparzysta.',
    '2': 'Kreski idą co $9$: $56, 65, 74, 83$. Punkt $B$ leży przed kreską $74$, więc jego współrzędna jest mniejsza od $74$.',
  },
  'cke-2025-maj-13': {
    B: 'Do obwodu dodane zostały odcinki $EG$ i $GF$ ($6 + 10$), które leżą w środku trapezu. Obwód to tylko brzeg: $24 + 10 + 16 + 6 = 56$.',
    C: '$88$ to suma obwodów trzech figur: kwadratu ($24$), trójkąta ($24$) i rombu ($40$). Wspólne boki są wtedy liczone podwójnie.',
    D: '$120$ to pole trapezu: $\\frac{(24 + 16) \\cdot 6}{2}$. Pytanie dotyczy obwodu.',
  },
  'cke-2025-maj-14': {
    A: '$(4, -2)$ leży pod $C$. Wtedy $AB$ miałby $7$ kratek, a $DC$ ma $5$. W równoległoboku te boki są równe.',
    B: 'Przesunięcie z $D$ do $C$ to $5$ kratek w prawo. Z $A = (-3, -2)$ wychodzi $(2, -2)$, a nie $(3, -2)$.',
    D: '$(6, -2)$ to przesunięcie o $9$ kratek od $A$. Bok $AB$ musi być tak długi jak $DC$, czyli $5$ kratek.',
  },
  'cke-2025-maj-15': {
    A: '$107$ to suma pól trzech różnych ścian. Prostopadłościan ma $6$ ścian, każda para jest jednakowa, więc trzeba to pomnożyć przez $2$.',
    B: '$172$ to pole bez jednej ściany $6 \\times 7$ (jak pudełko bez wieczka). Ścian jest $6$: $2 \\cdot (30 + 35 + 42) = 214$.',
    C: '$210 = 5 \\cdot 6 \\cdot 7$ to objętość. Pole powierzchni to suma pól ścian.',
  },
  // ===== maj 2026 =====
  'cke-2026-maj-01': {
    B: '$18$ to $45\\%$ z $40$. Odejmij od $100\\%$ wszystkie cztery podane działy: $20 + 25 + 15 + 5 = 65\\%$, zostaje $35\\%$.',
    C: '$26$ to $65\\%$ z $40$, czyli zadania z czterech podanych działów. Pytanie dotyczy pozostałej części: arytmetyki.',
    D: '$35$ to procent, a pytanie dotyczy liczby zadań: $35\\%$ z $40$ to $14$.',
  },
  'cke-2026-maj-02': {
    A: 'Za $X$ wzięty wspólny dzielnik $3$, a nie największy wspólny. $9$ też dzieli $18$ i $27$.',
    C: 'Za $Y$ wzięte $2 \\cdot 4 = 8$, a najmniejsza wspólna wielokrotność $2$ i $4$ to $4$. Za $X$ wzięte $3$ zamiast $9$.',
    D: '$X = 9$ jest dobrze, ale $Y$ to najmniejsza wspólna wielokrotność: $4$, nie $2 \\cdot 4 = 8$.',
  },
  'cke-2026-maj-03': {
    A: 'Pierwiastek z różnicy nie jest różnicą pierwiastków: $\\sqrt{100 - 64} = \\sqrt{36} = 6$, a nie $10 - 8$. Zatem $w = 4$.',
    B: '$\\sqrt{64 + 36} = \\sqrt{100} = 10$, więc $x = 12 - 10 = 2$.',
    D: 'Pierwiastek z sumy nie jest sumą pierwiastków: $\\sqrt{9 + 16} = \\sqrt{25} = 5$, a nie $3 + 4$. Zatem $z = 2$.',
  },
  'cke-2026-maj-04': {
    B: 'Podstawy się nie zmieniają: $2^5 \\cdot 2^3 = 2^8$, a nie $4^8$. Dodajemy wykładniki, podstawa zostaje.',
    C: 'Przy mnożeniu potęg wykładniki się dodaje ($5 + 3 = 8$), nie mnoży. A samo $3$ to $3^1$, więc $3 \\cdot 3^4 = 3^5$.',
    D: 'Tu są dwa błędy naraz: zmienione podstawy i pomnożone wykładniki. Poprawnie: $2^{5+3} \\cdot 3^{1+4}$.',
  },
  'cke-2026-maj-05': {
    A: 'To kwota zniżek, a nie zapłata. Przy zniżce $40\\%$ płacimy $60\\%$ ceny.',
    B: 'To kwoty zniżek, do tego zamienione. Płacimy $60\\%$ ceny kocura i $80\\%$ ceny kotki.',
    C: 'Zniżki są zamienione: $40\\%$ dotyczy kocura ($x$), więc za niego $0{,}6x$.',
  },
  'cke-2026-maj-06': {
    B: 'Parzystych liczb od $1$ do $11$ jest tylko pięć, a w pudełku zostało sześć kul. Musiały zostać nieparzyste.',
    D: '$36$ to suma kul, które zostały ($1 + 3 + 5 + 7 + 9 + 11$). Pytanie dotyczy kul wylosowanych.',
  },
  'cke-2026-maj-07': {
    A: 'To $21$ jabłek w koszu. Sprawdź: $21$ jabłek i $19$ pomarańczy różnią się o $2$, a nie o $6$.',
    C: 'To $24$ jabłka w koszu. Sprawdź: $24$ i $16$ różnią się o $8$, a nie o $6$.',
    D: 'Różnica $6$ została dodana do połowy ($20 + 6$). Wtedy w koszu byłoby $26 + 20 = 46$ owoców. Różnicę dzielimy: $20 + 3 = 23$.',
  },
  'cke-2026-maj-08': {
    C: 'Liczbę przed nawiasem mnożymy przez każdy składnik: $\\frac{1}{2} \\cdot n + \\frac{1}{2} \\cdot 1$, więc drugi składnik to $\\frac{1}{2}n$, a nie $1$.',
    A: '$5001$ wychodzi ze złego wzoru $\\frac{1}{2}n^2 + 1$. Policz z podanego: $\\frac{1}{2} \\cdot 100 \\cdot 101 = 5050$.',
  },
  'cke-2026-maj-09': {
    A: '$4$ to średnia $x$ i $y$, a nie $z$. Zamień średnie na sumy: $x + y = 8$, $x + y + z = 15$.',
    B: '$5$ to średnia trzech liczb, a nie $z$. Z sum: $z = 15 - 8 = 7$.',
    C: 'Sprawdź: dla $z = 6$ suma trzech liczb to $8 + 6 = 14$, a średnia $14 : 3$ nie jest równa $5$.',
  },
  'cke-2026-maj-10': {
    1: 'Wysokość z Pitagorasa: $h^2 = 2^2 - 1^2 = 3$, więc $h = \\sqrt{3}$. Odejmujemy, bo $2$ to przeciwprostokątna.',
    2: 'Pole $= \\frac{1}{2} \\cdot 2 \\cdot \\sqrt{3} = \\sqrt{3}$. Bez $\\frac{1}{2}$ wychodzi $2\\sqrt{3}$.',
  },
  'cke-2026-maj-11': {
    A: '$50°$ to kąt $\\alpha$. Pytanie dotyczy $\\beta = \\alpha + 70°$.',
    B: 'Sprawdź: przy $\\beta = 85°$ byłoby $\\alpha = 15°$, $\\gamma = 30°$, razem z $90°$ tylko $220°$, a kąty czworokąta dają $360°$.',
    D: 'Sprawdź: przy $\\beta = 155°$ byłoby $\\alpha = 85°$, $\\gamma = 170°$, razem z $90°$ aż $500°$, a powinno być $360°$.',
  },
  'cke-2026-maj-12': {
    1: 'Odległość w linii prostej to nie droga po kratkach ($4 + 3 = 7$). Z Pitagorasa: $\\sqrt{16 + 9} = 5$, tyle co do muzeum.',
    2: 'Po kratkach to $9 + 3 = 12$ km, ale w linii prostej $\\sqrt{81 + 9} = \\sqrt{90}$, a to mniej niż $\\sqrt{100} = 10$.',
  },
  'cke-2026-maj-13': {
    A: '$28 : 7 = 4$ to za mało: we wzorze na pole trójkąta jest $\\frac{1}{2}$, więc $|AD| = 2 \\cdot 28 : 7 = 8$.',
    B: 'Najpierw bok: $\\frac{1}{2} \\cdot |AD| \\cdot 7 = 28$, więc $|AD| = 8$. Pole kwadratu to $8 \\cdot 8$, nie $2 \\cdot 16$.',
    C: '$7$ to wysokość trójkąta, a nie bok kwadratu.',
  },
  'cke-2026-maj-14': {
    B: 'Odjęte $3$ ściany, a schowane są $4$: dwa styki, po dwie ściany każdy. $450 - 4 \\cdot 25 = 350$.',
    C: 'Każdy styk chowa dwie ściany, a styki są dwa. Trzeba odjąć $4 \\cdot 25$, nie $2 \\cdot 25$.',
    D: 'To suma pól trzech osobnych sześcianów. Ściany, którymi się stykają, nie są na zewnątrz.',
  },

  // ===== czerwiec 2026 =====
  'cke-2026-cze-01': {
    B: 'Odczytaj słupki jeszcze raz: $10 + 8 + 0 + 4 + 12 + 5 = 39$, a $39 : 6 = 6{,}5$.',
    C: 'Rok z zerem też się liczy: dzielimy przez $6$ lat, nie przez $5$.',
    D: 'Odczytaj słupki jeszcze raz: suma to $39$, a nie $48$.',
  },
  'cke-2026-cze-02': {
    B: 'Części jest $6 + 3 + 1 = 10$, nie $9$. Jedna część: $1800 : 10 = 180$ zł.',
    C: 'I miejsce to $6$ części, II to $3$ części: $6 : 3 = 2$. Trójka w stosunku to liczba części, nie odpowiedź.',
  },
  'cke-2026-cze-03': {
    A: 'Podstaw $-\\frac{3}{2}$ do równania: strony nie są równe. Uwaga na znak: $-(x - 1) = -x + 1$.',
    B: 'Podstaw $-1$: lewa strona $3$, prawa $8$. Uwaga na znak: $-(x - 1) = -x + 1$.',
    D: 'Podstaw $\\frac{1}{2}$: lewa $7{,}5$, prawa $6{,}5$. Z $3x + 6 = 7 - x$ wychodzi $4x = 1$.',
  },
  'cke-2026-cze-04': {
    A: 'I to $2^{23}$. Zamień wszystko na potęgi dwójki: II to $4^{13} = 2^{26}$, czyli więcej.',
    C: 'III to $2^{25} : 2^3 = 2^{22}$. II to $2^{26}$, więc więcej.',
    D: 'IV to $32^4 = (2^5)^4 = 2^{20}$. Potęga potęgi mnoży wykładniki. To najmniejsza z liczb.',
  },
  'cke-2026-cze-05': {
    A: 'Wypisz wszystkie po kolei według pierwszej cyfry. Pierwsza cyfra $1$ daje aż $6$ liczb, np. $1002$, $1011$, $1110$.',
    B: 'Brakuje kilku liczb. Wypisz według pierwszej cyfry: $3$ – jedna, $2$ – trzy, $1$ – sześć.',
    C: 'Brakuje jednej liczby. Sprawdź $3000$ i wszystkie liczby zaczynające się od $1$.',
  },
  'cke-2026-cze-06': {
    A: 'Pierwiastek sześcienny z liczby ujemnej jest ujemny: $\\sqrt[3]{-8} = -2$. Do tego $\\sqrt{100} - \\sqrt{36} = 10 - 6 = 4$, nie $8$.',
    B: 'Znak zgubiony: $\\sqrt[3]{-8} = -2$, bo $(-2)^3 = -8$. Wynik jest ujemny.',
    D: 'Pierwiastek z różnicy nie jest różnicą: liczymy osobno $\\sqrt{100} - \\sqrt{36} = 10 - 6 = 4$.',
  },
  'cke-2026-cze-07': {
    A: 'Kontrprzykład: $2 + 3 + 4 = 9$ nie dzieli się przez $2$.',
    C: 'Kontrprzykład: $1 + 2 + 3 = 6$ nie dzieli się przez $5$.',
    D: 'Kontrprzykład: $2 + 3 + 4 = 9$ nie dzieli się przez $6$. Zawsze jest $3n + 3 = 3(n + 1)$.',
  },
  'cke-2026-cze-08': {
    A: 'Wtorków jest $5$, ale dzielimy przez liczbę wszystkich dni: $\\frac{5}{30} = \\frac{1}{6}$.',
    C: 'Liczb podzielnych przez $4$ do $30$ jest $7$, to daje $\\frac{7}{30}$. $\\frac{2}{15} = \\frac{4}{30}$, czyli $4$ dni: tak jest dla $7$.',
  },
  'cke-2026-cze-09': {
    A: 'II: $3{,}4 - 2{,}25 = 1{,}15$, to nie jest liczba całkowita. Zamień ułamki zwykłe na dziesiętne.',
    B: 'II daje $1{,}15$, a III daje $-0{,}5$. Żadna z nich nie jest całkowita.',
    D: 'III: $3{,}75 - 4{,}25 = -0{,}5$, to nie jest liczba całkowita.',
  },
  'cke-2026-cze-10': {
    A: 'Czas policz jeszcze raz: od $11:40$ do $13:00$ to $1$ h $20$ min $= \\frac{4}{3}$ h.',
    B: 'Od $11:40$ do $13:00$ mija $80$ minut, czyli $\\frac{4}{3}$ h. $28 : \\frac{4}{3} = 21$.',
    C: '$1$ h $20$ min to nie $1{,}2$ h. $20$ minut to $\\frac{1}{3}$ godziny.',
  },
  'cke-2026-cze-11': {
    1: 'Długość $CD$ to $6 - (-2) = 8$, nie $6$. $AB$ ma $4$.',
    2: '$AB$ leży na osi $y$, a $CD$ na osi $x$. Osie są prostopadłe.',
  },
  'cke-2026-cze-12': {
    B: '$48 = 6 \\cdot 8$ to pole, a nie obwód.',
    C: '$24 = 6 + 8 + 10$ to obwód trójkąta $ABD$. Równoległobok ma boki $6$, $10$, $6$, $10$.',
    D: 'Najpierw $|AB|$ z Pitagorasa: $\\sqrt{36 + 64} = 10$. Obwód: $2 \\cdot (6 + 10)$.',
  },
  'cke-2026-cze-13': {
    1: 'Bez $AF$ i $AB$ zostaje kwadrat z trójkątem z prawej. Oś pozioma (przez $D$) nadal działa, więc jest dokładnie jedna oś.',
    2: 'Bez $FE$ figura dalej jest taka sama z lewej i z prawej. Oś pionowa zostaje.',
  },
  'cke-2026-cze-14': {
    A: 'Krawędź to $5$ cm, ale sześcian ma $6$ ścian, nie $4$: $6 \\cdot 25$.',
    B: 'Policz odcinki na obwodzie siatki: jest ich $14$, więc krawędź to $70 : 14 = 5$ cm.',
    C: '$125 = 5^3$ to objętość, a pytanie dotyczy pola powierzchni.',
  },

  // ===== styczeń 2026 =====
  'cke-2026-sty-01': {
    1: '$\\frac{1}{6}$ z $1850$ to około $308$, a nie $300$. Zawsze policz, a nie szacuj z rysunku.',
    2: 'Policz oba półrocza: I + II kwartał $= 750$, III + IV $= 1100$. Różnica to dokładnie $350$.',
  },
  'cke-2026-sty-02': {
    A: 'Odejmowanie zrobione przed dzieleniem. Dzielenie ma pierwszeństwo: $64 - (64 : 16) = 60$.',
    B: 'Kolejność działań: najpierw potęgi, potem dzielenie, na końcu odejmowanie. $64 - 64 : 16 = 64 - 4$.',
    C: 'Najpierw potęgi: $8^2 = 64$ i $2^4 = 16$. Dzielenie: $64 : 16 = 4$, nie $8$.',
  },
  'cke-2026-sty-03': {
    B: 'Sprawdź mnożenie: $0{,}75 \\cdot 8 = 6$, nie $3$.',
    C: 'Dwa błędy: $0{,}75 \\cdot 8 = 6$ i znak. Liczba dodatnia przez ujemną daje ujemną.',
    D: 'Znak zgubiony: $10 : (-2) = -5$.',
  },
  'cke-2026-sty-04': {
    A: 'Sprawdź odejmowanie: $177{,}4 - 132{,}9 = 44{,}5$.',
    B: 'Cyfry zamienione miejscami: $177{,}4 - 132{,}9 = 44{,}5$.',
    D: 'Dodaj obie pary ($90{,}6 + 86{,}8$): klasa 8B liczy się wtedy dwa razy. Odejmij sumę trzech klas.',
  },
  'cke-2026-sty-05': {
    C: 'Minus przed nawiasem zmienia znak każdego składnika: $-(a + 2) = -a - 2$. Stąd $3a - 4 - a - 2 = 2a - 6$.',
    B: 'Podstaw $1$: lewa strona $-1$, prawa $3$. Z $3a - 4 = a + 2$: $2a = 6$, $a = 3$.',
  },
  'cke-2026-sty-06': {
    A: 'Dysk jest $2$ razy tańszy, czyli kosztuje $\\frac{x}{2}$, a nie $2x$.',
    C: 'Dyski są dwa: $2 \\cdot \\frac{x}{2} = x$. Razem $4x + 2x + x$.',
    D: 'Brakuje dysków: $2 \\cdot \\frac{x}{2} = x$. Razem $7x$.',
  },
  'cke-2026-sty-07': {
    A: 'Zapisz wszystkie zwykłym zapisem: $x = 0{,}00527$, $y = 0{,}0023$. $y$ jest mniejsze od $x$.',
    C: '$z = 1400 \\cdot 0{,}00001 = 0{,}014$, to największa z liczb, nie najmniejsza.',
    D: 'Zapisz zwykłym zapisem: $z = 0{,}014$, $y = 0{,}0023$. $y$ jest najmniejsze.',
  },
  'cke-2026-sty-08': {
    A: 'Najpierw działka: między $6$ a $21$ jest $5$ działek, czyli działka $= 3$. Wtedy $K = -3$, $L = 9$, $M = 27$, a I $= 33$.',
    B: 'Przy działce $3$: $K + L = -3 + 9 = 6$. Nie dzieli się przez $9$.',
    C: 'Przy działce $3$: $K + M = -3 + 27 = 24$. Nie dzieli się przez $9$.',
  },
  'cke-2026-sty-09': {
    A: 'W trójkącie $ASB$ kąty przy $A$ i $B$ to $50°$ i $40°$. Trzeci: $180° - 90° = 90°$.',
    D: '$40°$ to kąt przy $B$, nie kąt $DAC$. $\\angle DAC = 70° - 50° = 20°$.',
  },
  'cke-2026-sty-10': {
    A: 'Suma $72 + 9 = 81$, liczb $9$, średnia $81 : 9 = 9$. Bez zmian.',
    B: 'Dopisana liczba równa średniej nie zmienia średniej: $81 : 9 = 9$.',
    D: 'Średnia to nie suma. $81 : 9 = 9$.',
  },
  'cke-2026-sty-11': {
    1: 'Skala $2 : 1$ podwaja każdy bok, więc obwód też rośnie $2$ razy: $26$ cm i $52$ cm.',
    2: 'Boki $EFGH$ to $8$ i $18$, pole $8 \\cdot 18 = 144$. Pole rośnie $4$ razy, nie $2$.',
  },
  'cke-2026-sty-12': {
    A: 'Z $7$ trójkątów powstaje trapez o obwodzie $18$ cm. Reguła: $2k + 1$ trójkątów daje obwód $4k + 6$.',
    B: 'Z $11$ trójkątów obwód to $26$ cm. Rozwiąż $4k + 6 = 42$.',
    D: 'Z $21$ trójkątów obwód to $46$ cm. Rozwiąż $4k + 6 = 42$: $k = 9$, trójkątów $19$.',
  },
  'cke-2026-sty-13': {
    B: '$5 \\cdot 6 \\cdot 10 = 300$. Sprawdź mnożenie.',
    D: '$360 - 300 = 60$. Różnica to $6 \\cdot 10 \\cdot 1$, bo bryły różnią się tylko jednym wymiarem o $1$.',
  },
  'cke-2026-sty-14': {
    A: 'Stykają się ściany $6 \\times 10$. Nowa bryła to $6 \\times 10 \\times 11$, jej pole to $472$.',
    C: 'Przy sklejeniu znikają dwie ściany $6 \\times 10$ (po jednej z każdej bryły): $592 - 2 \\cdot 60 = 472$.',
    D: '$592$ to suma pól obu osobnych brył. Sklejone ściany nie są już na zewnątrz.',
  },

  // ===== grudzień 2026 (próbny) =====
  'cke-2026-gru-01': {
    1: 'Policz, ile razy: $220 : 40 = 5{,}5$, a nie $7$. Odczytuj wartości z kratek (każda to $10$ g), nie na oko.',
    2: '$80 + 40 + 20 = 140$ g, czyli dokładnie tyle co skand. „Tyle samo” to nie „mniej”.',
  },
  'cke-2026-gru-02': {
    A: 'Równość III jest fałszywa. Najpierw działanie pod pierwiastkiem: $\\sqrt{25 - 16} = \\sqrt{9} = 3$. Pierwiastek z różnicy to nie różnica pierwiastków.',
    C: 'Równość I jest prawdziwa: $\\sqrt{2} \\cdot \\sqrt{8} = \\sqrt{16} = 4$, a $6 \\cdot 4 = 24$. A III jest fałszywa: $\\sqrt{9} = 3$.',
    D: 'Równość II jest prawdziwa: $5\\sqrt{5} = \\sqrt{25} \\cdot \\sqrt{5} = \\sqrt{125}$. A III jest fałszywa: $\\sqrt{25 - 16} = 3$.',
  },
  'cke-2026-gru-03': {
    A: 'Licznik i mianownik nie są równe. Zamień na potęgi piątki: licznik $5^8 \\cdot 5^{12} = 5^{20}$, mianownik $5^{18}$.',
    C: 'Wykładników przy różnych podstawach nie można łączyć. Najpierw $25 = 5^2$ i $125 = 5^3$, potem działania na potęgach piątki.',
    D: 'Wykładnik $10 = 4 + 12 - 6$ wychodzi, gdy łączy się wykładniki bez sprowadzenia do wspólnej podstawy. $25^4 = 5^8$, $125^6 = 5^{18}$.',
  },
  'cke-2026-gru-04': {
    A: 'Dwa znaki do sprawdzenia: $(-x) \\cdot 2 = -2x$, więc $3x - 2x = x$. A $3 \\cdot 2 = +6$.',
    B: '$3 \\cdot 2 = +6$, nie $-6$. Minus stoi tylko przy $x$ w pierwszym nawiasie.',
    C: '$(-x) \\cdot 2 = -2x$, więc $3x - 2x = x$, a nie $3x + 2x = 5x$.',
  },
  'cke-2026-gru-05': {
    B: 'Setek jest o jeden WIĘCEJ niż pięćdziesiątek, więc pięćdziesiątek jest o jeden mniej: $2x - 1$.',
    C: '$x$ to liczba dwusetek, więc dwusetki dają $200 \\cdot x$, a setki $100 \\cdot 2x$. Tu są zamienione.',
    D: 'Dwusetki i setki są zamienione: dwusetek jest $x$, setek $2x$, pięćdziesiątek $2x - 1$.',
  },
  'cke-2026-gru-06': {
    B: '$4\\%$ to $0{,}04$. $0{,}04 \\cdot 60 = 2{,}4$. Wynik $1{,}5$ to $60 : 40$, a dzieli się przez $100$, nie przez $40$.',
    D: 'Policz też $b$: $0{,}08 \\cdot 30 = 2{,}4$. Dwa razy większy procent z dwa razy mniejszej liczby daje to samo.',
  },
  'cke-2026-gru-07': {
    A: 'Sprawdź oba warunki. $30 : 9 = 3$ reszty $3$, ale $30 : 8 = 3$ reszty $6$, a powinno być $4$ reszty $7$.',
    B: '$57 : 9 = 6$ reszty $3$ i $57 : 8 = 7$, ale reszta to $1$, nie $7$.',
    D: '$120 : 9 = 13$ reszty $3$, ale $120 : 8 = 15$ bez reszty. Powinno być $14$ reszty $7$.',
  },
  'cke-2026-gru-08': {
    A: 'Bez $10$ zostaje $95$, a $95 : 4 = 23{,}75$. Skreślenie małej liczby podnosi średnią.',
    B: 'Bez $19$: $86 : 4 = 21{,}5$, a średnia pięciu liczb to $21$. Średnia się nie zmienia tylko po skreśleniu liczby równej średniej.',
    D: 'Bez $26$: $79 : 4 = 19{,}75$. Skreślenie liczby większej od średniej obniża średnią.',
    E: 'Bez $29$: $76 : 4 = 19$. Policz najpierw średnią wszystkich pięciu: $105 : 5 = 21$.',
  },
  'cke-2026-gru-09': {
    1: '$60°$ to kąt przy $C$. W trójkącie $ABD$: $180° - 110° - 30° = 40°$.',
    2: 'Kąt $ADC$ to $180° - 110° = 70°$, przy $C$ jest $60°$, więc trzeci kąt to $50°$. Zdanie jest prawdziwe.',
  },
  'cke-2026-gru-10': {
    A: 'Sprawdź wysokości trójkątów: $A$ leży $3$ kratki pod przekątną $DB$, $C$ – $2$ kratki nad nią. Pole: $12 + 8$.',
    C: 'Pole trójkąta to połowa iloczynu podstawy i wysokości. Policz każdy trójkąt osobno: $\\frac{1}{2} \\cdot 8 \\cdot 3 + \\frac{1}{2} \\cdot 8 \\cdot 2$.',
    D: '$40 = 8 \\cdot (3 + 2)$ bez dzielenia przez $2$. Pole trójkąta ma $\\frac{1}{2}$.',
  },
  'cke-2026-gru-11': {
    A: '$9$ km/h to tylko $150$ m na minutę. Marek biegł $600 : 1{,}5 = 400$ m na minutę.',
    B: '$15$ km/h to $250$ m na minutę. Policz: $600 : 1{,}5 = 400$ m/min, a w godzinę $400 \\cdot 60 = 24\\,000$ m.',
    D: '$25$ km/h to około $417$ m/min. Dokładnie: $600 : 1{,}5 = 400$ m/min, czyli $24$ km/h.',
  },
  'cke-2026-gru-12': {
    B: 'Skalę trzeba zastosować do każdego boku osobno: $4$ m i $3{,}6$ m. Pole w rzeczywistości to $4 \\cdot 3{,}6 = 14{,}4$ m$^2$.',
    C: 'Zamień każdy bok: $5 \\cdot 80 = 400$ cm $= 4$ m, $4{,}5 \\cdot 80 = 360$ cm $= 3{,}6$ m. Pole: $14{,}4$ m$^2$.',
    D: '$22{,}5$ to pole na planie w cm$^2$ ($5 \\cdot 4{,}5$). Najpierw przelicz boki przez skalę.',
  },
  'cke-2026-gru-13': {
    A: 'Trzeci bok musi spełniać $9 - 1 < a < 9 + 1$, więc $a = 9$. Dwa boki po $9$, czyli trójkąt równoramienny.',
    D: '$18 = 9 + 9$ bez boku $1$. Obwód to suma wszystkich trzech boków: $9 + 9 + 1 = 19$.',
  },
  'cke-2026-gru-14': {
    A: 'Pole prostokąta to $6 \\cdot 4 = 24$, a pole półkola to $\\frac{1}{2} \\cdot \\pi \\cdot 3^2 = 4{,}5\\pi$.',
    B: '$3\\pi$ to długość półokręgu, a nie pole półkola. Pole: $\\frac{1}{2} \\cdot \\pi \\cdot 3^2 = 4{,}5\\pi$. Prostokąt: $24$.',
    D: '$9\\pi$ to pole całego koła o promieniu $3$. Figura ma tylko połowę koła: $4{,}5\\pi$.',
  },
  'cke-2026-gru-15': {
    B: '$1080 = 9 \\cdot 12 \\cdot 10$. Podstawa to trójkąt, więc jej pole to połowa: $\\frac{1}{2} \\cdot 9 \\cdot 12 = 54$.',
    C: '$210 = (9 + 12) \\cdot 10$ – brakuje trzeciej ściany bocznej. Trzeci bok podstawy: $\\sqrt{81 + 144} = 15$.',
  },
};
