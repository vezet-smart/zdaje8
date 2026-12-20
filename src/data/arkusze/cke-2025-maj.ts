// Egzamin ósmoklasisty z matematyki, 14 maja 2025 (CKE, termin główny, wersja X).
// 21 zadań: 15 zamkniętych i 6 otwartych (16–21, w arkuszu na osobnej karcie rozwiązań).
// Kryteria oceniania przepisane z „Zasad oceniania rozwiązań zadań” CKE.
// Treść przepisana z arkusza CKE, rysunki narysowane na nowo. Wyjaśnienia napisane od zera.
import type { Sheet } from '../types.js';
import { barChartH, polygon } from '../figures.js';

const INK = '#1D1B19';
const SOFT = '#E9E4DC';
const RED = '#E0362C';
const T = (x: number, y: number, t: string, extra = '') =>
  `<text x="${x}" y="${y}" font-style="italic" font-size="16" fill="${INK}" ${extra}>${t}</text>`;

// Zad. 11: trójkąt prostokątny ABC, kąt prosty przy B, D środek AB.
const TRI_11 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 190" font-family="DM Sans, sans-serif">
<polygon points="130,160 240,160 240,22" fill="${SOFT}"/>
<polygon points="20,160 240,160 240,22" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<line x1="130" y1="160" x2="240" y2="22" stroke="${INK}" stroke-width="2"/>
<polyline points="226,160 226,146 240,146" fill="none" stroke="${INK}" stroke-width="1.2"/>
${T(6, 178, 'A')}${T(124, 180, 'D')}${T(246, 178, 'B')}${T(246, 22, 'C')}
<text x="75" y="178" text-anchor="middle" font-size="13" fill="${INK}">30 cm</text>
<text x="185" y="178" text-anchor="middle" font-size="13" fill="${INK}">30 cm</text>
<text x="160" y="82" font-size="13" fill="${INK}" transform="rotate(-51 160 82)">50 cm</text></svg>`;

// Zad. 12: oś liczbowa, odcinek AC podzielony na 6 równych części.
const AXIS_12 = (() => {
  const x0 = 30, u = 60, y = 50;
  let g = `<line x1="10" y1="${y}" x2="${x0 + 6 * u + 40}" y2="${y}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<polygon points="${x0 + 6 * u + 44},${y} ${x0 + 6 * u + 32},${y - 5} ${x0 + 6 * u + 32},${y + 5}" fill="${INK}"/>`;
  for (let i = 0; i <= 6; i++) g += `<line x1="${x0 + i * u}" y1="${y - 7}" x2="${x0 + i * u}" y2="${y + 7}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<circle cx="${x0 + 2.5 * u}" cy="${y}" r="3.5" fill="${INK}"/>`;
  g += T(x0 - 5, y - 14, 'A') + T(x0 + 2.5 * u - 5, y - 14, 'B') + T(x0 + 6 * u - 5, y - 14, 'C');
  g += `<text x="${x0 + u}" y="${y + 26}" text-anchor="middle" font-size="14" fill="${INK}">56</text>`;
  g += `<text x="${x0 + 4 * u}" y="${y + 26}" text-anchor="middle" font-size="14" fill="${INK}">83</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 90" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: trapez ABCD = kwadrat AEGD + trójkąt EFG + romb FBCG.
const TRAP_13 = (() => {
  const k = 12, ox = 20, oy = 110; // 1 jednostka = 12 px
  const P = (x: number, y: number) => `${ox + x * k},${oy - y * k}`;
  let g = `<polygon points="${P(0, 0)} ${P(24, 0)} ${P(16, 6)} ${P(0, 6)}" fill="${SOFT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  g += `<line x1="${ox + 6 * k}" y1="${oy}" x2="${ox + 6 * k}" y2="${oy - 6 * k}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<line x1="${ox + 6 * k}" y1="${oy - 6 * k}" x2="${ox + 14 * k}" y2="${oy}" stroke="${INK}" stroke-width="1.5"/>`;
  g += T(ox - 14, oy + 6, 'A') + T(ox + 6 * k - 5, oy + 20, 'E') + T(ox + 14 * k - 5, oy + 20, 'F') + T(ox + 24 * k + 4, oy + 6, 'B');
  g += T(ox - 14, oy - 6 * k - 2, 'D') + T(ox + 6 * k - 5, oy - 6 * k - 8, 'G') + T(ox + 16 * k + 4, oy - 6 * k - 2, 'C');
  g += `<text x="${ox + 6 * k - 14}" y="${oy - 3 * k + 5}" font-size="14" fill="${INK}">6</text>`;
  g += `<text x="${ox + 10 * k}" y="${oy + 18}" text-anchor="middle" font-size="14" fill="${INK}">8</text>`;
  g += `<text x="${ox + 10 * k + 8}" y="${oy - 3 * k - 4}" font-size="14" fill="${INK}">10</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 140" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: układ współrzędnych z punktami A, C, D (bez B).
const GRID_14 = (() => {
  const u = 22, ox = 7 * u, oy = 5 * u;
  const X = (k: number) => ox + k * u, Y = (k: number) => oy - k * u;
  let g = '';
  for (let i = -7; i <= 7; i++) g += `<line x1="${X(i)}" y1="${Y(5)}" x2="${X(i)}" y2="${Y(-4)}" stroke="#d9d4cc"/>`;
  for (let j = -4; j <= 5; j++) g += `<line x1="${X(-7)}" y1="${Y(j)}" x2="${X(7)}" y2="${Y(j)}" stroke="#d9d4cc"/>`;
  g += `<line x1="${X(-7)}" y1="${Y(0)}" x2="${X(7) + 8}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<line x1="${X(0)}" y1="${Y(-4)}" x2="${X(0)}" y2="${Y(5) - 8}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<text x="${X(7) + 4}" y="${Y(0) + 18}" font-style="italic" font-size="14" fill="${INK}">x</text>`;
  g += `<text x="${X(0) - 16}" y="${Y(5) + 4}" font-style="italic" font-size="14" fill="${INK}">y</text>`;
  g += `<text x="${X(0) - 12}" y="${Y(0) + 16}" font-size="12" fill="${INK}">0</text>`;
  g += `<text x="${X(1) - 3}" y="${Y(0) + 16}" font-size="12" fill="${INK}">1</text>`;
  g += `<text x="${X(0) - 12}" y="${Y(1) + 4}" font-size="12" fill="${INK}">1</text>`;
  for (const [x, y, n] of [[-3, -2, 'A'], [4, 2, 'C'], [-1, 2, 'D']] as const)
    g += `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="${RED}"/>` + T(X(x) - 16, Y(y) - 6, n);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 330 240" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: prostopadłościan 5 × 6 × 7.
const BOX_15 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" font-family="DM Sans, sans-serif" font-size="14" fill="${INK}">
<g fill="none" stroke="${INK}" stroke-width="1.5">
<polygon points="30,170 100,170 100,50 30,50"/><polygon points="30,50 70,20 140,20 100,50"/><polygon points="100,170 140,140 140,20 100,50"/>
<line x1="30" y1="170" x2="70" y2="140" stroke-dasharray="4 3"/><line x1="70" y1="140" x2="140" y2="140" stroke-dasharray="4 3"/><line x1="70" y1="140" x2="70" y2="20" stroke-dasharray="4 3"/>
</g><text x="62" y="188">5</text><text x="126" y="166">6</text><text x="84" y="114">7</text></svg>`;

// Zad. 18: trapez ABCD, odcinek EC, kąty 48° i 57°.
const TRAP_18 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 170" font-family="DM Sans, sans-serif">
<polygon points="20,140 280,140 190,30 60,30" fill="${SOFT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<line x1="150" y1="140" x2="190" y2="30" stroke="${INK}" stroke-width="2"/>
<path d="M 247.7,140 A 32 32 0 0 1 259.7,115.2" fill="none" stroke="${INK}" stroke-width="1.2"/>
<path d="M 180.4,56.3 A 28 28 0 0 0 207.7,51.7" fill="none" stroke="${INK}" stroke-width="1.2"/>
<text x="218" y="133" font-size="13" fill="${INK}">48°</text><text x="186" y="74" font-size="13" fill="${INK}">57°</text>
${T(6, 156, 'A')}${T(144, 158, 'E')}${T(284, 156, 'B')}${T(194, 24, 'C')}${T(46, 24, 'D')}</svg>`;

// Zad. 20: kwadrat ABCD, AB i CD na 3 części, AD i BC na 5 części, E na BC, F na CD.
const SQ_20 = (() => {
  const s = 150, ox = 30, oy = 175; // A = (ox, oy)
  const P = (x: number, y: number) => `${ox + (x * s) / 15},${oy - (y * s) / 15}`;
  let g = `<polygon points="${P(0, 0)} ${P(15, 6)} ${P(15, 15)} ${P(10, 15)}" fill="${SOFT}"/>`;
  g += `<polygon points="${P(0, 0)} ${P(15, 0)} ${P(15, 15)} ${P(0, 15)}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  g += `<polyline points="${P(10, 15)} ${P(0, 0)} ${P(15, 6)}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  const tick = (x: number, y: number, vert: boolean) => {
    const cx = ox + (x * s) / 15, cy = oy - (y * s) / 15;
    return vert ? `<line x1="${cx}" y1="${cy - 5}" x2="${cx}" y2="${cy + 5}" stroke="${INK}" stroke-width="1.5"/>` : `<line x1="${cx - 5}" y1="${cy}" x2="${cx + 5}" y2="${cy}" stroke="${INK}" stroke-width="1.5"/>`;
  };
  for (const x of [5, 10]) g += tick(x, 0, true) + tick(x, 15, true);
  for (const y of [3, 6, 9, 12]) g += tick(0, y, false) + tick(15, y, false);
  g += T(ox - 16, oy + 14, 'A') + T(ox + s + 6, oy + 14, 'B') + T(ox + s + 6, oy - s - 4, 'C') + T(ox - 16, oy - s - 4, 'D');
  g += T(ox + s + 8, oy - (6 * s) / 15 + 5, 'E') + T(ox + (10 * s) / 15 - 4, oy - s - 8, 'F');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 21: ostrosłup prawidłowy czworokątny z wysokością ściany bocznej 12 cm.
const PYR_21 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170" font-family="DM Sans, sans-serif">
<polygon points="20,150 180,150 250,100 120,20" fill="${SOFT}"/>
<g fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">
<polyline points="20,150 180,150 250,100"/><line x1="120" y1="20" x2="20" y2="150"/><line x1="120" y1="20" x2="180" y2="150"/><line x1="120" y1="20" x2="250" y2="100"/>
<polyline points="20,150 90,100 250,100" stroke-dasharray="4 3"/><line x1="120" y1="20" x2="90" y2="100" stroke-dasharray="4 3"/>
</g>
<line x1="120" y1="20" x2="215" y2="125" stroke="${RED}" stroke-width="1.8"/>
<polyline points="205.8,131.5 199.6,124.3 208.8,117.8" fill="none" stroke="${RED}" stroke-width="1.2"/>
<text x="176" y="70" font-size="13" fill="${RED}" transform="rotate(48 176 70)">12 cm</text></svg>`;

const sheet: Sheet = {
  id: 'cke-2025-maj',
  name: 'Egzamin ósmoklasisty, maj 2025',
  date: '2025-05-14',
  source: 'Arkusz CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2025-maj-01', skill: 'Procent z danych na diagramie',
      number: 1,
      points: 1,
      kind: 'pair',
      dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'],
      tagi: ['wykres'],
      intro: [
        'Deskorolka kosztuje $180$ zł. Na diagramie przedstawiono kwoty, które Aldona odłożyła w styczniu, w lutym, w marcu i w kwietniu na zakup deskorolki.',
      ],
      figure: {
        src: barChartH(
          [
            { label: 'kwiecień', value: 30 },
            { label: 'marzec', value: 60 },
            { label: 'luty', value: 40 },
            { label: 'styczeń', value: 50 },
          ],
          60,
          10,
          'kwota, zł',
        ),
        alt: 'Diagram słupkowy: styczeń 50 zł, luty 40 zł, marzec 60 zł, kwiecień 30 zł.',
      },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        {
          text: 'W styczniu i lutym łącznie Aldona odłożyła ___ kwoty potrzebnej na zakup deskorolki.',
          options: [{ label: 'A', text: '$45\\%$' }, { label: 'B', text: '$50\\%$' }],
          answer: 'B',
        },
        {
          text: 'W marcu Aldona odłożyła kwotę o ___ większą od kwoty odłożonej w styczniu.',
          options: [{ label: 'C', text: '$10\\%$' }, { label: 'D', text: '$20\\%$' }],
          answer: 'D',
        },
      ],
      explanation: [
        'Odczytujemy z diagramu: styczeń $50$ zł, luty $40$ zł, marzec $60$ zł.',
        'Styczeń i luty razem: $50 + 40 = 90$ zł. To połowa z $180$ zł, czyli $50\\%$.',
        'Marzec względem stycznia: $60 - 50 = 10$ zł więcej. Porównujemy z kwotą ze stycznia: $\\frac{10}{50} = 20\\%$.',
        'Uwaga na pułapkę: „o 10 zł więcej” to nie „o 10% więcej”. Procent liczymy względem kwoty, z którą porównujemy.',
      ],
    },
    {
      id: 'cke-2025-maj-02', skill: 'Działania na ułamkach i liczbach ujemnych',
      number: 2,
      points: 1,
      kind: 'choice',
      dzialy: ['liczby'],
      intro: ['Dane jest wyrażenie $$\\left(2{,}4 - 5\\tfrac{1}{3}\\right) : (-2)$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość tego wyrażenia jest równa',
      options: [
        { label: 'A', text: '$\\left(-1\\tfrac{8}{15}\\right)$' },
        { label: 'B', text: '$\\left(-1\\tfrac{7}{15}\\right)$' },
        { label: 'C', text: '$1\\tfrac{7}{15}$' },
        { label: 'D', text: '$1\\tfrac{8}{15}$' },
      ],
      answer: 'C',
      explanation: [
        'Zamieniamy na ułamki: $2{,}4 = \\frac{12}{5}$, $5\\frac{1}{3} = \\frac{16}{3}$.',
        'Odejmowanie: $\\frac{12}{5} - \\frac{16}{3} = \\frac{36}{15} - \\frac{80}{15} = -\\frac{44}{15}$.',
        'Dzielenie przez $(-2)$: $-\\frac{44}{15} : (-2) = \\frac{22}{15} = 1\\frac{7}{15}$. Minus przez minus daje plus.',
      ],
    },
    {
      id: 'cke-2025-maj-03', skill: 'Reszta z dzielenia',
      number: 3,
      points: 1,
      kind: 'choice',
      dzialy: ['liczby'],
      intro: ['Dane są liczby: $91$, $92$, $95$, $97$.'],
      instruction: 'Która z podanych liczb przy dzieleniu przez $7$ daje resztę $1$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [
        { label: 'A', text: '$91$' },
        { label: 'B', text: '$92$' },
        { label: 'C', text: '$95$' },
        { label: 'D', text: '$97$' },
      ],
      answer: 'B',
      explanation: [
        '$91 = 7 \\cdot 13$, więc $91$ dzieli się przez $7$ bez reszty.',
        'Następna liczba, $92 = 91 + 1$, daje resztę $1$.',
        'Sprawdzenie pozostałych: $95 = 91 + 4$ (reszta $4$), $97 = 91 + 6$ (reszta $6$).',
      ],
    },
    {
      id: 'cke-2025-maj-04', skill: 'Średnia arytmetyczna i suma',
      number: 4,
      points: 1,
      kind: 'pair',
      dzialy: ['dane-prawdopodobienstwo'],
      intro: [
        'Średnia arytmetyczna czterech liczb $a$, $b$, $c$, $d$ jest równa $9$, a średnia arytmetyczna dwóch liczb $e$ i $f$ jest równa $6$.',
      ],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        {
          text: 'Suma liczb $a$, $b$, $c$, $d$ jest o ___ większa od sumy liczb $e$ i $f$.',
          options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$24$' }],
          answer: 'B',
        },
        {
          text: 'Średnia arytmetyczna liczb $a$, $b$, $c$, $d$, $e$, $f$ jest równa ___.',
          options: [{ label: 'C', text: '$8$' }, { label: 'D', text: '$7{,}5$' }],
          answer: 'C',
        },
      ],
      explanation: [
        'Suma czterech liczb: $4 \\cdot 9 = 36$. Suma dwóch liczb: $2 \\cdot 6 = 12$.',
        'Różnica sum: $36 - 12 = 24$.',
        'Średnia wszystkich sześciu: $\\frac{36 + 12}{6} = \\frac{48}{6} = 8$.',
        'Pułapka: średnia średnich $\\frac{9 + 6}{2} = 7{,}5$ jest błędna, bo grupy mają różną liczbę elementów.',
      ],
    },
    {
      id: 'cke-2025-maj-05', skill: 'Przekształcanie wzoru',
      number: 5,
      points: 1,
      kind: 'choice',
      dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Obwód pięciokąta przedstawionego na rysunku wyraża się wzorem $L = 2a + 2b + c$.'],
      figure: {
        src: polygon(
          [
            [30, 160],
            [190, 168],
            [210, 70],
            [70, 14],
            [120, 98],
          ],
          [
            [0, 'a', 0, 26],
            [1, 'c', 18, 6],
            [2, 'a', 6, -10],
            [3, 'b', -22, 2],
            [4, 'b', -20, 0],
          ],
          '0 0 240 200',
        ),
        alt: 'Pięciokąt wklęsły: dwa boki długości a, dwa boki długości b i jeden bok długości c.',
        width: 280,
      },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wielkość $a$ wyznaczoną poprawnie z podanego wzoru opisuje równanie',
      options: [
        { label: 'A', text: '$a = \\dfrac{L - 2b - c}{2}$' },
        { label: 'B', text: '$a = \\dfrac{L - 2b + c}{2}$' },
        { label: 'C', text: '$a = L + 2b - c$' },
        { label: 'D', text: '$a = L - 2b - c$' },
      ],
      answer: 'A',
      explanation: [
        'Zaczynamy od $L = 2a + 2b + c$.',
        'Przenosimy $2b$ i $c$ na lewą stronę: $L - 2b - c = 2a$.',
        'Dzielimy obie strony przez $2$: $a = \\frac{L - 2b - c}{2}$.',
      ],
    },
    {
      id: 'cke-2025-maj-06', skill: 'Zapisywanie zależności wyrażeniem', number: 6, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W pudełku znajdują się wyłącznie piłki białe, fioletowe i czarne. Piłek białych jest $4$ razy więcej niż fioletowych i o $3$ mniej niż czarnych. Liczbę piłek fioletowych oznaczymy przez $x$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Łączną liczbę wszystkich piłek w pudełku opisuje wyrażenie',
      options: [{ label: 'A', text: '$9x + 3$' }, { label: 'B', text: '$9x - 3$' }, { label: 'C', text: '$6x + 3$' }, { label: 'D', text: '$6x - 3$' }],
      answer: 'A',
      explanation: [
        'Fioletowe: $x$. Białych jest $4$ razy więcej: $4x$.',
        'Białych jest o $3$ mniej niż czarnych, czyli czarnych jest o $3$ więcej niż białych: $4x + 3$.',
        'Razem: $x + 4x + (4x + 3) = 9x + 3$.',
      ],
    },
    {
      id: 'cke-2025-maj-07', skill: 'Pierwiastki i porównywanie liczb', number: 7, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są wyrażenia: $$K = \\frac{1}{9} \\cdot \\sqrt{\\frac{1}{16}} - \\frac{1}{16} \\cdot \\sqrt{\\frac{1}{9}} \\qquad L = 9 \\cdot \\sqrt{16} - 16 \\cdot \\sqrt{9}$$'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Wyrażenie $K$ ma wartość ujemną.', answer: 'F' },
        { text: 'Wartość wyrażenia $L$ jest większa od wartości wyrażenia $K$.', answer: 'F' },
      ],
      explanation: [
        '$K = \\frac{1}{9} \\cdot \\frac{1}{4} - \\frac{1}{16} \\cdot \\frac{1}{3} = \\frac{1}{36} - \\frac{1}{48}$. Ułamek $\\frac{1}{36}$ jest większy od $\\frac{1}{48}$, więc $K > 0$.',
        '$L = 9 \\cdot 4 - 16 \\cdot 3 = 36 - 48 = -12$.',
        '$L$ jest ujemne, a $K$ dodatnie, więc $L < K$. Oba zdania są fałszywe.',
      ],
    },
    {
      id: 'cke-2025-maj-08', skill: 'Działania na potęgach', number: 8, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $8^6 : 4^3$ zapisana w postaci potęgi liczby $2$ jest równa',
      options: [{ label: 'A', text: '$2^2$' }, { label: 'B', text: '$2^3$' }, { label: 'C', text: '$2^4$' }, { label: 'D', text: '$2^{12}$' }],
      answer: 'D',
      explanation: [
        'Zapisujemy obie podstawy jako potęgi dwójki: $8 = 2^3$, $4 = 2^2$.',
        '$8^6 = (2^3)^6 = 2^{18}$ oraz $4^3 = (2^2)^3 = 2^6$.',
        'Przy dzieleniu potęg o tej samej podstawie odejmujemy wykładniki: $2^{18} : 2^6 = 2^{12}$.',
      ],
    },
    {
      id: 'cke-2025-maj-09', skill: 'Prędkość, droga i czas', number: 9, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Rowerzysta pokonał odcinek drogi o długości $100$ m z prędkością $5\\,\\frac{\\text{m}}{\\text{s}}$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Rowerzysta pokonał ten odcinek drogi w czasie',
      options: [{ label: 'A', text: '$50$ sekund.' }, { label: 'B', text: '$20$ sekund.' }, { label: 'C', text: '$500$ sekund.' }, { label: 'D', text: '$200$ sekund.' }],
      answer: 'B',
      explanation: [
        '$5\\,\\frac{\\text{m}}{\\text{s}}$ znaczy: w każdej sekundzie $5$ metrów.',
        'Czas to droga podzielona przez prędkość: $100 : 5 = 20$ sekund.',
        'Sprawdzenie: $20 \\cdot 5 = 100$ m.',
      ],
    },
    {
      id: 'cke-2025-maj-10', skill: 'Prawdopodobieństwo w losowaniu', number: 10, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Na loterię przygotowano $72$ losy i ponumerowano je kolejnymi liczbami naturalnymi od $1$ do $72$. Wygrywają losy o numerach od $1$ do $9$ i od $46$ do $72$. Pozostałe losy są puste. Ada jako pierwsza wyciąga jeden los.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Prawdopodobieństwo wyciągnięcia przez Adę losu pustego jest równe',
      options: [{ label: 'A', text: '$\\frac{26}{72}$' }, { label: 'B', text: '$\\frac{27}{72}$' }, { label: 'C', text: '$\\frac{35}{72}$' }, { label: 'D', text: '$\\frac{36}{72}$' }],
      answer: 'D',
      explanation: [
        'Puste są losy od $10$ do $45$. Ile ich jest? $45 - 10 + 1 = 36$. Liczymy oba końce, dlatego $+1$.',
        'Wszystkich losów jest $72$, więc prawdopodobieństwo to $\\frac{36}{72}$.',
        'Sprawdzenie: wygrywających jest $9 + 27 = 36$, a $36 + 36 = 72$.',
      ],
    },
    {
      id: 'cke-2025-maj-11', skill: 'Pitagoras i pole trójkąta', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dany jest trójkąt prostokątny $ABC$. Na środku boku $AB$ zaznaczono punkt $D$. Następnie poprowadzono odcinek $DC$, dzielący trójkąt $ABC$ na dwa trójkąty $ADC$ i $DBC$. Ponadto $|AD| = |DB| = 30$ cm oraz $|DC| = 50$ cm (zobacz rysunek).'],
      figure: { src: TRI_11, alt: 'Trójkąt prostokątny ABC z kątem prostym przy B. Punkt D jest środkiem AB, AD = DB = 30 cm, odcinek DC = 50 cm.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole trójkąta $DBC$ jest równe $600$ cm$^2$.', answer: 'P' },
        { text: 'Pole trójkąta $ABC$ jest dwa razy większe od pola trójkąta $ADC$.', answer: 'P' },
      ],
      explanation: [
        'Trójkąt $DBC$ jest prostokątny (kąt prosty przy $B$), a $DC = 50$ cm to jego przeciwprostokątna.',
        'Z twierdzenia Pitagorasa: $|BC|^2 = 50^2 - 30^2 = 2500 - 900 = 1600$, więc $|BC| = 40$ cm.',
        'Pole $DBC = \\frac{1}{2} \\cdot 30 \\cdot 40 = 600$ cm$^2$.',
        'Trójkąty $ADC$ i $DBC$ mają równe podstawy ($30$ cm) i tę samą wysokość $BC$, więc mają równe pola. Razem dają $ABC$, czyli $ABC$ ma pole dwa razy większe niż $ADC$.',
      ],
    },
    {
      id: 'cke-2025-maj-12', skill: 'Oś liczbowa', number: 12, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: ['Na osi liczbowej zaznaczono punkty $A$, $B$ i $C$. Odcinek $AC$ jest podzielony na $6$ równych części.'],
      figure: { src: AXIS_12, alt: 'Oś liczbowa z siedmioma kreskami od A do C. Pod drugą kreską liczba 56, pod piątą 83. Punkt B leży w połowie między trzecią a czwartą kreską.', width: 460 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Współrzędna punktu $C$ jest liczbą parzystą.', answer: 'F' },
        { text: 'Współrzędna punktu $B$ jest liczbą mniejszą od $74$.', answer: 'P' },
      ],
      explanation: [
        'Od $56$ do $83$ są $3$ części, więc jedna część to $(83 - 56) : 3 = 9$.',
        'Kreski po kolei: $47$ (to $A$), $56$, $65$, $74$, $83$, $92$, $101$ (to $C$). Liczba $101$ jest nieparzysta.',
        '$B$ leży między kreskami $65$ i $74$, czyli przed $74$. Zdanie o $B$ jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2025-maj-13', skill: 'Obwód wielokąta złożonego z figur', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Trapez $ABCD$ podzielono na trzy figury: kwadrat $AEGD$, trójkąt $EFG$ i romb $FBCG$ (zobacz rysunek). Na rysunku podano również długości boków trójkąta $EFG$.'],
      figure: { src: TRAP_13, alt: 'Trapez ABCD podzielony na kwadrat AEGD, trójkąt EFG o bokach EG = 6, EF = 8, GF = 10 oraz romb FBCG.', width: 360 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód trapezu $ABCD$ jest równy',
      options: [{ label: 'A', text: '$56$' }, { label: 'B', text: '$72$' }, { label: 'C', text: '$88$' }, { label: 'D', text: '$120$' }],
      answer: 'A',
      explanation: [
        'Kwadrat $AEGD$ ma bok $EG = 6$, więc $|AE| = |AD| = |DG| = 6$.',
        'Romb $FBCG$ ma bok $GF = 10$, więc $|FB| = |BC| = |GC| = 10$.',
        'Boki trapezu: $|AB| = 6 + 8 + 10 = 24$, $|BC| = 10$, $|CD| = 10 + 6 = 16$, $|DA| = 6$.',
        'Obwód: $24 + 10 + 16 + 6 = 56$. Odcinki $EG$ i $GF$ leżą w środku trapezu, więc nie liczymy ich do obwodu.',
      ],
    },
    {
      id: 'cke-2025-maj-14', skill: 'Równoległobok w układzie współrzędnych', number: 14, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: [
        'W układzie współrzędnych $(x, y)$ zaznaczono trzy punkty, które są wierzchołkami równoległoboku $ABCD$: $A = (-3, -2)$, $C = (4, 2)$, $D = (-1, 2)$ (zobacz rysunek).',
        'Współrzędna $x$ wierzchołka $B$, niezaznaczonego na rysunku, jest liczbą dodatnią.',
      ],
      figure: { src: GRID_14, alt: 'Układ współrzędnych na kratkach z punktami A(−3, −2), C(4, 2) i D(−1, 2).', width: 340 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Niezaznaczony na rysunku wierzchołek $B$ tego równoległoboku ma współrzędne',
      options: [{ label: 'A', text: '$(4, -2)$' }, { label: 'B', text: '$(3, -2)$' }, { label: 'C', text: '$(2, -2)$' }, { label: 'D', text: '$(6, -2)$' }],
      answer: 'C',
      explanation: [
        'W równoległoboku $ABCD$ bok $AB$ jest równoległy do $DC$ i tak samo długi.',
        'Z $D$ do $C$ idziemy o $5$ kratek w prawo ($-1 \\to 4$) i ani kratki w górę.',
        'Z $A$ robimy ten sam ruch: $(-3 + 5, -2) = (2, -2)$.',
      ],
    },
    {
      id: 'cke-2025-maj-15', skill: 'Pole powierzchni prostopadłościanu', number: 15, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Trzy krawędzie wychodzące z jednego wierzchołka prostopadłościanu mają długości: $5$, $6$, $7$ (zobacz rysunek).'],
      figure: { src: BOX_15, alt: 'Prostopadłościan o krawędziach 5, 6 i 7.', width: 200 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni całkowitej tego prostopadłościanu jest równe',
      options: [{ label: 'A', text: '$107$' }, { label: 'B', text: '$172$' }, { label: 'C', text: '$210$' }, { label: 'D', text: '$214$' }],
      answer: 'D',
      explanation: [
        'Prostopadłościan ma $6$ ścian, po dwie jednakowe: $5 \\cdot 6 = 30$, $5 \\cdot 7 = 35$, $6 \\cdot 7 = 42$.',
        'Pole całkowite: $2 \\cdot (30 + 35 + 42) = 2 \\cdot 107 = 214$.',
        'Pułapka: $5 \\cdot 6 \\cdot 7 = 210$ to objętość, nie pole.',
      ],
    },
    {
      id: 'cke-2025-maj-16', skill: 'Dodawanie i odejmowanie ułamków', number: 16, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: ['Liczbę $\\frac{7}{15}$ zapisano w postaci sumy trzech ułamków zwykłych, z których jeden jest równy $\\frac{1}{5}$, a drugi $\\frac{1}{6}$.'],
      instruction: 'Uzasadnij, że trzeci składnik tej sumy można przedstawić w postaci ułamka zwykłego, którego licznik jest równy $1$, a mianownik jest liczbą całkowitą dodatnią. Zapisz obliczenia.',
      hint: 'Trzeci składnik to to, co zostaje z $\\frac{7}{15}$ po odjęciu dwóch znanych ułamków. Sprowadź wszystko do wspólnego mianownika.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób uzasadnienia, prawidłowe obliczenia i wynik 1/10 (trzeci składnik ma licznik 1).' },
        { points: 1, description: 'Poprawne wyrażenie arytmetyczne prowadzące do trzeciego składnika, np. 7/15 − (1/5 + 1/6). LUB poprawne równanie z jedną niewiadomą, np. 1/5 + 1/6 + x = 7/15. LUB zapisanie równości 1/5 + 1/6 + 3/30 = 7/15 albo 1/5 + 1/6 + 1/10 = 7/15 bez obliczeń.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Odejmowanie', steps: [
          '$\\frac{1}{5} + \\frac{1}{6} = \\frac{6}{30} + \\frac{5}{30} = \\frac{11}{30}$',
          '$\\frac{7}{15} - \\frac{11}{30} = \\frac{14}{30} - \\frac{11}{30} = \\frac{3}{30} = \\frac{1}{10}$',
          'Trzeci składnik to $\\frac{1}{10}$: licznik $1$, mianownik $10$, czyli spełnia warunki zadania.',
        ] },
        { label: 'Równanie', steps: [
          '$\\frac{1}{5} + \\frac{1}{6} + x = \\frac{7}{15}$',
          '$\\frac{11}{30} + x = \\frac{14}{30}$, więc $x = \\frac{3}{30} = \\frac{1}{10}$.',
        ] },
      ],
      finalAnswer: 'Trzeci składnik to 1/10',
      explanation: [],
    },
    {
      id: 'cke-2025-maj-17', skill: 'Układanie równania z treści zadania', number: 17, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Troje przyjaciół – Andrzej, Basia i Marek – zbiera plakaty. Andrzej ma o $28$ plakatów więcej od Basi, a Marek ma ich $3$ razy mniej od Basi. Andrzej i Marek mają razem $2$ razy więcej plakatów od Basi.'],
      instruction: 'Oblicz, ile plakatów ma każde z tych przyjaciół. Zapisz obliczenia.',
      hint: 'Wszystko porównujemy z Basią. Oznacz literą liczbę jej plakatów i zapisz za jej pomocą liczby plakatów Andrzeja i Marka.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wyniki (Basia 42, Marek 14, Andrzej 70). LUB metoda prób i błędów: sprawdzenie wszystkich warunków dla co najmniej dwóch zestawów liczb, wśród których jest prawidłowy (42, 14, 70), ze wskazaniem rozwiązania. LUB poprawny rysunek zależności i prawidłowe wyniki.' },
        { points: 2, description: 'Poprawne równanie z jedną niewiadomą prowadzące do liczby plakatów Basi, Marka lub Andrzeja, np. b + 28 + b/3 = 2b. LUB poprawny rysunek wszystkich zależności, także tej, że Andrzej i Marek razem mają 2 razy więcej niż Basia.' },
        { points: 1, description: 'Poprawne wyrażenia jednej zmiennej opisujące liczby plakatów całej trójki, np. b, b + 28, b/3. LUB metoda prób i błędów dla co najmniej dwóch zestawów bez prawidłowego. LUB poprawny rysunek zależności między liczbami plakatów Basi, Marka i Andrzeja.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: sprawdzenie warunków tylko dla jednego zestawu (42, 14, 70) bez błędów daje 1 punkt. Same przybliżenia ułamków w całym rozwiązaniu dają 0 punktów. Zamienione imiona przy poprawnym toku: 2 punkty bez błędów rachunkowych, 1 punkt z błędami.' },
      ],
      solutions: [
        { label: 'Równanie (Basia = b)', steps: [
          '$b$ – plakaty Basi, $b + 28$ – Andrzeja, $\\frac{b}{3}$ – Marka.',
          '$b + 28 + \\frac{b}{3} = 2b$',
          '$28 = 2b - b - \\frac{b}{3} = \\frac{2}{3}b$, więc $b = 42$.',
          'Marek: $42 : 3 = 14$. Andrzej: $42 + 28 = 70$.',
          'Sprawdzenie: $70 + 14 = 84 = 2 \\cdot 42$.',
        ] },
        { label: 'Równanie (Marek = m)', steps: [
          '$m$ – plakaty Marka, $3m$ – Basi, $3m + 28$ – Andrzeja.',
          '$3m + 28 + m = 6m$, więc $2m = 28$ i $m = 14$.',
          'Basia: $3 \\cdot 14 = 42$. Andrzej: $42 + 28 = 70$.',
        ] },
      ],
      finalAnswer: 'Basia 42, Marek 14, Andrzej 70 plakatów',
      explanation: [],
    },
    {
      id: 'cke-2025-maj-18', skill: 'Kąty w trapezie i równoległoboku', number: 18, points: 2, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono trapez $ABCD$, w którym kąt $ABC$ ma miarę $48°$. Odcinek $EC$ dzieli ten trapez na równoległobok $AECD$ i trójkąt $EBC$, w którym kąt $BCE$ ma miarę $57°$ (zobacz rysunek).'],
      figure: { src: TRAP_18, alt: 'Trapez ABCD z podstawami AB i DC. Odcinek EC dzieli go na równoległobok AECD i trójkąt EBC. Kąt przy B ma 48°, kąt BCE ma 57°.', width: 340 },
      instruction: 'Oblicz miary kątów $DAB$, $BCD$, $CDA$ trapezu $ABCD$. Zapisz obliczenia.',
      hint: 'Zacznij od trójkąta $EBC$: znasz w nim dwa kąty. Potem skorzystaj z tego, że w równoległoboku przeciwległe kąty są równe.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia trzech kątów i prawidłowe wyniki: kąt DAB = 75°, kąt BCD = 132°, kąt CDA = 105°.' },
        { points: 1, description: 'Poprawny sposób obliczenia dwóch kątów trapezu. LUB ustalenie miar dwóch kątów trapezu bez obliczeń, np. wpisanie ich na rysunku.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przez trójkąt EBC', steps: [
          'W trójkącie $EBC$: $|\\angle CEB| = 180° - 48° - 57° = 75°$.',
          '$EC \\parallel AD$, więc kąt $DAB$ jest odpowiadający do kąta $CEB$: $|\\angle DAB| = 75°$.',
          'Kąty przy jednym ramieniu trapezu sumują się do $180°$: $|\\angle CDA| = 180° - 75° = 105°$.',
          '$|\\angle BCD| = 180° - 48° = 132°$.',
        ] },
        { label: 'Przez ramię BC', steps: [
          '$|\\angle BCD| = 180° - 48° = 132°$ (kąty przy ramieniu $BC$).',
          '$|\\angle ECD| = 132° - 57° = 75°$. W równoległoboku $AECD$ kąt przy $A$ jest równy kątowi przy $C$: $|\\angle DAB| = 75°$.',
          '$|\\angle CDA| = 180° - 75° = 105°$.',
        ] },
      ],
      finalAnswer: 'DAB = 75°, BCD = 132°, CDA = 105°',
      explanation: [],
    },
    {
      id: 'cke-2025-maj-19', skill: 'Skala i pole', number: 19, points: 2, kind: 'open', dzialy: ['procenty-proporcje', 'figury-plaskie'], tagi: ['tekstowe'],
      intro: ['Na ścianie wiszą dwie tablice: mała kwadratowa i duża prostokątna. Mała tablica narysowana w skali $1:20$ jest kwadratem o boku $3$ cm. Rzeczywiste wymiary dużej prostokątnej tablicy są równe $240$ cm i $90$ cm.'],
      instruction: 'Oblicz, ile razy pole dużej tablicy jest większe od pola małej tablicy. Zapisz obliczenia.',
      hint: 'Porównuj pola w tych samych warunkach: obie tablice w rzeczywistości albo obie na rysunku w skali.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik: 6 razy. LUB poprawne zależności między bokami prostokąta i boku kwadratu (np. 240 : 60 = 4 i 90 : 60 = 1,5) i wniosek, że pole jest 6 razy większe.' },
        { points: 1, description: 'Rzeczywisty bok małej tablicy (60 cm) oraz pole jednej z tablic w rzeczywistości. LUB wymiary dużej tablicy w skali (12 cm i 4,5 cm) oraz pole jednej z tablic w skali. LUB poprawne zależności boków, np. 240 : 60 oraz 90 : 60, albo 12 : 3 oraz 4,5 : 3. LUB rysunek kwadratu i prostokąta o bokach 1,5 i 4 razy dłuższych.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'W rzeczywistości', steps: [
          'Bok małej tablicy: $3 \\cdot 20 = 60$ cm. Pole: $60 \\cdot 60 = 3600$ cm$^2$.',
          'Pole dużej tablicy: $240 \\cdot 90 = 21\\,600$ cm$^2$.',
          '$21\\,600 : 3600 = 6$.',
        ] },
        { label: 'Przez stosunek boków', steps: [
          'Bok małej tablicy: $60$ cm.',
          '$240 : 60 = 4$ oraz $90 : 60 = 1{,}5$.',
          'Pole dużej tablicy jest $4 \\cdot 1{,}5 = 6$ razy większe.',
        ] },
      ],
      finalAnswer: '6 razy',
      explanation: [],
    },
    {
      id: 'cke-2025-maj-20', skill: 'Pole wielokąta przez podział', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Dany jest kwadrat $ABCD$ o boku długości $15$ cm. Każdy z boków $AB$ i $CD$ podzielono na trzy równe części, a każdy z boków $AD$ i $BC$ podzielono na pięć równych części. Na boku $BC$ zaznaczono punkt $E$, na boku $CD$ zaznaczono punkt $F$, a ponadto poprowadzono odcinki $AE$ i $AF$ (zobacz rysunek).'],
      figure: { src: SQ_20, alt: 'Kwadrat ABCD. Boki AB i CD podzielone kreskami na 3 części, boki AD i BC na 5 części. Punkt E leży na BC na drugiej kresce od B, punkt F na CD na drugiej kresce od D. Zacieniowany czworokąt AECF.', width: 240 },
      instruction: 'Oblicz pole czworokąta $AECF$. Zapisz obliczenia.',
      hint: 'Łatwiej policzyć to, czego nie ma: od pola kwadratu odejmij dwa trójkąty prostokątne przy bokach.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola AECF, prawidłowe obliczenia i wynik z jednostką: 105 cm².' },
        { points: 2, description: 'Poprawny sposób obliczenia pola AECF, np. 15² − [2 · (15 : 5)] · 15 / 2 − [2 · (15 : 3)] · 15 / 2, albo suma pól trójkątów AEC i ACF, albo trapez ABCF minus trójkąt ABE. LUB poprawne obliczenie, jaką częścią kwadratu jest AECF.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola jednego z trójkątów ABE, ADF, AEC, ACF albo jednego z trapezów ABCF, AECD. LUB jaką częścią kwadratu jest jeden z tych trójkątów. LUB zapis, że pole AECF to kwadrat minus trójkąty ABE i ADF (albo trapez ABCF minus ABE, albo AEC plus ACF), z uwzględnieniem boku 15.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: brak lub zła jednostka w wyniku to błąd rachunkowy. Nie akceptuje się rozwiązań opartych na pomiarze linijką.' },
      ],
      solutions: [
        { label: 'Kwadrat minus dwa trójkąty', steps: [
          '$|BE| = 2 \\cdot (15 : 5) = 6$ cm, $|DF| = 2 \\cdot (15 : 3) = 10$ cm.',
          '$P_{ABE} = \\frac{1}{2} \\cdot 15 \\cdot 6 = 45$ cm$^2$, $P_{ADF} = \\frac{1}{2} \\cdot 15 \\cdot 10 = 75$ cm$^2$.',
          '$P_{AECF} = 15^2 - 45 - 75 = 225 - 120 = 105$ cm$^2$.',
        ] },
        { label: 'Dwa trójkąty przez przekątną AC', steps: [
          '$|EC| = 3 \\cdot 3 = 9$ cm, $|CF| = 5$ cm.',
          '$P_{AEC} = \\frac{1}{2} \\cdot 9 \\cdot 15 = 67{,}5$ cm$^2$ (wysokość to bok $AB$).',
          '$P_{ACF} = \\frac{1}{2} \\cdot 5 \\cdot 15 = 37{,}5$ cm$^2$ (wysokość to bok $AD$).',
          '$P_{AECF} = 67{,}5 + 37{,}5 = 105$ cm$^2$.',
        ] },
      ],
      finalAnswer: '105 cm²',
      explanation: [],
    },
    {
      id: 'cke-2025-maj-21', skill: 'Ostrosłup i twierdzenie Pitagorasa', number: 21, points: 3, kind: 'open', dzialy: ['bryly', 'figury-plaskie'],
      intro: ['Dany jest ostrosłup prawidłowy czworokątny, w którym wysokość ściany bocznej poprowadzona do krawędzi podstawy jest równa $12$ cm (zobacz rysunek). Pole powierzchni jednej ściany bocznej tego ostrosłupa jest równe $108$ cm$^2$.'],
      figure: { src: PYR_21, alt: 'Ostrosłup prawidłowy czworokątny. Na jednej ścianie bocznej zaznaczona wysokość 12 cm, prostopadła do krawędzi podstawy.', width: 300 },
      instruction: 'Oblicz sumę długości wszystkich krawędzi tego ostrosłupa. Zapisz obliczenia.',
      hint: 'Z pola ściany (trójkąta) policz krawędź podstawy. Krawędź boczną dostaniesz z twierdzenia Pitagorasa: wysokość ściany i połowa krawędzi podstawy to przyprostokątne.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia sumy krawędzi, prawidłowe obliczenia i wynik z jednostką: 132 cm.' },
        { points: 2, description: 'Poprawny sposób obliczenia krawędzi podstawy oraz krawędzi bocznej (poprawne użycie Pitagorasa), np. 108 : (½ · 12) oraz 12² + [½ · 108 : (½ · 12)]² = c². LUB krawędź podstawy 18 cm obliczona poprawnie oraz krawędź boczna 15 cm podana bez obliczeń.' },
        { points: 1, description: 'Poprawny sposób obliczenia krawędzi podstawy, np. 108 = ½ · a · 12 albo 108 : (½ · 12). LUB poprawna zależność z Pitagorasa: 12² + (½a)² = c², gdzie a to krawędź podstawy, a c to krawędź boczna.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: jednostek się nie ocenia. Jeśli uczeń poda krawędzie 18 cm i 15 cm bez obliczeń, a dalej poprawnie policzy sumę krawędzi bez błędów, dostaje 2 punkty.' },
      ],
      solutions: [
        { label: 'Pole ściany, potem Pitagoras', steps: [
          'Ściana boczna to trójkąt o podstawie $a$ i wysokości $12$: $\\frac{1}{2} \\cdot a \\cdot 12 = 108$, więc $6a = 108$ i $a = 18$ cm.',
          'Wysokość ściany dzieli podstawę na pół: przyprostokątne $12$ i $9$, przeciwprostokątna $c$ to krawędź boczna.',
          '$c^2 = 12^2 + 9^2 = 144 + 81 = 225$, więc $c = 15$ cm.',
          'Ostrosłup ma $4$ krawędzie podstawy i $4$ boczne: $4 \\cdot 18 + 4 \\cdot 15 = 72 + 60 = 132$ cm.',
        ] },
      ],
      finalAnswer: '132 cm',
      explanation: [],
    },
  ],
};

export default sheet;
