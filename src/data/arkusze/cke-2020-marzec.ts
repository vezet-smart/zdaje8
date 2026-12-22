// Próbny egzamin ósmoklasisty z matematyki CKE, marzec–kwiecień 2020 (arkusz OMAP-100).
// Na arkuszu podano okres „marzec – kwiecień 2020 r.”, bez dnia; w danych przyjęto 1 marca 2020.
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza i karty rozwiązań CKE, kryteria z „Zasad oceniania” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, GREEN, txt, seg, poly, rightAngle, angleArc, axes, dot } from '../rysunki.js';

type P = [number, number];

// Zad. 1: diagram kołowy soków.
const PIE_1 = (() => {
  const cx = 175, cy = 110, r = 70;
  const slices: [number, string][] = [[12.5, '#8f8a82'], [37.5, '#d4cfc7'], [20, '#b5b0a8'], [30, '#efece6']];
  let a = -90, g = '';
  for (const [pct, fill] of slices) {
    const a2 = a + pct * 3.6, Pt = (d: number) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(1));
    const [x1, y1] = Pt(a), [x2, y2] = Pt(a2);
    g += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2},${y2} Z" fill="${fill}" stroke="${INK}" stroke-width="1"/>`;
    a = a2;
  }
  const L: [number, number, string, string, string][] = [
    [262, 34, 'start', 'sok pomidorowy', ''], [262, 160, 'start', 'sok jabłkowy', '37,5%'], [90, 200, 'end', 'sok pomarańczowy', '20,0%'], [92, 40, 'end', 'sok grejpfrutowy', '30,0%'],
  ];
  for (const [x, y, an, l, p] of L) g += txt(x, y, l, `text-anchor="${an}" font-size="12"`) + (p ? txt(x, y + 14, p, `text-anchor="${an}" font-size="12" font-weight="700"`) : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 0 400 222" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 4: jezioro i dwie drogi z A do B.
const LAKE_4 = (() => {
  let g = `<path d="M 50 70 C 60 30, 150 20, 230 40 C 270 50, 290 70, 250 100 C 200 130, 90 130, 50 70 Z" fill="#cfdff0" stroke="${INK}" stroke-width="1.2"/>`;
  g += `<path d="M 175 132 C 120 132, 30 112, 34 70 C 38 36, 110 18, 170 20" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  g += `<path d="M 175 132 C 240 128, 300 96, 288 64 C 276 36, 220 22, 170 20" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  for (const [x, y] of [[175, 132], [170, 20], [34, 70], [288, 64]] as P[]) g += `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>`;
  g += txt(172, 150, 'A', 'font-style="italic"') + txt(166, 12, 'B', 'font-style="italic"') + txt(16, 74, 'P', 'font-style="italic"') + txt(296, 66, 'L', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 158" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 7: dwa żetony.
const TOKENS_7 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120" font-family="DM Sans, sans-serif">
<circle cx="60" cy="50" r="36" fill="${SOFT}" stroke="${INK}" stroke-width="1.6"/><circle cx="190" cy="50" r="36" fill="${SOFT}" stroke="${INK}" stroke-width="1.6"/>
<text x="56" y="58" text-anchor="middle" font-size="22" fill="${INK}">−5<tspan dy="-10" font-size="13">2</tspan></text>
<text x="186" y="58" text-anchor="middle" font-size="22" fill="${INK}">(−2)<tspan dy="-10" font-size="13">3</tspan></text>
<text x="60" y="108" text-anchor="middle" font-size="13" fill="${INK}">Żeton 1.</text><text x="190" y="108" text-anchor="middle" font-size="13" fill="${INK}">Żeton 2.</text></svg>`;

// Zad. 8: trójkąt ABC i punkt P w układzie współrzędnych.
const TRI_8 = (() => {
  const a = axes({ xmin: -6, xmax: 8, ymin: -6, ymax: 6, u: 18 });
  const A: P = [a.X(6), a.Y(0)], B: P = [a.X(-4), a.Y(3)], C: P = [a.X(2), a.Y(-3)], Pp: P = [a.X(-1), a.Y(0)];
  const g = poly([A, B, C], 'none') + dot(A[0], A[1], 'A', 4, -6) + dot(B[0], B[1], 'B', -14, 4) + dot(C[0], C[1], 'C', -4, 18) + dot(Pp[0], Pp[1], 'P', -16, 16);
  return a.wrap(g);
})();

// Zad. 11: równoległobok przy prostej, kąt 135° oraz kąty α i β.
const PAR_11 = (() => {
  const A: P = [130, 100], B: P = [300, 100], C: P = [360, 30], D: P = [190, 30];
  let g = seg([10, 100], [300, 100]) + poly([A, B, C, D], '#d9d4cc');
  g += angleArc(A, D, [10, 100], 30, '135°', 44) + angleArc(A, B, D, 18, 'α', 30) + angleArc(D, C, A, 18, 'β', 30);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 112" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: trójkąt równoramienny KLM.
const TRI_12 = (() => {
  const K: P = [20, 140], L: P = [220, 140], M: P = [120, 40];
  const g = poly([K, L, M], '#fff') + txt(6, 154, 'K', 'font-style="italic"') + txt(224, 154, 'L', 'font-style="italic"') + txt(114, 32, 'M', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 240 140" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: trójkąty z 1, 4 i 9 małych trójkątów.
const TRIS_13 = (() => {
  const s = 22, h = (s * Math.sqrt(3)) / 2;
  const big = (ox: number, n: number) => {
    let g = '';
    for (let r = 0; r < n; r++) for (let i = 0; i <= r; i++) {
      const x = ox - (r * s) / 2 + i * s, y = 10 + r * h;
      g += poly([[x, y], [x - s / 2, y + h], [x + s / 2, y + h]], '#8f8a82', 'stroke="#fff" stroke-width="1"');
      if (i < r) g += poly([[x, y], [x + s, y], [x + s / 2, y + h]], '#8f8a82', 'stroke="#fff" stroke-width="1"');
    }
    return g;
  };
  const g = big(30, 1) + big(100, 2) + big(200, 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 ${20 + 3 * h}">${g}</svg>`;
})();

// Zad. 14: okrąg o środku S z cięciwą AB.
const CIRC_14 = (() => {
  const cx = 90, cy = 80, r = 60, A: P = [cx - 48, cy - 36], B: P = [cx + 48, cy - 36];
  const g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1.6"/>` + seg(A, B) + `<circle cx="${cx}" cy="${cy}" r="2.5" fill="${INK}"/>` + txt(cx - 4, cy + 18, 'S', 'font-style="italic"') + txt(A[0] - 14, A[1] - 2, 'A', 'font-style="italic"') + txt(B[0] + 4, B[1] - 2, 'B', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 180 140" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: czworokąt z bokami opisanymi wyrażeniami.
const QUAD_18 = (() => {
  const A: P = [70, 30], B: P = [180, 40], C: P = [150, 150], D: P = [30, 120];
  let g = poly([A, B, C, D], '#fff');
  g += txt(124, 26, 'x + 5', 'font-style="italic" font-size="13"') + txt(8, 70, '2x − 15', 'font-style="italic" font-size="13"');
  g += `<text x="170" y="100" font-size="13" fill="${INK}" font-style="italic">(3/2)x − 5</text>` + `<text x="40" y="160" font-size="13" fill="${INK}" font-style="italic">(1/2)x + 15</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 170" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 20: trapez równoramienny ABCD z wysokością DE.
const TRAP_20 = (() => {
  const k = 14, A: P = [20, 110], E: P = [20 + 4 * k, 110], B: P = [20 + 16 * k, 110], C: P = [20 + 12 * k, 110 - 6 * k], D: P = [20 + 4 * k, 110 - 6 * k];
  let g = poly([A, B, C, D], '#fff') + seg(D, E, 'stroke-dasharray="4 3" stroke-width="1.2"') + rightAngle(E, D, B, 8);
  g += txt(8, 124, 'A', 'font-style="italic"') + txt(E[0] - 4, 126, 'E', 'font-style="italic"') + txt(B[0] + 4, 124, 'B', 'font-style="italic"') + txt(C[0] + 4, C[1] - 4, 'C', 'font-style="italic"') + txt(D[0] - 6, D[1] - 6, 'D', 'font-style="italic"');
  g += txt((A[0] + E[0]) / 2, 128, '4 cm', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 270 126" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 21: pudełko 16 cm × 24 cm × 2,5 cm.
const BOX_21 = (() => {
  const front: P[] = [[20, 90], [180, 90], [180, 110], [20, 110]];
  const top: P[] = [[20, 90], [80, 50], [240, 50], [180, 90]];
  const side: P[] = [[180, 90], [240, 50], [240, 70], [180, 110]];
  let g = poly(front, SOFT) + poly(top, GREEN) + poly(side, '#d9d4cc');
  g += txt(100, 130, '16 cm', 'text-anchor="middle" font-size="12"') + txt(226, 100, '24 cm', 'font-size="12"') + txt(248, 64, '2,5 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 30 300 108" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2020-marzec',
  name: 'Próbny egzamin ósmoklasisty, marzec 2020',
  date: '2020-03-01',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2020-marzec-01', skill: 'Diagram kołowy i procent z liczby', number: 1, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: ['Na diagramie kołowym przedstawiono procentowy udział soków o różnych smakach, które zostały sprzedane podczas festynu. Najmniej sprzedano soku pomidorowego, tylko $15$ kartonów, a najwięcej – soku jabłkowego.'],
      figure: { src: PIE_1, alt: 'Diagram kołowy: sok grejpfrutowy 30,0%, sok pomarańczowy 20,0%, sok jabłkowy 37,5%, sok pomidorowy – bez podanego procentu (najmniejszy wycinek).', width: 400 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Sprzedano łącznie $125$ kartonów soków.', answer: 'F' },
        { text: 'Sprzedano o $30$ kartonów więcej soku jabłkowego niż pomidorowego.', answer: 'P' },
      ],
      explanation: [
        'Sok pomidorowy: $100\\% - 30\\% - 37{,}5\\% - 20\\% = 12{,}5\\%$, czyli $\\frac{1}{8}$ całości.',
        '$15$ kartonów to $\\frac{1}{8}$, więc wszystkich jest $8 \\cdot 15 = 120$, a nie $125$.',
        'Jabłkowy: $37{,}5\\%$ z $120$ to $45$ kartonów. $45 - 15 = 30$.',
      ],
    },
    {
      id: 'cke-2020-marzec-02', skill: 'Cechy podzielności przez 3 i 4', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['W liczbie pięciocyfrowej $258\\#4$, podzielnej przez $4$ i niepodzielnej przez $3$, cyfrę dziesiątek zastąpiono znakiem „#”.'],
      instruction: 'Jakiej cyfry na pewno nie zastąpiono znakiem „#”? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$0$' }, { label: 'B', text: '$4$' }, { label: 'C', text: '$6$' }, { label: 'D', text: '$8$' }],
      answer: 'D',
      explanation: [
        'Przez $4$: dwie ostatnie cyfry $\\#4$ muszą tworzyć liczbę podzielną przez $4$. Pasują $04, 24, 44, 64, 84$, więc wszystkie cztery odpowiedzi spełniają ten warunek.',
        'Przez $3$ liczba ma się nie dzielić. Suma cyfr: $2 + 5 + 8 + \\# + 4 = 19 + \\#$.',
        'Dla $\\# = 8$ suma to $27$, a ta dzieli się przez $3$. Dlatego cyfrą $\\#$ na pewno nie jest $8$.',
      ],
    },
    {
      id: 'cke-2020-marzec-03', skill: 'Kolejność działań z potęgą', number: 3, points: 1, kind: 'choice', dzialy: ['liczby', 'potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $\\frac{4}{3} \\cdot 3 - 2^3$ jest równa',
      options: [{ label: 'A', text: '$-\\frac{14}{3}$' }, { label: 'B', text: '$-4$' }, { label: 'C', text: '$-7$' }, { label: 'D', text: '$-\\frac{8}{3}$' }, { label: 'E', text: '$-2$' }],
      answer: 'B',
      explanation: [
        'Najpierw potęga i mnożenie, potem odejmowanie.',
        '$\\frac{4}{3} \\cdot 3 = 4$, a $2^3 = 8$. Wynik: $4 - 8 = -4$.',
      ],
    },
    {
      id: 'cke-2020-marzec-04', skill: 'Prędkość, droga i czas', number: 4, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: [
        'Miejscowości $A$ i $B$ położone na przeciwległych brzegach jeziora są połączone dwiema drogami – drogą polną prowadzącą przez punkt $P$ i drogą leśną prowadzącą przez punkt $L$. Długość drogi polnej $APB$ wynosi $10$ km, a długość drogi leśnej $ALB$ jest równa $6$ km.',
        'Matylda i Karol wyruszyli na rowerach z miejscowości $A$ do miejscowości $B$ o godzinie $10{:}00$. Matylda jechała drogą leśną, a Karol – drogą polną. Średnia prędkość jazdy Matyldy wynosiła $15\\,\\frac{\\text{km}}{\\text{h}}$, a średnia prędkość Karola była równa $20\\,\\frac{\\text{km}}{\\text{h}}$.',
      ],
      figure: { src: LAKE_4, alt: 'Jezioro. Z punktu A do punktu B prowadzą dwie drogi wokół jeziora: przez punkt P po lewej i przez punkt L po prawej.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Do miejscowości $B$ Karol przyjechał wcześniej niż Matylda.', answer: 'F' },
        { text: 'Matylda przyjechała do miejscowości $B$ o godzinie $10{:}24$.', answer: 'P' },
      ],
      explanation: [
        'Matylda: $6 : 15 = 0{,}4$ h, czyli $24$ minuty. Przyjechała o $10{:}24$.',
        'Karol: $10 : 20 = 0{,}5$ h, czyli $30$ minut. Przyjechał o $10{:}30$, później niż Matylda.',
      ],
    },
    {
      id: 'cke-2020-marzec-05', skill: 'Obliczenia zegarowe', number: 5, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Na treningu odmierzano za pomocą aplikacji komputerowej $15$-minutowe cykle ćwiczeń, które następowały bezpośrednio jeden po drugim. Ola zaczęła ćwiczyć, gdy pierwszy cykl trwał już $2$ minuty, a skończyła, gdy do końca trzeciego cyklu zostało jeszcze $7$ minut.'],
      instruction: 'Ile łącznie minut Ola ćwiczyła na zajęciach? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$36$' }, { label: 'B', text: '$35$' }, { label: 'C', text: '$24$' }, { label: 'D', text: '$21$' }],
      answer: 'A',
      explanation: [
        'Trzy cykle trwają $3 \\cdot 15 = 45$ minut.',
        'Ola zaczęła w $2$. minucie, a skończyła $7$ minut przed końcem, czyli w $38$. minucie.',
        '$38 - 2 = 36$ minut.',
      ],
    },
    {
      id: 'cke-2020-marzec-06', skill: 'Zależności wiekowe', number: 6, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Oskar jest o $6$ lat starszy od swoich braci bliźniaków. Obecnie Oskar i jego dwaj bracia mają razem $42$ lata.'],
      instruction: 'Ile lat ma obecnie każdy z bliźniaków? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$18$' }, { label: 'B', text: '$16$' }, { label: 'C', text: '$14$' }, { label: 'D', text: '$12$' }],
      answer: 'D',
      explanation: [
        'Bliźniaki po $x$ lat, Oskar $x + 6$. Razem: $3x + 6 = 42$.',
        '$3x = 36$, więc $x = 12$. Sprawdzenie: $12 + 12 + 18 = 42$.',
      ],
    },
    {
      id: 'cke-2020-marzec-07', skill: 'Potęgi liczb ujemnych', number: 7, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Marta przygotowała dwa żetony takie, że suma liczb zapisanych na obu stronach każdego żetonu jest równa zero. Widok jednej ze stron tych żetonów przedstawiono poniżej.'],
      figure: { src: TOKENS_7, alt: 'Żeton 1 z napisem −5 do kwadratu (bez nawiasu). Żeton 2 z napisem (−2) do potęgi trzeciej.', width: 260 },
      instruction: 'Jakie liczby znajdują się na niewidocznych stronach tych żetonów? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$-25$ i $-8$' }, { label: 'B', text: '$-25$ i $8$' }, { label: 'C', text: '$25$ i $-8$' }, { label: 'D', text: '$25$ i $8$' }],
      answer: 'D',
      explanation: [
        'Bez nawiasu potęga dotyczy tylko $5$: $-5^2 = -25$. Druga strona: $25$.',
        '$(-2)^3 = (-2) \\cdot (-2) \\cdot (-2) = -8$. Druga strona: $8$.',
      ],
    },
    {
      id: 'cke-2020-marzec-08', skill: 'Pole trójkąta w układzie współrzędnych', number: 8, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'], tagi: ['wykres'],
      intro: ['W układzie współrzędnych zaznaczono trójkąt $ABC$ oraz punkt $P$ należący do boku $BC$. Wszystkie współrzędne punktów $A$, $B$, $C$ i $P$ są liczbami całkowitymi.'],
      figure: { src: TRI_8, alt: 'Układ współrzędnych na kratkach. A(6, 0), B(−4, 3), C(2, −3), P(−1, 0) na boku BC.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole trójkąta $PAB$ jest równe polu trójkąta $PAC$.', answer: 'P' },
        { text: 'Pole trójkąta $ABC$ jest równe $21$.', answer: 'P' },
      ],
      explanation: [
        'Odczytujemy: $A = (6, 0)$, $B = (-4, 3)$, $C = (2, -3)$, $P = (-1, 0)$.',
        'Oba trójkąty mają wspólną podstawę $PA$ na osi $x$ o długości $7$. Wysokość $PAB$ to $3$ (wysokość $B$ nad osią), wysokość $PAC$ też $3$. Pola są równe: po $\\frac{7 \\cdot 3}{2} = 10{,}5$.',
        'Pole $ABC$: $10{,}5 + 10{,}5 = 21$.',
      ],
    },
    {
      id: 'cke-2020-marzec-09', skill: 'Stosunek długości boków', number: 9, points: 1, kind: 'choice', dzialy: ['procenty-proporcje', 'figury-plaskie'],
      intro: ['Trójkąt, w którym długości boków są do siebie w stosunku $3 : 4 : 5$, nazywa się trójkątem egipskim.'],
      instruction: 'Z odcinków o jakich długościach nie można zbudować trójkąta egipskiego? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$6, 8, 10$' }, { label: 'B', text: '$9, 12, 15$' }, { label: 'C', text: '$12, 20, 25$' }, { label: 'D', text: '$21, 28, 35$' }],
      answer: 'C',
      explanation: [
        'Każdą trójkę dzielimy przez to samo i sprawdzamy, czy wychodzi $3 : 4 : 5$.',
        '$6, 8, 10$ (przez $2$), $9, 12, 15$ (przez $3$), $21, 28, 35$ (przez $7$) – pasują.',
        '$12 : 3 = 4$, ale $20 : 4 = 5$. Liczby nie są wielokrotnościami $3, 4, 5$ o tym samym mnożniku.',
      ],
    },
    {
      id: 'cke-2020-marzec-10', skill: 'Układanie równania z treści zadania', number: 10, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Sprzedawca kupił od ogrodnika róże i tulipany za łączną kwotę $580$ zł. Jeden tulipan kosztował $1{,}20$ zł, a cena jednej róży była równa $4$ zł. Sprzedawca kupił o $50$ tulipanów więcej niż róż.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeśli liczbę zakupionych tulipanów oznaczymy przez $t$, to podane zależności opisuje równanie',
      options: [{ label: 'A', text: '$1{,}2(t + 50) + 4t = 580$' }, { label: 'B', text: '$1{,}2(t - 50) + 4t = 580$' }, { label: 'C', text: '$1{,}2t + 4(t - 50) = 580$' }, { label: 'D', text: '$1{,}2t + 4(t + 50) = 580$' }],
      answer: 'C',
      explanation: [
        'Tulipanów jest $t$, róż o $50$ mniej: $t - 50$.',
        'Koszt: tulipany $1{,}2t$, róże $4(t - 50)$. Razem $580$ zł.',
      ],
    },
    {
      id: 'cke-2020-marzec-11', skill: 'Kąty w równoległoboku', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Figura zacieniowana na rysunku jest równoległobokiem.'],
      figure: { src: PAR_11, alt: 'Równoległobok leżący na prostej. Kąt 135° między przedłużeniem dolnego boku a lewym bokiem. Kąt α przy lewym dolnym wierzchołku, kąt β przy lewym górnym wierzchołku.', width: 360 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Suma miar kątów $\\alpha$ i $\\beta$ wynosi $180°$.', answer: 'P' },
        { text: 'Kąt $\\alpha$ ma miarę $3$ razy mniejszą niż kąt $\\beta$.', answer: 'P' },
      ],
      explanation: [
        'Kąty $135°$ i $\\alpha$ są przyległe: $\\alpha = 180° - 135° = 45°$.',
        'W równoległoboku kąty przy jednym boku sumują się do $180°$: $\\beta = 135°$.',
        '$135° = 3 \\cdot 45°$, więc $\\alpha$ jest $3$ razy mniejszy.',
      ],
    },
    {
      id: 'cke-2020-marzec-12', skill: 'Kąty w trójkącie równoramiennym', number: 12, points: 1, kind: 'pair', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono trójkąt równoramienny $KLM$ o ramionach $KM$ i $LM$. Miara kąta $KML$ jest dwa razy większa niż miara kąta $KLM$.'],
      figure: { src: TRI_12, alt: 'Trójkąt równoramienny KLM z podstawą KL i wierzchołkiem M u góry.', width: 240 },
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Miara kąta $KLM$ jest równa ___.', options: [{ label: 'A', text: '$40°$' }, { label: 'B', text: '$45°$' }], answer: 'B' },
        { text: 'Trójkąt $KLM$ jest ___.', options: [{ label: 'C', text: 'rozwartokątny' }, { label: 'D', text: 'prostokątny' }], answer: 'D' },
      ],
      explanation: [
        'Kąty przy podstawie są równe: $x$ i $x$. Kąt przy $M$: $2x$.',
        '$x + x + 2x = 180°$, więc $x = 45°$, a kąt przy $M$ ma $90°$. Trójkąt jest prostokątny.',
      ],
    },
    {
      id: 'cke-2020-marzec-13', skill: 'Regularność w układaniu figur', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'liczby'],
      intro: ['Małe trójkąty równoboczne o bokach długości $1$ układano obok siebie tak, że uzyskiwano kolejne, coraz większe trójkąty równoboczne, według reguły przedstawionej na poniższym rysunku.'],
      figure: { src: TRIS_13, alt: 'Trzy trójkąty równoboczne: z 1, z 4 i z 9 małych trójkątów, o podstawach 1, 2 i 3.', width: 280 },
      instruction: 'Ile małych trójkątów równobocznych należy użyć, aby ułożyć trójkąt równoboczny o podstawie równej $5$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$9$' }, { label: 'B', text: '$16$' }, { label: 'C', text: '$25$' }, { label: 'D', text: '$50$' }],
      answer: 'C',
      explanation: [
        'Podstawa $1$: $1$ trójkąt, podstawa $2$: $4$, podstawa $3$: $9$. To kwadraty długości podstawy.',
        'Podstawa $5$: $5^2 = 25$. Można też liczyć rzędami: $1 + 3 + 5 + 7 + 9 = 25$.',
      ],
    },
    {
      id: 'cke-2020-marzec-14', skill: 'Cięciwa okręgu i Pitagoras', number: 14, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W okręgu o środku $S$ i promieniu $5$ cm narysowano cięciwę $AB$ o długości $8$ cm.'],
      figure: { src: CIRC_14, alt: 'Okrąg o środku S z poziomą cięciwą AB w górnej części.', width: 190 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Odległość punktu $S$ od cięciwy $AB$ jest równa $3$ cm.', answer: 'P' },
        { text: 'Obwód trójkąta $ASB$ jest równy $16$ cm.', answer: 'F' },
      ],
      explanation: [
        'Odcinek od $S$ prostopadły do cięciwy dzieli ją na pół: $4$ cm i $4$ cm. Z $SA = 5$ cm i Pitagorasa: $\\sqrt{25 - 16} = 3$ cm.',
        'Trójkąt $ASB$ ma boki $5$, $5$ i $8$ cm. Obwód: $18$ cm.',
      ],
    },
    {
      id: 'cke-2020-marzec-15', skill: 'Średnia arytmetyczna', number: 15, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Średnia arytmetyczna dwóch ocen Janka z matematyki jest równa $3{,}5$.'],
      instruction: 'Jaką trzecią ocenę musi uzyskać Janek, by średnia jego ocen była równa $4$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$4$' }, { label: 'C', text: '$5$' }, { label: 'D', text: '$6$' }],
      answer: 'C',
      explanation: [
        'Suma dwóch ocen: $2 \\cdot 3{,}5 = 7$.',
        'Trzy oceny ze średnią $4$ mają sumę $12$. Brakuje $12 - 7 = 5$.',
      ],
    },
    {
      id: 'cke-2020-marzec-16', skill: 'Porównanie cenników i równanie', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W tabeli podano cenniki dwóch korporacji taksówkowych. Należność za przejazd składa się z jednorazowej opłaty początkowej i doliczonej do niej opłaty zależnej od długości przejechanej trasy.'],
      table: { head: ['', 'Taxi „Jedynka”', 'Taxi „Dwójka”'], rows: [['Opłata początkowa', '$3{,}20$ zł', '$8{,}00$ zł'], ['Cena za 1 km trasy', '$3{,}20$ zł', '$2{,}40$ zł']] },
      instruction: 'Pan Jan korzystał z Taxi „Jedynka”, a pan Wojciech – z Taxi „Dwójka”. Obaj panowie pokonali trasę o tej samej długości i zapłacili tyle samo. Ile kilometrów miała trasa, którą przejechał każdy z nich? Zapisz obliczenia.',
      hint: 'Zapisz koszt przejazdu $x$ km w każdej korporacji i porównaj.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie długości trasy (6 km). LUB obliczenie co najmniej dwóch różnych kosztów przejazdu tej samej liczby kilometrów obiema korporacjami, w tym dla 6 km, i wskazanie odpowiedzi.' },
        { points: 1, description: 'Poprawny sposób obliczenia długości trasy, np. równanie 3,2 + 3,2x = 8 + 2,4x. LUB poprawny sposób obliczenia co najmniej dwóch różnych kosztów przejazdu tej samej liczby kilometrów obiema korporacjami.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: sprawdzenie warunków tylko dla 6 km daje 1 punkt.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$3{,}2 + 3{,}2x = 8 + 2{,}4x$',
          '$0{,}8x = 4{,}8$, więc $x = 6$ km.',
          'Sprawdzenie: $3{,}2 + 19{,}2 = 22{,}4$ zł oraz $8 + 14{,}4 = 22{,}4$ zł.',
        ] },
        { label: 'Bez równania', steps: [
          '„Dwójka” ma opłatę początkową o $4{,}80$ zł wyższą, ale każdy kilometr o $0{,}80$ zł tańszy.',
          'Różnica wyrówna się po $4{,}80 : 0{,}80 = 6$ km.',
        ] },
      ],
      finalAnswer: '6 km',
      explanation: [],
    },
    {
      id: 'cke-2020-marzec-17', skill: 'Cena mieszanki i zamiana jednostek', number: 17, points: 2, kind: 'open', dzialy: ['procenty-proporcje', 'liczby'], tagi: ['tekstowe'],
      intro: ['Zmieszano $40$ dag rodzynek w cenie $12$ zł za kilogram oraz $60$ dag pestek dyni w cenie $17$ zł za kilogram.'],
      instruction: 'Ile kosztuje $1$ kilogram tej mieszanki? Zapisz obliczenia.',
      hint: 'Zamień dekagramy na kilogramy. Ile razem waży mieszanka?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie ceny 1 kg mieszanki (15 zł).' },
        { points: 1, description: 'Poprawny sposób obliczenia kosztu 40 dag (0,4 kg) rodzynek. LUB poprawny sposób obliczenia kosztu 60 dag (0,6 kg) pestek dyni.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Koszt składników', steps: [
          '$40$ dag $= 0{,}4$ kg, $60$ dag $= 0{,}6$ kg. Razem $1$ kg mieszanki.',
          'Rodzynki: $0{,}4 \\cdot 12 = 4{,}80$ zł. Pestki: $0{,}6 \\cdot 17 = 10{,}20$ zł.',
          '$1$ kg mieszanki kosztuje $4{,}80 + 10{,}20 = 15$ zł.',
        ] },
      ],
      finalAnswer: '15 zł',
      explanation: [],
    },
    {
      id: 'cke-2020-marzec-18', skill: 'Równanie z obwodu i romb', number: 18, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania', 'figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['Długości boków czworokąta opisano za pomocą wyrażeń algebraicznych, tak jak pokazano na rysunku.'],
      figure: { src: QUAD_18, alt: 'Czworokąt o bokach: x + 5, 2x − 15, (3/2)x − 5 oraz (1/2)x + 15.', width: 260 },
      instruction: 'Uzasadnij, że jeśli obwód tego czworokąta jest równy $100$ cm, to jest on rombem. Zapisz obliczenia.',
      hint: 'Dodaj wszystkie boki i przyrównaj do $100$. Potem policz każdy bok.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: wykazanie, że wszystkie boki czworokąta mają jednakową długość (po 25 cm), i sformułowanie wniosku, że to romb.' },
        { points: 1, description: 'Zapisanie poprawnego równania z obwodu, np. x + 5 + 2x − 15 + (3/2)x − 5 + (1/2)x + 15 = 100. LUB zapisanie czterech poprawnych równań, np. przyrównujących każdy bok do 25.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie z obwodu', steps: [
          '$(x + 5) + (2x - 15) + \\left(\\frac{3}{2}x - 5\\right) + \\left(\\frac{1}{2}x + 15\\right) = 100$',
          '$5x = 100$, więc $x = 20$.',
          'Boki: $20 + 5 = 25$, $40 - 15 = 25$, $30 - 5 = 25$, $10 + 15 = 25$.',
          'Wszystkie boki mają $25$ cm, więc czworokąt jest rombem.',
        ] },
      ],
      finalAnswer: 'x = 20, każdy bok ma 25 cm, więc to romb',
      explanation: [],
    },
    {
      id: 'cke-2020-marzec-19', skill: 'Prędkość średnia', number: 19, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Pan Kazimierz przejechał trasę o długości $90$ km w czasie $1{,}5$ godziny. W drodze powrotnej tę samą trasę pokonał w czasie o $15$ minut krótszym.'],
      instruction: 'O ile kilometrów na godzinę była większa jego średnia prędkość jazdy w drodze powrotnej? Zapisz obliczenia.',
      hint: '$15$ minut to $\\frac{1}{4}$ godziny. Policz obie prędkości i odejmij.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie różnicy prędkości (12 km/h).' },
        { points: 2, description: 'Poprawny sposób obliczenia prędkości średnich na trasie w obie strony.' },
        { points: 1, description: 'Poprawny sposób obliczenia prędkości średniej na trasie w jedną stronę.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: błąd przy zamianie jednostki czasu traktuje się jako błąd metody.' },
      ],
      solutions: [
        { label: 'Dwie prędkości', steps: [
          'Tam: $90 : 1{,}5 = 60$ km/h.',
          'Z powrotem: $1{,}5$ h $- 0{,}25$ h $= 1{,}25$ h. Prędkość: $90 : 1{,}25 = 72$ km/h.',
          'Różnica: $72 - 60 = 12$ km/h.',
        ] },
      ],
      finalAnswer: '12 km/h',
      explanation: [],
    },
    {
      id: 'cke-2020-marzec-20', skill: 'Pole trapezu i trójkąta', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Trapez równoramienny $ABCD$, którego pole jest równe $72$ cm$^2$, podzielono na trójkąt $AED$ i trapez $EBCD$. Odcinek $AE$ ma długość równą $4$ cm, a odcinek $CD$ jest od niego $2$ razy dłuższy.'],
      figure: { src: TRAP_20, alt: 'Trapez równoramienny ABCD. Z wierzchołka D poprowadzono wysokość DE na podstawę AB, |AE| = 4 cm.', width: 270 },
      instruction: 'Oblicz pole trójkąta $AED$. Zapisz obliczenia.',
      hint: 'W trapezie równoramiennym odcinki odcięte przez wysokości po obu stronach dłuższej podstawy są równe. Z pola trapezu policzysz wysokość.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie pola trójkąta AED (12 cm²).' },
        { points: 2, description: 'Poprawny sposób obliczenia pola trójkąta AED.' },
        { points: 1, description: 'Poprawny sposób obliczenia wysokości trapezu.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wysokość z pola trapezu', steps: [
          '$|CD| = 2 \\cdot 4 = 8$ cm. Trapez jest równoramienny, więc $|AB| = 4 + 8 + 4 = 16$ cm.',
          '$\\frac{(16 + 8) \\cdot h}{2} = 72$, czyli $12h = 72$ i $h = 6$ cm.',
          'Pole trójkąta $AED$: $\\frac{4 \\cdot 6}{2} = 12$ cm$^2$.',
        ] },
      ],
      finalAnswer: '12 cm²',
      explanation: [],
    },
    {
      id: 'cke-2020-marzec-21', skill: 'Objętość prostopadłościanu i procent', number: 21, points: 3, kind: 'open', dzialy: ['bryly', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Pudełko w kształcie prostopadłościanu o wymiarach przedstawionych na rysunku zawiera $32$ czekoladki. Każda czekoladka ma kształt prostopadłościanu o wymiarach $2$ cm, $2$ cm i $1{,}5$ cm.'],
      figure: { src: BOX_21, alt: 'Płaskie prostopadłościenne pudełko o wymiarach 16 cm, 24 cm i 2,5 cm.', width: 300 },
      instruction: 'Ile procent objętości pudełka stanowi objętość wszystkich czekoladek? Zapisz obliczenia.',
      hint: 'Policz objętość pudełka i objętość wszystkich czekoladek, a potem, jaką częścią jest jedna drugiej.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie, jakim procentem objętości pudełka jest objętość wszystkich czekoladek (20%).' },
        { points: 2, description: 'Poprawny sposób obliczenia, jakim procentem objętości pudełka jest objętość wszystkich czekoladek. LUB poprawny sposób obliczenia, jakim procentem objętości pudełka jest objętość jednej czekoladki.' },
        { points: 1, description: 'Poprawny sposób obliczenia objętości pudełka. LUB poprawny sposób obliczenia objętości jednej czekoladki.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Objętości', steps: [
          'Pudełko: $16 \\cdot 24 \\cdot 2{,}5 = 960$ cm$^3$.',
          'Czekoladka: $2 \\cdot 2 \\cdot 1{,}5 = 6$ cm$^3$, wszystkie: $32 \\cdot 6 = 192$ cm$^3$.',
          '$\\frac{192}{960} = \\frac{1}{5} = 20\\%$.',
        ] },
      ],
      finalAnswer: '20%',
      explanation: [],
    },
  ],
};

export default sheet;
