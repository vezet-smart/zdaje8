// Egzamin ósmoklasisty z matematyki, 26 maja 2021 (CKE, termin główny, OMAP-100-2105).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE (wersja X).
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, SOFT, txt, seg, poly, rightAngle, angleArc, grid, dot } from '../rysunki.js';

type P = [number, number];

// Zad. 1: medale Polski na letnich igrzyskach (złote, srebrne, brązowe).
const MEDALE_1 = (() => {
  const lata = ['2004', '2008', '2012', '2016'];
  const dane = [[3, 2, 5], [4, 5, 2], [3, 1, 7], [2, 3, 6]];
  const kolory = ['#f6d36b', '#b9b4ab', '#a8643a'];
  const nazwy = ['złote', 'srebrne', 'brązowe'];
  const left = 50, top = 16, h = 160, max = 8, bw = 16, gw = 80;
  const Y = (v: number) => top + h - (v / max) * h;
  let g = '';
  for (let v = 0; v <= max; v++) g += `<line x1="${left}" y1="${Y(v)}" x2="${left + 4 * gw}" y2="${Y(v)}" stroke="${v === 0 ? INK : '#d9d4cc'}"/>` + txt(left - 8, Y(v) + 4, String(v), 'text-anchor="end" font-size="12"');
  lata.forEach((l, i) => {
    dane[i].forEach((v, k) => { g += `<rect x="${left + 16 + i * gw + k * bw}" y="${Y(v)}" width="${bw - 2}" height="${(v / max) * h}" fill="${kolory[k]}" stroke="${INK}"/>`; });
    g += txt(left + 16 + i * gw + 1.5 * bw, top + h + 18, l, 'text-anchor="middle" font-size="12"');
  });
  nazwy.forEach((n, k) => { g += `<rect x="${left + 4 * gw + 16}" y="${60 + k * 24}" width="12" height="12" fill="${kolory[k]}" stroke="${INK}"/>` + txt(left + 4 * gw + 34, 71 + k * 24, n, 'font-size="12"'); });
  g += `<text x="14" y="${top + h / 2}" font-size="11" fill="${INK}" text-anchor="middle" transform="rotate(-90 14 ${top + h / 2})">liczba medali</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${left + 4 * gw + 110} ${top + h + 30}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: trójkąt ABC z wysokościami CD i AE; kąt B = 42°, więc kąt BAE = 48°.
const TRI_12 = (() => {
  // Kąt A = 70°, kąt B = 42°, więc C jest ostry i spodek E leży na boku BC.
  const A: P = [20, 170], B: P = [320, 170];
  const tA = Math.tan((70 * Math.PI) / 180), tB = Math.tan((42 * Math.PI) / 180);
  const d = (tB * (B[0] - A[0])) / (tA + tB);
  const C: P = [A[0] + d, A[1] - tA * d];
  const t = Math.hypot(C[0] - B[0], C[1] - B[1]);
  const D: P = [C[0], A[1]];
  // E: rzut A na prostą BC
  const ux = (C[0] - B[0]) / t, uy = (C[1] - B[1]) / t;
  const k = (A[0] - B[0]) * ux + (A[1] - B[1]) * uy;
  const E: P = [B[0] + k * ux, B[1] + k * uy];
  // H: przecięcie AE z CD (x = C[0])
  const s = (C[0] - A[0]) / (E[0] - A[0]);
  const H: P = [C[0], A[1] + s * (E[1] - A[1])];
  let g = poly([A, B, C], SOFT) + seg(C, D) + seg(A, E);
  g += rightAngle(D, B, C, 9) + rightAngle(E, A, B, 9);
  g += angleArc(H, D, E, 18, '138°', 36) + angleArc(A, B, E, 30, 'α', 44);
  g += txt(A[0] - 14, A[1] + 18, 'A', 'font-style="italic"') + txt(B[0] + 2, B[1] + 18, 'B', 'font-style="italic"') + txt(C[0] - 5, C[1] - 8, 'C', 'font-style="italic"') + txt(D[0] - 5, D[1] + 18, 'D', 'font-style="italic"') + txt(E[0] + 6, E[1] - 4, 'E', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${C[1] - 26} 340 ${A[1] - C[1] + 50}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: dwa ostrosłupy prawidłowe czworokątne sklejone podstawami.
const OSTRO_15 = (() => {
  const P1: P = [60, 100], P2: P = [160, 100], P3: P = [190, 82], P4: P = [90, 82], T: P = [125, 10], Bt: P = [125, 172];
  let g = '';
  const dash = 'stroke-dasharray="5 4" stroke-width="1.2"';
  g += seg(P4, P3, dash) + seg(P1, P4, dash) + seg(T, P4, dash) + seg(Bt, P4, dash);
  g += seg(P1, P2) + seg(P2, P3) + seg(T, P1) + seg(T, P2) + seg(T, P3) + seg(Bt, P1) + seg(Bt, P2) + seg(Bt, P3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 0 170 182" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: trasa na kratce, 1 kratka = 1 km.
const TRASA_17 = (() => {
  const u = 18, x0 = 10, y0 = 10, cols = 11, rows = 13;
  const X = (k: number) => x0 + k * u, Y = (k: number) => y0 + (rows - k) * u;
  const Bo: P = [X(2), Y(0)], St: P = [X(5), Y(0)], Ba: P = [X(8), Y(4)], Za: P = [X(8), Y(11)];
  let g = grid(x0, y0, cols, rows, u);
  g += seg(Bo, St, 'stroke-width="2.4"') + seg(St, Ba, 'stroke-width="2.4"') + seg(Ba, Za, 'stroke-width="2.4"');
  g += dot(Bo[0], Bo[1]) + dot(St[0], St[1]) + dot(Ba[0], Ba[1]) + dot(Za[0], Za[1]);
  g += txt(Bo[0] - 30, Bo[1] + 18, 'Bocianowo', 'font-size="12"') + txt(St[0] - 6, St[1] + 18, 'Stawisko', 'font-size="12"') + txt(Ba[0] + 6, Ba[1] + 4, 'Bajorko', 'font-size="12"') + txt(Za[0] - 16, Za[1] - 8, 'Żabno', 'font-size="12"');
  g += seg([X(2), Y(10)], [X(3), Y(10)], 'stroke-width="2"') + txt(X(2) - 2, Y(10) - 6, '1 km', 'font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x0 * 2 + cols * u + 10} ${y0 + rows * u + 30}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: prostokąt 12 × 16 z przekątną AC i wysokością DS trójkąta ACD.
const PROST_19 = (() => {
  const k = 9, A: P = [30, 20 + 16 * k], B: P = [30 + 12 * k, 20 + 16 * k], C: P = [30 + 12 * k, 20], D: P = [30, 20];
  const vx = C[0] - A[0], vy = C[1] - A[1], l2 = vx * vx + vy * vy;
  const tt = ((D[0] - A[0]) * vx + (D[1] - A[1]) * vy) / l2;
  const S: P = [A[0] + tt * vx, A[1] + tt * vy];
  let g = poly([A, B, C, D], '#fff') + poly([A, C, D], GREEN) + seg(D, S) + rightAngle(S, D, C, 8);
  g += txt(16, A[1] + 16, 'A', 'font-style="italic"') + txt(B[0] + 4, B[1] + 16, 'B', 'font-style="italic"') + txt(C[0] + 4, C[1] - 2, 'C', 'font-style="italic"') + txt(14, D[1] - 2, 'D', 'font-style="italic"') + txt(S[0] + 8, S[1] + 14, 'S', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B[0] + 30} ${A[1] + 26}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2021-maj',
  name: 'Egzamin ósmoklasisty, maj 2021',
  date: '2021-05-26',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2021-maj-01', skill: 'Odczyt diagramu i średnia', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: ['Na diagramie słupkowym przedstawiono liczby medali zdobytych na czterech letnich igrzyskach olimpijskich przez reprezentację Polski.'],
      figure: { src: MEDALE_1, alt: 'Diagram słupkowy liczby medali (złote, srebrne, brązowe): 2004 – 3, 2, 5; 2008 – 4, 5, 2; 2012 – 3, 1, 7; 2016 – 2, 3, 6.', width: 460 },
      instruction: 'Oceń prawdziwość podanych zdań, dotyczących medali zdobytych przez reprezentację Polski podczas letnich igrzysk olimpijskich w latach 2004–2016. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Liczba zdobytych złotych medali stanowi więcej niż jedną trzecią liczby wszystkich zdobytych medali.', answer: 'F' },
        { text: 'Podczas letnich igrzysk olimpijskich średnio zdobywano $3$ złote medale.', answer: 'P' },
      ],
      explanation: [
        'Złote: $3 + 4 + 3 + 2 = 12$. Wszystkie: $10 + 11 + 11 + 11 = 43$.',
        'Jedna trzecia z $43$ to ponad $14$, a złotych jest $12$. Pierwsze zdanie jest fałszywe.',
        'Średnio: $12 : 4 = 3$ złote medale na igrzyskach. Drugie zdanie jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2021-maj-02', skill: 'Działania na liczbach ujemnych i porównywanie', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są cztery liczby $x$, $y$, $t$, $u$ zapisane za pomocą wyrażeń arytmetycznych: $$x = -62{,}5 + 30 \\qquad y = -14{,}4 - 12{,}6 \\qquad t = -12 : 0{,}3 \\qquad u = -8{,}02 \\cdot 6$$'],
      instruction: 'Która z tych liczb jest największa? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$x$' }, { label: 'B', text: '$y$' }, { label: 'C', text: '$t$' }, { label: 'D', text: '$u$' }],
      answer: 'B',
      explanation: [
        '$x = -32{,}5$, $y = -27$, $t = -40$, $u = -48{,}12$.',
        'Wszystkie są ujemne. Największa jest ta najbliżej zera: $y = -27$.',
      ],
    },
    {
      id: 'cke-2021-maj-03', skill: 'Dodawanie i odejmowanie ułamków zwykłych', number: 3, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $\\frac{3}{7} + \\frac{3}{5}$ jest liczbą ___.', options: [{ label: 'A', text: 'mniejszą od $1$' }, { label: 'B', text: 'większą od $1$' }], answer: 'B' },
        { text: 'Wartość wyrażenia $\\frac{3}{7} - \\frac{3}{5}$ jest liczbą ___.', options: [{ label: 'C', text: 'ujemną' }, { label: 'D', text: 'dodatnią' }], answer: 'C' },
      ],
      explanation: [
        'Wspólny mianownik $35$: $\\frac{3}{7} = \\frac{15}{35}$, $\\frac{3}{5} = \\frac{21}{35}$.',
        'Suma: $\\frac{36}{35}$, czyli więcej niż $1$. Różnica: $\\frac{15 - 21}{35} = -\\frac{6}{35}$, liczba ujemna.',
      ],
    },
    {
      id: 'cke-2021-maj-04', skill: 'Potęga iloczynu i potęga potęgi', number: 4, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Z reguł działań na potęgach wynika, że: $$(200\\,000)^3 = (2 \\cdot 100\\,000)^3 = (2 \\cdot 10^5)^3 = 2^3 \\cdot 10^{15}$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Z tych samych reguł wynika, że liczba $(60\\,000\\,000)^3$ jest równa',
      options: [{ label: 'A', text: '$6^3 \\cdot 10^{21}$' }, { label: 'B', text: '$6 \\cdot 10^{21}$' }, { label: 'C', text: '$6^3 \\cdot 10^{10}$' }, { label: 'D', text: '$6 \\cdot 10^{10}$' }],
      answer: 'A',
      explanation: [
        '$60\\,000\\,000 = 6 \\cdot 10^7$ (siedem zer).',
        '$(6 \\cdot 10^7)^3 = 6^3 \\cdot (10^7)^3 = 6^3 \\cdot 10^{21}$. Do potęgi podnosimy oba czynniki, a wykładniki mnożymy.',
      ],
    },
    {
      id: 'cke-2021-maj-05', skill: 'Podzielność przez 10 z uzasadnieniem', number: 5, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: [],
      instruction: 'Czy iloczyn dowolnych pięciu kolejnych liczb całkowitych jest podzielny przez $10$? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'A' },
        { text: 'ponieważ wśród dowolnych pięciu kolejnych liczb całkowitych ___', options: [{ label: '1', text: 'nie musi znajdować się liczba podzielna przez $10$.' }, { label: '2', text: 'jest co najmniej jedna liczba nieparzysta i co najmniej jedna liczba parzysta.' }, { label: '3', text: 'jest co najmniej jedna liczba podzielna przez $5$ i co najmniej jedna liczba parzysta.' }], answer: '3' },
      ],
      explanation: [
        'Co piąta liczba całkowita dzieli się przez $5$, więc wśród pięciu kolejnych jest jedna taka. Jest też co najmniej jedna parzysta.',
        'Iloczyn ma więc czynnik $5$ i czynnik $2$, czyli dzieli się przez $10$. Np. $3 \\cdot 4 \\cdot 5 \\cdot 6 \\cdot 7 = 2520$.',
      ],
    },
    {
      id: 'cke-2021-maj-06', skill: 'Procent w praktyce: podatek z tabeli', number: 6, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: ['Podatek od dochodów za rok 2016 w Polsce był obliczany według sposobów przedstawionych w poniższej tabeli.'],
      table: { head: ['Podstawa obliczenia podatku', 'Sposób obliczenia podatku'], rows: [['kwota mniejsza lub równa $85\\,528$ zł', '$18\\%$ podstawy obliczenia podatku pomniejszone o $556{,}02$ zł'], ['kwota większa niż $85\\,528$ zł', '$14\\,839{,}02$ zł plus $32\\%$ nadwyżki ponad $85\\,528$ zł']] },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W 2016 roku podstawa obliczenia podatku dla pana Jana wyniosła $84\\,500$ zł. Wysokość podatku (w zł) od dochodu pana Jana opisuje wyrażenie ___.', options: [{ label: 'A', text: '$0{,}18 \\cdot 84\\,500 - 556{,}02$' }, { label: 'B', text: '$0{,}18 \\cdot (84\\,500 - 556{,}02)$' }], answer: 'A' },
        { text: 'W 2016 roku podstawa obliczenia podatku dla pani Zofii wyniosła $97\\,300$ zł. Wysokość podatku (w zł) od dochodu pani Zofii opisuje wyrażenie ___.', options: [{ label: 'C', text: '$14\\,839{,}02 + 0{,}32 \\cdot 85\\,528$' }, { label: 'D', text: '$14\\,839{,}02 + 0{,}32 \\cdot (97\\,300 - 85\\,528)$' }], answer: 'D' },
      ],
      explanation: [
        'Pan Jan: $84\\,500$ zł to mniej niż $85\\,528$ zł, więc pierwszy wiersz. Najpierw $18\\%$ podstawy, potem odejmujemy $556{,}02$ zł: $0{,}18 \\cdot 84\\,500 - 556{,}02$.',
        'Pani Zofia: drugi wiersz. Nadwyżka to $97\\,300 - 85\\,528$, a $32\\%$ liczymy tylko z niej.',
      ],
    },
    {
      id: 'cke-2021-maj-07', skill: 'Szacowanie pierwiastka', number: 7, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Do liczby $(-\\sqrt{10})$ dodajemy $5$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Otrzymany wynik jest liczbą',
      options: [{ label: 'A', text: 'większą od $1$.' }, { label: 'B', text: 'dodatnią mniejszą od $1$.' }, { label: 'C', text: 'mniejszą od $(-8)$.' }, { label: 'D', text: 'ujemną większą od $(-8)$.' }],
      answer: 'A',
      explanation: [
        '$3^2 = 9$ i $4^2 = 16$, więc $\\sqrt{10}$ jest między $3$ a $4$ (bliżej $3$).',
        '$5 - \\sqrt{10}$ jest więc między $1$ a $2$: większe od $1$.',
      ],
    },
    {
      id: 'cke-2021-maj-08', skill: 'Wzory z literami: parzystość i różnica', number: 8, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'],
      intro: ['Trójki liczb naturalnych $a$, $b$ i $c$, które spełniają warunek $a^2 + b^2 = c^2$, nazywamy trójkami pitagorejskimi. Niektóre z nich znajdujemy z wykorzystaniem wzorów: $$a = 2n + 1 \\qquad b = 2n(n + 1) \\qquad c = 2n^2 + 2n + 1,$$ gdzie $n$ oznacza dowolną liczbę naturalną ($n \\ge 1$). W tym zadaniu liczby $a$, $b$ i $c$ są wyznaczone za pomocą tych wzorów.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba $a$ zawsze będzie ___.', options: [{ label: 'A', text: 'parzysta' }, { label: 'B', text: 'nieparzysta' }], answer: 'B' },
        { text: 'Liczby $b$ i $c$ różnią się o ___.', options: [{ label: 'C', text: '$1$' }, { label: 'D', text: '$n$' }], answer: 'C' },
      ],
      explanation: [
        '$2n$ jest zawsze parzyste, więc $2n + 1$ jest nieparzyste.',
        '$b = 2n(n+1) = 2n^2 + 2n$, a $c = 2n^2 + 2n + 1$. Różnica: $c - b = 1$, dla każdego $n$.',
      ],
    },
    {
      id: 'cke-2021-maj-09', skill: 'Wartość wyrażenia z wzoru', number: 9, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Trójki liczb naturalnych $a$, $b$ i $c$ wyznaczamy ze wzorów: $$a = 2n + 1 \\qquad b = 2n(n + 1) \\qquad c = 2n^2 + 2n + 1,$$ gdzie $n$ oznacza dowolną liczbę naturalną ($n \\ge 1$).'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeżeli najmniejsza z liczb $a$, $b$ i $c$ jest równa $9$, to największa z tych liczb jest równa',
      options: [{ label: 'A', text: '$41$' }, { label: 'B', text: '$73$' }, { label: 'C', text: '$145$' }, { label: 'D', text: '$181$' }],
      answer: 'A',
      explanation: [
        'Najmniejsza jest $a$ (dla $n = 1$: $3, 4, 5$). Z $2n + 1 = 9$ mamy $n = 4$.',
        'Największa jest $c = 2 \\cdot 16 + 2 \\cdot 4 + 1 = 41$. Sprawdzenie: $b = 40$ i $9^2 + 40^2 = 81 + 1600 = 1681 = 41^2$.',
      ],
    },
    {
      id: 'cke-2021-maj-10', skill: 'Średnia arytmetyczna i suma', number: 10, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Ala kupiła trzy zeszyty i blok rysunkowy. Średnia arytmetyczna cen tych czterech artykułów była równa $6$ zł. Zeszyty kosztowały łącznie $15$ zł.'],
      instruction: 'Ile kosztował blok rysunkowy? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$4$ zł' }, { label: 'B', text: '$5$ zł' }, { label: 'C', text: '$8$ zł' }, { label: 'D', text: '$9$ zł' }],
      answer: 'D',
      explanation: [
        'Średnia $6$ zł z $4$ cen, więc razem zapłaciła $4 \\cdot 6 = 24$ zł.',
        'Blok: $24 - 15 = 9$ zł.',
      ],
    },
    {
      id: 'cke-2021-maj-11', skill: 'Prawdopodobieństwo po zmianie liczby losów', number: 11, points: 1, kind: 'pair', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['W pewnej loterii wśród $150$ losów co szósty był wygrywający, a pozostałe losy były puste. Wyciągnięto $30$ losów i żaden z nich nie był wygrywający.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Na loterię przygotowano ___ losów wygrywających.', options: [{ label: 'A', text: '$120$' }, { label: 'B', text: '$25$' }], answer: 'B' },
        { text: 'Wyciągnięto jeszcze jeden los. Prawdopodobieństwo tego, że będzie to los wygrywający, wynosi ___.', options: [{ label: 'C', text: '$\\frac{25}{120}$' }, { label: 'D', text: '$\\frac{25}{125}$' }], answer: 'C' },
      ],
      explanation: [
        'Co szósty los wygrywa: $150 : 6 = 25$ losów wygrywających.',
        'Wyciągnięto $30$ pustych, więc zostało $120$ losów, a wśród nich nadal $25$ wygrywających. Szansa: $\\frac{25}{120}$.',
      ],
    },
    {
      id: 'cke-2021-maj-12', skill: 'Kąty w trójkącie z wysokościami', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W trójkącie $ABC$ narysowano dwie wysokości: $CD$ i $AE$, jak na rysunku. Kąt rozwarty pomiędzy tymi wysokościami jest równy $138°$.'],
      figure: { src: TRI_12, alt: 'Trójkąt ABC. Wysokość CD opada na bok AB, wysokość AE na bok BC. W punkcie przecięcia wysokości zaznaczony kąt rozwarty 138°. Kąt α przy wierzchołku A między bokiem AB a wysokością AE.', width: 340 },
      instruction: 'Jaką miarę ma kąt $\\alpha$ zaznaczony na rysunku? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$38°$' }, { label: 'B', text: '$42°$' }, { label: 'C', text: '$45°$' }, { label: 'D', text: '$48°$' }],
      answer: 'D',
      explanation: [
        'Kąt przyległy do $138°$ ma $180° - 138° = 42°$. To kąt przy przecięciu wysokości w małym trójkącie z wierzchołkami $A$ i $D$.',
        'Ten mały trójkąt ma kąt prosty przy $D$, więc $\\alpha = 180° - 90° - 42° = 48°$.',
      ],
    },
    {
      id: 'cke-2021-maj-13', skill: 'Wspólne wielokrotności (NWW)', number: 13, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Listewkę o długości $50$ cm planowano pociąć na równe części. Iwona zaproponowała podział na kawałki po $5$ cm i zaznaczyła na listewce czerwonym kolorem linie cięcia. Agata chciała podzielić tę samą listewkę na części po $2$ cm i linie cięcia zaznaczyła na zielono.'],
      instruction: 'Ile razy linia czerwona pokrywała się z linią zieloną? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$5$' }, { label: 'B', text: '$4$' }, { label: 'C', text: '$3$' }, { label: 'D', text: '$2$' }],
      answer: 'B',
      explanation: [
        'Linie pokrywają się tam, gdzie odległość od początku dzieli się i przez $5$, i przez $2$, czyli przez $10$.',
        'To $10$, $20$, $30$ i $40$ cm. Na $50$ cm jest koniec listewki, a nie linia cięcia. Razem $4$.',
      ],
    },
    {
      id: 'cke-2021-maj-14', skill: 'Objętość prostopadłościanu i ułamek', number: 14, points: 1, kind: 'choice', dzialy: ['bryly'], tagi: ['tekstowe'],
      intro: ['Skrzynia ma kształt prostopadłościanu. Podłoga skrzyni ma wymiary $1{,}5$ m i $1{,}2$ m, a wysokość skrzyni jest równa $1$ m. Piasek wsypany do skrzyni zajmuje $\\frac{3}{4}$ jej pojemności.'],
      instruction: 'Ile metrów sześciennych piasku wsypano do skrzyni? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$1{,}8$ m$^3$' }, { label: 'B', text: '$0{,}45$ m$^3$' }, { label: 'C', text: '$1{,}35$ m$^3$' }, { label: 'D', text: '$2{,}4$ m$^3$' }],
      answer: 'C',
      explanation: [
        'Pojemność skrzyni: $1{,}5 \\cdot 1{,}2 \\cdot 1 = 1{,}8$ m$^3$.',
        'Piasek: $\\frac{3}{4} \\cdot 1{,}8 = 1{,}35$ m$^3$.',
      ],
    },
    {
      id: 'cke-2021-maj-15', skill: 'Pole powierzchni brył sklejonych', number: 15, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Staś ma dwa jednakowe klocki w kształcie ostrosłupa prawidłowego czworokątnego, każdy o polu powierzchni całkowitej $80$ cm$^2$. Podstawa i ściana boczna klocka mają równe pola. Staś skleił oba klocki podstawami tak, jak na rysunku.'],
      figure: { src: OSTRO_15, alt: 'Dwa ostrosłupy czworokątne sklejone kwadratowymi podstawami: jeden wierzchołek u góry, drugi u dołu.', width: 180 },
      instruction: 'Jakie pole powierzchni ma bryła otrzymana przez Stasia? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$112$ cm$^2$' }, { label: 'B', text: '$128$ cm$^2$' }, { label: 'C', text: '$144$ cm$^2$' }, { label: 'D', text: '$160$ cm$^2$' }],
      answer: 'B',
      explanation: [
        'Klocek ma $5$ ścian o równych polach (podstawa i $4$ ściany boczne): $80 : 5 = 16$ cm$^2$ każda.',
        'Po sklejeniu podstawy są w środku. Na zewnątrz zostaje $8$ ścian bocznych: $8 \\cdot 16 = 128$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2021-maj-16', skill: 'Porównanie sumy ułamków z całością', number: 16, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['Paweł powiedział, że podzieli tabliczkę czekolady w taki sposób, że bratu przypadnie $\\frac{1}{2}$ całej tabliczki, siostrze $\\frac{5}{12}$ całej tabliczki, a jemu $\\frac{1}{6}$ całej tabliczki.'],
      instruction: 'Czy taki podział tabliczki czekolady jest możliwy? Uzasadnij swoją odpowiedź.',
      hint: 'Dodaj wszystkie trzy części i porównaj z całą tabliczką, czyli z $1$. Sprowadź ułamki do mianownika $12$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne uzasadnienie, że podział jest niemożliwy, i poprawny wniosek. Np. suma części to 13/12 (albo 1 1/12) albo suma sprowadzona do wspólnego mianownika; LUB obliczenie części dla dwojga rodzeństwa i poprawnie wyznaczonej reszty (1/12, 1/3 albo 5/12) i porównanie; LUB rysunek z poprawnie ustaloną resztą tabliczki.' },
        { points: 1, description: 'Poprawny sposób obliczenia sumy wszystkich części wskazanych przez Pawła (bez poprawnego wniosku lub z błędem). LUB poprawny sposób obliczenia części dla dwojga z rodzeństwa i pozostałej części. LUB rysunek części dla dwojga rodzeństwa z ustaleniem reszty. Uwaga: przyjęcie konkretnej liczby kostek ze sprawdzeniem wszystkich warunków: 2 punkty bez błędów, 1 punkt z błędami rachunkowymi. Zaokrąglanie ułamków: najwyżej 1 punkt.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Sama odpowiedź „nie” bez porównania ułamków: 0 punktów. Rysunek z błędnie ustaloną resztą: 0 punktów.' },
      ],
      solutions: [
        { label: 'Suma części', steps: [
          '$\\frac{1}{2} + \\frac{5}{12} + \\frac{1}{6} = \\frac{6}{12} + \\frac{5}{12} + \\frac{2}{12} = \\frac{13}{12}$',
          '$\\frac{13}{12} > 1$, czyli części są razem większe od całej tabliczki.',
          'Odpowiedź: taki podział nie jest możliwy.',
        ] },
        { label: 'Co zostaje dla Pawła', steps: [
          'Po oddaniu połowy bratu zostaje $\\frac{1}{2} = \\frac{6}{12}$ tabliczki.',
          'Po oddaniu siostrze $\\frac{5}{12}$ zostaje $\\frac{1}{12}$ tabliczki.',
          '$\\frac{1}{12} < \\frac{1}{6}$, więc dla Pawła nie wystarczy. Podział nie jest możliwy.',
        ] },
      ],
      finalAnswer: 'Nie, bo części dają razem 13/12 > 1 tabliczki',
      explanation: [],
    },
    {
      id: 'cke-2021-maj-17', skill: 'Pitagoras na kratce, droga i czas', number: 17, points: 3, kind: 'open', dzialy: ['procenty-proporcje', 'figury-plaskie'], tagi: ['tekstowe', 'wykres'],
      intro: ['Adam mieszka w miejscowości Bocianowo, a jego kolega Bartek – w miejscowości Żabno. Adam umówił się z Bartkiem w Żabnie na godzinę 18:00. Wyjechał z Bocianowa na skuterze o godzinie 17:20. Średnia prędkość jazdy Adama była równa $25 \\frac{\\text{km}}{\\text{h}}$.', 'Na kwadratowej siatce Adam przedstawił schemat trasy, którą jechał. Bok kratki odpowiada $1$ km.'],
      figure: { src: TRASA_17, alt: 'Trasa na kratce: z Bocianowa 3 kratki w prawo do Stawiska, potem ukośnie 3 kratki w prawo i 4 w górę do Bajorka, potem 7 kratek w górę do Żabna. Odcinek o długości 1 kratki oznaczony jako 1 km.', width: 240 },
      instruction: 'O której godzinie Adam dotarł na spotkanie z Bartkiem? Zapisz obliczenia.',
      hint: 'Odcinek ze Stawiska do Bajorka jest przeciwprostokątną trójkąta prostokątnego o przyprostokątnych $3$ i $4$ kratki. Policz całą drogę, potem czas ze wzoru $t = \\frac{s}{v}$.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób wyznaczenia godziny przybycia, prawidłowe obliczenia i wynik 17:56.' },
        { points: 2, description: 'Poprawny sposób wyznaczenia czasu przejazdu z Bocianowa do Żabna: (1) poprawny związek prędkości, drogi i czasu (wzór albo proporcjonalność) oraz (2) poprawny sposób obliczenia drogi z trzech odcinków, w tym Pitagoras dla odcinka Stawisko–Bajorko albo ustalenie bez obliczeń, że ma 5 km. Uwaga: długość tego odcinka ze skali lub szacowania, reszta poprawna i bez błędów rachunkowych: 2 punkty.' },
        { points: 1, description: 'Poprawny sposób wyznaczenia odcinka Stawisko–Bajorko (Pitagoras albo 5 km bez obliczeń). LUB poprawny sposób obliczenia czasu przejazdu co najmniej jednego poprawnie wyznaczonego odcinka. LUB poprawny sposób obliczenia drogi przebytej w ciągu 2/3 godziny. Uwaga: poprawny sposób liczenia czasu dla błędnie ustalonej drogi i doprowadzenie do końca: 1 punkt.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Sam poprawny wynik bez obliczeń: 0 punktów. Błąd przy zamianie jednostek to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Wzór na czas', steps: [
          'Stawisko–Bajorko: $x^2 = 3^2 + 4^2 = 25$, więc $x = 5$ km.',
          'Cała droga: $3 + 5 + 7 = 15$ km.',
          'Czas: $t = \\frac{15}{25}$ h $= \\frac{3}{5}$ h $= 36$ min.',
          '17:20 + 36 min = 17:56. Adam dotarł o 17:56.',
        ] },
        { label: 'Proporcja', steps: [
          'Jak wyżej: droga $15$ km.',
          '$25$ km w $60$ min, czyli $5$ km w $12$ min, a $15$ km w $36$ min.',
          'Przyjazd: 17:56.',
        ] },
      ],
      finalAnswer: '17:56',
      explanation: [],
    },
    {
      id: 'cke-2021-maj-18', skill: 'Układanie równania z treści zadania', number: 18, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Ania chciała kupić $10$ jednakowych puszek karmy dla psa, ale zabrakło jej $11$ złotych. Kupiła $6$ takich puszek karmy i zostało jej $3{,}40$ złotych.'],
      instruction: 'Ile kosztuje jedna puszka karmy? Zapisz obliczenia.',
      hint: 'Pieniądze Ani można zapisać na dwa sposoby: koszt $10$ puszek minus $11$ zł albo koszt $6$ puszek plus $3{,}40$ zł. Przyrównaj te wyrażenia.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne równanie z jedną niewiadomą albo poprawne wyrażenia arytmetyczne, prawidłowe obliczenia i wynik 3,60 zł. LUB sprawdzenie wszystkich warunków zadania dla co najmniej jednej kwoty Ani, w tym 25 zł (albo dla co najmniej jednej ceny, w tym 3,60 zł), z prawidłowymi obliczeniami i podaniem ceny 3,60 zł.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą prowadzące do ceny puszki, np. 10x − 11 = 6x + 3,40. LUB poprawne wyrażenia arytmetyczne, np. (11 + 3,40) : 4. LUB poprawne równanie prowadzące do kwoty, którą ma Ania. LUB sprawdzenie warunków dla co najmniej dwóch kwot (albo cen) bez 25 zł (albo bez 3,60 zł), z prawidłowymi obliczeniami.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Sam poprawny wynik bez obliczeń: 0 punktów. Jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – cena jednej puszki (zł).',
          'Pieniądze Ani: $10x - 11 = 6x + 3{,}40$.',
          '$4x = 14{,}40$, więc $x = 3{,}60$ zł.',
        ] },
        { label: 'Bez równania', steps: [
          'Różnica między $10$ a $6$ puszkami to $4$ puszki. Kosztują one tyle, ile zostało ($3{,}40$ zł) plus tyle, ile brakowało ($11$ zł).',
          '$(11 + 3{,}40) : 4 = 14{,}40 : 4 = 3{,}60$ zł.',
        ] },
      ],
      finalAnswer: '3,60 zł',
      explanation: [],
    },
    {
      id: 'cke-2021-maj-19', skill: 'Wysokość trójkąta z dwóch wzorów na pole', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Dany jest prostokąt $ABCD$ o wymiarach $12$ cm i $16$ cm. Odcinek $AC$ jest przekątną tego prostokąta. Odcinek $DS$ jest wysokością trójkąta $ACD$ (patrz rysunek).'],
      figure: { src: PROST_19, alt: 'Prostokąt ABCD, bok DC krótszy (12 cm), bok AD dłuższy (16 cm). Przekątna AC. Z wierzchołka D poprowadzona wysokość DS prostopadła do AC.', width: 200 },
      instruction: 'Oblicz długość odcinka $DS$. Zapisz obliczenia.',
      hint: 'Pole trójkąta $ACD$ policz na dwa sposoby: z przyprostokątnych $12$ i $16$ oraz z przekątnej $AC$ i wysokości $DS$. Długość $AC$ daje twierdzenie Pitagorasa.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób wyznaczenia DS, prawidłowe obliczenia i wynik 9,6 cm.' },
        { points: 2, description: 'Poprawny sposób wyznaczenia DS: porównanie pola trójkąta ACD z przyprostokątnych z polem z DS i przekątnej AC wyznaczonej poprawnie. ALBO porównanie pola trójkąta CDE (E – środek AC) z boku DC i wysokości na ten bok z polem z DS i połowy AC.' },
        { points: 1, description: 'Poprawny sposób obliczenia przekątnej AC (Pitagoras albo 20 cm bez obliczeń). LUB poprawne wyrażenie na pole trójkąta ACD (albo 96 cm² bez obliczeń). LUB poprawne wyrażenie na pole trójkąta CDE (albo 48 cm²).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Odczyt DS z rysunku przez mierzenie nie jest poprawnym sposobem. Zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Dwa wzory na pole', steps: [
          'Z twierdzenia Pitagorasa: $|AC|^2 = 12^2 + 16^2 = 144 + 256 = 400$, więc $|AC| = 20$ cm.',
          'Pole trójkąta $ACD$ z przyprostokątnych: $\\frac{12 \\cdot 16}{2} = 96$ cm$^2$.',
          'To samo pole z przekątnej i wysokości: $\\frac{20 \\cdot |DS|}{2} = 96$, więc $10 \\cdot |DS| = 96$.',
          '$|DS| = 9{,}6$ cm.',
        ] },
      ],
      finalAnswer: '9,6 cm',
      explanation: [],
    },
  ],
};

export default sheet;
