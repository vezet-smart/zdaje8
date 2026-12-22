// Opisy typowych błędów: dlaczego ktoś wybiera daną złą odpowiedź i jak to poprawić.
// Klucz: id zadania. Wewnątrz: litera złej odpowiedzi (wybór, pary) albo numer zdania 1/2 (prawda/fałsz).
// Napisane od zera na podstawie przeliczenia każdej złej odpowiedzi. Podstawa: Metcalfe 2017 –
// błąd pomaga w nauce, gdy dostajemy wyjaśnienie rozumowania, które do niego doprowadziło.
export const WRONG_WHY: Record<string, Record<string, string>> = {
  // ===== czerwiec 2020 =====
  'cke-2020-czerwiec-01': {
    B: 'Cała trasa ma $105$ km, połowa to $52{,}5$ km. W poniedziałek i wtorek: $26 + 27 = 53$ km, czyli więcej.',
    C: 'Środa: $\\frac{21}{105}$. Skróć przez $21$: $\\frac{1}{5}$, a nie $\\frac{1}{4}$.',
  },
  'cke-2020-czerwiec-02': {
    A: 'Najpierw mnożenie, potem odejmowanie. $\\frac{2}{7} \\cdot \\left(-\\frac{3}{2}\\right) = -\\frac{3}{7}$, a $\\frac{5}{7} + \\frac{3}{7} = \\frac{8}{7}$.',
    B: 'Odejmowanie liczby ujemnej to dodawanie: $\\frac{5}{7} - \\left(-\\frac{3}{7}\\right) = \\frac{8}{7}$.',
    C: '$\\frac{2}{7}$ wychodzi przy odjęciu $\\frac{3}{7}$. Minus razy minus daje plus: $\\frac{5}{7} + \\frac{3}{7}$.',
  },
  'cke-2020-czerwiec-03': {
    A: '$14\\,000$ zł to jedna część. Janusz ma $3$ części: $42\\,000$ zł.',
    B: '$28\\,000$ zł to kwota Adama ($2$ części). Janusz wpłacił $3$ części, czyli $42\\,000$ zł.',
    D: '$84\\,000$ zł to kwota Oskara ($6$ części). Janusz: $3 \\cdot 14\\,000 = 42\\,000$ zł.',
  },
  'cke-2020-czerwiec-04': {
    '1': 'Jedna część to $(311 - 287) : 3 = 8$. $R$ i $T$ dzieli $3$ części, czyli $24$.',
    '2': '$R$ leży $2$ części na lewo od $S$: $287 - 2 \\cdot 8 = 271$.',
  },
  'cke-2020-czerwiec-05': {
    A: '$7{,}5$ s to czas na samą długość pociągu ($150 : 20$). Trzeba dodać tunel: $500 : 20 = 25$ s.',
    B: '$17{,}5$ s to czas na sam tunel ($350 : 20$). Koniec pociągu musi jeszcze wyjechać: $+150$ m.',
    D: 'Droga to $350 + 150 = 500$ m, a $500 : 20 = 25$ s.',
  },
  'cke-2020-czerwiec-06': {
    A: '$\\sqrt{27} - \\sqrt{12} = 3\\sqrt{3} - 2\\sqrt{3} = \\sqrt{3}$, a potem jeszcze mnożenie przez $\\sqrt{3}$: $3$.',
    C: 'Nie wolno odejmować liczb pod pierwiastkami: $\\sqrt{27} - \\sqrt{12} \\ne \\sqrt{15}$. Wyłącz czynnik: $3\\sqrt{3} - 2\\sqrt{3}$.',
    D: 'Pomnóż przez $\\sqrt{3}$ każdy pierwiastek: $\\sqrt{81} - \\sqrt{36} = 9 - 6 = 3$.',
  },
  'cke-2020-czerwiec-07': {
    A: '$3 \\cdot 3^{14} = 3^{15}$. Ta liczba jest równa $3^{15}$.',
    B: '$3^9 \\cdot 3^6 = 3^{15}$ (wykładniki dodajemy). Ta liczba jest równa $3^{15}$.',
    C: '$9 = 3^2$, więc $3^{17} : 3^2 = 3^{15}$. Ta liczba jest równa $3^{15}$.',
    D: '$(3^5)^3 = 3^{15}$ (wykładniki mnożymy). Szukamy liczby różnej od $3^{15}$: E.',
  },
  'cke-2020-czerwiec-08': {
    A: 'Średnia to $203$ cm. Wyżej skoczyli zawodnicy z wynikami $205$, $206$ i $208$ – trzech.',
    C: 'Wyniki $202$ cm są poniżej średniej $203$ cm. Powyżej są tylko $3$ wyniki.',
    D: 'Policz średnią: $1421 : 7 = 203$. Wyżej: $205$, $206$, $208$.',
  },
  'cke-2020-czerwiec-09': {
    A: 'Puste koło i pusty kwadrat leżą na siatce nad i pod tym samym kwadratem, więc na kostce są naprzeciwko siebie. Nie widać ich naraz.',
    B: 'Zamalowane koło i pusty trójkąt są w rzędzie co drugie, czyli na przeciwległych ścianach.',
    D: 'Puste koło i pusty kwadrat są na przeciwległych ścianach, więc nie mogą być widoczne razem.',
  },
  'cke-2020-czerwiec-10': {
    A: 'Najpierw mnożymy przez $2$ i dzielimy przez $h$: $x + y = \\frac{2P}{h}$. Potem $x = \\frac{2P}{h} - y$.',
    B: 'Dzielenie przez $2$ zamiast mnożenia. Z $P = \\frac{(x+y)h}{2}$ mamy $2P = (x + y)h$.',
    C: 'Przez $h$ trzeba podzielić całe $2P$, a nie mnożyć $y$ przez $h$: $x = \\frac{2P}{h} - y$.',
  },
  'cke-2020-czerwiec-11': {
    '1': 'Trójkąt z dwoma bokami po $4$ cm i kątem $60°$ między nimi ma też pozostałe kąty po $60°$. Jest równoboczny.',
    '2': 'Romb to dwa trójkąty równoboczne o boku $4$: $2 \\cdot \\frac{16\\sqrt{3}}{4} = 8\\sqrt{3}$ cm$^2$.',
  },
  'cke-2020-czerwiec-12': {
    B: 'Długości: $3, 8, 15, 24, 35, 48$. Długość $48$ ma szósta łamana (VI).',
    C: '$63$ ma łamana VII ($7 \\cdot 9$). Łamana VIII: $8 \\cdot 10 = 80$.',
  },
  'cke-2020-czerwiec-13': {
    B: 'Beta: płacimy $70\\%$ ceny. Alfa: $\\frac{2}{3} \\approx 66{,}7\\%$, czyli mniej.',
    C: 'Gamma: płacimy $75\\%$ ceny – najwięcej. Najtaniej jest w Alfie: $\\frac{2}{3}$ ceny.',
    D: 'Porównaj, ile płacimy: $\\frac{2}{3} \\approx 66{,}7\\%$, $70\\%$ i $75\\%$. Ceny są różne.',
  },
  'cke-2020-czerwiec-14': {
    A: '$10\\sqrt{3}$ to dwie wysokości. Obwód $ADC$: $5 + 10 + 5\\sqrt{3}$.',
    B: 'Obwód to suma trzech boków: $|AD| = 5$, $|AC| = 10$, $|CD| = 5\\sqrt{3}$.',
    C: 'Brakuje boku $AC = 10$ cm. Obwód: $5 + 10 + 5\\sqrt{3} = 15 + 5\\sqrt{3}$.',
  },
  'cke-2020-czerwiec-15': {
    B: 'Pole trójkąta to połowa iloczynu boku i wysokości: $\\frac{2x(k + 1)}{2} = x(k + 1)$.',
    C: 'Wysokość $KN$ jest opuszczona na bok $LM = 2x$, a nie na $KL$. Pole: $x(k + 1)$.',
    D: 'Bok $KL$ nie ma wysokości $k + 1$. Ta wysokość pasuje do boku $LM$: $\\frac{2x(k+1)}{2}$.',
  },
  // ===== lipiec 2020 =====
  'cke-2020-lipiec-01': {
    A: 'Każda gra kosztuje osobno. Gra rodzinna: $4 + 4 \\cdot 1 = 8$ zł, dwie logiczne: $2 \\cdot (6 + 4 \\cdot 2) = 28$ zł. Razem $36$ zł.',
    B: 'Za każdą z dwóch gier logicznych płacimy osobno: $2 \\cdot 14 = 28$ zł. Z grą rodzinną ($8$ zł): $36$ zł.',
    D: 'Pierwsze $3$ dni są w cenie podstawowej. Kolejnych dni jest $4$, nie $7$.',
    E: 'Cena „za pierwsze 3 dni” jest łączna, a nie za każdy dzień. Kolejne dni: $4$, nie $7$.',
  },
  'cke-2020-lipiec-02': {
    A: 'III: $0{,}26 \\cdot 400 = 104$, więcej niż $100$. Wszystkie trzy są większe od $100$.',
    B: 'II: $(4{,}6 + 5{,}5) \\cdot 10 = 10{,}1 \\cdot 10 = 101$, więcej niż $100$.',
    C: 'I: $75{,}5 \\cdot 2 = 151$, a $7 \\cdot 6{,}99 < 49$. Wynik ponad $102$, więc też większy od $100$.',
  },
  'cke-2020-lipiec-03': {
    A: '$40{,}50$ zł to obniżka o $10\\%$. Przy $15\\%$: $0{,}85 \\cdot 45 = 38{,}25$ zł.',
    B: 'Obniżka to $15\\%$ z $45$, czyli $6{,}75$ zł, a nie $5{,}25$ zł. Cena: $38{,}25$ zł.',
    D: 'Odjęte zostało $15$ zł zamiast $15\\%$. $15\\%$ z $45$ zł to $6{,}75$ zł.',
  },
  'cke-2020-lipiec-04': {
    B: '$-\\frac{1}{3} = -\\frac{2}{6}$ to sam koniec przedziału, a nie liczba między końcami.',
    C: '$-\\frac{5}{12}$ leży na lewo od $-\\frac{4}{12} = -\\frac{2}{6}$, czyli poza przedziałem.',
    D: '$-\\frac{1}{2} = -\\frac{3}{6}$ jest mniejsze od $-\\frac{2}{6}$, więc leży poza przedziałem.',
  },
  'cke-2020-lipiec-05': {
    '1': 'Do 10:30 piechur szedł $2{,}5$ h ($10$ km), a kolarz jechał $0{,}5$ h ($8$ km). $48 - 18 = 30$ km.',
    '2': 'O 10:00 zostaje $40$ km. Zbliżają się o $20$ km na godzinę, więc spotkanie po $2$ h, o 12:00.',
  },
  'cke-2020-lipiec-06': {
    B: '$44\\% + 72\\% = 116\\%$, czyli $16\\%$ uczniów policzono dwa razy. $16\\%$ to $4$ osoby, więc klasa liczy $25$ uczniów.',
    C: 'Uczniowie z siostrą i bratem są w obu grupach. Ich udział to $116\\% - 100\\% = 16\\%$, a to $4$ osoby: $25$ uczniów.',
    D: '$4$ uczniów to $16\\%$ klasy ($44\\% + 72\\% - 100\\%$). Cała klasa: $4 : 0{,}16 = 25$.',
  },
  'cke-2020-lipiec-07': {
    A: 'Z $s = \\frac{at^2}{2}$ mnożymy przez $2$ i dzielimy przez $t^2$: $a = \\frac{2s}{t^2}$.',
    B: 'Odwrócony ułamek. $2s = at^2$, więc $a = \\frac{2s}{t^2}$.',
    D: '$t^2$ trzeba przenieść dzieleniem, nie mnożeniem: $a = \\frac{2s}{t^2}$.',
  },
  'cke-2020-lipiec-08': {
    B: '$(-2)^4 = 16$, a $(-2)^3 = -8$. $16 : (-8) = -2$. Nieparzysta potęga liczby ujemnej jest ujemna.',
    C: 'Przy mnożeniu potęg o tej samej podstawie podstawa się nie zmienia: $(-2)^{2+3} = (-2)^5$.',
  },
  'cke-2020-lipiec-09': {
    B: '$14 = 6 + 8$, czyli pierwiastki liczone osobno. Najpierw dodaj: $\\sqrt{100} = 10$.',
    D: '$1\\frac{3}{4}$ to $1 + \\sqrt{\\frac{9}{16}}$. Najpierw dodaj: $\\frac{25}{16}$, a $\\sqrt{\\frac{25}{16}} = \\frac{5}{4}$.',
  },
  'cke-2020-lipiec-10': {
    A: 'Na tym diagramie tramwaj ma $30$ uczniów, a $30\\%$ z $180$ to $54$.',
    B: 'Autobus to $\\frac{1}{4}$ z $180 = 45$, a rower $\\frac{1}{5}$ z $180 = 36$. Na diagramie B są zamienione.',
    C: 'Tu procenty i ułamki potraktowano jak liczby uczniów. Policz: T $54$, A $45$, R $36$, S $45$.',
  },
  'cke-2020-lipiec-11': {
    A: 'Trasa A przechodzi przez dwie ściany (dwa kwadraty), a tak właśnie musi iść mrówka. Tę trasę mogła pokonać.',
    C: 'Trasa C prowadzi przez dwie sąsiednie ściany, tak jak na kostce. Szukamy trasy w obrębie jednej ściany: B.',
    D: 'Trasa D idzie krawędzią, a potem przez sąsiednią ścianę. To możliwe. Niemożliwa jest trasa B, cała na jednej ścianie.',
  },
  'cke-2020-lipiec-12': {
    A: 'Szereg zaczyna się i kończy chłopcem, więc chłopców jest o jednego więcej niż dziewcząt: $13$.',
    C: 'W 8b jest $11$ chłopców, a dziewcząt o jedną więcej (szereg zaczyna się i kończy dziewczyną): $12$. Razem $23$.',
  },
  'cke-2020-lipiec-13': {
    '1': 'Górny trójkąt ma przyprostokątne: wysokość i krótszą podstawę. Jest równoramienny, więc są równe.',
    '2': 'Dłuższa podstawa to przeciwprostokątna drugiego trójkąta równoramiennego o wysokości $h$ poprowadzonej do niej: $2h$.',
  },
  'cke-2020-lipiec-14': {
    A: '$\\sqrt{2}$ pojawia się w trójkącie o kątach $45°$. Tu: $a = 4$, przeciwprostokątna $8$, dłuższa przyprostokątna $4\\sqrt{3}$.',
    C: '$6$ cm to połowa z $12$. Krótsza przyprostokątna $a$ i przeciwprostokątna $2a$ dają $3a = 12$, więc $a = 4$.',
    D: '$8$ cm to przeciwprostokątna. Dłuższa przyprostokątna: $\\sqrt{64 - 16} = 4\\sqrt{3}$ cm.',
  },
  'cke-2020-lipiec-15': {
    '1': '$(x - 4) - (x - 7) = 3$. $AC$ jest dłuższy o $3$, nie o $4$.',
    '2': 'Z $3x - 8 = 31$ mamy $x = 13$. Boki $ACD$: $9$, $8$, $6$. Obwód $23$.',
  },
  // ===== marzec 2021 (test diagnostyczny) =====
  'cke-2021-marzec-01': {
    A: 'Informacja II nie wynika z danych: nie wiemy, ilu jest wszystkich ósmoklasistów. Wynikają I ($4\\%$ to $6$ osób, więc $150$) i III ($24\\% + 16\\% = 40\\%$).',
    C: 'II nie wynika z artykułu, a I wynika: „nie wiem” to $4\\%$, czyli $6$ uczniów, więc wszystkich jest $150$.',
    D: 'Z artykułu nie wiadomo, czy ankietę wypełnili wszyscy ósmoklasiści. Informacja II nie wynika z danych.',
  },
  'cke-2021-marzec-02': {
    '1': 'Piłek jest $186 \\cdot 6 = 1116$. Końcówka $16$ dzieli się przez $4$, więc cała liczba też.',
    '2': 'Suma cyfr $1116$ to $9$, więc liczba dzieli się przez $9$: $1116 : 9 = 124$.',
  },
  'cke-2021-marzec-03': {
    A: 'Przy tym samym mianowniku większy jest ułamek z większym licznikiem: $\\frac{25}{9} > \\frac{23}{9}$.',
    B: '$\\frac{5}{4} + \\frac{5}{2} = \\frac{5}{4} + \\frac{10}{4} = \\frac{15}{4} = 3{,}75$. To mniej niż $4$.',
    C: '$\\frac{13}{17} \\cdot 3 = \\frac{39}{17}$. Liczby są równe, więc nierówność „większe” jest fałszywa.',
  },
  'cke-2021-marzec-04': {
    B: 'III też jest całkowite: $2\\frac{1}{4} = 2{,}25$, więc $7{,}25 - 2{,}25 = 5$.',
    C: 'I też jest całkowite: $6 \\cdot \\frac{5}{3} = \\frac{30}{3} = 10$.',
    D: 'II też jest całkowite: $6 : 1{,}2 = 60 : 12 = 5$.',
  },
  'cke-2021-marzec-05': {
    A: 'O 18:20 kończy się pierwsza część. Potem jest jeszcze $10$ minut przerwy: druga część zaczyna się o 18:30.',
    B: 'Zajęcia trwały $80$ min, w tym $10$ min przerwy. Część to $35$ min: 17:45 + 35 min = 18:20, plus przerwa = 18:30.',
    D: '$80$ minut minus $10$ minut przerwy to $70$ minut, czyli po $35$ na część. Druga zaczyna się o 18:30.',
  },
  'cke-2021-marzec-06': {
    '1': 'Cofnij obniżki: $2400 + 150 = 2550$ zł, a to $85\\%$ ceny. Cena: $2550 : 0{,}85 = 3000$ zł.',
    '2': '$85\\%$ zostało po pierwszej obniżce. Po drugiej: $\\frac{2400}{3000} = 80\\%$.',
  },
  'cke-2021-marzec-07': {
    A: '$6^8 = 2^8 \\cdot 3^8$. Dzielimy tylko dwójki: $2^{8-4}$. Trójki zostają w potędze $8$.',
    B: '$6^8 : 2^4$ to nie $(6 : 2)^{8-4}$. Rozłóż $6^8 = 2^8 \\cdot 3^8$ i podziel przez $2^4$.',
    C: 'Przy dzieleniu odejmujemy wykładniki: $2^{8-4} = 2^4$, a nie $2^2$.',
  },
  'cke-2021-marzec-08': {
    A: 'Najpierw dodaj: $1 + \\frac{25}{144} = \\frac{169}{144}$. Pierwiastek: $\\frac{13}{12} = 1\\frac{1}{12}$. Nie wolno pierwiastkować składników osobno.',
    D: '$3 + \\frac{3}{8} = \\frac{27}{8}$, a $\\sqrt[3]{27} = 3$ i $\\sqrt[3]{8} = 2$. Wynik: $\\frac{3}{2} = 1\\frac{1}{2}$.',
  },
  'cke-2021-marzec-09': {
    B: 'Porównaj: przed $\\frac{80}{120} = \\frac{2}{3}$, po $\\frac{100}{160} = \\frac{5}{8}$. Prawdopodobieństwo się zmieniło.',
    '1': 'Prawdopodobieństwo zależy od stosunku wygrywających do wszystkich, a nie od różnicy liczby losów.',
    '2': 'Dołożenie po równo nie zachowuje szansy, gdy na początku losów wygrywających było więcej niż przegrywających.',
  },
  'cke-2021-marzec-10': {
    '1': 'Dwunastokąt: $\\frac{12 \\cdot 9}{2} = 54$, czworokąt: $\\frac{4 \\cdot 1}{2} = 2$. To $27$ razy więcej, a nie $3$.',
    '2': 'Ośmiokąt: $\\frac{8 \\cdot 5}{2} = 20$, sześciokąt: $\\frac{6 \\cdot 3}{2} = 9$. Różnica to $11$.',
  },
  'cke-2021-marzec-11': {
    '1': '$R$ ma tę samą podstawę co $P$, a wysokość dwa odstępy linii zamiast jednego. Pole: $2 \\cdot 4 = 8$.',
    '2': 'Trójkąt $S$ ma tę samą podstawę i wysokość co $R$, więc jego pole to połowa: $4$.',
  },
  'cke-2021-marzec-12': {
    B: 'Jedna część to $180° : 12 = 15°$. Kąty: $30°$, $45°$, $105°$. Żaden nie ma $90°$, a $105°$ jest rozwarty.',
    C: 'Największy kąt: $7 \\cdot 15° = 105°$. To kąt rozwarty, więc trójkąt nie jest ostrokątny.',
    D: 'Wszystkie trzy kąty są różne ($30°$, $45°$, $105°$), więc trójkąt nie ma dwóch równych boków.',
  },
  'cke-2021-marzec-13': {
    '1': 'Pole $EFCD$: $11 \\cdot 2 = 22$, czyli $\\frac{2}{7}$ całości. Całość: $22 : 2 \\cdot 7 = 77$ cm$^2$.',
    '2': '$7$ cm to cały bok $AD$ ($77 : 11$). Odcinek $AE$ jest krótszy o $ED = 2$ cm: $5$ cm.',
  },
  'cke-2021-marzec-14': {
    A: '$120$ to połowa pola. Pole rombu: iloczyn przekątnych podzielony przez $2$: $\\frac{30 \\cdot 16}{2} = 240$.',
    C: '$255 = 17 \\cdot 15$: bok razy połowa przekątnej. Policz drugą przekątną z Pitagorasa: $16$ cm, pole $240$.',
    D: '$480 = 30 \\cdot 16$, bez dzielenia przez $2$. Pole rombu to połowa iloczynu przekątnych.',
  },
  'cke-2021-marzec-15': {
    A: '$35$ to liczba małych sześcianów, czyli objętość. Pole powierzchni prostopadłościanu $1 \\times 5 \\times 7$: $94$.',
    B: '$47 = 5 + 7 + 35$ to pola trzech różnych ścian. Każda ściana występuje dwa razy: $2 \\cdot 47 = 94$.',
    D: '$142$ to pole prostopadłościanu $1 \\times 1 \\times 35$, ale on ma kwadratowe ściany $1 \\times 1$. Pasuje $1 \\times 5 \\times 7$.',
  },
  // ===== czerwiec 2021 =====
  'cke-2021-czerwiec-01': {
    A: 'To zdanie jest prawdziwe: pies to $100\\% - 5\\% - 20\\% - 25\\% - 5\\% = 45\\%$. Szukamy zdania fałszywego.',
    B: 'To zdanie jest prawdziwe: $20\\% : 5\\% = 4$. Fałszywe jest C: kot to $25\\%$ z $80$, czyli $20$ uczniów.',
    D: 'To zdanie jest prawdziwe: $20\\%$ to $16$ uczniów, więc wszystkich jest $16 \\cdot 5 = 80$.',
  },
  'cke-2021-czerwiec-02': {
    A: 'Policz każdą liczbę: $p = 6{,}75$, $r = 2$, $s = 6$. Najmniejsza jest $r$.',
    C: '$s = 18 : 3 = 6$, a $r = 36 : 18 = 2$. Kolejność: $r$, $s$, $p$.',
    D: '$p = 243 : 36 = 6{,}75$, a $s = 6$, więc $s < p$. Kolejność: $r$, $s$, $p$.',
  },
  'cke-2021-czerwiec-03': {
    A: 'Sprawdź sumy cyfr: $3321$ (9), $1764$ (18), $6114$ (12), $1452$ (12). To cztery liczby podzielne przez $3$.',
    C: 'Przez $4$ dzielą się liczby z końcówką podzielną przez $4$: $64$, $36$, $52$. To trzy liczby.',
  },
  'cke-2021-czerwiec-04': {
    A: '$-16{,}55 + 6{,}05 = -10{,}5$. To wyrażenie jest równe $-10\\frac{1}{2}$.',
    B: '$-5\\frac{3}{4} = -5{,}75$, a $-5{,}75 - 4{,}75 = -10{,}5$. To wyrażenie pasuje.',
    D: 'Dzielenie przez $\\frac{1}{7}$ to mnożenie przez $7$: $-1{,}5 \\cdot 7 = -10{,}5$. Pasuje.',
  },
  'cke-2021-czerwiec-05': {
    A: '$\\frac{27^6}{3^6} = 9^6$, a nie $3^2$. Wykładnik $6$ zostaje: $9^6 = 3^{12}$.',
    C: '$25^8 = 5^{16}$. Przy dzieleniu odejmujemy wykładniki: $16 - 4 = 12$, a nie $8 - 4$.',
  },
  'cke-2021-czerwiec-06': {
    A: 'To zdanie jest prawdziwe: $a = 4$, $b = 5$, $c = 2$, $d = 2{,}5$. Kwadrat liczby ujemnej jest dodatni.',
    B: 'To zdanie jest prawdziwe: $b = 5 > c = 2$. Fałszywe jest E: $c = 2 < d = 2{,}5$.',
    C: 'To zdanie jest prawdziwe: $c = \\frac{1}{2} \\cdot 4 = 2$, a $a = 4$.',
    D: 'To zdanie jest prawdziwe: $d = \\frac{5}{2}$, a $b = 5$. Uwaga: $\\sqrt{9 + 16} = 5$, a nie $3 + 4$.',
  },
  'cke-2021-czerwiec-07': {
    '1': 'Od każdej liczby odejmujemy $6$, czyli od sumy razem $12$: $46 - 12 = 34$. Zdanie jest prawdziwe.',
    '2': 'Zwiększenie o połowę to mnożenie przez $1{,}5$. Suma też rośnie $1{,}5$ raza: $1{,}5 \\cdot 46 = 69$.',
  },
  'cke-2021-czerwiec-08': {
    B: 'Porównaj cenę $1$ dag: w promocji I $9{,}60 : 24 = 0{,}40$ zł, w promocji II $7{,}68 : 20 = 0{,}384$ zł. II jest tańsza.',
    '1': 'To prawda, ale większa masa nie mówi, która promocja jest tańsza. Trzeba porównać cenę za dag.',
    '3': 'Liczba czekolad nie rozstrzyga. Policz koszt: $5 \\cdot 9{,}60 = 48$ zł kontra $6 \\cdot 7{,}68 = 46{,}08$ zł.',
  },
  'cke-2021-czerwiec-09': {
    B: '$b + c = -1 - a$. Dla $a = -3$ wychodzi $-1 + 3 = 2$. Gdy $a < -1$, suma $b + c$ jest dodatnia.',
    D: '$b \\cdot c = 1 : a$, a $a > 0$. Iloraz dwóch liczb dodatnich jest dodatni.',
  },
  'cke-2021-czerwiec-10': {
    A: '$13$ wychodzi przy $x = 2$ albo przy dodaniu samych wyrażeń bez rozwiązania. Ramiona są równe: $3x + 1 = 2x + 4$, więc $x = 3$.',
    B: 'Najpierw $x$ z równości ramion: $3x + 1 = 2x + 4$, czyli $x = 3$. Boki: $10$, $10$, $7$.',
    D: '$30$ to trzy boki po $10$. Podstawa ma inną długość: $2 \\cdot 3 + 1 = 7$. Obwód: $27$.',
  },
  'cke-2021-czerwiec-11': {
    A: '$\\frac{1}{4}$ to szansa przed wyjęciem $12$ białych. Teraz jest $18$ czarnych na $60$ piłeczek: $\\frac{3}{10}$.',
    B: 'Czarnych jest $18$, a zostało $60$ piłeczek, nie $54$. $\\frac{18}{60} = \\frac{3}{10}$.',
    D: 'Liczymy czarne do wszystkich, a nie do białych: $\\frac{18}{60} = \\frac{3}{10}$.',
  },
  'cke-2021-czerwiec-12': {
    '1': 'Boki prostokąta: $18 : 3 = 6$ cm i $\\sqrt{64} = 8$ cm. Pole $48$ cm$^2$, czyli o $16$ mniej niż $64$.',
    '2': 'Obwód prostokąta $2 \\cdot (6 + 8) = 28$ cm, a trójkąta $18$ cm. Różnica: $10$ cm.',
  },
  'cke-2021-czerwiec-13': {
    A: 'Dodaj obwody: $16 + 30 = 46$. To obwód $ABC$ ($34$) plus dwa razy $DE$. $2|DE| = 12$, więc $|DE| = 6$.',
    C: 'Odcinek $DE$ należy do obu figur, więc w sumie obwodów jest liczony dwa razy: $46 - 34 = 12 = 2|DE|$.',
    D: '$12$ cm to podwójny odcinek $DE$. Po podzieleniu przez $2$: $6$ cm.',
  },
  'cke-2021-czerwiec-14': {
    B: 'Ostrosłup ma $6$ krawędzi podstawy i $6$ bocznych: $6a + 6 \\cdot 4a = 30a = 450$, więc $a = 15$.',
    C: 'Liczba krawędzi: $12$, a nie $9$. Równanie: $6a + 24a = 450$, czyli $a = 15$.',
    D: '$60$ to krawędź boczna ($4 \\cdot 15$). Pytanie dotyczy krawędzi podstawy: $15$.',
  },
  'cke-2021-czerwiec-15': {
    '1': 'Największa ściana boczna leży przy najdłuższym boku podstawy, czyli $5$: $5 \\cdot 7 = 35$.',
    '2': 'Podstawa to trójkąt prostokątny $3$–$4$–$5$. Pole trójkąta to połowa iloczynu: $\\frac{3 \\cdot 4}{2} = 6$.',
  },
  // ===== maj 2021 =====
  'cke-2021-maj-01': {
    '1': 'Złotych jest $3 + 4 + 3 + 2 = 12$, a wszystkich $43$. Jedna trzecia z $43$ to ponad $14$, więc $12$ to mniej niż jedna trzecia.',
    '2': 'Złote medale z czterech igrzysk: $12$. Średnio: $12 : 4 = 3$. Zdanie jest prawdziwe.',
  },
  'cke-2021-maj-02': {
    A: '$x = -32{,}5$, a $y = -27$. Wśród liczb ujemnych większa jest ta bliżej zera, czyli $y$.',
    C: '$t = -12 : 0{,}3 = -40$, a nie $-4$. Dzielenie przez $0{,}3$ zwiększa liczbę. Największe jest $y = -27$.',
    D: '$u \\approx -48$ ma największą wartość bezwzględną, więc jest najmniejsze, a nie największe.',
  },
  'cke-2021-maj-03': {
    A: 'Sprowadź do mianownika $35$: $\\frac{15}{35} + \\frac{21}{35} = \\frac{36}{35}$, czyli więcej niż $1$.',
    D: '$\\frac{3}{7}$ jest mniejsze od $\\frac{3}{5}$ (ten sam licznik, większy mianownik), więc różnica jest ujemna.',
  },
  'cke-2021-maj-04': {
    B: 'Do potęgi trzeba podnieść też szóstkę: $(6 \\cdot 10^7)^3 = 6^3 \\cdot 10^{21}$.',
    C: '$(10^7)^3$ to $10^{7 \\cdot 3} = 10^{21}$. Przy potędze potęgi wykładniki mnożymy, a nie dodajemy.',
    D: 'Dwa błędy: szóstka też idzie do sześcianu, a $(10^7)^3 = 10^{21}$ (wykładniki mnożymy).',
  },
  'cke-2021-maj-05': {
    B: 'Wśród pięciu kolejnych liczb zawsze jest wielokrotność $5$ i liczba parzysta, więc iloczyn dzieli się przez $10$.',
    '1': 'To prawda, że może nie być liczby podzielnej przez $10$ (np. $1, 2, 3, 4, 5$), ale iloczyn i tak się dzieli: $2 \\cdot 5 = 10$.',
    '2': 'Liczba parzysta daje tylko podzielność przez $2$. Do $10$ potrzebna jest jeszcze piątka.',
  },
  'cke-2021-maj-06': {
    B: 'W tabeli: $18\\%$ podstawy, a potem odejmujemy $556{,}02$ zł. Kwotę $556{,}02$ odejmujemy od podatku, a nie od podstawy.',
    C: '$32\\%$ liczymy tylko od nadwyżki ponad $85\\,528$ zł, czyli od $97\\,300 - 85\\,528$.',
  },
  'cke-2021-maj-07': {
    B: '$\\sqrt{10}$ jest trochę większy od $3$ (bo $3^2 = 9$), więc $5 - \\sqrt{10}$ to około $1{,}8$, więcej niż $1$.',
    C: 'Wynik jest dodatni: $5$ jest większe od $\\sqrt{10}$, bo $5^2 = 25 > 10$.',
    D: 'Wynik jest dodatni: $5 > \\sqrt{10}$, bo $5^2 = 25$, a pod pierwiastkiem jest tylko $10$.',
  },
  'cke-2021-maj-08': {
    A: '$2n$ jest zawsze parzyste, a po dodaniu $1$ wychodzi liczba nieparzysta.',
    D: 'Wymnóż: $b = 2n^2 + 2n$. Wtedy $c - b = 1$, niezależnie od $n$.',
  },
  'cke-2021-maj-09': {
    B: 'Najmniejsza jest $a = 2n + 1 = 9$, więc $n = 4$. Wstaw do wzoru: $c = 2 \\cdot 16 + 8 + 1 = 41$.',
    C: '$145$ wychodzi dla $n = 8$. Z $2n + 1 = 9$ jest $2n = 8$, więc $n = 4$, a nie $8$.',
    D: '$181$ wychodzi dla $n = 9$. Liczba $9$ to $a$, nie $n$. Z $2n + 1 = 9$ mamy $n = 4$ i $c = 41$.',
  },
  'cke-2021-maj-10': {
    A: 'Średnia $6$ zł z czterech cen oznacza, że razem wydała $4 \\cdot 6 = 24$ zł. Blok: $24 - 15 = 9$ zł.',
    B: '$5$ zł to cena jednego zeszytu ($15 : 3$). Pytanie dotyczy bloku: $24 - 15 = 9$ zł.',
    C: 'Najpierw suma wszystkich cen: $4 \\cdot 6 = 24$ zł. Blok to $24 - 15 = 9$ zł.',
  },
  'cke-2021-maj-11': {
    A: '$120$ to losy, które zostały po wyciągnięciu $30$. Wygrywających jest $150 : 6 = 25$.',
    D: 'Wyciągnięto $30$ losów, więc zostało $150 - 30 = 120$, a nie $125$. Wygrywających nadal jest $25$.',
  },
  'cke-2021-maj-12': {
    A: 'Kąt przyległy do $138°$ ma $42°$. W trójkącie z kątem prostym przy $D$: $\\alpha = 90° - 42° = 48°$.',
    B: '$42°$ to kąt przy przecięciu wysokości, a nie przy $A$. Trzeci kąt trójkąta: $180° - 90° - 42° = 48°$.',
    C: 'Kąt $\\alpha$ wynika z rachunku: $180° - 138° = 42°$, a potem $90° - 42° = 48°$.',
  },
  'cke-2021-maj-13': {
    A: 'Na $50$ cm jest koniec listewki, a nie linia cięcia. Wspólne linie to $10$, $20$, $30$, $40$ cm.',
    C: 'Linie pokrywają się co $10$ cm (NWW liczb $5$ i $2$): $10$, $20$, $30$, $40$ – to $4$ linie.',
    D: 'Wspólne miejsca to wielokrotności $10$ mniejsze od $50$: jest ich $4$.',
  },
  'cke-2021-maj-14': {
    A: '$1{,}8$ m$^3$ to cała pojemność skrzyni. Piasek zajmuje $\\frac{3}{4}$: $1{,}35$ m$^3$.',
    B: '$0{,}45$ m$^3$ to pusta część skrzyni ($\\frac{1}{4}$). Piasek to $\\frac{3}{4}$ z $1{,}8$, czyli $1{,}35$ m$^3$.',
    D: 'Pojemność to $1{,}5 \\cdot 1{,}2 \\cdot 1 = 1{,}8$ m$^3$. Piasku jest mniej niż pojemność: $\\frac{3}{4} \\cdot 1{,}8 = 1{,}35$.',
  },
  'cke-2021-maj-15': {
    A: 'Każda ściana ma $80 : 5 = 16$ cm$^2$. Po sklejeniu znikają tylko dwie podstawy: $160 - 32 = 128$ cm$^2$.',
    C: 'Sklejone są obie podstawy, nie jedna. Znikają $2$ ściany po $16$ cm$^2$: $160 - 32 = 128$.',
    D: '$160$ to suma pól dwóch osobnych klocków. Podstawy po sklejeniu są w środku: $8 \\cdot 16 = 128$ cm$^2$.',
  },
  // ===== maj 2022 =====
  'cke-2022-maj-01': {
    '1': '$4$ uczniów to $5\\%$, czyli $\\frac{1}{20}$ wszystkich. Wszystkich jest $20 \\cdot 4 = 80$.',
    '2': 'Fantasy: $40\\%$ z $80 = 32$, przyrodnicze: $15\\%$ z $80 = 12$. Różnica to $20$ uczniów.',
  },
  'cke-2022-maj-02': {
    B: '$-\\frac{22}{5}$ wychodzi, gdy $3^2$ policzone jako $6$. Potęga to mnożenie: $3^2 = 9$.',
    C: '$\\frac{7}{5}$ wychodzi przy $\\frac{16 - 9}{5}$: dziewiątki też trzeba zapisać w piątych, $9 = \\frac{45}{5}$.',
    D: 'Odejmowanie, nie dodawanie: $\\frac{16}{5} - \\frac{45}{5} = -\\frac{29}{5}$.',
  },
  'cke-2022-maj-03': {
    A: 'Najmniejsza liczba to $105$, nie $114$. Cyfra dziesiątek może być zerem.',
    C: 'Najmniejsza liczba trzycyfrowa z sumą cyfr $6$ to $105$, a nie $006$. Największa to $600$.',
    D: 'Największa liczba to $600$ (cała szóstka w setkach), a nie $222$ czy $321$.',
  },
  'cke-2022-maj-04': {
    B: '$323 + 160 = 483$, a $4 + 8 + 3 = 15$ dzieli się przez $3$. Liczba jest podzielna.',
    '1': 'Ostatnia cyfra nie mówi nic o dzieleniu przez $3$. Liczy się suma wszystkich cyfr.',
    '2': 'Składniki mogą się nie dzielić przez $3$, a suma tak (np. $1 + 2 = 3$). Sprawdzamy sumę cyfr wyniku.',
  },
  'cke-2022-maj-05': {
    B: '$y = 10^{45} \\cdot 10^{60} = 10^{105}$, więcej niż $10^{100}$. Mniejsze jest $x = 10^{99}$.',
    C: '$z = 10^{50} \\cdot 10^{60} = 10^{110}$, więcej niż $10^{100}$.',
    D: '$y$ i $z$ mają wykładniki większe od $100$. Tylko $x = 10^{99}$ jest mniejsze.',
  },
  'cke-2022-maj-06': {
    B: '$150$ wychodzi po odjęciu $90$ od $240$. To proporcja: $3$ bluzki $S$ to $2$ bluzki $L$, więc $240$ bluzek $S$ to $160$ bluzek $L$.',
    D: 'Na $2$ bluzki $L$ idzie tyle materiału, co na $3$ bluzki $S$ ($90 : 60 = 3 : 2$).',
  },
  'cke-2022-maj-07': {
    A: 'Dla $-3$: $(-3)^4 = 81$, wartość $13$. Parzysta potęga liczby ujemnej jest dodatnia.',
    B: 'Dla $-1$: $(-1)^4 = 1$, wartość $-\\frac{1}{3}$. Dla $0$ wychodzi mniej: $-\\frac{1}{2}$.',
    D: 'Dla $1$: $1^4 = 1$, wartość $-\\frac{1}{3}$. Dla $0$ jest mniej: $-\\frac{1}{2}$.',
    E: 'Dla $3$ wartość to $13$, największa ze wszystkich.',
  },
  'cke-2022-maj-08': {
    A: '$3^2 = 9$ i $4^2 = 16$, więc $\\sqrt{60}$ jest dużo większy od $4$. $\\sqrt{60}$ to nie $60 : 2$ ani $60 : 15$.',
    B: '$5^2 = 25$, a $60$ jest dużo większe. Szukaj kwadratów blisko $60$: $49$ i $64$.',
    D: '$8^2 = 64$, a to więcej niż $60$. Zatem $\\sqrt{60} < 8$.',
  },
  'cke-2022-maj-09': {
    A: '$10$ to odległość od $P$ do $R$. Jedna część to $10 : 5 = 2$, a $S$ jest $3$ części za $R$: $13$.',
    B: 'Od $R$ do $S$ są $3$ części po $2$, czyli $7 + 6 = 13$.',
    D: 'Policz części: od $P$ do $R$ jest ich $5$, więc jedna to $2$. $S = 7 + 3 \\cdot 2 = 13$.',
  },
  'cke-2022-maj-10': {
    A: 'Plik Lidki ma $2{,}5 \\cdot 13 = 32{,}5$ MB. Różnica: $32{,}5 - 13 = 19{,}5$ MB.',
    C: '$2{,}5$ razy więcej to nie o $25$ MB więcej. Policz rozmiar pliku Lidki i odejmij $13$.',
    D: '$32{,}5$ MB to cały plik Lidki. Pytanie: o ile większy? $32{,}5 - 13 = 19{,}5$.',
  },
  'cke-2022-maj-11': {
    A: 'W czerwcu zużył połowę tego, co zostało, a nie połowę wszystkiego. I to zużycie trzeba odjąć, nie dodać.',
    B: 'Czerwcowe zużycie trzeba odjąć od tego, co zostało po maju, a nie dodać.',
    C: 'W czerwcu zużył połowę reszty $\\left(x - \\frac{1}{3}x\\right)$, a nie połowę całego $x$.',
  },
  'cke-2022-maj-12': {
    A: '$7$ zł to cena jednego biletu każdego rodzaju ($4 + 3$). Ania kupiła po dwa: $14$ zł.',
    C: 'Bilet $75$-minutowy kosztuje $24 : 6 = 4$ zł, a $20$-minutowy $12 : 4 = 3$ zł. $2 \\cdot 4 + 2 \\cdot 3 = 14$.',
    D: 'Policz cenę jednego biletu: $4$ zł i $3$ zł. Za $2 + 2$ bilety: $14$ zł.',
  },
  'cke-2022-maj-13': {
    A: 'Kąt $DAB$ wyznacza trójkąt równoramienny $ABD$: $\\frac{180° - 50°}{2} = 65°$. Do tego $15°$ z trójkąta $ADC$.',
    B: 'Kąt $CAD$ to $180° - 130° - 35° = 15°$, a kąt $DAB$ to $65°$. Razem $80°$.',
    C: 'Nic nie wskazuje na kąt prosty. Policz: $15° + 65° = 80°$.',
  },
  'cke-2022-maj-14': {
    A: 'Sprawdź: przy $10$ dołożonych kulek jest ich $24$, a $\\frac{8}{24} = \\frac{1}{3}$, nie $\\frac{1}{4}$.',
    B: 'Sprawdź: $14 + 16 = 30$, a $\\frac{8}{30}$ to nie $\\frac{1}{4}$. Wszystkich ma być $4 \\cdot 8 = 32$.',
    D: '$24$ to liczba kulek, które nie są niebieskie, po dołożeniu. Było już $6$ zielonych, więc dołożono $18$.',
  },
  'cke-2022-maj-15': {
    '1': 'Trzy trójkąty po $\\frac{3 \\cdot 4}{2} = 6$ cm$^2$ dają razem $18$ cm$^2$.',
    '2': 'Ukośny bok $LM$ ma $5$ cm (Pitagoras). Obwód: $3 + 5 + 6 + 4 = 18$ cm.',
  },
  // ===== czerwiec 2022 =====
  'cke-2022-czerwiec-01': {
    '1': 'Wszystkich osób jest $28$, zimę wybrało $7$. $\\frac{7}{28} = 25\\%$, czyli więcej niż $24\\%$.',
    '2': 'Lato: $12$ osób z $28$. $\\frac{12}{28}$ skracamy przez $4$: $\\frac{3}{7}$.',
  },
  'cke-2022-czerwiec-02': {
    B: 'Sprawdź: przy $45$ latach mamy córka ma $15$, razem $60$, ale $45$ to tylko $3$ razy więcej niż $15$. Ma być $4$ razy.',
    C: 'Córka ma teraz $12$ lat ($60 : 5$). Za $8$ lat: $20$ lat.',
  },
  'cke-2022-czerwiec-03': {
    B: '$-\\frac{7}{6}$ i $-\\frac{1}{6}$ wychodzą przy dodaniu i odjęciu $\\frac{1}{3}$. Ale $0{,}5 = \\frac{3}{6}$, więc $x = -\\frac{8}{6}$, $y = -\\frac{2}{6}$.',
    C: '$y = -\\frac{5}{6} + \\frac{3}{6} = -\\frac{2}{6} = -\\frac{1}{3}$, a nie $-\\frac{1}{2}$.',
    D: '$x = -\\frac{5}{6} - \\frac{3}{6} = -\\frac{8}{6} = -\\frac{4}{3}$. $0{,}5$ to $\\frac{3}{6}$, nie $\\frac{2}{6}$.',
  },
  'cke-2022-czerwiec-04': {
    A: 'Sprawdź znak: po wymnożeniu $-2x + 2 - 6 + 3x = x - 4$. Zero wychodzi dla $x = 4$.',
    B: '$-3(2 - x) = -6 + 3x$, plus przy $3x$. Wtedy $x - 4 = 0$ i $x = 4$.',
    C: 'Minus przed nawiasem zmienia znaki obu wyrazów: $-2(x - 1) = -2x + 2$, $-3(2 - x) = -6 + 3x$.',
    E: 'Sprawdź: dla $x = 8$: $-2 \\cdot 7 - 3 \\cdot (-6) = -14 + 18 = 4$, a nie $0$.',
  },
  'cke-2022-czerwiec-05': {
    '1': 'Czekanie $50$ min to $5$ odstępów, więc odstęp to $10$ min. Przejazd z Iławy to $6$ odstępów: $60$ min.',
    '2': '$20$ odstępów po $10$ min to $200$ min, czyli $3$ h $20$ min. $14{:}50 + 3{:}20 = 18{:}10$.',
  },
  'cke-2022-czerwiec-06': {
    A: '$k = 9 + \\sqrt{3}$, a $\\sqrt{3} < 2$, więc $k < 11$. Ono też jest mniejsze od $11$.',
    B: '$h = 8 + \\sqrt{17}$, a $\\sqrt{17} > 4$, więc $h > 12$. A $g = \\sqrt{120} < \\sqrt{121} = 11$.',
    D: '$\\sqrt{17}$ jest większy od $4$, więc $h > 12$. Zamiast $h$ mniejsze od $11$ jest $k$.',
  },
  'cke-2022-czerwiec-07': {
    '1': '$404 = 21 \\cdot 19 + 5$, a $5$ jest mniejsze od $19$. To właśnie reszta z dzielenia przez $19$.',
    '2': '$404 - 5 = 21 \\cdot 19$, więc ta liczba dzieli się przez $21$ (i przez $19$).',
  },
  'cke-2022-czerwiec-08': {
    A: 'Sprawdź wszystkie: $18, 27, 36$ mają sumę cyfr $9$, a $39$ ma $12$. To $4$ liczby.',
    C: 'Suma cyfr ma być większa od $7$. $15$ i $24$ mają sumę $6$, a $30$ i $33$ jeszcze mniej.',
    D: 'Liczby z sumą cyfr $6$ (np. $15$, $24$, $33$) nie spełniają warunku. Zostają $18, 27, 36, 39$.',
  },
  'cke-2022-czerwiec-09': {
    A: '$1800$ zł to $1500$ zł plus $20\\%$ z $1500$. Ale $20\\%$ obniżki liczy się od ceny przed obniżką: $1500 : 0{,}8 = 1875$.',
    C: 'Sprawdź: $2000$ zł po obniżce o $20\\%$ to $1600$ zł, nie $1500$ zł.',
    D: 'Sprawdź: $2175 \\cdot 0{,}8 = 1740$ zł. Cena przed obniżką to $1500 : 0{,}8 = 1875$ zł.',
  },
  'cke-2022-czerwiec-10': {
    A: 'Wykładników nie mnożymy. Zamień $9^6$ na $3^{12}$ i dodaj wykładniki: $3^{17}$.',
    B: '$27^{11}$ to $3^{33}$. Poprawnie: $9^6 = 3^{12}$, więc $3^5 \\cdot 3^{12} = 3^{17}$.',
    D: '$9^6$ to nie $3^8$. $9 = 3^2$, więc $9^6 = 3^{12}$, a razem $3^{17}$.',
  },
  'cke-2022-czerwiec-11': {
    B: 'Najpierw przenosimy $P_b$, potem dzielimy przez $2$ całą różnicę: $\\frac{P_c - P_b}{2}$.',
    C: 'Przez $2$ dzielimy całą lewą stronę $P_c - P_b$, nie tylko $P_b$.',
    D: 'Zabrakło dzielenia przez $2$: we wzorze jest $2P_p$, więc $P_c - P_b = 2P_p$.',
  },
  'cke-2022-czerwiec-12': {
    A: 'Ściany $T_1$ i $T_2$ stykają się wspólną krawędzią boczną. Ramiona mają $5$ cm i $6$ cm, więc nie pasują do siebie.',
    '1': 'To, że podstawy trójkątów pasują do boków prostokąta, nie wystarcza. Liczą się też krawędzie boczne, a te się różnią.',
    '2': 'Różne podstawy to nie problem: prostokąt ma boki $3$ cm i $8$ cm. Przeszkodą są różne ramiona trójkątów.',
  },
  'cke-2022-czerwiec-13': {
    A: '$3\\sqrt{3}$ to wysokość trójkąta równobocznego o boku $6$. Dłuższa przekątna to dwie takie wysokości: $6\\sqrt{3}$.',
    B: '$6$ cm to krótsza przekątna (bok trójkąta równobocznego). Pytanie dotyczy dłuższej.',
    D: '$12$ cm to dwa boki. Dłuższa przekątna jest krótsza od sumy dwóch boków: $6\\sqrt{3} \\approx 10{,}4$ cm.',
  },
  'cke-2022-czerwiec-14': {
    A: 'Z rysunku $x = 9$ i $y = 3$, a $9 - 3 = 6$. To równanie jest poprawne, a szukamy niepoprawnego.',
    B: '$9 + 3 = 12$, więc to równanie jest poprawne. Szukamy tego, które nie pasuje.',
    C: '$9 \\cdot 3 = 27$, więc to równanie jest poprawne. Niepoprawne jest $y : x = 3$, bo $3 : 9 = \\frac{1}{3}$.',
  },
  'cke-2022-czerwiec-15': {
    B: 'Najpierw potęga, potem mnożenie: $2 \\cdot (-3)^2 = 18$, a $2 - 18 = -16$.',
    C: 'Połowę bierzemy z obu wyrazów: $\\frac{1}{2} \\cdot 2a^2 = a^2$, więc $1 - a^2$.',
  },
  // ===== maj 2023 =====
  'cke-2023-maj-01': {
    '1': '$40$ gofrów to $5$ porcji po $8$. Jajek: $5 \\cdot 2 = 10$.',
    '2': '$72 : 8 = 9$ porcji. Mleko: $9 \\cdot 1\\frac{1}{3} = 9 + 9 \\cdot \\frac{1}{3} = 9 + 3 = 12$ szklanek.',
  },
  'cke-2023-maj-02': {
    A: 'Sześcian to potęga trzecia: $4^3 = 4 \\cdot 4 \\cdot 4 = 64$, nie $4 \\cdot 6$. Mianownik też jest zły: $45$ nie dzieli się przez $25$.',
    B: 'Sześcian liczby $4$ to $4^3 = 64$, a nie $24$.',
    C: '$45$ nie dzieli się przez $25$. Najmniejsza liczba podzielna przez $15$ i przez $25$ to $75$.',
  },
  'cke-2023-maj-03': {
    A: '$G = 2x^2 + 2$ jest zawsze dodatnie, bo $x^2 \\geq 0$. Dla $x = \\pm 1$ daje $4$.',
    B: 'Dla $x = 1$: $H = 2 + 2 = 4$. $H$ zeruje się tylko dla $x = -1$.',
    D: 'Dla $x = -1$: $K = 2 - (-2) = 4$. $K$ zeruje się tylko dla $x = 1$.',
  },
  'cke-2023-maj-04': {
    A: 'Grzbiet książki ma $21 : 6 = 3{,}5$ cm, a $28 : 3{,}5 = 8$, nie $7$.',
    C: 'Na półce II liczy się grubość książki: $21 : 6 = 3{,}5$ cm. Mieści się $28 : 3{,}5 = 8$ książek.',
    D: 'Policz grubość: $6$ książek ma razem $21$ cm, więc jedna $3{,}5$ cm. $28 : 3{,}5 = 8$.',
  },
  'cke-2023-maj-05': {
    B: '$\\sqrt{81 - 49} = \\sqrt{32}$, ale w zadaniu jest różnica pierwiastków: $9 - 7 = 2$.',
    C: '$13 = \\sqrt{144 + 25} = \\sqrt{169}$. W zadaniu jest suma pierwiastków: $12 + 5 = 17$.',
  },
  'cke-2023-maj-06': {
    A: '$20$ to $40\\%$ z $50$. Ale $50$ to różnica, która stanowi $40\\%$ liczby jabłoni: jabłoni jest $50 : 0{,}4 = 125$.',
    B: '$30$ wychodzi z $50 - 20$. Różnica $50$ drzew to $40\\%$ liczby jabłoni, więc jabłoni jest $125$.',
    C: '$70$ to $50 \\cdot 1{,}4$. Różnica $50$ to $0{,}4$ liczby jabłoni: $50 : 0{,}4 = 125$.',
  },
  'cke-2023-maj-07': {
    A: 'Przy jednakowym wykładniku dzielimy podstawy: $10 : 5 = 2$, więc $2^8$.',
    C: 'Najpierw zamień $25^3 = 5^6$. Wtedy $2^6 \\cdot 5^6 = 10^6$. Podstaw i wykładników nie mnoży się razem.',
  },
  'cke-2023-maj-08': {
    B: 'Przy $x$ najpierw dodajemy $7$, potem mnożymy cały wynik. Potrzebny nawias: $4(x + 7)$.',
    C: 'Przy $y$ najpierw mnożymy, potem dodajemy $3$. Nawias zmieniłby kolejność: $5y + 3$.',
    D: 'Obie kolejności są odwrócone: $x$ najpierw $+7$ (nawias), $y$ najpierw $\\cdot 5$ (bez nawiasu).',
  },
  'cke-2023-maj-09': {
    A: 'Graniastosłup nie ma wierzchołka na górze, tylko drugą podstawę. Podstawa ma $15$ wierzchołków, więc razem $30$.',
    C: '$32 = 2 \\cdot 16$, ale jeden z $16$ wierzchołków ostrosłupa to wierzchołek na górze. Podstawa ma ich $15$.',
    D: '$45$ to liczba krawędzi graniastosłupa o podstawie $15$-kąta. Pytanie dotyczy wierzchołków: $30$.',
  },
  'cke-2023-maj-10': {
    B: '$8 \\cdot 4000 = 32\\,000$ cm. W metrze jest $100$ cm: $320$ m.',
    C: '$32\\,000$ cm to $320$ m, nie $3200$ m. Dzielimy przez $100$.',
    D: 'Pomnóż $8$ cm przez $4000$: $32\\,000$ cm, czyli $320$ m.',
  },
  'cke-2023-maj-11': {
    '1': 'Kul jest $30$, białych $18$: $\\frac{18}{30} = \\frac{3}{5}$.',
    '2': '$\\frac{12}{30} = \\frac{2}{5} = 0{,}4$, a $\\frac{1}{3} \\approx 0{,}33$. Szansa na czarną jest większa od $\\frac{1}{3}$.',
  },
  'cke-2023-maj-12': {
    A: '$64$ wychodzi, gdy bok $CD$ policzony jako $20$ cm (dwa razy $EF$). Z Pitagorasa $|FC| = 8$, więc $|CD| = 16$.',
    C: '$E$ i $F$ to środki boków, więc boki prostokąta to $2 \\cdot 6 = 12$ i $2 \\cdot 8 = 16$. Obwód: $2 \\cdot 28 = 56$.',
    D: '$28 = 2 \\cdot (6 + 8)$: to połówki boków. Boki prostokąta to $12$ i $16$, obwód $56$.',
  },
  'cke-2023-maj-13': {
    '1': 'Ukośne odcinki idą po przekątnych kratek ($45°$). Odcinek $1$ idzie w górę, $7$ w dół, razem tworzą kąt prosty.',
    '2': 'Wzór powtarza się co $4$: odcinki $1, 5, 9, \\ldots, 33$ wyglądają tak samo, więc są równoległe.',
  },
  'cke-2023-maj-14': {
    A: 'Równe pola to za mało. Bok kwadratu $K$ ma $7$ cm, a z boków $3$ cm i $5$ cm nie da się ułożyć $7$ cm.',
    '1': 'Obwody figur nie mówią, czy da się je ułożyć w kwadrat. Decyduje to, czy z boków figur da się złożyć bok $7$ cm.',
    '2': 'Pola się zgadzają ($49$ cm$^2$), ale to nie wystarcza. Bok $7$ cm nie powstanie z boków $3$ cm i $5$ cm.',
  },
  'cke-2023-maj-15': {
    '1': '$60°$ ma kąt w trójkącie równobocznym $ACD$. W trójkącie $ABC$ kąt przy $C$ to $131° - 60° = 71°$, tyle samo przy $B$.',
    '2': 'Kąt $DAB$ to $60° + 38° = 98°$: $60°$ z trójkąta równobocznego i $38°$ z $ABC$ ($180° - 2 \\cdot 71°$).',
  },
  // ===== czerwiec 2023 =====
  'cke-2023-czerwiec-01': {
    '1': 'Dodaj tylko ciemne słupki (sprzedaż): $45 + 85 + 60 = 190$.',
    '2': 'W poniedziałek sprzedano $45$ z $60$ butelek: $\\frac{45}{60} = \\frac{3}{4}$.',
  },
  'cke-2023-czerwiec-02': {
    A: 'Zostało $\\frac{2}{3} - \\frac{1}{2} = \\frac{1}{6}$ m, a $\\frac{1}{6}$ z $100$ cm to ponad $16$ cm.',
    B: '$\\frac{1}{6}$ m to $100 : 6 \\approx 16{,}7$ cm, czyli więcej niż $16$ cm.',
    C: '$100 : 6$ nie daje równo $16$: $6 \\cdot 16 = 96$, zostają jeszcze $4$ cm do podzielenia. Wynik to $16\\frac{2}{3}$ cm.',
  },
  'cke-2023-czerwiec-03': {
    A: 'Najpierw zamień tony na kilogramy: $6$ t $= 6000$ kg. $6000 : 3 = 2000$.',
    B: 'Jedna tona to $1000$ kg, nie $100$ kg. $6000 : 3 = 2000$.',
    D: 'Jedna tona to $1000$ kg: $6$ t to $6000$ kg, a $6000 : 3 = 2000$.',
  },
  'cke-2023-czerwiec-04': {
    A: '$1{,}35$ to $0{,}7 + 0{,}65$, czyli zgubiony minus. Najmniejsza liczba to $-0{,}65$: $0{,}7 + (-0{,}65) = 0{,}05$.',
    D: '$1{,}106$ to suma $0{,}65 + 0{,}456$. Obie liczby są ujemne, więc odległość to różnica: $0{,}65 - 0{,}456 = 0{,}194$.',
  },
  'cke-2023-czerwiec-05': {
    '1': 'Przy potędze potęgi wykładniki się mnoży: $(4^4)^3 = 4^{4 \\cdot 3} = 4^{12}$. Dodaje się je przy mnożeniu potęg.',
    '2': 'Rozłóż $10^3 = 2^3 \\cdot 5^3$. Wtedy $5^3 \\cdot 10^3 = 5^6 \\cdot 2^3$, więc wartości są równe.',
  },
  'cke-2023-czerwiec-06': {
    B: '$\\frac{1}{3}k - 3$ to część, którą odlał Marcin, minus $3$. W naczyniu zostaje $k$ minus wszystko, co odlano.',
    C: 'Marcin odlał $\\frac{1}{3}$ z $k$ litrów, czyli $\\frac{1}{3}k$, a nie $\\frac{1}{3}$ litra.',
    D: 'Minus przed nawiasem: oba odlania trzeba odjąć. W nawiasie musi być $+3$, czyli $k - \\left(\\frac{1}{3}k + 3\\right)$.',
  },
  'cke-2023-czerwiec-07': {
    A: '$120$ zł to kwota, której organizator nie zwrócił ($15\\%$). Zwrot to $85\\%$: $680$ zł.',
    B: '$70\\%$ dotyczy drugiego tygodnia. Trzeci dzień zajęć to pierwszy tydzień: $85\\%$, czyli $680$ zł.',
    D: '$95\\%$ dotyczy rezygnacji przed kursem. Student zrezygnował już w trakcie, w pierwszym tygodniu: $85\\%$.',
  },
  'cke-2023-czerwiec-08': {
    A: '$3$ minuty to $180$ s, a nie $60$ s. $180 : 10 = 18$.',
    C: '$30$ wychodzi z dzielenia $3$ minut, ale $3$ minuty to $180$ sekund: $180 : 10 = 18$ porcji po $a$ kroków.',
    D: '$180$ to liczba sekund. Ewa robi $a$ kroków co $10$ s, więc porcji jest $180 : 10 = 18$.',
  },
  'cke-2023-czerwiec-09': {
    B: 'Policz od $11$ do $17$ włącznie: $11, 12, 13, 14, 15, 16, 17$ to $7$ liczb.',
    C: '$\\sqrt[3]{10}$ jest większy od $2$ ($2^3 = 8$), więc $k = 2$ nie pasuje. Zostają $3, 4, 5$.',
  },
  'cke-2023-czerwiec-10': {
    B: '$\\frac{1}{25}$ wychodzi przy $100$ liczbach. Liczb dwucyfrowych jest $90$ (od $10$ do $99$).',
    C: 'Podzielne przez $20$ są tylko $20, 40, 60, 80$. To $4$ liczby z $90$.',
    D: 'Liczb dwucyfrowych jest $90$, nie $99$. Od $10$ do $99$: $99 - 10 + 1 = 90$.',
  },
  'cke-2023-czerwiec-11': {
    A: '$12$ minut to $\\frac{1}{5}$ godziny, więc w godzinę samochód przejedzie $5 \\cdot 18 = 90$ km.',
    B: 'Sprawdź: przy $60$ km/h przez $12$ minut samochód przejechałby $12$ km, a nie $18$ km.',
    D: 'Sprawdź: przy $120$ km/h przez $12$ minut samochód przejechałby $24$ km.',
  },
  'cke-2023-czerwiec-12': {
    '1': 'Dwa boki każdego trójkąta to ramiona trapezów, a trapezy są identyczne i równoramienne. Te boki są równe.',
    '2': 'Kąt trójkąta przy rogu prostokąta to $90° - 30° = 60°$. Trójkąt równoramienny z kątem $60°$ przy podstawie jest równoboczny.',
  },
  'cke-2023-czerwiec-13': {
    '1': '$DE \\perp DC$, bo $DC \\parallel AB$. W $ECFD$ boki $DE$ i $CF$ są równoległe, a $DC$ jest do nich prostopadły, więc jest wysokością.',
    '2': 'Oba pola to $|DC| \\cdot |DE|$: w $ABCD$ podstawą jest $DC$, a wysokością $DE$, w $ECFD$ odwrotnie.',
  },
  'cke-2023-czerwiec-14': {
    A: '$2$ to liczba części, nie centymetry. Jedna część to $33 : 11 = 3$ cm, więc bok ma $6$ cm.',
    B: '$3$ cm to jedna część. Najkrótszy bok to $2$ części: $6$ cm.',
    D: '$11$ to liczba wszystkich części ($2 + 4 + 5$). Najkrótszy bok to $2$ części po $3$ cm.',
  },
  'cke-2023-czerwiec-15': {
    A: 'Pole boczne to obwód podstawy razy wysokość: $(3 + 4 + 5) \\cdot 1 = 12$, a pole podstawy $6$.',
    D: '$30$ wychodzi, gdy podstawa policzona jako $3 \\cdot 4 = 12$ bez dzielenia przez $2$. Pole trójkąta to $\\frac{3 \\cdot 4}{2} = 6$.',
  },
  // ===== maj 2024 =====
  'cke-2024-maj-01': {
    '1': 'Odczytaj słupki: $25 + 30 + 40 + 35 = 130$ min. $130$ min to $2$ h i $10$ min, bo godzina ma $60$ min.',
    '2': 'Różnica $50 - 30 = 20$ min. Procent liczymy względem piątku: $\\frac{20}{50} = 40\\%$.',
  },
  'cke-2024-maj-02': {
    A: 'Zapisz granice jako czwarte części: $3 = \\frac{12}{4}$, $5 = \\frac{20}{4}$. Liczniki od $13$ do $19$ to $7$ liczb.',
    C: 'Liczniki $12$ i $20$ nie pasują: $\\frac{12}{4} = 3$ i $\\frac{20}{4} = 5$, a ułamek ma być większy od $3$ i mniejszy od $5$.',
    D: 'Doliczone zostały oba końce. $\\frac{12}{4}$ to dokładnie $3$, a $\\frac{20}{4}$ to dokładnie $5$. Zostaje $7$ ułamków.',
  },
  'cke-2024-maj-03': {
    '1': 'Suma trzech liczb to $3 \\cdot 16 = 48$. Stąd $k = 48 - 26 = 22$.',
    '2': 'Policz: $(48 + 11 + 17) : 5 = 76 : 5 = 15{,}2$. To mniej niż $16$.',
  },
  'cke-2024-maj-04': {
    B: '$\\frac{4}{3}$ jest większe od $\\frac{4}{5}$, więc po dodaniu $-\\frac{4}{3}$ wynik jest ujemny: $-\\frac{8}{15}$.',
    D: '$x = -\\frac{16}{15}$, $y = -\\frac{8}{15}$. Z dwóch liczb ujemnych mniejsza jest ta dalej od zera: $x$.',
  },
  'cke-2024-maj-05': {
    B: 'Policz po kolei: kąt $A = 180° - 135° = 45°$, kąt $CEB$ też $45°$ (bo $EC \\parallel AD$), a w trójkącie $EBC$: $180° - 45° - 80° = 55°$.',
    C: '$45°$ to kąt $CEB$ (albo kąt $A$). Kąt $\\alpha$ leży przy $C$: $180° - 45° - 80° = 55°$.',
    D: 'W trójkącie $EBC$ kąt przy $E$ ma $45°$ (tyle co kąt $A$). Zatem $\\alpha = 180° - 45° - 80° = 55°$.',
  },
  'cke-2024-maj-06': {
    A: 'Równanie II jest złe: z $5x = \\frac{y}{w}$ mnożymy przez $w$ i dostajemy $y = 5xw$, a nie $\\frac{5x}{w}$.',
    B: 'Równanie II jest złe ($y = 5xw$), a równanie I jest dobre: dzielimy obie strony przez $5$.',
    D: 'Równanie II jest złe: $w$ trzeba przenieść mnożeniem, więc $y = 5x \\cdot w$.',
  },
  'cke-2024-maj-07': {
    '1': '$9^5 = (3^2)^5 = 3^{10}$. Razy $3$ daje $3^{11}$, więc zdanie jest prawdziwe.',
    '2': 'Licznik: $2^{8+7} = 2^{15}$. Dzielenie: $2^{15-10} = 2^5$. Prawda.',
  },
  'cke-2024-maj-08': {
    A: '$\\frac{1}{3}$ to $\\frac{10}{30}$: wzięta liczba czerwonych sprzed losowania. Zostało $8$ czerwonych.',
    B: '$\\frac{5}{16} = \\frac{10}{32}$ to szansa przy pierwszym losowaniu. Po wyjęciu dwóch czerwonych zostało $8$ czerwonych z $30$.',
    D: '$\\frac{1}{4} = \\frac{8}{32}$: liczba czerwonych dobra, ale wszystkich balonów jest już $30$, nie $32$.',
  },
  'cke-2024-maj-09': {
    A: 'Minus przed nawiasem zmienia znak także przy $5$: $-3 \\cdot (-5) = +15$, a $4x - 6x = -2x$.',
    B: '$-3 \\cdot (-5) = +15$, a nie $+5$. Mnożymy przez $3$ każdy wyraz w nawiasie.',
    C: '$4x - 6x = -2x$, a $-3 \\cdot (-5) = +15$. Znaki obu wyrazów się zmieniają.',
  },
  'cke-2024-maj-10': {
    A: 'Opóźnienie odejmujemy od godziny przyjazdu, a nie dodajemy: planowy przyjazd to $17{:}27$, wyjazd $14{:}33$.',
    B: 'Sprawdź: $14{:}41 + 2$ h $54$ min $= 17{:}35$. Pociąg przyjechał o $17{:}31$ z opóźnieniem $4$ min, więc plan to $17{:}27$.',
    C: 'Sprawdź: $14{:}31 + 2$ h $54$ min $= 17{:}25$, a planowy przyjazd to $17{:}31 - 4$ min $= 17{:}27$.',
  },
  'cke-2024-maj-11': {
    '1': 'Z wykresu $10$ litrów to $100$ m$^2$, więc $18$ litrów to $180$ m$^2$. Prawda.',
    '2': '$125$ m$^2$ wymaga $12{,}5$ litra. $12$ litrów wystarczy tylko na $120$ m$^2$.',
  },
  'cke-2024-maj-12': {
    B: '$P_3$ ma ujemną pierwszą współrzędną. Po dodaniu $4$ do $-1$ wychodzi $3$, dodatnia.',
    C: '$P_4 = (2, 2)$. A nowy punkt to $(-1 + 4, -2 + 3) = (3, 1)$.',
    D: 'Zwiększenie $x$ przesuwa w prawo, nie w lewo. $(3, 1)$ to $P_2$.',
  },
  'cke-2024-maj-13': {
    A: 'Duży kwadrat ma bok $3$ razy dłuższy niż mały, a lewe kwadraty mają po $\\frac{b}{2}$. Stąd $a = \\frac{5}{4}b$.',
    C: 'Sprawdź boki: mały kwadrat $\\frac{b}{4}$, duży $\\frac{3b}{4}$, lewy $\\frac{b}{2}$. Szerokość $a = \\frac{b}{2} + \\frac{3b}{4} = \\frac{5b}{4}$.',
    D: 'Szerokość to lewy kwadrat plus duży: $\\frac{b}{2} + \\frac{3b}{4} = \\frac{5}{4}b$, więc $5 : 4$.',
  },
  'cke-2024-maj-14': {
    '1': 'Trójkąt równoramienny prostokątny ma równe przyprostokątne: $\\frac{x^2}{2} = 200$, więc $x = 20$.',
    '2': 'Przyprostokątne $ABC$: $20 - 7 = 13$ i $20 - 12 = 8$. Pole: $\\frac{13 \\cdot 8}{2} = 52$.',
  },
  'cke-2024-maj-15': {
    A: 'Ostrosłup czworokątny ma $4$ ściany boczne, nie $3$: $4 \\cdot \\frac{2}{9}P = \\frac{8}{9}P$.',
    D: 'Podstawa to $P - \\frac{8}{9}P = \\frac{1}{9}P$, a ściana boczna $\\frac{2}{9}P$. Podstawa jest dwa razy mniejsza.',
  },
  // ===== czerwiec 2024 =====
  'cke-2024-czerwiec-01': {
    A: 'W Szklarskiej Porębie było $-8°$C: to jedyna para różniąca się o $6°$ to $-8°$ i $-2°$, a Karpacz był cieplejszy.',
    B: 'Z dwóch pozostałych temperatur ($-5°$ i $-3°$) w Zakopanem była wyższa, bo w Wiśle było zimniej. Zakopane: $-3°$C.',
    C: 'Karpacz był o $6°$ cieplejszy od Szklarskiej Poręby. Taką różnicę mają tylko $-2°$ i $-8°$, więc w Karpaczu było $-2°$C.',
  },
  'cke-2024-czerwiec-02': {
    A: 'Sprawdź: $-9{,}25 + (-4) = -13{,}25$. Dodanie liczby ujemnej przesuwa w lewo na osi.',
    C: 'Sprawdź: $1{,}25 + (-4) = -2{,}75$, a nie $-5{,}25$.',
    D: 'Sprawdź: $9{,}25 + (-4) = 5{,}25$, liczba dodatnia. Potrzebne jest $-5{,}25$.',
  },
  'cke-2024-czerwiec-03': {
    '1': 'Ułamek mniejszy od $1$ mnożony przez siebie robi się coraz mniejszy: $\\frac{1}{5} > \\frac{1}{25} > \\frac{1}{125}$. Wyższa potęga daje mniejszą liczbę.',
    '2': 'Policz obie strony: $4 \\cdot \\frac{1}{4} = 1$ oraz $(-8) \\cdot (-\\frac{1}{8}) = 1$. Minus razy minus daje plus.',
  },
  'cke-2024-czerwiec-04': {
    A: 'Niebieskich jest najwięcej: o $2$ więcej niż czerwonych, a czerwonych jest $3$ razy więcej niż zielonych.',
    C: 'Niebieskich jest o $2$ więcej niż czerwonych, więc $3x + 2$, a nie $3x - 2$.',
  },
  'cke-2024-czerwiec-05': {
    A: 'Odczytaj liczby z kratek: od $1$ do $3$ są $2$ kratki, więc kratka to $1$. Wtedy $k = -5$, $p = 7$ i $k + p = 2$.',
    B: '$k = -5$, $m = -1$, $t = 5$, więc $k + m + t = -1$.',
    C: '$k = -5$ i $t = 5$, więc $k + t = 0$.',
  },
  'cke-2024-czerwiec-06': {
    A: 'Suma cyfr $2 + 7 + 7 + 3 + 3 = 22$ nie dzieli się przez $3$, więc liczba też się nie dzieli.',
    '1': 'Ostatnia cyfra nic nie mówi o dzieleniu przez $3$ (np. $13$ się nie dzieli). Decyduje suma cyfr.',
    '3': 'Dwie ostatnie cyfry działają przy dzieleniu przez $4$, nie przez $3$. Przy $3$ liczy się suma wszystkich cyfr.',
  },
  'cke-2024-czerwiec-07': {
    '1': 'Dodaj oba warunki: $2\\alpha + \\beta + \\gamma = 250°$. Skoro $\\alpha + \\beta + \\gamma = 180°$, to $\\alpha = 70°$.',
    '2': 'Kąty to $70°$, $60°$ i $50°$. Różnica największego i najmniejszego: $70° - 50° = 20°$.',
  },
  'cke-2024-czerwiec-08': {
    B: '$48$ g to masa rodzynek. Pytanie dotyczy różnicy: $80 - 48 = 32$ g.',
    D: '$25\\%$ to stosunek orzechów do płatków ($80 : 320$). Mieszanka waży razem $400$ g, a $80 : 400 = 20\\%$.',
  },
  'cke-2024-czerwiec-09': {
    '1': 'Średnia to suma podzielona przez liczbę meczów: $84 : 6 = 14$.',
    '2': 'Po $7$ meczach suma to $84 + 21 = 105$, a $105 : 7 = 15$.',
  },
  'cke-2024-czerwiec-10': {
    B: 'Sprawdź: $3\\frac{1}{2} \\cdot 3\\frac{1}{2} = 12\\frac{1}{4}$. Zamień $6\\frac{1}{4}$ na $\\frac{25}{4}$: pierwiastek to $\\frac{5}{2}$.',
    D: 'Sprawdź: $0{,}8^3 = 0{,}512$. Natomiast $0{,}4^3 = 0{,}064$.',
  },
  'cke-2024-czerwiec-11': {
    A: '$H$ leży na osi $y$, więc ma pierwszą współrzędną $0$. Punkt $(2, 0)$ leży na osi $x$: to $E$.',
    C: 'Pierwsza współrzędna to ruch w prawo, druga w górę. $(1, 4)$ to $G$, $(2, 0)$ to $E$.',
    D: '$F$ leży $1$ kratkę nad osią $x$. Punkt $(1, 4)$ jest wysoko, to $G$.',
  },
  'cke-2024-czerwiec-12': {
    A: '$8{,}4 \\cdot 5000 = 42\\,000$ cm. Przy zamianie na metry dzielimy przez $100$: $420$ m.',
    B: 'Za mało zer: $42\\,000$ cm to $420$ m, nie $42$ m.',
    D: '$4200$ m wyszłoby po podzieleniu cm przez $10$. W metrze jest $100$ cm: $42\\,000 : 100 = 420$ m.',
  },
  'cke-2024-czerwiec-13': {
    B: 'Pasek ma wymiary $a \\times 6a$, a jego obwód $14a = 28$, więc $a = 2$. Bok kwadratu to $12$, obwód $48$.',
    C: 'Sprawdź: przy obwodzie $96$ bok kwadratu to $24$, a pasek $4 \\times 24$ ma obwód $56$, nie $28$.',
    D: '$144$ to pole kwadratu o boku $12$. Pytanie dotyczy obwodu: $4 \\cdot 12 = 48$.',
  },
  'cke-2024-czerwiec-14': {
    A: '$14$ arów zajmują jabłonie. Śliwy rosną na reszcie: $70 - 14 = 56$ arów.',
    B: '$\\frac{1}{5}$ liczymy z pozostałych $70$ arów, nie z całej działki.',
    D: '$70$ arów to cała część bez warzyw. Trzeba jeszcze odjąć jabłonie: $70 - 14 = 56$.',
  },
  'cke-2024-czerwiec-15': {
    B: 'Sprawdź: $30$ sześcianów to $360$ krawędzi, a $90$ ostrosłupów to $540$, razem $900$, a nie $720$.',
    C: 'Ostrosłup trójkątny ma $6$ krawędzi, a sześcian $12$. Równanie: $12x + 6 \\cdot 3x = 720$, więc $x = 24$.',
    D: 'Sprawdź liczbę krawędzi: sześcian $12$, ostrosłup trójkątny $6$ (nie $4$ ani $8$). $30x = 720$, więc $x = 24$.',
  },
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
  // ===== grudzień 2017 =====
  'cke-2017-grudzien-01': {
    B: '$32\\%$ to poziomy niższe niż Asia (I–III). Pytanie dotyczy wyższych: V i VI, czyli $40\\%$.',
    C: '$28\\%$ to poziom IV – ten, na którym skończyła Asia. Wyżej są V i VI: $40\\%$.',
    D: '$8\\%$ to tylko poziom VI. Wyżej niż Asia jest też poziom V ($32\\%$): razem $40\\%$.',
  },
  'cke-2017-grudzien-02': {
    B: 'Przecinki przesuwamy o tyle samo miejsc w dzielnej i dzielniku: $4{,}5 \\to 450$ i $0{,}75 \\to 75$.',
    C: 'W czynnikach są razem trzy miejsca po przecinku ($1{,}25$ – dwa, $0{,}4$ – jedno), więc dzielimy przez $1000$.',
  },
  'cke-2017-grudzien-03': {
    '1': 'Najkrótszy przejazd: $5{:}53$–$8{:}10$, czyli $2$ h $17$ min, za $49$ zł.',
    '2': 'Autobus jedzie $4$ h $55$ min, pociągi krócej niż $4$ h (najdłuższy $3$ h $48$ min).',
  },
  'cke-2017-grudzien-04': {
    A: 'Sprawdź: prostokąt $8 \\times 2$ ma obwód $20$ cm, a ma mieć $26$ cm.',
    B: 'Sprawdź: prostokąt $8 \\times 4$ ma obwód $24$ cm, a ma mieć $26$ cm.',
    D: '$8$ cm to bok kwadratu. Prostokąt $8 \\times 8$ miałby obwód $32$ cm, nie $26$ cm.',
  },
  'cke-2017-grudzien-05': {
    '1': 'Pierwszy wiersz: $6 + 1 + 8 = 15$, więc każdy iloczyn to $5^{15}$, także na przekątnej.',
    '2': 'Środkowa kolumna: wykładniki $1 + 5 + x = 15$, więc $x = 9$.',
  },
  'cke-2017-grudzien-06': {
    A: '$1{,}5$ to różnica w m/s. Trzeba zamienić na km/h: $1{,}5 \\cdot 3{,}6 = 5{,}4$.',
    C: '$9$ km/h to prędkość Oli. Pytanie dotyczy różnicy: $14{,}4 - 9 = 5{,}4$ km/h.',
    D: '$14{,}4$ km/h to prędkość Jacka. Różnica: $14{,}4 - 9 = 5{,}4$ km/h.',
  },
  'cke-2017-grudzien-07': {
    '1': 'Wyniki $2, 3, 4, 5, 6$ są różne i dają razem $20$ oczek.',
    '2': 'Najwięcej w $16$ rzutach to $16 \\cdot 6 = 96$ oczek, mniej niż $100$.',
  },
  'cke-2017-grudzien-08': {
    A: 'Podstaw do wzoru: $5 + \\frac{1}{2} \\cdot 6 - 1 = 7$. Nie zapominaj o połowie $B$.',
    B: 'Połowa z $6$ to $3$, więc $P = 5 + 3 - 1 = 7$.',
    D: 'We wzorze odejmujemy $1$: $5 + 3 - 1 = 7$.',
  },
  'cke-2017-grudzien-09': {
    A: 'Przy $B = 7$ połowa $B$ to $3{,}5$, a pole byłoby niecałkowite. Pole $15$ wymaga parzystego $B$.',
    C: 'Gdy $B = 2W$: $P = W + W - 1 = 2W - 1$ – liczba nieparzysta.',
  },
  'cke-2017-grudzien-10': {
    T: 'Wycięcie przy narożniku nie zmienia pola: trzy zabrane kwadraty zastępują trzy takie same we wnęce.',
    A: 'Wielkość wyciętego sześcianu nie ma znaczenia – pole zawsze zostaje takie jak kostki.',
    C: 'Większa wnęka, ale też więcej zabranej powierzchni zewnętrznej. Te pola się równoważą.',
  },
  'cke-2017-grudzien-11': {
    A: '$|AE| = 2 \\cdot |DE| = 6$ cm, a $|AC| = 8$ cm. Różnica to $2$ cm.',
    B: 'Policz z trójkątów o kątach $30°$, $60°$, $90°$: $|AC| = 8$ cm, $|AE| = 6$ cm, więc $|EC| = 2$ cm.',
    D: '$4$ cm to $|BC|$. Szukamy $|EC| = |AC| - |AE| = 8 - 6 = 2$ cm.',
    E: '$3\\sqrt{3}$ cm to $|AD|$. Szukamy $|EC| = 8 - 6 = 2$ cm.',
  },
  'cke-2017-grudzien-12': {
    A: 'Nowa wartość to $500\\%$ starej, ale wzrost to tylko nadwyżka ponad $100\\%$: $400\\%$.',
    C: '$80\\%$ wyszłoby z dzielenia $224 : 280$. Wzrost odnosimy do ceny zakupu: $224 : 56 = 4 = 400\\%$.',
    D: '$20\\%$ to $56 : 280$ – stara wartość jako część nowej. Wzrost względem zakupu to $400\\%$.',
  },
  'cke-2017-grudzien-13': {
    '1': 'Trójkąt $DOC$ jest równoramienny z kątem $140°$, więc kąty przy podstawie mają po $20°$.',
    '2': 'W trójkącie prostokątnym $ACD$: $90° - 20° = 70°$.',
  },
  'cke-2017-grudzien-14': {
    A: '$\\sqrt{125} > 11$, bo $11^2 = 121$. Zatem $a > 10$.',
    D: '$4\\sqrt{6} = \\sqrt{96} < 10$, więc $b$ jest ujemna.',
  },
  'cke-2017-grudzien-15': {
    A: 'Punkt $(8, 7)$ to $A + S$. Środek leży w połowie drogi, więc $B = (2 \\cdot 3 - 5, 2 \\cdot 2 - 5) = (1, -1)$.',
    B: 'Od $A$ do $S$ współrzędne maleją, więc od $S$ do $B$ też maleją: $B = (1, -1)$.',
    C: 'Sprawdź $x$: $(5 + (-1)) : 2 = 2$, a powinno być $3$.',
  },
  'cke-2017-grudzien-16': {
    '1': 'Oprócz $5$ środków białych ścian jedną białą ścianę mają też $4$ środki krawędzi czerwonej ściany. Razem $9$.',
    '2': 'Trzy białe ściany mają tylko $4$ narożniki po stronie przeciwnej do czerwonej ściany.',
  },
  // ===== grudzień 2018 =====
  'cke-2018-grudzien-01': {
    A: 'Paczka 1 ma wymiar $66$ cm, a limit to $64$ cm. Mieszczą się tylko paczki 2 i 4.',
    B: 'Paczka 3 waży $26$ kg, ponad limit $25$ kg.',
    C: 'Paczka 3 waży $26$ kg, ponad limit. Paczka 2 ma dokładnie $25$ kg – to jeszcze dozwolone.',
    E: 'Paczka 2 też się mieści: $38 \\le 38$, $38 \\le 41$, $59 \\le 64$, a $25$ kg to nie „więcej niż $25$ kg”.',
  },
  'cke-2018-grudzien-02': {
    A: '$167$ mg jest w $100$ g. Cały jogurt ma $150$ g, czyli półtora raza więcej: około $250$ mg.',
    C: 'Najpierw ujednolić jednostki: $4{,}6$ g $= 4600$ mg. $4600 : 0{,}25 = 18\\,400$.',
  },
  'cke-2018-grudzien-03': {
    '1': '$1{,}2 \\cdot 180 = 216$ i $1{,}8 \\cdot 120 = 216$ – wyniki są równe.',
    '2': '$0{,}2 \\cdot 36 = 7{,}2$ i $0{,}4 \\cdot 18 = 7{,}2$ – wyniki są równe.',
  },
  'cke-2018-grudzien-04': {
    A: '$72$ nie dzieli się przez $90$. $x = 12$, $y = 90$, NWW $= 180$.',
    B: '$108$ nie dzieli się przez $90$. Szukamy najmniejszej liczby podzielnej przez $12$ i $90$: $180$.',
    D: '$216$ nie dzieli się przez $90$ (ani przez $5$). NWW$(12, 90) = 180$.',
  },
  'cke-2018-grudzien-05': {
    '1': 'Dywan ma $150 \\times 90$ cm, czyli $2{,}5 \\times 1{,}5 = 3{,}75$ kafla – mniej niż $4$.',
    '2': 'Dywan zajmuje $2{,}5$ kafla na szerokość ($150$ cm) i $1{,}5$ kafla na wysokość ($90$ cm), nie $120$ cm.',
  },
  'cke-2018-grudzien-06': {
    A: 'Trzeba ujednolicić jednostki. Roślina: $1$ cm/s, człowiek: $200$ cm/s – $200$ razy.',
    B: 'Sprawdź jednostki: $2$ m/s $= 200$ cm/s, a $60$ cm/min $= 1$ cm/s. To $200$ razy.',
    D: '$60$ cm na minutę to $1$ cm na sekundę, nie $0{,}1$. Stosunek: $200 : 1 = 200$.',
  },
  'cke-2018-grudzien-07': {
    A: '$x = 3500$, a $y = 3000$. Liczby nie są równe.',
    '1': 'To prawda, ale nie wyjaśnia wyniku: mniejsza liczba może dać większe zaokrąglenie, jak tutaj.',
    '2': 'Wspólna cyfra tysięcy nie decyduje: różne rzędy zaokrąglenia dały $3500$ i $3000$.',
  },
  'cke-2018-grudzien-08': {
    A: 'Dwójkę dodajemy do $-4$, a nie do $3\\sqrt{2}$: $3\\sqrt{2} - 2$.',
    C: 'Mnożymy tylko współczynnik przed pierwiastkiem: $2 \\cdot 3\\sqrt{2} = 6\\sqrt{2}$, a nie $6\\sqrt{4}$.',
  },
  'cke-2018-grudzien-09': {
    A: 'Średnia $10$ przy czworgu dzieci daje sumę $40$. Córki mają $24$, syn $16$.',
    B: 'Sprawdź: $(24 + 11) : 4 = 8{,}75$, nie $10$.',
    C: 'Sprawdź: $(24 + 12) : 4 = 9$, nie $10$.',
  },
  'cke-2018-grudzien-10': {
    '1': 'Liczby większe od $3$ na bączku I to $4$ i $5$: $\\frac{2}{5}$, a to mniej niż $\\frac{1}{2}$.',
    '2': 'Na bączku I nieparzyste to $3$ z $5$ pól ($\\frac{3}{5}$), na bączku II – $3$ z $6$ ($\\frac{1}{2}$).',
  },
  'cke-2018-grudzien-11': {
    A: 'Po lewej ma być $\\frac{1}{3}x$, nie $\\frac{2}{3}x$.',
    B: 'Większa jest $\\frac{1}{3}x$, więc $\\frac{3}{4}$ dodajemy do $\\frac{1}{6}x$, nie do $\\frac{1}{3}x$.',
    D: 'Odwrócone: to $\\frac{1}{3}x$ jest większa, więc $\\frac{3}{4}$ dodajemy do $\\frac{1}{6}x$.',
  },
  'cke-2018-grudzien-12': {
    '1': '$2C = 180°$, więc $C = 90°$ i $B = 90° - 48° = 42°$.',
    '2': 'Z sumy kątów $C = 90°$, więc trójkąt jest prostokątny.',
  },
  'cke-2018-grudzien-13': {
    B: 'Przesunięcie z $A$ do $P$ to $(+6, +6)$. Z $P$ idziemy dalej w tę samą stronę: $(4, 8)$.',
    C: 'Współrzędna $x$ rośnie od $A$ do $P$ ($-8 \\to -2$), więc dalej rośnie: $-2 + 6 = 4$.',
    D: 'Współrzędna $y$ rośnie od $A$ do $P$ ($-4 \\to 2$), więc dalej rośnie: $2 + 6 = 8$.',
  },
  'cke-2018-grudzien-14': {
    B: '$36$ cm$^3$ to jeden element. Są cztery: $144$ cm$^3$.',
    C: '$162 = 9 \\cdot 9 \\cdot 2$. Otwór ma bok $7$ cm, nie $9$: $7 \\cdot 7 \\cdot 2 = 98$ cm$^3$.',
  },
  'cke-2018-grudzien-15': {
    '1': 'Ostrosłup czworokątny ma $8$ krawędzi, graniastosłup trójkątny $9$ – suma jest mniejsza.',
    '2': 'Ostrosłup: $1$ kwadrat i $4$ trójkąty, graniastosłup: $3$ kwadraty i $2$ trójkąty. Kwadrat ma większe pole niż trójkąt równoboczny o tym samym boku.',
  },
  // ===== kwiecień 2019 =====
  'cke-2019-kwiecien-01': {
    '1': '$31$ sierpnia to czwartek, więc $17$ sierpnia (dwa tygodnie wcześniej) też. $18$ sierpnia to piątek.',
    '2': 'Od $31$ sierpnia do $2$ października mija $32$ dni: $4$ tygodnie i $4$ dni. Czwartek $+ 4$ dni to poniedziałek.',
  },
  'cke-2019-kwiecien-02': {
    A: 'Do $1450$ zaokrąglają się liczby od $1445$ do $1454$ – to $10$ liczb. Bez $1450$ zostaje $9$.',
    B: 'Liczy się obie strony: $1445$–$1449$ (zaokrąglane w górę) i $1451$–$1454$ (w dół). Razem $9$ liczb.',
    D: '$10$ liczb ($1445$–$1454$) liczy też samą $1450$, a pytanie jej nie obejmuje. Zostaje $9$.',
  },
  'cke-2019-kwiecien-03': {
    A: 'W I jest $5^2 \\cdot 5^4 = 5^6$, a w $50^8 = 5^8 \\cdot 10^8$ potrzeba $5^8$.',
    C: 'III też pasuje: $2^8 \\cdot 5^8 = 10^8$, więc $10^8 \\cdot 5^8 = 50^8$.',
    D: 'II też pasuje: $5^{10} : 5^2 = 5^8$, więc $5^8 \\cdot 10^8 = 50^8$.',
  },
  'cke-2019-kwiecien-04': {
    A: 'II: $\\sqrt{17} > 4$, więc $6 + \\sqrt{17} > 10$.',
    B: 'II: $\\sqrt{17} > 4$, więc ponad $10$. III: $\\sqrt{48} < 7$, więc $17 - \\sqrt{48} > 10$.',
    C: 'III: $\\sqrt{48} < 7$, więc $17 - \\sqrt{48} > 10$.',
  },
  'cke-2019-kwiecien-05': {
    A: 'Cztery arkusze, każdy na $4$ części, a każda znów na $4$: $4 \\cdot 4 \\cdot 4 = 64$.',
    D: '$13 \\cdot 5 = 65$ kart, a jest tylko $64$. Każdy gracz dostaje najwyżej $12$.',
  },
  'cke-2019-kwiecien-06': {
    A: 'Syrop ma $5 + 3 = 8$ części, cukier to $5$ z nich: $\\frac{5}{8} = 62{,}5\\%$.',
    B: '$37{,}5\\% = \\frac{3}{8}$ to woda, nie cukier.',
    C: '$40\\%$ to $\\frac{2}{5}$. Cukier to $\\frac{5}{8} = 62{,}5\\%$.',
    D: '$60\\% = \\frac{3}{5}$ – to wynik dzielenia $3 : 5$. Cukier to $5$ z $8$ części: $62{,}5\\%$.',
  },
  'cke-2019-kwiecien-07': {
    '1': 'Połowa zarabia $3000$, połowa $4000$, więc średnia to $\\frac{3000 + 4000}{2} = 3500$ zł.',
    '2': 'Z każdej grupy odchodzi jedna osoba, więc grupy nadal są równe i średnia zostaje $3500$ zł.',
  },
  'cke-2019-kwiecien-08': {
    A: 'To byłby kwadrat różnicy $(2a - 3b)^2$. Tu czynniki to suma i różnica tych samych wyrazów: $9b^2 - 4a^2$.',
    B: 'To kwadrat sumy $(2a + 3b)^2$. W tym iloczynie wyrazy $6ab$ i $-6ab$ się znoszą.',
    D: 'Kolejność ma znaczenie: odejmujemy $(2a)^2$ od $(3b)^2$, bo w drugim nawiasie $3b - 2a$. Wynik $9b^2 - 4a^2$.',
  },
  'cke-2019-kwiecien-09': {
    A: 'Środek $KL$ to $(-1, 1)$: $x$ jest ujemne, więc punkt nie leży w prawej górnej ćwiartce.',
    C: 'Środek $(-1, 1)$ ma $y = 1 > 0$, więc leży nad osią $x$.',
    D: 'Środek $(-1, 1)$ ma ujemne $x$ i dodatnie $y$ – to lewa górna ćwiartka, nie prawa dolna.',
  },
  'cke-2019-kwiecien-10': {
    '1': 'Figura ma obwód $5a$, kwadrat $4a$. Różnica to $a$, a nie $1{,}5a$.',
    '2': 'Dwa prostokąty mają razem obwód $6a$, a na styku chowa się $2 \\cdot \\frac{a}{2} = a$. Zostaje $5a$.',
  },
  'cke-2019-kwiecien-11': {
    A: '$ABC$ ma kąty $45°$, $59°$, $76°$, a $KLM$: $76°$, $55°$, $49°$. Inne kąty – nie przystają.',
    C: '$PQR$ ma kąty $55°$, $49°$, $76°$, a $ABC$: $45°$, $59°$, $76°$. Nie przystają.',
    D: '$ABC$ ma inne kąty niż dwa pozostałe, więc nie wszystkie przystają.',
  },
  'cke-2019-kwiecien-12': {
    B: 'Kąt przy $D$ ma $74°$, a w trójkącie $AED$ kąty przy $D$ i $A$ są równe. Kąt $AED = 32°$, więc $AEC = 148°$.',
    C: '$74°$ to kąt przy $D$. Kąt $AEC$ jest przyległy do kąta $AED = 32°$: $148°$.',
    D: 'Kąty przy podstawie $DA$ trójkąta $AED$ mają po $74°$, więc kąt przy $E$ to $32°$, a $AEC = 148°$.',
  },
  'cke-2019-kwiecien-13': {
    A: '$\\sqrt{3}$ to długość $BD$. Bok $CD$ jest przeciwprostokątną drugiego trójkąta: $\\sqrt{3 + 1} = 2$.',
    C: '$3$ to $|BD|^2$, a nie długość. $|CD|^2 = 3 + 1 = 4$, więc $|CD| = 2$.',
    D: '$2\\sqrt{2} = \\sqrt{8}$. Tymczasem $|CD|^2 = |BD|^2 + |BC|^2 = 3 + 1 = 4$.',
  },
  'cke-2019-kwiecien-14': {
    A: '$150$ wyszłoby po zbudowaniu sześcianu z $53$ klocków, a takiego nie ma. Największy to $5^3 = 125$.',
    B: '$125$ to klocki w sześcianie. Odłożono resztę: $203 - 125 = 78$.',
    D: '$53$ to za mało: wtedy sześcian miałby $150$ klocków, a $150$ nie jest sześcianem liczby.',
  },
  'cke-2019-kwiecien-15': {
    A: 'Ostrosłup czworokątny ma $8$ krawędzi, nie więcej: $4$ po $40$ cm i $4$ po $50$ cm, razem $360$ cm.',
    C: 'Krawędzi bocznych jest $4$, nie $2$: $4 \\cdot 40 + 4 \\cdot 50 = 360$ cm.',
    D: 'Policz wszystkie krawędzie: $4$ krawędzie podstawy po $40$ cm i $4$ boczne po $50$ cm. Razem $360$ cm.',
  },
  // ===== czerwiec 2019 =====
  'cke-2019-czerwiec-01': {
    A: 'Klasy czwarte to $30$ osób ze $125$, czyli $24\\%$. $28\\%$ ze $125$ to $35$ osób – klasy szóste.',
    B: 'Klasy piąte to $15$ osób, czyli $12\\%$ ze $125$. Szukamy $35$ osób.',
    D: 'Klasy siódme to $45$ osób, czyli $36\\%$. $28\\%$ ze $125$ to $35$ – tyle jest w klasach szóstych.',
  },
  'cke-2019-czerwiec-02': {
    '1': 'Skoki: $32\\%$ ze $125$ to $40$ osób, rzuty: $28\\%$ to $35$ osób. Skoków jest więcej.',
    '2': 'Biegi: $40\\%$ ze $125$ to $50$ osób, skoki $40$ osób. Różnica wynosi $10$.',
  },
  'cke-2019-czerwiec-03': {
    A: 'Adam dostał $0{,}8$ – zaokrąglił w dół. Bartek dostał $0{,}85$, więcej.',
    C: 'Magda dostała $0{,}846$, a Bartek $0{,}85 = 0{,}850$, więcej.',
    D: 'Zosia dostała $0{,}8463$, mniej niż $0{,}85$ Bartka.',
  },
  'cke-2019-czerwiec-04': {
    A: '$48$ km wyjdzie przy $3$ h $12$ min. Jazda trwała $3$ h $20$ min, czyli $3\\frac{1}{3}$ h: $15 \\cdot 3\\frac{1}{3} = 50$.',
    C: '$3$ h $20$ min to nie $3{,}4$ h, tylko $3\\frac{1}{3}$ h. $15 \\cdot 3\\frac{1}{3} = 50$ km.',
    D: 'Sprawdź czas: od $10{:}45$ do $14{:}05$ mija $3$ h $20$ min. $15 \\cdot 3\\frac{1}{3} = 50$ km.',
  },
  'cke-2019-czerwiec-05': {
    A: 'Iloczyn $(x - 2)(4x - 3)$ ma wyraz wolny $+6$ (minus razy minus).',
    B: 'Przy odejmowaniu $x(1 - x)$ odejmujemy $x$, więc współczynnik przy $x$: $-11 - 1 = -12$.',
    D: '$-x(1 - x) = -x + x^2$, czyli $x^2$ dodajemy, nie odejmujemy: $4x^2 + x^2 = 5x^2$.',
  },
  'cke-2019-czerwiec-06': {
    '1': 'Obwód I to $16a$, obwód II to $14a$. Różnica $2a = b$, a nie $2b$.',
    '2': 'Element ma pole $b^2 - a^2 = 4a^2 - a^2 = 3a^2$, a figura II składa się z czterech: $12a^2$.',
  },
  'cke-2019-czerwiec-07': {
    A: '$24\\,000 : 1200 = 20$, nie $200$. Licz zera uważnie.',
    C: '$15 \\cdot 0{,}931 = 13{,}965$, mniej niż $14$.',
  },
  'cke-2019-czerwiec-08': {
    A: 'Gdyby $k = 0$, kropka przy $6$ byłaby za daleko w prawo. $\\sqrt{41}$ jest między $6$ a $7$, licząc od $m$.',
    B: 'Licząc od $l$, kropka wypadałaby między $7$ a $8$. Tymczasem $\\sqrt{41} < 7$.',
    D: 'Licząc od $n$, kropka byłaby między $5$ a $6$. Tymczasem $\\sqrt{41} > 6$.',
  },
  'cke-2019-czerwiec-09': {
    '1': 'Średnia z $x$: $(2 + 4) : 2 = 3$, średnia z $y$: $(1 + 9) : 2 = 5$. Środek to $(3, 5)$.',
    '2': 'Środek $CD$: $((-2 + 8) : 2, (5 + 5) : 2) = (3, 5)$, ten sam co środek $AB$.',
  },
  'cke-2019-czerwiec-10': {
    A: '$\\sqrt{39}$ wychodzi z odejmowania $8^2 - 5^2$. Przeciwprostokątną liczymy z dodawania: $\\sqrt{25 + 64}$.',
    B: '$10$ wyszłoby przy przyprostokątnych $6$ i $8$. Tu są $5$ i $8$, więc $\\sqrt{89}$.',
    D: '$13 = 5 + 8$. Długości nie dodaje się, tylko kwadraty: $\\sqrt{25 + 64} = \\sqrt{89}$.',
  },
  'cke-2019-czerwiec-11': {
    '1': 'Na dolnych ścianach jest razem $84 - 76 = 8$ oczek. Same jedynki dałyby $4$.',
    '2': 'Na dolnych ścianach jest razem $8$ oczek, a $5 + 1 + 1 + 1 = 8$. To możliwe.',
  },
  'cke-2019-czerwiec-12': {
    '1': 'Kąty obu trójkątów to $80°$, $49°$ i $51°$ – wszystkie różne. Równoramienny ma dwa równe kąty.',
    '2': 'W obu trójkątach bok $a$ leży między kątami $80°$ i $49°$. Z cechy kąt–bok–kąt są przystające.',
  },
  'cke-2019-czerwiec-13': {
    '1': 'Wysokość dzieli trójkąt równoramienny na dwa przystające trójkąty, więc $BCD$ ma obwód jak $ACD$: $24$ cm.',
    '2': 'Obwody $ACD$ i $BCD$ razem: $48 = 36 + 2|CD|$, więc $|CD| = 6$ cm.',
  },
  'cke-2019-czerwiec-14': {
    A: '$12 = 5 + 4 + 3$ to tylko po jednej krawędzi każdej długości. Każdej jest po $4$: $48$.',
    B: 'Sprawdź: prostopadłościan ma $12$ krawędzi, po $4$ każdej długości: $4 \\cdot 12 = 48$.',
    D: '$74$ to pole powierzchni: $2(20 + 15 + 12)$. Pytanie dotyczy krawędzi: $4(5 + 4 + 3) = 48$.',
  },
  'cke-2019-czerwiec-15': {
    A: 'Usunięcie dwóch sześcianów zabiera więcej: ściany tyłu i przodu zmniejszają się o $2 + 2$. Pole spada z $22$ do $18$.',
    C: 'Policz bryłę II ścianami: $4 + 4 + 3 + 3 + 2 + 1 + 1 = 18$. Różnica z $22$ to $4$.',
    D: 'Odsłonięte ściany schodka częściowo równoważą zabrane. Bryła II ma $18$ cm$^2$, różnica $4$.',
    E: '$12$ cm$^2$ to dwie pełne kostki. Przy sklejonych klockach część ścian była ukryta: $22 - 18 = 4$.',
  },
  // ===== marzec 2020 =====
  'cke-2020-marzec-01': {
    '1': 'Sok pomidorowy to $12{,}5\\% = \\frac{1}{8}$ całości. $15 \\cdot 8 = 120$ kartonów, nie $125$.',
    '2': 'Jabłkowy: $37{,}5\\%$ ze $120$ to $45$. Różnica z pomidorowym: $45 - 15 = 30$.',
  },
  'cke-2020-marzec-02': {
    A: 'Dla $\\# = 0$: $04$ dzieli się przez $4$, a suma cyfr $19$ nie dzieli się przez $3$. Cyfra $0$ jest możliwa.',
    B: 'Dla $\\# = 4$: $44$ dzieli się przez $4$, a suma cyfr $23$ nie dzieli się przez $3$. Cyfra $4$ jest możliwa.',
    C: 'Dla $\\# = 6$: $64$ dzieli się przez $4$, a suma cyfr $25$ nie dzieli się przez $3$. Cyfra $6$ jest możliwa.',
  },
  'cke-2020-marzec-03': {
    A: 'Najpierw mnożenie: $\\frac{4}{3} \\cdot 3 = 4$. Potem $4 - 8 = -4$.',
    C: '$-7$ wychodzi, gdy od $1$ odjąć $8$, np. po skróceniu $\\frac{4}{3} \\cdot 3$ do $1$. Tymczasem $\\frac{4}{3} \\cdot 3 = 4$, a $4 - 8 = -4$.',
    D: 'Mnożenie przez $3$ dotyczy ułamka $\\frac{4}{3}$, a nie całej różnicy. $4 - 8 = -4$.',
    E: '$2^3$ to $2 \\cdot 2 \\cdot 2 = 8$, nie $6$. Wynik: $4 - 8 = -4$.',
  },
  'cke-2020-marzec-04': {
    '1': 'Karol jechał szybciej, ale dłuższą drogą: $10 : 20 = 30$ min. Matylda: $6 : 15 = 24$ min. Matylda była pierwsza.',
    '2': '$6$ km z prędkością $15$ km/h to $0{,}4$ h, czyli $24$ min. $10{:}00 + 24$ min $= 10{:}24$.',
  },
  'cke-2020-marzec-05': {
    B: 'Od $2$. do $38$. minuty mija $36$ minut. Trzy cykle to $45$ min, a koniec był $7$ min przed końcem.',
    C: '$24$ min to dwa cykle bez $6$ min. Ola ćwiczyła w trzech cyklach: od $2$. do $38$. minuty, czyli $36$ min.',
    D: 'Policz koniec: $45 - 7 = 38$. minuta. Od $2$. do $38$. minuty: $36$ min.',
  },
  'cke-2020-marzec-06': {
    A: '$18$ lat ma Oskar. Bliźniaki są o $6$ lat młodsze: $12$.',
    B: 'Sprawdź: $16 + 16 + 22 = 54$, nie $42$.',
    C: 'Sprawdź: $14 + 14 + 20 = 48$, nie $42$.',
  },
  'cke-2020-marzec-07': {
    A: '$-5^2$ to $-25$, więc druga strona to $25$. A $(-2)^3 = -8$, więc druga strona to $8$.',
    B: 'Druga strona żetonu 1 ma dać razem $0$: $-25 + 25 = 0$, więc tam jest $25$, nie $-25$.',
    C: '$(-2)^3 = -8$, więc na drugiej stronie musi być $8$, żeby suma wyniosła $0$.',
  },
  'cke-2020-marzec-08': {
    '1': '$P$ to środek $BC$. Trójkąty $PAB$ i $PAC$ mają wspólną podstawę $PA$ i wysokości po $3$ kratki, więc równe pola.',
    '2': 'Podstawa $PA = 7$, wysokości $3$ i $3$: $\\frac{7 \\cdot 3}{2} + \\frac{7 \\cdot 3}{2} = 21$.',
  },
  'cke-2020-marzec-09': {
    A: '$6 : 8 : 10$ to $3 : 4 : 5$ pomnożone przez $2$, więc z tych odcinków trójkąt egipski powstanie.',
    B: '$9 : 12 : 15$ to $3 : 4 : 5$ pomnożone przez $3$. Ten zestaw pasuje.',
    D: '$21 : 28 : 35$ to $3 : 4 : 5$ pomnożone przez $7$. Ten zestaw pasuje.',
  },
  'cke-2020-marzec-10': {
    A: 'Róż jest o $50$ mniej niż tulipanów, więc róż jest $t - 50$, a nie tulipanów $t + 50$.',
    B: '$t$ to już liczba tulipanów. O $50$ mniej ma być róż: $4(t - 50)$.',
    D: 'Róż jest mniej niż tulipanów: $t - 50$, a nie $t + 50$.',
  },
  'cke-2020-marzec-11': {
    '1': '$\\alpha = 180° - 135° = 45°$, a $\\beta$ jest kątem przy tym samym boku równoległoboku: $135°$. Suma $180°$.',
    '2': '$\\beta = 135°$ i $\\alpha = 45°$: $135 : 45 = 3$.',
  },
  'cke-2020-marzec-12': {
    A: 'Kąty: $x$, $x$ i $2x$, więc $4x = 180°$ i $x = 45°$, nie $40°$.',
    C: 'Kąt przy $M$ ma $2 \\cdot 45° = 90°$, więc trójkąt jest prostokątny, nie rozwartokątny.',
  },
  'cke-2020-marzec-13': {
    A: '$9$ trójkątów to trójkąt o podstawie $3$. Dla podstawy $5$: $5^2 = 25$.',
    B: '$16$ to podstawa $4$. Dla podstawy $5$ dochodzi jeszcze rząd $9$ trójkątów: $25$.',
    D: '$50 = 2 \\cdot 25$. Liczba trójkątów to kwadrat podstawy: $5^2 = 25$.',
  },
  'cke-2020-marzec-14': {
    '1': 'Prostopadła z $S$ dzieli cięciwę na pół. Z Pitagorasa: $\\sqrt{5^2 - 4^2} = 3$ cm.',
    '2': '$SA$ i $SB$ to promienie po $5$ cm, a $AB = 8$ cm. Obwód: $5 + 5 + 8 = 18$ cm.',
  },
  'cke-2020-marzec-15': {
    A: 'Suma trzech ocen musi wynosić $3 \\cdot 4 = 12$. Dwie dają $7$, więc brakuje $5$.',
    B: 'Sprawdź: $(7 + 4) : 3 \\approx 3{,}67$. Do średniej $4$ potrzeba sumy $12$, czyli oceny $5$.',
    D: 'Sprawdź: $(7 + 6) : 3 \\approx 4{,}33$, więcej niż $4$. Wystarczy $5$.',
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
