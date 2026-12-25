// Katalog rodzin zadań (Learning Engine 2.0, etap 2).
// Rodzina to sposób rozwiązania, a nie temat, forma polecenia ani historyjka: te same kroki z innymi liczbami to ta sama rodzina.
// Rodzina należy do jednej umiejętności. `skillId` to identyfikator tematu z tematy.ts.
// Na razie niczego w aplikacji nie zmienia: korzystają z niej testy, raport pokrycia i następne etapy.

interface OpisRodziny {
  /** Identyfikator tematu z tematy.ts. */
  skillId: string;
  nazwa: string;
  /** Co uczeń robi, krok po kroku, w jednym zdaniu. Po tym zdaniu decydujemy, czy nowe zadanie tu pasuje. */
  metoda: string;
}

export const RODZINY = {
  // podzielnosc
  'cechy-podzielnosci': { skillId: 'podzielnosc', nazwa: 'Cechy podzielności', metoda: 'Sprawdza ostatnie cyfry albo sumę cyfr, bez wykonywania dzielenia.' },
  'podzielnosc-sumy-iloczynu': { skillId: 'podzielnosc', nazwa: 'Podzielność sumy i iloczynu', metoda: 'Rozkłada sumę albo iloczyn na składniki i czynniki: parzystość, wielokrotności, kolejne liczby.' },
  'dzielenie-z-reszta': { skillId: 'podzielnosc', nazwa: 'Dzielenie z resztą', metoda: 'Zapisuje liczbę jako dzielnik · iloraz + reszta i pilnuje, że reszta jest mniejsza od dzielnika.' },
  'nwd-nww': { skillId: 'podzielnosc', nazwa: 'NWD i NWW', metoda: 'Wypisuje dzielniki lub wielokrotności albo rozkłada na czynniki i wybiera wspólne.' },
  // tekstowe
  'zaokraglanie': { skillId: 'tekstowe', nazwa: 'Zaokrąglanie', metoda: 'Patrzy na cyfrę za rzędem zaokrąglenia; także wstecz: jakie liczby dają podane zaokrąglenie.' },
  'koszt-i-cena-jednostkowa': { skillId: 'tekstowe', nazwa: 'Koszt i cena jednostkowa', metoda: 'Wyznacza cenę jednej sztuki, dnia albo kilograma, mnoży przez liczbę sztuk i sumuje.' },
  'suma-i-roznica': { skillId: 'tekstowe', nazwa: 'Suma i różnica', metoda: 'Z sumy i różnicy (albo z sum par) wyznacza składniki, bez równania.' },
  'ile-razy-o-ile': { skillId: 'tekstowe', nazwa: 'Ile razy i o ile więcej', metoda: 'Odróżnia porównanie ilorazowe od różnicowego i liczy oba.' },
  'wypisywanie-i-przypadki': { skillId: 'tekstowe', nazwa: 'Wypisywanie i skrajne przypadki', metoda: 'Wypisuje możliwości po kolei (także pary spełniające warunki) albo sprawdza przypadek najmniejszy i największy. Bez liczenia szansy.' },
  'wymiary-i-warunki': { skillId: 'tekstowe', nazwa: 'Wymiary i warunki', metoda: 'Odczytuje wymiary lub masę i sprawdza po kolei, czy spełniają warunki.' },
  'szacowanie-wyrazen': { skillId: 'tekstowe', nazwa: 'Szacowanie wartości wyrażeń', metoda: 'Porównuje wyrażenia z liczbą przez zaokrąglenie czynników, bez dokładnego liczenia.' },
  'zasada-szufladkowa': { skillId: 'tekstowe', nazwa: 'Zasada szufladkowa', metoda: 'Sprawdza najgorszy przypadek: po równo w każdej szufladce i co się stanie z następnym elementem.' },
  // ulamki
  'dzialania-na-ulamkach-roznych': { skillId: 'ulamki', nazwa: 'Działania na ułamkach zwykłych i dziesiętnych', metoda: 'Zamienia liczby na jedną postać (zwykłą albo dziesiętną) i wykonuje działania, także gdy po drodze pojawia się minus.' },
  'kolejnosc-dzialan-ulamki': { skillId: 'ulamki', nazwa: 'Kolejność działań z ułamkami', metoda: 'Najpierw potęga i mnożenie, potem dodawanie; kreska ułamkowa działa jak nawias.' },
  'wspolny-mianownik': { skillId: 'ulamki', nazwa: 'Wspólny mianownik', metoda: 'Sprowadza ułamki do wspólnego mianownika, żeby dodać, odjąć, porównać albo wskazać ułamki między dwiema liczbami.' },
  'ulamek-z-liczby': { skillId: 'ulamki', nazwa: 'Ułamek z liczby i liczba z ułamka', metoda: 'Oblicza ułamek danej liczby albo całość, gdy znana jest wartość ułamka.' },
  'ulamek-z-reszty': { skillId: 'ulamki', nazwa: 'Ułamek z tego, co zostało', metoda: 'Liczy resztę po pierwszym kroku i dopiero z niej bierze kolejny ułamek.' },
  // ujemne-os
  'wartosc-dzialki-na-osi': { skillId: 'ujemne-os', nazwa: 'Wartość działki na osi', metoda: 'Dzieli różnicę dwóch znanych punktów przez liczbę działek i odlicza działki do szukanego punktu.' },
  'ulamki-na-osi': { skillId: 'ujemne-os', nazwa: 'Ułamki ujemne na osi', metoda: 'Rozszerza ułamki ujemne do wspólnego mianownika i ustala ich kolejność na osi.' },
  'dzialania-na-ujemnych': { skillId: 'ujemne-os', nazwa: 'Działania na liczbach ujemnych', metoda: 'Ustala znak wyniku i wykonuje działanie; o wyniku decyduje znak, a nie zamiana ułamków.' },
  'odleglosc-ujemnych': { skillId: 'ujemne-os', nazwa: 'Porównywanie i odległość liczb ujemnych', metoda: 'Porządkuje liczby ujemne i liczy różnicę większej i mniejszej.' },
  'znak-wyniku': { skillId: 'ujemne-os', nazwa: 'Znak sumy i iloczynu', metoda: 'Wnioskuje o znaku bez znajomości liczb.' },
  // czas-jednostki
  'obliczenia-zegarowe': { skillId: 'czas-jednostki', nazwa: 'Obliczenia zegarowe', metoda: 'Liczy odcinki czasu do pełnej godziny i dalej, po 60 minut.' },
  'obliczenia-kalendarzowe': { skillId: 'czas-jednostki', nazwa: 'Obliczenia kalendarzowe', metoda: 'Korzysta z tygodni po 7 dni i długości miesięcy.' },
  'zamiana-jednostek': { skillId: 'czas-jednostki', nazwa: 'Zamiana jednostek', metoda: 'Sprowadza wielkości do jednej jednostki i dopiero wtedy liczy.' },
  'zamiana-jednostek-predkosci': { skillId: 'czas-jednostki', nazwa: 'Zamiana jednostek prędkości', metoda: 'Podane już prędkości sprowadza do jednej jednostki (m/s, km/h, cm/min) i porównuje. Nie liczy prędkości z drogi i czasu.' },
  // pierwiastki
  'pierwiastek-z-wyniku-dzialania': { skillId: 'pierwiastki', nazwa: 'Pierwiastek z sumy lub różnicy', metoda: 'Najpierw wykonuje działanie pod pierwiastkiem, potem pierwiastkuje.' },
  'pierwiastek-z-ulamka': { skillId: 'pierwiastki', nazwa: 'Pierwiastek z ułamka', metoda: 'Zamienia liczbę mieszaną lub dziesiętną na ułamek zwykły i pierwiastkuje licznik i mianownik.' },
  'wartosci-pierwiastkow': { skillId: 'pierwiastki', nazwa: 'Działania na wartościach pierwiastków', metoda: 'Oblicza każdy pierwiastek osobno i wykonuje działania na wynikach.' },
  'mnozenie-i-wlaczanie-pierwiastkow': { skillId: 'pierwiastki', nazwa: 'Mnożenie i włączanie pod pierwiastek', metoda: 'Traktuje pierwiastek jak czynnik: mnoży pod jednym znakiem, włącza, wyłącza, dodaje podobne.' },
  // potegi-dzialania
  'potegi-ta-sama-podstawa': { skillId: 'potegi-dzialania', nazwa: 'Potęgi o tej samej podstawie', metoda: 'Podstawa jest od początku ta sama: przy mnożeniu dodaje wykładniki, przy dzieleniu odejmuje.' },
  'potegi-sprowadzanie-podstawy': { skillId: 'potegi-dzialania', nazwa: 'Sprowadzanie do jednej podstawy', metoda: 'Zapisuje liczby jako potęgi tej samej podstawy (9 = 3², 8 = 2³) i dopiero działa na wykładnikach. Tu trafia też zadanie, w którym tylko jedna część tego wymaga.' },
  'potega-potegi-i-iloczynu': { skillId: 'potegi-dzialania', nazwa: 'Potęga potęgi i iloczynu', metoda: 'Mnoży wykładniki, a iloczyn podnosi do potęgi czynnik po czynniku. Nie musi zmieniać podstawy.' },
  'potegi-ten-sam-wykladnik': { skillId: 'potegi-dzialania', nazwa: 'Potęgi o tym samym wykładniku', metoda: 'Mnoży lub dzieli podstawy, gdy wykładniki są równe, albo rozkłada podstawę na czynniki.' },
  // potegi-wartosc
  'wartosc-potegi-i-kolejnosc': { skillId: 'potegi-wartosc', nazwa: 'Wartość potęgi i kolejność działań', metoda: 'Oblicza potęgi (i pierwiastki), potem resztę działań we właściwej kolejności.' },
  'potegi-i-znak': { skillId: 'potegi-wartosc', nazwa: 'Potęgi liczb ujemnych', metoda: 'Sprawdza, czy minus jest w nawiasie, i ustala znak po parzystości wykładnika.' },
  'potegi-ulamkow': { skillId: 'potegi-wartosc', nazwa: 'Potęgi ułamków', metoda: 'Porównuje i oblicza potęgi ułamka; ułamek mniejszy od 1 maleje przy potęgowaniu.' },
  'najwiekszy-szescian': { skillId: 'potegi-wartosc', nazwa: 'Największy sześcian liczby', metoda: 'Szuka największej liczby, której sześcian mieści się w podanej.' },
  'notacja-wykladnicza': { skillId: 'potegi-wartosc', nazwa: 'Notacja wykładnicza', metoda: 'Zamienia zapis z potęgą dziesiątki na dziesiętny i porównuje.' },
  // szacowanie
  'pierwiastek-miedzy-liczbami': { skillId: 'szacowanie', nazwa: 'Pierwiastek między liczbami całkowitymi', metoda: 'Znajduje dwa sąsiednie kwadraty lub sześciany, między którymi leży liczba pod pierwiastkiem.' },
  'szacowanie-wyrazenia-z-pierwiastkiem': { skillId: 'szacowanie', nazwa: 'Szacowanie wyrażenia z pierwiastkiem', metoda: 'Najpierw szacuje pierwiastek, potem dodaje lub odejmuje i porównuje z liczbą.' },
  // nawiasy
  'nawias-razy-nawias': { skillId: 'nawiasy', nazwa: 'Mnożenie dwóch nawiasów', metoda: 'Mnoży każdy wyraz przez każdy i redukuje wyrazy podobne.' },
  'wyraz-razy-nawias': { skillId: 'nawiasy', nazwa: 'Mnożenie nawiasu przez wyraz', metoda: 'Mnoży każdy wyraz w nawiasie, pilnuje znaku i redukuje.' },
  // rownania-tresc
  'rownanie-suma-czesci': { skillId: 'rownania-tresc', nazwa: 'Równanie: suma części', metoda: 'Jedną wielkość oznacza przez x, pozostałe wyraża przez nią i przyrównuje sumę do całości.' },
  'rownanie-liczba-razy-cena': { skillId: 'rownania-tresc', nazwa: 'Równanie: liczba razy cena', metoda: 'Układa sumę iloczynów (liczba · wartość) dla dwóch lub trzech rodzajów rzeczy.' },
  'rownanie-dwa-opisy': { skillId: 'rownania-tresc', nazwa: 'Równanie: dwa opisy tej samej wielkości', metoda: 'Tę samą kwotę lub liczbę zapisuje na dwa sposoby i przyrównuje.' },
  'rownanie-po-zmianie': { skillId: 'rownania-tresc', nazwa: 'Równanie: zależność po zmianie', metoda: 'Zapisuje wielkości po ubytku lub przyroście i dopiero między nimi układa zależność.' },
  'rownanie-ulamek-calosci': { skillId: 'rownania-tresc', nazwa: 'Równanie: ułamek całości', metoda: 'Zapisuje ułamki niewiadomej całości i układa z nich równanie.' },
  'rownanie-w-liczbach-naturalnych': { skillId: 'rownania-tresc', nazwa: 'Równanie w liczbach naturalnych', metoda: 'Sprawdza po kolei wartości jednej niewiadomej i wybiera te, dla których druga jest naturalna.' },
  // rownania
  'rownanie-liniowe': { skillId: 'rownania', nazwa: 'Równanie z nawiasem lub ułamkiem', metoda: 'Pozbywa się nawiasów i mianowników, zbiera niewiadome po jednej stronie.' },
  'rownanie-z-figury': { skillId: 'rownania', nazwa: 'Równanie z własności figury', metoda: 'Przyrównuje boki lub obwód opisane wyrażeniami.' },
  // zapis
  'wyrazenie-z-zaleznosci': { skillId: 'zapis', nazwa: 'Wyrażenie z opisu zależności', metoda: 'Zapisuje „o tyle więcej”, „tyle razy mniej”, kolejne czynności albo podaną regułę jednym wyrażeniem, bez obliczania wyniku.' },
  'uzasadnianie-wyrazeniem': { skillId: 'zapis', nazwa: 'Uzasadnianie wyrażeniem', metoda: 'Zapisuje ogólny przypadek literą i z postaci wyrażenia wyciąga wniosek.' },
  'regula-w-ciagu-figur': { skillId: 'zapis', nazwa: 'Reguła w ciągu figur', metoda: 'Sprawdza, co przybywa w każdym kroku albo co ile kroków wzór się powtarza, i przewiduje dalszy numer.' },
  // wzory
  'przeksztalcanie-wzoru': { skillId: 'wzory', nazwa: 'Przekształcanie wzoru', metoda: 'Wyznacza wskazaną literę działaniami odwrotnymi po obu stronach.' },
  'wartosc-wyrazenia': { skillId: 'wzory', nazwa: 'Wartość wyrażenia i podstawianie', metoda: 'Podstawia liczby (także ujemne) do wyrażenia lub wzoru i liczy.' },
  'wlasnosci-liczb-ze-wzoru': { skillId: 'wzory', nazwa: 'Własności liczb ze wzoru', metoda: 'Z postaci wzoru odczytuje parzystość lub różnicę, bez podstawiania wszystkich liczb.' },
  // procent
  'procent-z-liczby': { skillId: 'procent', nazwa: 'Procent danej liczby', metoda: 'Zamienia procent (lub ułamek) na część liczby i mnoży. Diagram jest co najwyżej w odpowiedziach.' },
  'jaki-to-procent': { skillId: 'procent', nazwa: 'Jakim procentem lub jaką częścią jest liczba', metoda: 'Dzieli część przez całość i zapisuje wynik jako ułamek lub procent.' },
  'calosc-z-procentu': { skillId: 'procent', nazwa: 'Całość z podanego procentu', metoda: 'Ustala, ile to 1% (albo wygodna część), i wraca do 100%.' },
  // zmiana-procent
  'wartosc-po-obnizce': { skillId: 'zmiana-procent', nazwa: 'Wartość po obniżce', metoda: 'Od 100% odejmuje obniżkę i liczy pozostały procent ceny.' },
  'odtworzenie-wartosci-poczatkowej': { skillId: 'zmiana-procent', nazwa: 'Odtworzenie wartości początkowej', metoda: 'Wie, jakim procentem wartości początkowej jest wartość po zmianie albo sama różnica, i cofa się do 100%.' },
  'o-ile-procent': { skillId: 'zmiana-procent', nazwa: 'O ile procent wzrosła lub zmalała', metoda: 'Różnicę dzieli przez wartość początkową, a nie końcową.' },
  'wielokrotna-zmiana-procentowa': { skillId: 'zmiana-procent', nazwa: 'Wielokrotna zmiana procentowa', metoda: 'Drugi procent liczy od wyniku pierwszej zmiany.' },
  'porownanie-promocji': { skillId: 'zmiana-procent', nazwa: 'Porównanie promocji', metoda: 'Sprowadza oferty do tej samej podstawy (cena za jednostkę albo procent ceny) i porównuje.' },
  // proporcje
  'skala-dlugosci': { skillId: 'proporcje', nazwa: 'Skala i odległość', metoda: 'Mnoży lub dzieli długość przez skalę i zamienia jednostki.' },
  'skala-i-pole': { skillId: 'proporcje', nazwa: 'Skala i pole', metoda: 'Najpierw przelicza długości przez skalę (także tylko jednej z figur), dopiero z nich liczy pole lub obwód.' },
  'podzial-w-stosunku': { skillId: 'proporcje', nazwa: 'Podział w stosunku', metoda: 'Sumuje części, liczy wartość jednej części i mnoży.' },
  'skracanie-stosunku': { skillId: 'proporcje', nazwa: 'Równość i skracanie stosunków', metoda: 'Dzieli oba wyrazy stosunku przez to samo i porównuje.' },
  'wprost-proporcjonalne': { skillId: 'proporcje', nazwa: 'Wielkości wprost proporcjonalne', metoda: 'Ile razy rośnie jedna wielkość, tyle razy druga.' },
  // predkosc
  'predkosc-z-drogi-i-czasu': { skillId: 'predkosc', nazwa: 'Prędkość z drogi i czasu', metoda: 'Zamienia minuty na ułamek godziny i dzieli drogę przez czas.' },
  'droga-lub-czas-z-predkosci': { skillId: 'predkosc', nazwa: 'Droga lub czas z prędkości', metoda: 'Mnoży prędkość przez czas albo dzieli drogę przez prędkość.' },
  'stala-predkosc-dwa-etapy': { skillId: 'predkosc', nazwa: 'Ta sama prędkość w dwóch etapach', metoda: 'Z pierwszego etapu wyznacza prędkość i używa jej w drugim.' },
  'pociag-przez-tunel': { skillId: 'predkosc', nazwa: 'Pociąg w tunelu lub na moście', metoda: 'Do drogi dolicza długość pociągu: początek pociągu pokonuje obiekt i jeszcze sam pociąg.' },
  'droga-z-pitagorasa': { skillId: 'predkosc', nazwa: 'Droga z twierdzenia Pitagorasa', metoda: 'Wyznacza brakujący odcinek trasy z trójkąta prostokątnego, potem czas.' },
  // katy
  'suma-katow-trojkata': { skillId: 'katy', nazwa: 'Suma kątów i kąty przyległe', metoda: 'Korzysta z 180° w trójkącie i na prostej, krok po kroku.' },
  'katy-rownanie': { skillId: 'katy', nazwa: 'Kąty opisane jedną niewiadomą', metoda: 'Zapisuje kąty przez jeden z nich i układa równanie z sumy kątów.' },
  'katy-trojkat-rownoramienny': { skillId: 'katy', nazwa: 'Kąty w trójkącie równoramiennym', metoda: 'Rozpoznaje równe ramiona i równe kąty przy podstawie, potem korzysta z sumy kątów.' },
  'katy-proste-rownolegle': { skillId: 'katy', nazwa: 'Kąty przy prostych równoległych', metoda: 'Przenosi kąty naprzemianległe i odpowiadające, w trapezie i równoległoboku sumuje do 180°.' },
  'trojkat-30-60-90': { skillId: 'katy', nazwa: 'Trójkąt 30°, 60°, 90°', metoda: 'Korzysta ze stałych zależności boków a, 2a, a√3, wynikających z kątów. Gdy dane są boki, a nie kąty, to rodzina z Pitagorasa.' },
  // uklad
  'punkty-w-ukladzie': { skillId: 'uklad', nazwa: 'Odczyt i przesuwanie punktów', metoda: 'Odczytuje współrzędne, przesuwa punkt i uzupełnia wierzchołki figury.' },
  'pole-w-ukladzie': { skillId: 'uklad', nazwa: 'Pole figury w układzie współrzędnych', metoda: 'Wybiera podstawę równoległą do osi i odczytuje wysokość z kratek.' },
  'odleglosc-punktow': { skillId: 'uklad', nazwa: 'Odległość punktów z Pitagorasa', metoda: 'Buduje trójkąt prostokątny z różnic współrzędnych.' },
  'srodek-odcinka': { skillId: 'uklad', nazwa: 'Środek odcinka', metoda: 'Liczy średnią współrzędnych końców albo cofa się od środka do drugiego końca.' },
  // pola-obwody
  'pole-trojkata': { skillId: 'pola-obwody', nazwa: 'Pole trójkąta', metoda: 'Korzysta z P = ½ah, także wstecz: z pola do boku lub wysokości.' },
  'pole-trapezu': { skillId: 'pola-obwody', nazwa: 'Pole trapezu', metoda: 'Korzysta z P = ½(a + b)h, także wstecz: z pola do boku lub wysokości.' },
  'pole-rownolegloboku-i-rombu': { skillId: 'pola-obwody', nazwa: 'Pole równoległoboku i rombu', metoda: 'Dobiera wysokość do podstawy albo korzysta z przekątnych rombu.' },
  'pole-i-zuzycie': { skillId: 'pola-obwody', nazwa: 'Pole i liczba opakowań', metoda: 'Liczy pole, dzieli przez wydajność i zaokrągla w górę.' },
  'pole-przez-podzial': { skillId: 'pola-obwody', nazwa: 'Pole przez podział lub odejmowanie', metoda: 'Rozcina figurę na znane części albo odejmuje je od całości.' },
  'wysokosc-z-dwoch-pol': { skillId: 'pola-obwody', nazwa: 'Wysokość z dwóch wzorów na pole', metoda: 'To samo pole zapisuje na dwa sposoby i wyznacza wysokość.' },
  'obwod-figury-zlozonej': { skillId: 'pola-obwody', nazwa: 'Obwód figury złożonej', metoda: 'Sumuje tylko boki zewnętrzne, a wspólny odcinek liczy dwa razy lub wcale.' },
  'prostokat-z-malych-czesci': { skillId: 'pola-obwody', nazwa: 'Prostokąt z jednakowych części', metoda: 'Bok dużej figury wyraża przez bok małej i z podanej miary (pola, obwodu, długości) liczy wymiary.' },
  'prostokat-pole-i-obwod': { skillId: 'pola-obwody', nazwa: 'Pole i obwód prostokąta', metoda: 'Ustala brakujące boki z danych lub rysunku i liczy pole albo obwód.' },
  // wlasnosci
  'nierownosc-trojkata': { skillId: 'wlasnosci', nazwa: 'Nierówność trójkąta', metoda: 'Trzeci bok jest dłuższy od różnicy i krótszy od sumy dwóch pozostałych.' },
  'osie-symetrii': { skillId: 'wlasnosci', nazwa: 'Osie symetrii', metoda: 'Sprawdza, czy po złożeniu wzdłuż prostej obie części się pokryją.' },
  'przystawanie-trojkatow': { skillId: 'wlasnosci', nazwa: 'Przystawanie trójkątów', metoda: 'Sprawdza cechę przystawania (bok, kąty przy nim lub kąt między bokami) albo dopasowuje odpowiadające sobie boki przystających trójkątów.' },
  'romb-60': { skillId: 'wlasnosci', nazwa: 'Romb z kątem 60°', metoda: 'Zauważa, że krótsza przekątna dzieli romb na dwa trójkąty równoboczne.' },
  'dlugosci-w-podziale-na-kwadraty': { skillId: 'wlasnosci', nazwa: 'Długości w podziale na kwadraty', metoda: 'Z równości boków kwadratów wyraża wszystkie odcinki przez jeden i porównuje je; nie zna żadnej długości.' },
  'trapez-z-trojkatow-rownoramiennych': { skillId: 'wlasnosci', nazwa: 'Figura z trójkątów 45°, 45°, 90°', metoda: 'Z równych boków i kątów 45° ustala, które odcinki są równe, bez liczenia z Pitagorasa.' },
  // kolo
  'dlugosc-okregu': { skillId: 'kolo', nazwa: 'Długość okręgu', metoda: 'Podstawia promień lub średnicę do 2πr.' },
  'pole-kola': { skillId: 'kolo', nazwa: 'Pole koła', metoda: 'Podstawia promień do πr², a średnicę najpierw dzieli przez 2.' },
  'promien-z-okregu-lub-kola': { skillId: 'kolo', nazwa: 'Promień z długości okręgu lub pola koła', metoda: 'Cofa się ze wzoru do promienia lub średnicy.' },
  'pole-figury-z-kolem': { skillId: 'kolo', nazwa: 'Pole figury z kołem lub półkolem', metoda: 'Dodaje albo odejmuje pole koła lub jego części.' },
  'obwod-figury-z-polokregiem': { skillId: 'kolo', nazwa: 'Obwód figury z półokręgiem', metoda: 'Sumuje odcinki i łuki z brzegu figury, bez linii wewnątrz.' },
  'kolo-w-praktyce': { skillId: 'kolo', nazwa: 'Koło w zadaniach praktycznych', metoda: 'Podstawia π ≈ 3,14 i wybiera, czy chodzi o długość, czy o pole.' },
  // pitagoras
  'pitagoras-szukany-bok': { skillId: 'pitagoras', nazwa: 'Szukany bok trójkąta prostokątnego', metoda: 'Rozpoznaje przeciwprostokątną, liczy brakujący bok, potem obwód lub pole figury.' },
  'pitagoras-rownoramienny': { skillId: 'pitagoras', nazwa: 'Pitagoras w trójkącie równoramiennym', metoda: 'Wysokość dzieli podstawę (lub cięciwę) na pół i tworzy trójkąt prostokątny.' },
  'trojkat-rownoboczny-wysokosc': { skillId: 'pitagoras', nazwa: 'Wysokość trójkąta równobocznego', metoda: 'Dzieli trójkąt na dwa prostokątne i liczy wysokość a√3/2.' },
  'pitagoras-w-rombie': { skillId: 'pitagoras', nazwa: 'Pitagoras w rombie', metoda: 'Połowy przekątnych i bok tworzą trójkąt prostokątny.' },
  'trojkat-prostokatny-rownoramienny': { skillId: 'pitagoras', nazwa: 'Trójkąt 45°, 45°, 90° i przekątna kwadratu', metoda: 'Korzysta z równych przyprostokątnych i liczy przekątną a√2 z Pitagorasa.' },
  // objetosc
  'objetosc-prostopadloscianu': { skillId: 'objetosc', nazwa: 'Objętość prostopadłościanu', metoda: 'Mnoży trzy wymiary, bierze część lub procent objętości, dopełnia do bryły.' },
  'wymiar-z-objetosci-lub-pola': { skillId: 'objetosc', nazwa: 'Wymiar z objętości lub pola powierzchni', metoda: 'Cofa się do krawędzi i dopiero liczy szukaną wielkość.' },
  'objetosc-z-siatki-lub-rysunku': { skillId: 'objetosc', nazwa: 'Objętość z siatki lub rysunku', metoda: 'Najpierw odczytuje krawędzie z siatki lub ułożenia brył, potem liczy objętość.' },
  'objetosc-graniastoslupa': { skillId: 'objetosc', nazwa: 'Objętość graniastosłupa', metoda: 'Liczy pole podstawy (trójkąt, trapez), mnoży przez wysokość; także wstecz.' },
  'objetosc-ostroslupa': { skillId: 'objetosc', nazwa: 'Objętość ostrosłupa', metoda: 'Korzysta z V = ⅓ · Pp · H, także wstecz do wysokości.' },
  // pole-powierzchni
  'pole-powierzchni-prostopadloscianu': { skillId: 'pole-powierzchni', nazwa: 'Pole powierzchni prostopadłościanu i sześcianu', metoda: 'Ustala wymiary i sumuje trzy pary jednakowych ścian.' },
  'bryly-sklejone-i-wyciete': { skillId: 'pole-powierzchni', nazwa: 'Bryły sklejone i wycięte', metoda: 'Sprawdza, które ściany znikają, a które się odsłaniają.' },
  'pole-powierzchni-graniastoslupa': { skillId: 'pole-powierzchni', nazwa: 'Pole powierzchni graniastosłupa trójkątnego', metoda: 'Brakujący bok podstawy liczy z Pitagorasa, potem pola ścian.' },
  'sciany-ostroslupa': { skillId: 'pole-powierzchni', nazwa: 'Ściany ostrosłupa', metoda: 'Liczy pole z liczby i rodzaju ścian ostrosłupa.' },
  // siatki
  'krawedzie-i-wierzcholki': { skillId: 'siatki', nazwa: 'Liczba krawędzi i wierzchołków', metoda: 'Ustala liczbę krawędzi lub wierzchołków z kształtu podstawy.' },
  'suma-krawedzi': { skillId: 'siatki', nazwa: 'Suma długości krawędzi', metoda: 'Liczy, ile jest krawędzi każdej długości, i sumuje.' },
  'skladanie-siatki': { skillId: 'siatki', nazwa: 'Składanie siatki', metoda: 'Wyobraża sobie, które ściany i krawędzie spotkają się po złożeniu.' },
  'pitagoras-w-bryle': { skillId: 'siatki', nazwa: 'Pitagoras w bryle', metoda: 'Znajduje trójkąt prostokątny w ścianie bryły i liczy brakującą krawędź.' },
  'szescian-pociety': { skillId: 'siatki', nazwa: 'Sześcian pocięty na małe', metoda: 'Liczy małe sześciany według miejsca: narożnik, krawędź, środek ściany.' },
  // diagramy
  'diagram-slupkowy': { skillId: 'diagramy', nazwa: 'Odczyt diagramu słupkowego', metoda: 'Odczytuje wartości, sumuje je i porównuje: o ile, ile razy, jaka część lub jaki procent.' },
  'diagram-kolowy': { skillId: 'diagramy', nazwa: 'Odczyt diagramu kołowego', metoda: 'Odczytuje udziały, sumuje je lub uzupełnia do 100%, przelicza na liczby i ocenia, co wynika z diagramu.' },
  // srednia
  'suma-ze-sredniej': { skillId: 'srednia', nazwa: 'Suma ze średniej', metoda: 'Mnoży średnią przez liczbę danych i z sumy wyznacza brakującą wartość.' },
  'srednia-z-danych': { skillId: 'srednia', nazwa: 'Średnia z danych', metoda: 'Odczytuje dane, sumuje i dzieli przez ich liczbę.' },
  'wlasnosci-sredniej': { skillId: 'srednia', nazwa: 'Własności średniej', metoda: 'Przewiduje, jak zmieni się średnia po dodaniu lub usunięciu liczby.' },
  // prawdopodobienstwo
  'prawdopodobienstwo-klasyczne': { skillId: 'prawdopodobienstwo', nazwa: 'Prawdopodobieństwo: sprzyjające do wszystkich', metoda: 'Liczy wyniki sprzyjające i wszystkie, zapisuje i skraca ułamek.' },
  'prawdopodobienstwo-po-zmianie': { skillId: 'prawdopodobienstwo', nazwa: 'Prawdopodobieństwo po zmianie zawartości', metoda: 'Aktualizuje obie liczby po dołożeniu lub wyjęciu elementów; także wstecz.' },
  'wypisanie-wynikow': { skillId: 'prawdopodobienstwo', nazwa: 'Wypisanie wszystkich wyników', metoda: 'Wypisuje wyniki w ustalonej kolejności i zlicza sprzyjające.' },
} as const satisfies Record<string, OpisRodziny>;

export type RodzinaId = keyof typeof RODZINY;
