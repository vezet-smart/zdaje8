// Egzamin ósmoklasisty z matematyki, 13 czerwca 2023 (CKE, termin dodatkowy).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, GREEN, txt, seg, poly, rightAngle, angleArc } from '../rysunki.js';

// Zad. 1: diagram słupkowy z dwiema seriami (dostawa, sprzedaż).
const BARS_1 = (() => {
  const L = 60, T = 16, h = 165, max = 110;
  const Y = (v: number) => T + h - (v / max) * h;
  let g = '';
  for (let v = 0; v <= max; v += 10) g += `<line x1="${L}" y1="${Y(v)}" x2="${L + 300}" y2="${Y(v)}" stroke="${v ? '#d9d4cc' : INK}"/>` + txt(L - 6, Y(v) + 4, String(v), 'text-anchor="end" font-size="10"');
  const data: [string, number, number][] = [['poniedziałek', 60, 45], ['wtorek', 100, 85], ['środa', 80, 60]];
  data.forEach(([d, a, b], i) => {
    const x = L + 30 + i * 100;
    g += `<rect x="${x}" y="${Y(a)}" width="22" height="${Y(0) - Y(a)}" fill="${GREEN}" stroke="${INK}"/><rect x="${x + 26}" y="${Y(b)}" width="22" height="${Y(0) - Y(b)}" fill="#4f7d3a" stroke="${INK}"/>`;
    g += txt(x + 24, Y(0) + 16, d, 'text-anchor="middle" font-size="11"');
  });
  g += `<rect x="${L + 70}" y="${Y(0) + 28}" width="10" height="10" fill="${GREEN}" stroke="${INK}"/>` + txt(L + 84, Y(0) + 37, 'dostawa', 'font-size="11"');
  g += `<rect x="${L + 150}" y="${Y(0) + 28}" width="10" height="10" fill="#4f7d3a" stroke="${INK}"/>` + txt(L + 164, Y(0) + 37, 'sprzedaż', 'font-size="11"');
  g += txt(4, 12, 'liczba butelek', 'font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 228" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: prostokąt podzielony na dwa trapezy i dwa trójkąty.
const RECT_12 = (() => {
  const g = poly([[10, 10], [230, 10], [230, 100], [10, 100]], '#fff') + seg([10, 10], [90, 55]) + seg([10, 100], [90, 55]) + seg([90, 55], [150, 55]) + seg([150, 55], [230, 10]) + seg([150, 55], [230, 100]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">${g}</svg>`;
})();

// Zad. 13: równoległoboki ABCD i ECFD.
const PAR_13 = (() => {
  const A: [number, number] = [20, 160], E: [number, number] = [50, 160], B: [number, number] = [150, 160], C: [number, number] = [180, 80], D: [number, number] = [50, 80], F: [number, number] = [180, 0];
  let g = poly([A, B, C, D], '#9cc489') + poly([E, C, F, D], GREEN, 'fill-opacity="0.75"') + seg(D, E) + rightAngle(E, D, B, 8);
  g += txt(6, 172, 'A', 'font-style="italic"') + txt(44, 178, 'E', 'font-style="italic"') + txt(154, 174, 'B', 'font-style="italic"') + txt(186, 84, 'C', 'font-style="italic"') + txt(34, 80, 'D', 'font-style="italic"') + txt(186, 12, 'F', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 210 192" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: graniastosłup trójkątny (wysokość 1 cm) i jego podstawa – trójkąt prostokątny 3 cm × 4 cm.
const PRISM_15 = (() => {
  let g = poly([[20, 30], [160, 40], [100, 52]], GREEN) + poly([[20, 60], [100, 82], [160, 70]], 'none', 'stroke-dasharray="0"');
  g += seg([20, 30], [20, 60]) + seg([100, 52], [100, 82]) + seg([160, 40], [160, 70]) + seg([20, 60], [160, 70], 'stroke-dasharray="4 3" stroke-width="1.1"');
  g += `<polygon points="20,30 100,52 100,82 20,60" fill="${GREEN}" fill-opacity="0.5"/><polygon points="100,52 160,40 160,70 100,82" fill="${GREEN}" fill-opacity="0.8"/>`;
  g += txt(166, 60, '1 cm', 'font-size="12"');
  const o = 260;
  g += poly([[o, 20], [o, 110], [o + 120, 110]], GREEN) + rightAngle([o, 110], [o, 20], [o + 120, 110], 10);
  g += txt(o - 6, 68, '3 cm', 'text-anchor="end" font-size="12"') + txt(o + 60, 126, '4 cm', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 134" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: prostokąt ABCD z jednakowymi trójkątami EAF i FBC.
const RECT_18 = (() => {
  const k = 26, A: [number, number] = [30, 130], B: [number, number] = [30 + 7 * k, 130], C: [number, number] = [B[0], 130 - 4 * k], D: [number, number] = [30, 130 - 4 * k], E: [number, number] = [30, 130 - 3 * k], F: [number, number] = [30 + 4 * k, 130];
  let g = poly([A, B, C, D], '#fff') + seg(E, F) + seg(F, C) + rightAngle(A, B, D, 9) + rightAngle(B, A, C, 9);
  g += angleArc(E, A, F, 18, 'α', 28) + angleArc(F, B, C, 18, 'α', 28);
  g += txt(16, 144, 'A', 'font-style="italic"') + txt(B[0] + 4, 144, 'B', 'font-style="italic"') + txt(C[0] + 4, C[1], 'C', 'font-style="italic"') + txt(16, D[1], 'D', 'font-style="italic"') + txt(16, E[1] + 4, 'E', 'font-style="italic"') + txt(F[0] - 4, 148, 'F', 'font-style="italic"');
  g += txt(24, 106, '3 cm', 'text-anchor="end" font-size="12"') + txt(C[0] + 6, 82, '4 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 0 270 156" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: karton 15 cm × 8 cm z wyciętymi kwadratami w rogach.
const CARD_19 = (() => {
  const k = 12, o = 10, w = 15 * k, h = 8 * k, s = 2.5 * k;
  let g = `<defs><pattern id="h19" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="${INK}" stroke-width="1"/></pattern></defs>`;
  g += `<rect x="${o}" y="${o}" width="${w}" height="${h}" fill="${SOFT}" stroke="${INK}" stroke-width="1.6"/>`;
  for (const [x, y] of [[o, o], [o + w - s, o], [o, o + h - s], [o + w - s, o + h - s]]) g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="url(#h19)" stroke="${INK}"/>`;
  g += seg([o, o + h + 14], [o + w, o + h + 14], 'stroke-width="1"') + txt(o + w / 2, o + h + 30, '15 cm', 'text-anchor="middle" font-size="12"');
  g += seg([o + w + 14, o], [o + w + 14, o + h], 'stroke-width="1"') + txt(o + w + 20, o + h / 2 + 4, '8 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2023-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2023 (termin dodatkowy)',
  date: '2023-06-13',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2023-czerwiec-01', skill: 'Odczyt diagramu i ułamek z liczby', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'liczby'], tagi: ['wykres'],
      intro: ['Na diagramie przedstawiono liczbę butelek z wodą dostarczonych do sklepu osiedlowego oraz liczbę butelek z wodą sprzedanych w tym sklepie przez trzy kolejne dni: poniedziałek, wtorek i środę.'],
      figure: { src: BARS_1, alt: 'Diagram słupkowy. Poniedziałek: dostawa 60, sprzedaż 45. Wtorek: dostawa 100, sprzedaż 85. Środa: dostawa 80, sprzedaż 60.', width: 420 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Przez te trzy dni w sklepie osiedlowym sprzedano łącznie $190$ butelek z wodą.', answer: 'P' },
        { text: 'Liczba butelek z wodą sprzedanych w poniedziałek stanowi $\\frac{3}{4}$ liczby butelek z wodą dostarczonych w tym dniu.', answer: 'P' },
      ],
      explanation: [
        'Sprzedaż (ciemne słupki): $45 + 85 + 60 = 190$.',
        'Poniedziałek: sprzedano $45$ z $60$ dostarczonych. $\\frac{45}{60} = \\frac{3}{4}$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-02', skill: 'Zamiana jednostek długości i ułamki', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Z tasiemki o długości $\\frac{2}{3}$ m odcięto kawałek o długości pół metra.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pozostała po odcięciu część tasiemki ma długość',
      options: [{ label: 'A', text: 'mniejszą od $15$ cm.' }, { label: 'B', text: 'większą od $15$ cm, ale mniejszą od $16$ cm.' }, { label: 'C', text: 'równą $16$ cm.' }, { label: 'D', text: 'większą od $16$ cm, ale mniejszą od $17$ cm.' }],
      answer: 'D',
      explanation: [
        '$\\frac{2}{3} - \\frac{1}{2} = \\frac{4}{6} - \\frac{3}{6} = \\frac{1}{6}$ m.',
        '$\\frac{1}{6}$ m $= 100 : 6 = 16\\frac{2}{3}$ cm, czyli między $16$ a $17$ cm.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-03', skill: 'Zamiana jednostek masy', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['W pewnym zoo mieszkają słoń afrykański o masie $6$ ton oraz góralek skalny o masie $3$ kg.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Masa słonia afrykańskiego jest większa niż masa góralka skalnego',
      options: [{ label: 'A', text: '$20$ razy.' }, { label: 'B', text: '$200$ razy.' }, { label: 'C', text: '$2\\,000$ razy.' }, { label: 'D', text: '$20\\,000$ razy.' }],
      answer: 'C',
      explanation: [
        '$6$ ton $= 6000$ kg.',
        '$6000 : 3 = 2000$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-04', skill: 'Działania na ułamkach dziesiętnych i oś', number: 4, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: ['Dane są cztery liczby: $0{,}7$ $\\quad -0{,}65$ $\\quad -0{,}456$ $\\quad 0{,}234$'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Suma największej i najmniejszej spośród tych liczb jest równa ___.', options: [{ label: 'A', text: '$1{,}35$' }, { label: 'B', text: '$0{,}05$' }], answer: 'B' },
        { text: 'Na osi liczbowej odległość między punktami odpowiadającymi liczbom $-0{,}65$ oraz $-0{,}456$ jest równa ___.', options: [{ label: 'C', text: '$0{,}194$' }, { label: 'D', text: '$1{,}106$' }], answer: 'C' },
      ],
      explanation: [
        'Największa: $0{,}7$, najmniejsza: $-0{,}65$. Suma: $0{,}7 - 0{,}65 = 0{,}05$.',
        'Odległość to różnica większej i mniejszej: $-0{,}456 - (-0{,}65) = 0{,}65 - 0{,}456 = 0{,}194$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-05', skill: 'Działania na potęgach', number: 5, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Wartość wyrażenia $(4^4)^3$ jest równa $4^7$.', answer: 'F' },
        { text: 'Wartości wyrażeń $5^3 \\cdot 10^3$ oraz $5^6 \\cdot 2^3$ są równe.', answer: 'P' },
      ],
      explanation: [
        'Potęgę potęgi liczymy mnożąc wykładniki: $(4^4)^3 = 4^{12}$, a nie $4^7$.',
        '$10^3 = 2^3 \\cdot 5^3$, więc $5^3 \\cdot 10^3 = 5^3 \\cdot 5^3 \\cdot 2^3 = 5^6 \\cdot 2^3$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-06', skill: 'Zapisywanie zależności wyrażeniem', number: 6, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W naczyniu znajdowało się $k$ litrów wody. Marcin odlał z tego naczynia $\\frac{1}{3}$ tej objętości wody, a następnie Magda odlała $3$ litry wody.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Objętość wody wyrażoną w litrach, która pozostała w naczyniu, opisuje wyrażenie',
      options: [{ label: 'A', text: '$k - \\left(\\frac{1}{3} \\cdot k + 3\\right)$' }, { label: 'B', text: '$\\frac{1}{3} \\cdot k - 3$' }, { label: 'C', text: '$k - \\frac{1}{3} - 3$' }, { label: 'D', text: '$k - \\left(\\frac{1}{3} \\cdot k - 3\\right)$' }],
      answer: 'A',
      explanation: [
        'Razem odlano $\\frac{1}{3}k$ (Marcin) i $3$ litry (Magda): $\\frac{1}{3}k + 3$.',
        'Zostało $k - \\left(\\frac{1}{3}k + 3\\right)$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-07', skill: 'Procent z liczby, odczyt tabeli', number: 7, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: ['Tydzień przed rozpoczęciem zajęć student zapłacił $800$ zł za kurs żeglarski. W razie rezygnacji z kursu organizator nie zwraca pełnej kwoty wpłaty, tylko oddaje jej część, zgodnie z poniższą tabelą.'],
      table: { head: ['Termin rezygnacji', 'Wysokość zwrotu wpłaty'], rows: [['przed rozpoczęciem kursu', '$95\\%$'], ['w pierwszym tygodniu kursu', '$85\\%$'], ['w drugim tygodniu kursu', '$70\\%$'], ['po upływie drugiego tygodnia', '$5\\%$']] },
      instruction: 'Student zrezygnował z kursu w trzecim dniu zajęć. Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Organizator zwrócił studentowi kwotę',
      options: [{ label: 'A', text: '$120$ zł' }, { label: 'B', text: '$560$ zł' }, { label: 'C', text: '$680$ zł' }, { label: 'D', text: '$760$ zł' }],
      answer: 'C',
      explanation: [
        'Trzeci dzień zajęć to pierwszy tydzień kursu: zwrot $85\\%$.',
        '$0{,}85 \\cdot 800 = 680$ zł.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-08', skill: 'Zamiana jednostek czasu i wyrażenie', number: 8, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Podczas spaceru w czasie każdych $10$ sekund Ewa robi taką samą liczbę $a$ kroków.'],
      instruction: 'Ile kroków zrobi Ewa w czasie $3$ minut tego spaceru? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$6a$' }, { label: 'B', text: '$18a$' }, { label: 'C', text: '$30a$' }, { label: 'D', text: '$180a$' }],
      answer: 'B',
      explanation: [
        '$3$ minuty to $180$ sekund, czyli $180 : 10 = 18$ odcinków po $10$ sekund.',
        'W każdym $a$ kroków: razem $18a$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-09', skill: 'Szacowanie pierwiastków', number: 9, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Jest dokładnie ___ liczb naturalnych $m$ spełniających warunek $\\sqrt{110} < m < \\sqrt{300}$.', options: [{ label: 'A', text: '$7$' }, { label: 'B', text: '$6$' }], answer: 'A' },
        { text: 'Są dokładnie ___ liczby naturalne $k$ spełniające warunek $\\sqrt[3]{10} < k < \\sqrt[3]{127}$.', options: [{ label: 'C', text: '$4$' }, { label: 'D', text: '$3$' }], answer: 'D' },
      ],
      explanation: [
        '$10^2 = 100 < 110 < 121 = 11^2$ oraz $17^2 = 289 < 300 < 324 = 18^2$. Pasują $m = 11, 12, \\ldots, 17$, czyli $7$ liczb.',
        '$2^3 = 8 < 10 < 27 = 3^3$ oraz $5^3 = 125 < 127 < 216 = 6^3$. Pasują $k = 3, 4, 5$, czyli $3$ liczby.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-10', skill: 'Prawdopodobieństwo i podzielność', number: 10, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'liczby'],
      intro: ['Spośród wszystkich liczb dwucyfrowych dodatnich losujemy jedną liczbę.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Prawdopodobieństwo wylosowania liczby podzielnej przez $20$ jest równe',
      options: [{ label: 'A', text: '$\\frac{2}{45}$' }, { label: 'B', text: '$\\frac{1}{25}$' }, { label: 'C', text: '$\\frac{1}{2}$' }, { label: 'D', text: '$\\frac{4}{99}$' }],
      answer: 'A',
      explanation: [
        'Liczb dwucyfrowych jest $90$ (od $10$ do $99$).',
        'Podzielne przez $20$: $20, 40, 60, 80$, czyli $4$ liczby.',
        '$\\frac{4}{90} = \\frac{2}{45}$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-11', skill: 'Prędkość, droga i czas', number: 11, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Samochód przejechał ze stałą prędkością trasę o długości $18$ kilometrów w czasie $12$ minut.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Samochód przejechał tę trasę z prędkością',
      options: [{ label: 'A', text: '$30\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'B', text: '$60\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'C', text: '$90\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'D', text: '$120\\,\\frac{\\text{km}}{\\text{h}}$' }],
      answer: 'C',
      explanation: [
        'Godzina to $5$ razy po $12$ minut.',
        'W godzinę samochód przejedzie $5 \\cdot 18 = 90$ km, więc $90$ km/h.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-12', skill: 'Trapez równoramienny i kąty', number: 12, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['Prostokąt podzielono na dwa identyczne trapezy równoramienne i dwa trójkąty w sposób pokazany na rysunku.'],
      figure: { src: RECT_12, alt: 'Prostokąt. Poziomy odcinek w środku i cztery odcinki od jego końców do rogów prostokąta tworzą u góry i u dołu trapezy, a po bokach dwa trójkąty.', width: 260 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Trójkąty, które powstały w sposób pokazany na rysunku, są równoramienne.', answer: 'P' },
        { text: 'Gdyby kąty ostre trapezów miały miarę $30°$, to powstałe trójkąty byłyby równoboczne.', answer: 'P' },
      ],
      explanation: [
        'Każdy trójkąt ma dwa boki będące ramionami trapezów. Trapezy są identyczne i równoramienne, więc te boki są równe.',
        'Kąt ostry trapezu ($30°$) i kąt trójkąta przy rogu prostokąta dają razem $90°$, więc kąt trójkąta przy podstawie to $60°$.',
        'Trójkąt równoramienny z kątami $60°$ przy podstawie ma też trzeci kąt $60°$, czyli jest równoboczny.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-13', skill: 'Wysokość i pole równoległoboku', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dane są dwa równoległoboki: $ABCD$ oraz $ECFD$ (zobacz rysunek).'],
      figure: { src: PAR_13, alt: 'Równoległobok ABCD. Punkt E na boku AB, odcinek DE prostopadły do AB. Równoległobok ECFD ma wspólne wierzchołki C i D z ABCD, a punkt F leży nad C.', width: 230 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Bok $DC$ równoległoboku $ABCD$ jest jedną z wysokości równoległoboku $ECFD$.', answer: 'P' },
        { text: 'Pole równoległoboku $ABCD$ jest równe polu równoległoboku $ECFD$.', answer: 'P' },
      ],
      explanation: [
        '$DE \\perp AB$, a $AB \\parallel DC$, więc $DE \\perp DC$. W $ECFD$ boki $DE$ i $CF$ są równoległe, a $DC$ jest do nich prostopadły, więc $DC$ to wysokość.',
        'Pole $ABCD$ $= |DC| \\cdot |DE|$ (podstawa $DC$, wysokość $DE$). Pole $ECFD$ $= |DE| \\cdot |DC|$ (podstawa $DE$, wysokość $DC$). Są równe.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-14', skill: 'Podział w stosunku', number: 14, points: 1, kind: 'choice', dzialy: ['procenty-proporcje', 'figury-plaskie'],
      intro: ['Stosunek długości trzech boków trójkąta jest równy $2 : 4 : 5$. Obwód tego trójkąta jest równy $33$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Najkrótszy bok tego trójkąta ma długość',
      options: [{ label: 'A', text: '$2$ cm' }, { label: 'B', text: '$3$ cm' }, { label: 'C', text: '$6$ cm' }, { label: 'D', text: '$11$ cm' }],
      answer: 'C',
      explanation: [
        'Obwód to $2 + 4 + 5 = 11$ części. Jedna część: $33 : 11 = 3$ cm.',
        'Najkrótszy bok to $2$ części: $6$ cm.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-15', skill: 'Pole powierzchni graniastosłupa', number: 15, points: 1, kind: 'pair', dzialy: ['bryly', 'figury-plaskie'],
      intro: ['Na rysunku przedstawiono graniastosłup prosty trójkątny oraz jego podstawę. Wysokość tego graniastosłupa jest równa $1$ cm.'],
      figure: { src: PRISM_15, alt: 'Niski graniastosłup trójkątny o wysokości 1 cm i jego podstawa: trójkąt prostokątny o przyprostokątnych 3 cm i 4 cm.', width: 380 },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Pole powierzchni bocznej tego graniastosłupa jest ___ pole jednej podstawy.', options: [{ label: 'A', text: 'takie samo jak' }, { label: 'B', text: 'dwa razy większe niż' }], answer: 'B' },
        { text: 'Pole powierzchni całkowitej tego graniastosłupa jest równe ___.', options: [{ label: 'C', text: '$24$ cm$^2$' }, { label: 'D', text: '$30$ cm$^2$' }], answer: 'C' },
      ],
      explanation: [
        'Przeciwprostokątna podstawy z Pitagorasa: $\\sqrt{3^2 + 4^2} = 5$ cm. Pole podstawy: $\\frac{3 \\cdot 4}{2} = 6$ cm$^2$.',
        'Ściany boczne to prostokąty o wysokości $1$: $(3 + 4 + 5) \\cdot 1 = 12$ cm$^2$, czyli dwa razy więcej niż podstawa.',
        'Całość: $12 + 2 \\cdot 6 = 24$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2023-czerwiec-16', skill: 'Wymiana pieniędzy', number: 16, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Wojtek miał $30$ monet dwuzłotowych i $48$ monet pięciozłotowych. Połowę monet pięciozłotowych wymienił na monety dwuzłotowe. Kwota z wymiany monet pięciozłotowych stanowiła równowartość kwoty, którą otrzymał w monetach dwuzłotowych.'],
      instruction: 'Oblicz, ile łącznie monet dwuzłotowych ma teraz Wojtek. Zapisz obliczenia.',
      hint: 'Policz, jaką kwotę wymienił, a potem ile to monet po $2$ zł.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób (także graficzny), prawidłowe obliczenia i wynik 90.' },
        { points: 1, description: 'Poprawne równanie, np. 30 + (24 · 5) : 2 = x. LUB poprawne wyrażenie, np. (24 · 5 : 2) + 30. LUB obliczenie liczby monet dwuzłotowych z wymiany (60).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Połowa monet pięciozłotowych: $48 : 2 = 24$ monety, czyli $24 \\cdot 5 = 120$ zł.',
          '$120$ zł w monetach dwuzłotowych: $120 : 2 = 60$ monet.',
          'Razem: $30 + 60 = 90$ monet dwuzłotowych.',
        ] },
      ],
      finalAnswer: '90 monet',
      explanation: [],
    },
    {
      id: 'cke-2023-czerwiec-17', skill: 'Układanie równania z treści zadania', number: 17, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Do księgarni językowej dostarczono łącznie $240$ książek napisanych w czterech różnych językach. Książek w języku włoskim było $3$ razy mniej niż książek w języku niemieckim, książek w języku angielskim było $2$ razy więcej niż w języku niemieckim, a książek w języku francuskim było o $20$ więcej niż w języku włoskim.'],
      instruction: 'Oblicz, ile książek napisanych w języku francuskim dostarczono do tej księgarni. Zapisz obliczenia.',
      hint: 'Najwygodniej oznaczyć przez $w$ książki włoskie: wtedy niemieckich jest $3w$, angielskich $6w$, a francuskich $w + 20$.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 40. LUB próby i błędy dla co najmniej dwóch liczb, w tym 40, z prawidłowym wynikiem.' },
        { points: 2, description: 'Poprawne równanie z jedną niewiadomą, np. w + 3w + 2 · 3w + w + 20 = 240. LUB próby i błędy dla co najmniej dwóch liczb, w tym 40. LUB sprawdzenie warunków tylko dla 40 z prawidłowymi obliczeniami.' },
        { points: 1, description: 'Poprawne wyrażenia jednej zmiennej dla wszystkich czterech języków, np. w, 3w, 2 · 3w, w + 20. LUB próby i błędy dla co najmniej dwóch liczb bez 40.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie (włoskie = w)', steps: [
          'Włoskie $w$, niemieckie $3w$, angielskie $6w$, francuskie $w + 20$.',
          '$w + 3w + 6w + w + 20 = 240$, czyli $11w = 220$ i $w = 20$.',
          'Francuskich: $20 + 20 = 40$.',
          'Sprawdzenie: $20 + 60 + 120 + 40 = 240$.',
        ] },
      ],
      finalAnswer: '40 książek',
      explanation: [],
    },
    {
      id: 'cke-2023-czerwiec-18', skill: 'Trójkąty przystające i pole prostokąta', number: 18, points: 2, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono prostokąt $ABCD$, w którym bok $BC$ ma długość $4$ cm. Na bokach prostokąta zaznaczono punkty $E$ i $F$ oraz narysowano odcinki $EF$ i $FC$ tak, że powstały dwa jednakowe trójkąty $EAF$ i $FBC$. W obu trójkątach zaznaczono kąty o takiej samej mierze $\\alpha$. Odcinek $AE$ ma długość $3$ cm.'],
      figure: { src: RECT_18, alt: 'Prostokąt ABCD. Punkt E na boku AD, |AE| = 3 cm. Punkt F na boku AB. |BC| = 4 cm. Kąt α przy E w trójkącie EAF i kąt α przy F w trójkącie FBC.', width: 300 },
      instruction: 'Oblicz pole prostokąta $ABCD$. Zapisz obliczenia.',
      hint: 'W jednakowych trójkątach naprzeciw równych kątów leżą równe boki. Dopasuj boki trójkąta $EAF$ do boków trójkąta $FBC$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 28 cm².' },
        { points: 1, description: 'Poprawne wyrażenie prowadzące do pola prostokąta. LUB obliczenie długości boku AB (7 cm).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: brak lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Odpowiadające boki', steps: [
          'Kąt $\\alpha$ jest przy $E$ w trójkącie $EAF$ i przy $F$ w trójkącie $FBC$, a kąty proste są przy $A$ i $B$. Odpowiadają sobie wierzchołki $E \\to F$, $A \\to B$, $F \\to C$.',
          'Zatem $|FB| = |EA| = 3$ cm oraz $|AF| = |BC| = 4$ cm.',
          '$|AB| = 4 + 3 = 7$ cm. Pole: $7 \\cdot 4 = 28$ cm$^2$.',
        ] },
      ],
      finalAnswer: '28 cm²',
      explanation: [],
    },
    {
      id: 'cke-2023-czerwiec-19', skill: 'Siatka i objętość prostopadłościanu', number: 19, points: 3, kind: 'open', dzialy: ['bryly'], tagi: ['tekstowe'],
      intro: ['Powierzchnia kartonu ma kształt prostokąta o wymiarach $8$ cm i $15$ cm. W czterech rogach tego kartonu wycięto kwadraty o boku $2{,}5$ cm. Z pozostałej części złożono pudełko.'],
      figure: { src: CARD_19, alt: 'Prostokątny karton 15 cm na 8 cm z zakreskowanymi kwadratami w czterech rogach.', width: 260 },
      instruction: 'Oblicz objętość tego pudełka. Zapisz obliczenia.',
      hint: 'Wycięte kwadraty zabierają z każdego boku po dwa razy $2{,}5$ cm. Wysokość pudełka to bok kwadratu.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 75 cm³.' },
        { points: 2, description: 'Sposób obliczenia średniej i najdłuższej krawędzi (8 − 2 · 2,5 oraz 15 − 2 · 2,5) i wzór V = 2,5 · b · c. LUB pole jednej ściany i z niego objętość (np. P = 3 · 10, V = P · 2,5). LUB krawędzie podane (np. na rysunku) i wzór z podstawieniem V = 2,5 · 3 · 10.' },
        { points: 1, description: 'Sposób obliczenia średniej lub najdłuższej krawędzi (np. 8 − 2 · 2,5). LUB pole jednej ściany pudełka (np. 3 · 10). LUB ustalenie krawędzi 2,5 cm, 3 cm, 10 cm.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wymiary pudełka', steps: [
          'Dno: $15 - 2 \\cdot 2{,}5 = 10$ cm oraz $8 - 2 \\cdot 2{,}5 = 3$ cm. Wysokość: $2{,}5$ cm.',
          '$V = 10 \\cdot 3 \\cdot 2{,}5 = 75$ cm$^3$.',
        ] },
      ],
      finalAnswer: '75 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
