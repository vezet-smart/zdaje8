// Egzamin ósmoklasisty z matematyki, 11 czerwca 2025 (CKE, termin dodatkowy).
// 21 zadań: 15 zamkniętych i 6 otwartych (16–21, w arkuszu na osobnej karcie rozwiązań).
// Treść zadań z arkusza i karty CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';

const INK = '#1D1B19';
const SOFT = '#E9E4DC';
const RED = '#E0362C';
const T = (x: number, y: number, t: string) => `<text x="${x}" y="${y}" font-style="italic" font-size="16" fill="${INK}">${t}</text>`;
const N = (x: number, y: number, t: string, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="13" fill="${INK}">${t}</text>`;

// Zad. 12: trapez prostokątny, krótsza podstawa 1 cm, wysokość 6 cm, dłuższa podstawa 9 cm.
const TRAP_12 = (() => {
  const k = 22, ox = 60, oy = 160;
  const P = (x: number, y: number) => `${ox + x * k},${oy - y * k}`;
  let g = `<polygon points="${P(0, 0)} ${P(9, 0)} ${P(1, 6)} ${P(0, 6)}" fill="${SOFT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  g += `<polyline points="${ox},${oy - 12} ${ox + 12},${oy - 12} ${ox + 12},${oy}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  g += `<polyline points="${ox},${oy - 6 * k + 12} ${ox + 12},${oy - 6 * k + 12} ${ox + 12},${oy - 6 * k}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  g += N(ox + k / 2, oy - 6 * k - 8, '1 cm') + N(ox - 8, oy - 3 * k + 4, '6 cm', 'end') + N(ox + 4.5 * k, oy + 20, '9 cm');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 190" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: układ współrzędnych z punktami A(−3, −1) i B(1, −1).
const GRID_14 = (() => {
  const u = 22, ox = 5 * u, oy = 4 * u;
  const X = (k: number) => ox + k * u, Y = (k: number) => oy - k * u;
  let g = '';
  for (let i = -5; i <= 5; i++) g += `<line x1="${X(i)}" y1="${Y(4)}" x2="${X(i)}" y2="${Y(-2)}" stroke="#d9d4cc"/>`;
  for (let j = -2; j <= 4; j++) g += `<line x1="${X(-5)}" y1="${Y(j)}" x2="${X(5)}" y2="${Y(j)}" stroke="#d9d4cc"/>`;
  g += `<line x1="${X(-5)}" y1="${Y(0)}" x2="${X(5) + 8}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<line x1="${X(0)}" y1="${Y(-2)}" x2="${X(0)}" y2="${Y(4) - 8}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<text x="${X(5) + 4}" y="${Y(0) + 18}" font-style="italic" font-size="14" fill="${INK}">x</text>`;
  g += `<text x="${X(0) - 16}" y="${Y(4) + 4}" font-style="italic" font-size="14" fill="${INK}">y</text>`;
  g += `<text x="${X(0) - 12}" y="${Y(0) + 16}" font-size="12" fill="${INK}">0</text>`;
  g += `<text x="${X(1) - 3}" y="${Y(0) + 16}" font-size="12" fill="${INK}">1</text>`;
  g += `<text x="${X(0) - 12}" y="${Y(1) + 4}" font-size="12" fill="${INK}">1</text>`;
  for (const [x, y, n] of [[-3, -1, 'A'], [1, -1, 'B']] as const)
    g += `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="${RED}"/>` + T(X(x) - 6, Y(y) + 20, n);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 250 170" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: pudełko a × b × c z sześcienną kostką w środku.
const BOX_15 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 170" font-family="DM Sans, sans-serif" font-style="italic" font-size="15" fill="${INK}">
<g fill="none" stroke="${INK}" stroke-width="1.5">
<polygon points="20,140 160,140 160,40 20,40"/><polygon points="20,40 50,15 190,15 160,40"/><polygon points="160,140 190,115 190,15 160,40"/>
<line x1="20" y1="140" x2="50" y2="115" stroke-dasharray="4 3"/><line x1="50" y1="115" x2="190" y2="115" stroke-dasharray="4 3"/><line x1="50" y1="115" x2="50" y2="15" stroke-dasharray="4 3"/>
</g>
<g fill="${SOFT}" stroke="${INK}" stroke-width="1.2"><rect x="108" y="96" width="44" height="44"/><polygon points="108,96 120,86 164,86 152,96"/><polygon points="152,140 164,130 164,86 152,96"/></g>
<text x="86" y="160">a</text><text x="180" y="138">b</text><text x="196" y="70">c</text></svg>`;

// Zad. 19: dwie osie liczbowe, każdy odcinek podzielony na 9 równych części.
const AXES_19 = (() => {
  const x0 = 30, u = 40;
  const axis = (y: number, pts: [number, string, string][]) => {
    let g = `<line x1="10" y1="${y}" x2="${x0 + 9 * u + 40}" y2="${y}" stroke="${INK}" stroke-width="1.5"/>`;
    g += `<polygon points="${x0 + 9 * u + 44},${y} ${x0 + 9 * u + 32},${y - 5} ${x0 + 9 * u + 32},${y + 5}" fill="${INK}"/>`;
    for (let i = 0; i <= 9; i++) g += `<line x1="${x0 + i * u}" y1="${y - 6}" x2="${x0 + i * u}" y2="${y + 6}" stroke="${INK}" stroke-width="1.5"/>`;
    for (const [i, name, val] of pts) {
      g += `<circle cx="${x0 + i * u}" cy="${y}" r="3.5" fill="${INK}"/>` + T(x0 + i * u - 5, y - 14, name);
      g += `<text x="${x0 + i * u}" y="${y + 24}" text-anchor="middle" font-size="14" ${/[a-z]/.test(val) ? 'font-style="italic" ' : ''}fill="${INK}">${val}</text>`;
    }
    return g;
  };
  const g = axis(40, [[0, 'K', '0'], [2, 'L', '5'], [9, 'M', 'x']]) + axis(120, [[0, 'P', '0'], [3, 'R', 'y'], [9, 'S', '18']]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 160" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2025-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2025 (termin dodatkowy)',
  date: '2025-06-11',
  source: 'Arkusz CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2025-czerwiec-01', skill: 'Średnia arytmetyczna i suma', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe', 'wykres'],
      intro: ['Robert rozpoczął czytanie książki we wtorek i zakończył w sobotę. W tabeli podano liczbę stron, które Robert przeczytał w kolejnych dniach tygodnia od wtorku do piątku.'],
      table: { head: ['Dzień tygodnia', 'wtorek', 'środa', 'czwartek', 'piątek'], rows: [['Liczba przeczytanych stron książki', '$55$', '$68$', '$72$', '$49$']] },
      instruction: 'Od wtorku do soboty włącznie Robert czytał dziennie średnio $60$ stron tej książki. Ile stron tej książki Robert przeczytał w sobotę? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$46$' }, { label: 'B', text: '$56$' }, { label: 'C', text: '$75$' }, { label: 'D', text: '$76$' }],
      answer: 'B',
      explanation: [
        'Od wtorku do soboty to $5$ dni. Średnio $60$ stron dziennie daje razem $5 \\cdot 60 = 300$ stron.',
        'Od wtorku do piątku: $55 + 68 + 72 + 49 = 244$ strony.',
        'W sobotę: $300 - 244 = 56$ stron.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-02', skill: 'Działania na ułamkach', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Zapisywano kolejno liczby według następującej zasady:', '• liczbę $6$ zapisano jako pierwszą', '• każda następna zapisana liczba była połową liczby poprzedniej.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Piątą liczbą, którą zapisano, jest',
      options: [{ label: 'A', text: '$\\frac{3}{2}$' }, { label: 'B', text: '$\\frac{3}{4}$' }, { label: 'C', text: '$\\frac{3}{8}$' }, { label: 'D', text: '$\\frac{3}{16}$' }],
      answer: 'C',
      explanation: [
        'Wypisujemy po kolei: $6$, $3$, $\\frac{3}{2}$, $\\frac{3}{4}$, $\\frac{3}{8}$.',
        'Piąta liczba to $\\frac{3}{8}$. Liczba $6$ jest pierwsza, więc połowę bierzemy tylko $4$ razy.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-03', skill: 'Zamiana jednostek czasu i dzielenie z resztą', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Martyna przez $20$ minut słuchała kolejno nagrań ćwiczeń językowych. Czas odtwarzania nagrania każdego ćwiczenia w całości jest równy $250$ sekund.'],
      instruction: 'Ile najwięcej ćwiczeń w całości Martyna mogła wysłuchać w tym czasie? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$4$' }, { label: 'B', text: '$5$' }, { label: 'C', text: '$8$' }, { label: 'D', text: '$12$' }],
      answer: 'A',
      explanation: [
        '$20$ minut to $20 \\cdot 60 = 1200$ sekund.',
        '$1200 : 250 = 4{,}8$. Pełnych nagrań mieści się $4$, piąte nie zdąży się skończyć.',
        'Sprawdzenie: $4 \\cdot 250 = 1000$ s, a $5 \\cdot 250 = 1250$ s, czyli więcej niż $1200$ s.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-04', skill: 'Działania na potęgach', number: 4, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Iloraz $9^4 : 3^2$ jest równy $3^2$.', answer: 'F' },
        { text: 'Liczba $3^8$ jest trzy razy większa od iloczynu $3^5 \\cdot 3^2$.', answer: 'P' },
      ],
      explanation: [
        '$9 = 3^2$, więc $9^4 = (3^2)^4 = 3^8$. Wtedy $3^8 : 3^2 = 3^6$, a nie $3^2$.',
        '$3^5 \\cdot 3^2 = 3^7$. Trzy razy więcej to $3 \\cdot 3^7 = 3^8$. Drugie zdanie jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-05', skill: 'Podzielność liczb', number: 5, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: ['Dane są liczby: $k = 69$ oraz $m = 83$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Suma liczb $k$ i $m$ jest podzielna przez $4$.', answer: 'P' },
        { text: 'Iloczyn liczb $k$ i $m$ jest podzielny przez $3$.', answer: 'P' },
      ],
      explanation: [
        '$69 + 83 = 152$, a $152 : 4 = 38$. Suma dzieli się przez $4$.',
        '$69 = 3 \\cdot 23$. Jeśli jeden czynnik dzieli się przez $3$, to cały iloczyn też. Nie trzeba mnożyć.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-06', skill: 'Prawdopodobieństwo i obwody figur', number: 6, points: 1, kind: 'pair', dzialy: ['dane-prawdopodobienstwo', 'figury-plaskie'],
      intro: [
        'W pudełku jest $18$ kart jednakowej wielkości. Na każdej z nich narysowano jedną figurę geometryczną. Wśród tych kart',
        '• jest pięć kart z narysowanym trójkątem równobocznym o boku długości $6$ cm',
        '• są cztery karty z narysowanym kwadratem o boku długości $7$ cm',
        '• jest dziewięć kart z narysowanym pięciokątem foremnym o boku długości $2$ cm.',
        'Z pudełka wylosowano jedną kartę.',
      ],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Prawdopodobieństwo, że wylosowano kartę z narysowanym kwadratem, jest równe ___.', options: [{ label: 'A', text: '$\\frac{1}{18}$' }, { label: 'B', text: '$\\frac{2}{9}$' }], answer: 'B' },
        { text: 'Prawdopodobieństwo, że wylosowano kartę z narysowaną figurą o obwodzie mniejszym od $18$ cm, jest równe ___.', options: [{ label: 'C', text: '$\\frac{1}{2}$' }, { label: 'D', text: '$\\frac{7}{9}$' }], answer: 'C' },
      ],
      explanation: [
        'Kart z kwadratem jest $4$ na $18$: $\\frac{4}{18} = \\frac{2}{9}$.',
        'Obwody: trójkąt $3 \\cdot 6 = 18$ cm, kwadrat $4 \\cdot 7 = 28$ cm, pięciokąt $5 \\cdot 2 = 10$ cm.',
        'Mniej niż $18$ cm ma tylko pięciokąt. Trójkąt ma dokładnie $18$ cm, a „mniejszy od” go nie obejmuje. Zatem $\\frac{9}{18} = \\frac{1}{2}$.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-07', skill: 'Ułamek z liczby', number: 7, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Jurek przejechał rowerem $12$ km, co stanowiło $\\frac{2}{3}$ długości zaplanowanej trasy.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Połowa zaplanowanej trasy ma długość',
      options: [{ label: 'A', text: '$6$ km' }, { label: 'B', text: '$8$ km' }, { label: 'C', text: '$9$ km' }, { label: 'D', text: '$10$ km' }],
      answer: 'C',
      explanation: [
        '$\\frac{2}{3}$ trasy to $12$ km, więc $\\frac{1}{3}$ trasy to $6$ km.',
        'Cała trasa: $3 \\cdot 6 = 18$ km. Połowa trasy: $9$ km.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-08', skill: 'Równanie z ułamkiem', number: 8, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Dane jest równanie $$5 + \\frac{1 - x}{2} = 2(x - 1)$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Rozwiązaniem tego równania jest liczba',
      options: [{ label: 'A', text: '$2$' }, { label: 'B', text: '$2\\frac{1}{2}$' }, { label: 'C', text: '$3$' }, { label: 'D', text: '$4\\frac{1}{3}$' }],
      answer: 'C',
      explanation: [
        'Mnożymy obie strony przez $2$: $10 + 1 - x = 4x - 4$.',
        'Porządkujemy: $11 + 4 = 4x + x$, czyli $15 = 5x$ i $x = 3$.',
        'Sprawdzenie: $5 + \\frac{1 - 3}{2} = 5 - 1 = 4$ oraz $2 \\cdot (3 - 1) = 4$.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-09', skill: 'Pole rombu i kwadratu', number: 9, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dane są dwie figury: kwadrat $K$ i romb $R$. Długość boku kwadratu $K$ jest równa $8$. Iloczyn długości przekątnych rombu $R$ jest równy $64$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole rombu $R$ jest równe $32$.', answer: 'P' },
        { text: 'Pole kwadratu $K$ jest równe polu rombu $R$.', answer: 'F' },
      ],
      explanation: [
        'Pole rombu to połowa iloczynu przekątnych: $\\frac{64}{2} = 32$.',
        'Pole kwadratu: $8 \\cdot 8 = 64$. To dwa razy więcej niż pole rombu.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-10', skill: 'Kąty w trójkącie', number: 10, points: 1, kind: 'choice', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: [
        'Karol wie, że suma miar kątów wewnętrznych trójkąta jest równa $180°$, i na tej podstawie zapisał trzy wnioski.',
        'Wniosek 1. Skoro suma miar kątów wewnętrznych trójkąta jest równa $180°$, to trójkąt nie może mieć dwóch kątów wewnętrznych prostych ani dwóch kątów wewnętrznych rozwartych.',
        'Wniosek 2. Ponieważ trójkąt nie może mieć dwóch kątów wewnętrznych rozwartych, więc nie istnieje trójkąt rozwartokątny równoramienny.',
        'Wniosek 3. Jeśli suma miar dwóch kątów wewnętrznych trójkąta jest większa od $90°$, to trzeci kąt wewnętrzny tego trójkąta jest ostry.',
      ],
      instruction: 'Które z wniosków zapisanych przez Karola są prawdziwe? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko 1. i 3.' }, { label: 'B', text: 'Tylko 1. i 2.' }, { label: 'C', text: 'Tylko 2. i 3.' }, { label: 'D', text: '1., 2. i 3.' }],
      answer: 'A',
      explanation: [
        'Wniosek 1: dwa kąty proste dają już $180°$, a dwa rozwarte więcej. Na trzeci kąt nic nie zostaje. Prawda.',
        'Wniosek 2: w trójkącie równoramiennym rozwarty może być kąt między ramionami, np. $120°$, $30°$, $30°$. Taki trójkąt istnieje, więc wniosek jest fałszywy.',
        'Wniosek 3: trzeci kąt to $180°$ minus coś większego od $90°$, czyli mniej niż $90°$. Prawda.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-11', skill: 'Zapisywanie zależności wyrażeniem', number: 11, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Kasia jest $3$ razy starsza od Ani. Ola jest o $2$ lata starsza od Kasi. Oznaczymy przez $x$ wiek Ani.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Łączny wiek Kasi, Ani i Oli opisuje wyrażenie',
      options: [{ label: 'A', text: '$3x + 5$' }, { label: 'B', text: '$4x + 2$' }, { label: 'C', text: '$5x + 2$' }, { label: 'D', text: '$7x + 2$' }],
      answer: 'D',
      explanation: [
        'Ania: $x$. Kasia: $3x$. Ola: $3x + 2$.',
        'Razem: $x + 3x + (3x + 2) = 7x + 2$.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-12', skill: 'Trapez: pole i twierdzenie Pitagorasa', number: 12, points: 1, kind: 'pair', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono trapez prostokątny oraz podano długości trzech jego boków.'],
      figure: { src: TRAP_12, alt: 'Trapez prostokątny: krótsza podstawa 1 cm, ramię prostopadłe do podstaw 6 cm, dłuższa podstawa 9 cm.', width: 280 },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Pole tego trapezu jest równe ___.', options: [{ label: 'A', text: '$30$ cm$^2$' }, { label: 'B', text: '$60$ cm$^2$' }], answer: 'A' },
        { text: 'Najdłuższy bok tego trapezu ma długość ___.', options: [{ label: 'C', text: '$9$ cm' }, { label: 'D', text: '$10$ cm' }], answer: 'D' },
      ],
      explanation: [
        'Pole: $\\frac{(1 + 9) \\cdot 6}{2} = 30$ cm$^2$.',
        'Ukośne ramię to przeciwprostokątna trójkąta o przyprostokątnych $6$ cm i $9 - 1 = 8$ cm.',
        'Z twierdzenia Pitagorasa: $6^2 + 8^2 = 100$, więc ramię ma $10$ cm. Jest dłuższe niż podstawa $9$ cm.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-13', skill: 'Pole i objętość sześcianu', number: 13, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Pole powierzchni całkowitej sześcianu jest równe $150$ cm$^2$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Objętość tego sześcianu jest równa',
      options: [{ label: 'A', text: '$25$ cm$^3$' }, { label: 'B', text: '$125$ cm$^3$' }, { label: 'C', text: '$625$ cm$^3$' }, { label: 'D', text: '$750$ cm$^3$' }],
      answer: 'B',
      explanation: [
        'Sześcian ma $6$ jednakowych ścian. Jedna ściana: $150 : 6 = 25$ cm$^2$.',
        'Ściana jest kwadratem o polu $25$, więc krawędź ma $5$ cm.',
        'Objętość: $5^3 = 125$ cm$^3$.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-14', skill: 'Czworokąty w układzie współrzędnych', number: 14, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W układzie współrzędnych $(x, y)$ zaznaczono kolejne wierzchołki $A$ i $B$ pewnego czworokąta $ABCD$. Punkty $A$ i $B$ są punktami kratowymi. Pozostałe wierzchołki czworokąta mają współrzędne $C = (3, y_C)$ oraz $D = (-1, y_D)$, gdzie $y_C$ jest liczbą całkowitą dodatnią oraz $y_C = y_D$.'],
      figure: { src: GRID_14, alt: 'Układ współrzędnych na kratkach z punktami A(−3, −1) i B(1, −1).', width: 280 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Czworokąt $ABCD$ jest równoległobokiem.', answer: 'P' },
        { text: 'Dla $y_C = y_D = 3$ czworokąt $ABCD$ jest rombem.', answer: 'F' },
      ],
      explanation: [
        'Z rysunku: $A = (-3, -1)$, $B = (1, -1)$, więc $AB$ jest poziomy i ma długość $4$.',
        '$D = (-1, y)$ i $C = (3, y)$ leżą na jednej poziomej linii, a $DC$ też ma długość $4$. Dwa przeciwległe boki są równoległe i równe, więc to równoległobok, bez względu na $y$.',
        'Dla $y = 3$: bok $AD$ łączy $(-3, -1)$ z $(-1, 3)$, czyli $2$ kratki w bok i $4$ w górę. $|AD|^2 = 2^2 + 4^2 = 20$, a $|AB|^2 = 16$. Boki nie są równe, więc to nie romb.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-15', skill: 'Ułamek z liczby i objętość prostopadłościanu', number: 15, points: 1, kind: 'choice', dzialy: ['bryly', 'liczby'],
      intro: ['Sześcienną kostkę o objętości $1$ dm$^3$ włożono do prostopadłościennego pudełka, którego krawędzie oznaczono literami $a$, $b$, $c$ (zobacz rysunek). Długość krawędzi sześciennej kostki stanowi $\\frac{1}{3}$ długości krawędzi $a$, $\\frac{1}{2}$ długości krawędzi $b$ i $\\frac{2}{5}$ długości krawędzi $c$.'],
      figure: { src: BOX_15, alt: 'Prostopadłościenne pudełko o krawędziach a, b, c, w środku mała sześcienna kostka.', width: 240 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Objętość tego pudełka jest równa',
      options: [{ label: 'A', text: '$12$ dm$^3$' }, { label: 'B', text: '$18$ dm$^3$' }, { label: 'C', text: '$10$ dm$^3$' }, { label: 'D', text: '$15$ dm$^3$' }],
      answer: 'D',
      explanation: [
        'Kostka o objętości $1$ dm$^3$ ma krawędź $1$ dm.',
        '$1$ dm to $\\frac{1}{3}$ krawędzi $a$, więc $a = 3$ dm. To $\\frac{1}{2}$ krawędzi $b$, więc $b = 2$ dm. To $\\frac{2}{5}$ krawędzi $c$, więc $c = 1 : \\frac{2}{5} = 2{,}5$ dm.',
        'Objętość: $3 \\cdot 2 \\cdot 2{,}5 = 15$ dm$^3$.',
      ],
    },
    {
      id: 'cke-2025-czerwiec-16', skill: 'Procent od procentu', number: 16, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['uzasadnienie', 'tekstowe'],
      intro: ['Takie same hulajnogi są sprzedawane w sklepach A, B, C. W sklepie B cena hulajnogi stanowi $80\\%$ ceny hulajnogi w sklepie A. W sklepie C cena hulajnogi stanowi $120\\%$ ceny hulajnogi w sklepie B.'],
      instruction: 'Uzasadnij, że cena hulajnogi w sklepie C jest niższa od ceny hulajnogi w sklepie A. Zapisz obliczenia.',
      hint: 'Oznacz literą cenę w sklepie A i zapisz za jej pomocą cenę w B, a potem w C. Sprawdzenie na jednej przykładowej cenie nie wystarczy.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne wyrażenie jednej zmiennej opisujące cenę w C przez cenę w A, prawidłowe obliczenia i uzasadnienie, że cena w C jest niższa (np. 0,96x < x). LUB poprawny rysunek zależności między cenami w A i C z poprawnym uzasadnieniem.' },
        { points: 1, description: 'Poprawne wyrażenie jednej zmiennej opisujące cenę w C przez cenę w A, np. 0,8x · 1,2 albo (6/5) · (4/5) · x albo 0,8x + 0,16x. LUB poprawny rysunek zależności między cenami w A i C.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: uzasadnienie tylko dla wybranych cen (np. 100 zł) daje 0 punktów.' },
      ],
      solutions: [
        { label: 'Wyrażenie z jedną zmienną', steps: [
          '$x$ – cena w sklepie A. Cena w B: $0{,}8x$.',
          'Cena w C: $1{,}2 \\cdot 0{,}8x = 0{,}96x$.',
          '$0{,}96x < x$, bo $x > 0$. Cena w C to $96\\%$ ceny w A, czyli jest niższa.',
        ] },
      ],
      finalAnswer: 'Cena w C = 0,96 ceny w A, czyli jest niższa',
      explanation: [],
    },
    {
      id: 'cke-2025-czerwiec-17', skill: 'Ułamek z liczby w kilku krokach', number: 17, points: 3, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Kamil otrzymał $300$ złotych na zakup koszulki i torby sportowej. Na koszulkę wydał $\\frac{1}{5}$ tej kwoty. Za torbę sportową zapłacił $\\frac{3}{5}$ kwoty, która została mu po zakupie koszulki.'],
      instruction: 'Oblicz, ile złotych zostało Kamilowi po zakupach. Zapisz obliczenia.',
      hint: 'Uważaj, od czego liczysz ułamek: $\\frac{3}{5}$ dotyczy tego, co zostało po koszulce, a nie całych $300$ zł.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 96 zł.' },
        { points: 2, description: 'Poprawne wyrażenie prowadzące do ceny torby, np. 3/5 · [300 − (1/5 · 300)] albo 3/5 · 240. LUB poprawny sposób obliczenia, jaka część kwoty została, np. 1 − (1/5 + 12/25).' },
        { points: 1, description: 'Poprawne wyrażenie prowadzące do kwoty po zakupie koszulki, np. 300 − (1/5 · 300) albo 4/5 · 300. LUB poprawny sposób obliczenia, jaką częścią całej kwoty jest torba, np. 3/5 · 4/5.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Koszulka: $\\frac{1}{5} \\cdot 300 = 60$ zł. Zostało $300 - 60 = 240$ zł.',
          'Torba: $\\frac{3}{5} \\cdot 240 = 144$ zł.',
          'Zostało: $240 - 144 = 96$ zł.',
        ] },
        { label: 'Przez ułamki', steps: [
          'Po koszulce zostaje $\\frac{4}{5}$ kwoty. Po torbie zostaje $\\frac{2}{5}$ z tego, czyli $\\frac{2}{5} \\cdot \\frac{4}{5} = \\frac{8}{25}$ kwoty.',
          '$\\frac{8}{25} \\cdot 300 = 96$ zł.',
        ] },
      ],
      finalAnswer: '96 zł',
      explanation: [],
    },
    {
      id: 'cke-2025-czerwiec-18', skill: 'Prędkość, droga i czas', number: 18, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Kuba i Paweł wyruszyli o godzinie $8{:}44$ ze szkoły na basen tą samą trasą o długości $7{,}5$ km. Kuba wyruszył skuterem i dojechał na basen o $9{:}06$. Paweł przejechał tę trasę rowerem elektrycznym z prędkością $18\\,\\frac{\\text{km}}{\\text{h}}$.'],
      instruction: 'Oblicz, który z chłopców przejechał tę trasę w krótszym czasie. Zapisz obliczenia.',
      hint: 'Porównaj czasy w minutach. Czas Kuby odczytasz z zegara, czas Pawła policz z drogi i prędkości.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie i porównanie czasów skutera i roweru z jednostkami (np. 22 min i 25 min) oraz poprawny wniosek. LUB obliczenie prędkości skutera (20 5/11 km/h), porównanie z 18 km/h i poprawny wniosek.' },
        { points: 1, description: 'Poprawny sposób obliczenia czasu roweru, np. t = 7,5 km : 18 km/h. LUB zależność prędkości skutera od drogi i czasu oraz poprawny sposób obliczenia czasu skutera (9:06 − 8:44). LUB poprawna proporcja, np. t / 60 min = 7,5 km / 18 km.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Porównanie czasów', steps: [
          'Kuba: od $8{:}44$ do $9{:}06$ mija $22$ minuty.',
          'Paweł: $7{,}5 : 18 = \\frac{5}{12}$ h, czyli $\\frac{5}{12} \\cdot 60 = 25$ minut.',
          '$22$ min $< 25$ min, więc Kuba przejechał trasę w krótszym czasie.',
        ] },
        { label: 'Porównanie prędkości', steps: [
          'Kuba jechał $22$ min $= \\frac{22}{60}$ h. Prędkość: $7{,}5 : \\frac{22}{60} = \\frac{450}{22} = 20\\frac{5}{11}$ km/h.',
          '$20\\frac{5}{11}$ km/h $> 18$ km/h, więc Kuba jechał szybciej i był krócej w drodze.',
        ] },
      ],
      finalAnswer: 'Kuba (22 min) szybciej niż Paweł (25 min)',
      explanation: [],
    },
    {
      id: 'cke-2025-czerwiec-19', skill: 'Oś liczbowa', number: 19, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['wykres'],
      intro: [
        'Dane są dwie osie liczbowe (zobacz rysunek).',
        'Na pierwszej z nich zaznaczono punkty $K$, $L$, $M$ oraz podano współrzędne punktów $K$ i $L$. Odcinek $KM$ jest podzielony na $9$ równych części.',
        'Na drugiej osi liczbowej zaznaczono punkty $P$, $R$, $S$ oraz podano współrzędne punktów $P$ i $S$. Odcinek $PS$ jest podzielony na $9$ równych części.',
      ],
      figure: { src: AXES_19, alt: 'Pierwsza oś: K = 0 na pierwszej kresce, L = 5 na trzeciej, M = x na ostatniej, dziesiątej kresce. Druga oś: P = 0 na pierwszej kresce, R = y na czwartej, S = 18 na ostatniej.', width: 460 },
      instruction: 'Oblicz iloczyn $x \\cdot y$. Zapisz obliczenia.',
      hint: 'Na każdej osi policz najpierw, ile wynosi jedna część. Pamiętaj, że osie mają różne podziałki.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia iloczynu współrzędnych M i R, prawidłowe obliczenia i wynik 135.' },
        { points: 1, description: 'Poprawny sposób wyznaczenia współrzędnej punktu M. LUB poprawny sposób wyznaczenia współrzędnej punktu R. LUB poprawne ustalenie długości jednej części na obu osiach (2,5 na pierwszej i 2 na drugiej).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Długość jednej części', steps: [
          'Pierwsza oś: od $K = 0$ do $L = 5$ są $2$ części, więc jedna część to $2{,}5$. $M$ leży $9$ części od $K$: $x = 9 \\cdot 2{,}5 = 22{,}5$.',
          'Druga oś: od $P = 0$ do $S = 18$ jest $9$ części, więc jedna część to $2$. $R$ leży $3$ części od $P$: $y = 3 \\cdot 2 = 6$.',
          '$x \\cdot y = 22{,}5 \\cdot 6 = 135$.',
        ] },
      ],
      finalAnswer: 'x = 22,5, y = 6, x · y = 135',
      explanation: [],
    },
    {
      id: 'cke-2025-czerwiec-20', skill: 'Trójkąt równoramienny: obwód, Pitagoras i pole', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Obwód trójkąta równoramiennego jest równy $36$ cm. Ramię tego trójkąta jest o $3$ cm dłuższe od jego podstawy.'],
      instruction: 'Oblicz pole tego trójkąta. Zapisz obliczenia.',
      hint: 'Najpierw równanie z obwodu na długość podstawy. Wysokość opuszczona na podstawę dzieli ją na pół, więc wysokość dostaniesz z twierdzenia Pitagorasa.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola, prawidłowe obliczenia i wynik 60 cm².' },
        { points: 2, description: 'Poprawny sposób obliczenia boków oraz poprawna zależność z Pitagorasa na wysokość, np. 2(x + 3) + x = 36 oraz h² + (½x)² = (x + 3)², gdzie x to podstawa. LUB poprawny sposób obliczenia pola z poprawnie obliczoną podstawą 10, np. P = 10 · h / 2.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą na podstawę, np. 2(x + 3) + x = 36, albo na ramię, np. 2x + x − 3 = 36. LUB poprawne wyrażenia arytmetyczne prowadzące do długości jednego z boków.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Równanie, potem Pitagoras', steps: [
          '$x$ – podstawa, $x + 3$ – ramię. Obwód: $x + 2(x + 3) = 36$, czyli $3x + 6 = 36$ i $x = 10$ cm. Ramię: $13$ cm.',
          'Wysokość dzieli podstawę na dwa odcinki po $5$ cm. Z twierdzenia Pitagorasa: $h^2 = 13^2 - 5^2 = 169 - 25 = 144$, więc $h = 12$ cm.',
          'Pole: $\\frac{1}{2} \\cdot 10 \\cdot 12 = 60$ cm$^2$.',
        ] },
      ],
      finalAnswer: '60 cm²',
      explanation: [],
    },
    {
      id: 'cke-2025-czerwiec-21', skill: 'Objętość ostrosłupa', number: 21, points: 3, kind: 'open', dzialy: ['bryly'], tagi: ['tekstowe'],
      intro: ['Dany jest ostrosłup prawidłowy czworokątny, którego krawędź podstawy ma długość $3{,}5$ cm. Wysokość ostrosłupa jest o $8$ cm mniejsza od obwodu jego podstawy.'],
      instruction: 'Oblicz objętość tego ostrosłupa. Zapisz obliczenia.',
      hint: 'Podstawa to kwadrat. Policz jej obwód, z niego wysokość, a potem użyj wzoru $V = \\frac{1}{3} \\cdot P_p \\cdot H$.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia objętości, prawidłowe obliczenia i wynik z jednostką: 24,5 cm³.' },
        { points: 2, description: 'Poprawny sposób obliczenia pola podstawy oraz poprawny sposób obliczenia wysokości ostrosłupa.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola podstawy. LUB poprawny sposób obliczenia wysokości ostrosłupa.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: brak lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Wzór na objętość', steps: [
          'Pole podstawy: $3{,}5^2 = 12{,}25$ cm$^2$.',
          'Obwód podstawy: $4 \\cdot 3{,}5 = 14$ cm. Wysokość: $14 - 8 = 6$ cm.',
          '$V = \\frac{1}{3} \\cdot 12{,}25 \\cdot 6 = 12{,}25 \\cdot 2 = 24{,}5$ cm$^3$.',
        ] },
      ],
      finalAnswer: '24,5 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
