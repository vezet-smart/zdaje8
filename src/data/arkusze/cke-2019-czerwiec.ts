// Egzamin ósmoklasisty z matematyki CKE, termin dodatkowy 4 czerwca 2019 (arkusz OMAP-100-1906).
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, txt, seg, poly, rightAngle, angleArc, axes, dot, numberLine, barChartV } from '../rysunki.js';

type P = [number, number];

// Diagram 1 (słupki) i diagram 2 (koło) do zadań 1 i 2.
const BARS_12 = barChartV({ labels: ['klasa IV', 'klasa V', 'klasa VI', 'klasa VII'], values: [30, 15, 35, 45], max: 50, step: 10, yLabel: 'Liczba osób' });
const PIE_12 = (() => {
  const cx = 160, cy = 100, r = 66;
  const slices: [number, string][] = [[28, '#8f8a82'], [32, '#d4cfc7'], [40, '#b5b0a8']];
  let a = -90, g = '';
  for (const [pct, fill] of slices) {
    const a2 = a + pct * 3.6, Pt = (d: number) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(1));
    const [x1, y1] = Pt(a), [x2, y2] = Pt(a2);
    g += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2},${y2} Z" fill="${fill}" stroke="${INK}" stroke-width="1"/>`;
    a = a2;
  }
  g += txt(240, 40, 'rzuty', 'font-size="12"') + txt(240, 54, '28%', 'font-size="12" font-weight="700"');
  g += txt(240, 176, 'skoki', 'font-size="12"');
  g += txt(80, 60, 'biegi', 'text-anchor="end" font-size="12"') + txt(80, 74, '40%', 'text-anchor="end" font-size="12" font-weight="700"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 20 270 165" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 6: element układanki (a = 1, b = 2) i dwie figury z czterech takich elementów.
const PUZZLE_6 = (() => {
  const u = 26;
  const shape = (pts: number[][], ox: number, oy: number) => poly(pts.map(([x, y]) => [ox + x * u, oy + y * u] as P), '#efece6');
  let g = shape([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [0, 2]], 30, 30);
  g += txt(30 + 0.5 * u, 24, 'a', 'text-anchor="middle" font-style="italic"') + txt(18, 30 + u + 5, 'b', 'text-anchor="middle" font-style="italic"');
  g += txt(30 + 2 * u + 10, 30 + 1.5 * u + 5, 'a', 'text-anchor="middle" font-style="italic"') + txt(30 + u, 30 + 2 * u + 18, 'b', 'text-anchor="middle" font-style="italic"');
  const I = [
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
    [[1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [1, 3]],
    [[0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [0, 4]],
    [[2, 2], [4, 2], [4, 4], [2, 4], [2, 3], [3, 3], [3, 2]],
  ];
  const II = [
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
    [[2, 0], [3, 0], [3, 2], [1, 2], [1, 1], [2, 1]],
    [[0, 2], [2, 2], [2, 3], [1, 3], [1, 4], [0, 4]],
    [[2, 2], [3, 2], [3, 4], [1, 4], [1, 3], [2, 3]],
  ];
  for (const p of I) g += shape(p, 130, 20);
  for (const p of II) g += shape(p, 270, 20);
  g += txt(130 + 2 * u, 20 + 4 * u + 18, 'figura I', 'text-anchor="middle" font-size="13"') + txt(270 + 1.5 * u, 20 + 4 * u + 18, 'figura II', 'text-anchor="middle" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 8: oś liczbowa z k, l, m, n i √41.
const AXIS_8 = numberLine({ from: -5, to: 8, unit: 30, allTicks: true, points: [[Math.sqrt(41), '√41']], below: true }).replace(
  '</svg>',
  ['k', 'l', 'm', 'n'].map((t, i) => `<text x="${20 + (i + 3) * 30}" y="70" text-anchor="middle" font-size="15" font-style="italic" fill="${INK}">${t}</text>`).join('') + '</svg>',
);

// Zad. 10: trójkąt prostokątny ABC w układzie współrzędnych.
const TRI_10 = (() => {
  const a = axes({ xmin: -7, xmax: 7, ymin: -7, ymax: 8, u: 16 });
  const g = dot(a.X(-3), a.Y(-2), 'A', -14, 16) + dot(a.X(2), a.Y(-2), 'B', 4, 16) + dot(a.X(-3), a.Y(6), 'C', -16, 0);
  return a.wrap(g);
})();

// Zad. 12: dwa trójkąty z zaznaczonymi kątami i bokiem a.
const TRIS_12 = (() => {
  // Trójkąt 1: kąty 80° (lewy górny), 49° (dolny), 51° (prawy górny, niezaznaczony). Bok a między 80° a 49°.
  const T1: P[] = [[30, 50], [150, 22], [110, 190]];
  const T2: P[] = [[200, 50], [340, 28], [345, 175]];
  let g = poly(T1, '#fff') + poly(T2, '#fff');
  g += angleArc(T1[0], T1[1], T1[2], 22, '80°', 36) + angleArc(T1[2], T1[0], T1[1], 24, '49°', 40);
  g += txt(58, 130, 'a', 'font-style="italic"');
  g += angleArc(T2[0], T2[1], T2[2], 22, '49°', 38) + angleArc(T2[2], T2[0], T2[1], 22, '51°', 38);
  g += txt(272, 28, 'a', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 5 370 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: fragment siatki prostopadłościanu 5 × 4 × 3.
const NET_14 = (() => {
  const u = 22, ox = 20, oy = 26;
  let g = poly([[ox, oy], [ox + 3 * u, oy], [ox + 3 * u, oy + 4 * u], [ox, oy + 4 * u]], '#fff');
  g += poly([[ox + 3 * u, oy], [ox + 8 * u, oy], [ox + 8 * u, oy + 4 * u], [ox + 3 * u, oy + 4 * u]], '#fff');
  g += poly([[ox + 3 * u, oy + 4 * u], [ox + 8 * u, oy + 4 * u], [ox + 8 * u, oy + 7 * u], [ox + 3 * u, oy + 7 * u]], '#fff');
  g += txt(ox + 5.5 * u, oy - 8, '5', 'text-anchor="middle"') + txt(ox + 8 * u + 8, oy + 2 * u + 5, '4') + txt(ox + 8 * u + 8, oy + 5.5 * u + 5, '3');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 190" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: bryła I (2 × 3 sześciany) i bryła II (3 na dole, 1 na górze z lewej).
const CUBES_15 = (() => {
  const s = 30, d = 12;
  const cube = (x: number, y: number) =>
    poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], '#dcd8d1') +
    poly([[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], '#efece6') +
    poly([[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], '#b5b0a8');
  let g = '';
  // rysujemy od lewej i od dołu: każdy kolejny sześcian zasłania bok poprzedniego, górny rząd zasłania wierzch dolnego
  for (let i = 0; i < 3; i++) g += cube(20 + i * s, 30 + s);
  for (let i = 0; i < 3; i++) g += cube(20 + i * s, 30);
  for (let i = 0; i < 3; i++) g += cube(200 + i * s, 30 + s);
  g += cube(200, 30);
  g += txt(20 + 1.5 * s, 30 + 2 * s + 20, 'bryła I', 'text-anchor="middle" font-size="13"') + txt(200 + 1.5 * s, 30 + 2 * s + 20, 'bryła II', 'text-anchor="middle" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 330 120" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: trójkąt równoramienny ABC z wysokościami AD i CE.
const TRI_18 = (() => {
  const A: P = [30, 220], B: P = [160, 220], C: P = [95, 42], E: P = [95, 220];
  // D: rzut A na prostą BC
  const vx = C[0] - B[0], vy = C[1] - B[1], t = ((A[0] - B[0]) * vx + (A[1] - B[1]) * vy) / (vx * vx + vy * vy);
  const D: P = [B[0] + t * vx, B[1] + t * vy];
  const k = (E[0] - A[0]) / (D[0] - A[0]), S: P = [E[0], A[1] + k * (D[1] - A[1])];
  let g = poly([A, B, C], '#fff') + seg(C, E, 'stroke-width="1.2"') + seg(A, D, 'stroke-width="1.2"');
  g += rightAngle(E, B, C, 7) + rightAngle(D, C, A, 7);
  g += angleArc(C, A, E, 26, '', 40) + txt(64, 92, '20°', 'font-size="12"') + angleArc(S, E, D, 14, 'α', 24);
  g += txt(16, 234, 'A', 'font-style="italic"') + txt(164, 234, 'B', 'font-style="italic"') + txt(90, 34, 'C', 'font-style="italic"');
  g += txt(90, 238, 'E', 'font-style="italic"') + txt(D[0] + 6, D[1] - 2, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 190 225" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 20: prostokąt z ośmiu małych przystających prostokątów (bok krótki a, długi 3a).
const RECT_20 = (() => {
  const a = 18, ox = 60, oy = 16, F = '#b5b0a8';
  const r = (x: number, y: number, w: number, h: number) => poly([[ox + x * a, oy + y * a], [ox + (x + w) * a, oy + y * a], [ox + (x + w) * a, oy + (y + h) * a], [ox + x * a, oy + (y + h) * a]], F);
  let g = r(0, 0, 1, 3) + r(1, 0, 1, 3) + r(2, 0, 1, 3) + r(0, 3, 3, 1);
  g += r(3, 0, 3, 1) + r(3, 1, 1, 3) + r(4, 1, 1, 3) + r(5, 1, 1, 3);
  g += seg([40, oy], [40, oy + 4 * a], 'stroke-width="1.2"') + `<path d="M36,${oy + 8} L40,${oy} L44,${oy + 8} M36,${oy + 4 * a - 8} L40,${oy + 4 * a} L44,${oy + 4 * a - 8}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  g += `<rect x="22" y="${oy + 2 * a - 10}" width="34" height="18" fill="#fff"/>` + txt(39, oy + 2 * a + 4, '8,4', 'text-anchor="middle" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 6 170 ${4 * a + 22}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 21: trójkąt prostokątny równoramienny i kwadrat o bokach x.
const TRI_SQ_21 = (() => {
  const T: P[] = [[20, 20], [20, 120], [120, 120]];
  let g = poly(T, '#fff') + rightAngle([20, 120], [20, 20], [120, 120], 10);
  g += txt(78, 64, '6√2', 'font-size="14"');
  g += poly([[200, 40], [270, 40], [270, 110], [200, 110]], SOFT);
  g += txt(235, 128, 'x', 'text-anchor="middle" font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 290 126" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const INTRO_12 = [
  'Na obozie sportowym przebywali uczniowie z klas IV, V, VI i VII. Liczbę uczestników obozu z poszczególnych klas przedstawiono na diagramie 1.',
  'Każdy z uczestników obozu uprawia jedną z trzech dyscyplin lekkoatletycznych: biegi, rzuty, skoki. Na diagramie 2. przedstawiono, jaka część uczniów trenuje poszczególne dyscypliny.',
];

const sheet: Sheet = {
  id: 'cke-2019-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2019 (termin dodatkowy)',
  date: '2019-06-04',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2019-czerwiec-01', skill: 'Odczyt diagramu i procent z liczby', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: INTRO_12,
      figure: { src: BARS_12, alt: 'Diagram 1 – uczestnicy obozu: klasa IV – 30, klasa V – 15, klasa VI – 35, klasa VII – 45 osób.', width: 320 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wśród wszystkich uczestników obozu $28\\%$ stanowili uczniowie z klas',
      options: [{ label: 'A', text: 'czwartych.' }, { label: 'B', text: 'piątych.' }, { label: 'C', text: 'szóstych.' }, { label: 'D', text: 'siódmych.' }],
      answer: 'C',
      explanation: [
        'Wszystkich uczestników: $30 + 15 + 35 + 45 = 125$.',
        '$28\\%$ ze $125$ to $0{,}28 \\cdot 125 = 35$. Tylu uczniów jest w klasach szóstych.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-02', skill: 'Diagram kołowy i procent z liczby', number: 2, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: INTRO_12,
      figure: { src: PIE_12, alt: 'Diagram 2 – dyscypliny: biegi 40%, rzuty 28%, skoki – bez podanego procentu.', width: 280 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Skoki trenuje więcej osób niż rzuty.', answer: 'P' },
        { text: 'Biegi trenuje o $10$ osób więcej niż skoki.', answer: 'P' },
      ],
      explanation: [
        'Na obozie jest $125$ osób (z diagramu 1). Skoki: $100\\% - 40\\% - 28\\% = 32\\%$.',
        'Rzuty: $0{,}28 \\cdot 125 = 35$, skoki: $0{,}32 \\cdot 125 = 40$, biegi: $0{,}4 \\cdot 125 = 50$.',
        'Skoków jest więcej niż rzutów, a biegów o $10$ więcej niż skoków.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-03', skill: 'Zaokrąglanie ułamków dziesiętnych', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Podczas lekcji matematyki uczniowie zaokrąglali liczbę $0{,}84631$. Adam zaokrąglił tę liczbę do części dziesiątych, Bartek – do części setnych, Magda – do części tysięcznych, a Zosia – do części dziesięciotysięcznych.'],
      instruction: 'Które z dzieci otrzymało największą liczbę? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Adam.' }, { label: 'B', text: 'Bartek.' }, { label: 'C', text: 'Magda.' }, { label: 'D', text: 'Zosia.' }],
      answer: 'B',
      explanation: [
        'Adam: $0{,}8$. Bartek: $0{,}85$ (bo za setnymi stoi $6$). Magda: $0{,}846$. Zosia: $0{,}8463$.',
        'Największa jest $0{,}85$, bo tylko Bartek zaokrąglił w górę na wysokim miejscu.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-04', skill: 'Droga, prędkość i czas', number: 4, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Rowerzysta wyruszył w trasę o godzinie $10{:}45$, a do celu przyjechał o godzinie $14{:}05$. Jego prędkość średnia na całej trasie była równa $15\\,\\frac{\\text{km}}{\\text{h}}$.'],
      instruction: 'Jaki dystans przejechał rowerzysta? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$48$ km' }, { label: 'B', text: '$50$ km' }, { label: 'C', text: '$51$ km' }, { label: 'D', text: '$55$ km' }],
      answer: 'B',
      explanation: [
        'Od $10{:}45$ do $14{:}05$ mija $3$ h $20$ min, czyli $3\\frac{1}{3}$ h.',
        'Droga: $15 \\cdot 3\\frac{1}{3} = 45 + 5 = 50$ km.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-05', skill: 'Mnożenie sum algebraicznych', number: 5, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wyrażenie $(x - 2)(4x - 3) - x(1 - x)$ po uproszczeniu jest równe',
      options: [{ label: 'A', text: '$5x^2 - x - 6$' }, { label: 'B', text: '$5x^2 - 9x + 6$' }, { label: 'C', text: '$5x^2 - 12x + 6$' }, { label: 'D', text: '$3x^2 - x - 6$' }],
      answer: 'C',
      explanation: [
        '$(x - 2)(4x - 3) = 4x^2 - 3x - 8x + 6 = 4x^2 - 11x + 6$.',
        '$-x(1 - x) = -x + x^2$.',
        'Razem: $4x^2 + x^2 - 11x - x + 6 = 5x^2 - 12x + 6$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-06', skill: 'Obwód i pole figur złożonych', number: 6, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: [
        'Na rysunku przedstawiono kształt i wymiary elementu układanki, w którym sąsiednie boki są do siebie prostopadłe.',
        'Z takich elementów zbudowano dwie figury przedstawione na poniższym rysunku.',
      ],
      figure: { src: PUZZLE_6, alt: 'Element w kształcie litery L: dolny bok b, lewy bok b, górny bok a, prawy dolny bok a; wycięty kwadrat ma bok a, a b = 2a. Figura I i figura II złożone z czterech takich elementów; figura II jest prostokątem 3a na 4a.', width: 360 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Obwód figury I jest o $2b$ większy od obwodu figury II.', answer: 'F' },
        { text: 'Pole figury II jest równe $12a^2$.', answer: 'P' },
      ],
      explanation: [
        'Z rysunku elementu: $b = 2a$, a element to kwadrat $b \\times b$ bez kwadratu $a \\times a$. Pole elementu: $4a^2 - a^2 = 3a^2$.',
        'Figura II to cztery elementy: $4 \\cdot 3a^2 = 12a^2$ (to prostokąt $3a \\times 4a$).',
        'Obwód figury II: $2(3a + 4a) = 14a$. Obwód figury I, licząc kolejne boki: $2a + 2a + 2a + 2a + 4a + 4a = 16a$.',
        'Różnica to $2a$, czyli $b$, a nie $2b$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-07', skill: 'Iloraz i proporcja', number: 7, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Wydajność dużej pompy strażackiej to $24\\,000$ litrów wody na minutę, natomiast wydajność małej pompy to $1200$ litrów wody na minutę. Mała pompa w ciągu $1$ godziny pracy zużywa $0{,}931$ litra paliwa.'],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W ciągu jednej godziny działania dużej pompy strażackiej przepłynie przez nią ___ litrów wody niż w tym samym czasie przez małą pompę.', options: [{ label: 'A', text: '$200$ razy więcej' }, { label: 'B', text: '$20$ razy więcej' }], answer: 'B' },
        { text: 'Mała pompa w ciągu $15$ godzin pracy zużyje ___ litrów paliwa.', options: [{ label: 'C', text: 'więcej niż $14$' }, { label: 'D', text: 'mniej niż $14$' }], answer: 'D' },
      ],
      explanation: [
        '$24\\,000 : 1200 = 20$. Stosunek jest taki sam w minucie i w godzinie.',
        '$15 \\cdot 0{,}931 = 13{,}965$ l, czyli mniej niż $14$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-08', skill: 'Oś liczbowa i szacowanie pierwiastka', number: 8, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki', 'liczby'],
      intro: ['Na poniższej osi liczbowej literami $k$, $l$, $m$, $n$ oznaczono cztery kolejne liczby całkowite. Jedna z tych liczb jest równa $0$. Kropką oznaczono liczbę $\\sqrt{41}$.'],
      figure: { src: AXIS_8, alt: 'Oś liczbowa z kreskami co jednostkę. Litery k, l, m, n przy czterech kolejnych kreskach; kropka √41 leży między szóstą a siódmą kreską na prawo od m.', width: 420 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Na osi liczbowej liczbę $0$ oznaczono literą',
      options: [{ label: 'A', text: '$k$.' }, { label: 'B', text: '$l$.' }, { label: 'C', text: '$m$.' }, { label: 'D', text: '$n$.' }],
      answer: 'C',
      explanation: [
        '$6^2 = 36$ i $7^2 = 49$, więc $\\sqrt{41}$ leży między $6$ a $7$.',
        'Kropka jest tuż za szóstą kreską na prawo od $m$. Ta kreska to $6$, więc $m = 0$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-09', skill: 'Środek odcinka', number: 9, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dane są punkty o współrzędnych: $A = (2, 1)$, $B = (4, 9)$, $C = (-2, 5)$, $D = (8, 5)$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Środek odcinka $AB$ ma współrzędne $(3, 5)$.', answer: 'P' },
        { text: 'Środek odcinka $AB$ jest także środkiem odcinka $CD$.', answer: 'P' },
      ],
      explanation: [
        'Środek to średnie współrzędnych. $AB$: $\\left(\\frac{2 + 4}{2}, \\frac{1 + 9}{2}\\right) = (3, 5)$.',
        '$CD$: $\\left(\\frac{-2 + 8}{2}, \\frac{5 + 5}{2}\\right) = (3, 5)$. To ten sam punkt.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-10', skill: 'Twierdzenie Pitagorasa w układzie współrzędnych', number: 10, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'potegi-pierwiastki'], tagi: ['wykres'],
      intro: ['W prostokątnym układzie współrzędnych zaznaczono wierzchołki trójkąta prostokątnego $ABC$.'],
      figure: { src: TRI_10, alt: 'Układ współrzędnych na kratkach. A(−3, −2), B(2, −2), C(−3, 6).', width: 280 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Przeciwprostokątna trójkąta $ABC$ ma długość',
      options: [{ label: 'A', text: '$\\sqrt{39}$' }, { label: 'B', text: '$10$' }, { label: 'C', text: '$\\sqrt{89}$' }, { label: 'D', text: '$13$' }],
      answer: 'C',
      explanation: [
        'Odczytujemy: $A = (-3, -2)$, $B = (2, -2)$, $C = (-3, 6)$. Kąt prosty jest przy $A$.',
        'Przyprostokątne: $|AB| = 5$, $|AC| = 8$.',
        '$|BC| = \\sqrt{5^2 + 8^2} = \\sqrt{89}$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-11', skill: 'Kostka do gry – suma oczek na przeciwległych ścianach', number: 11, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: ['Rzucono czterema symetrycznymi sześciennymi kostkami do gry. Na $20$ widocznych ścianach tych czterech kostek suma oczek jest równa $76$. Za niewidoczną uznano ścianę, na której kostka stoi.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Na każdej z niewidocznych ścian tych kostek jest jedno oczko.', answer: 'F' },
        { text: 'Na niewidocznej ścianie jednej z tych kostek może być pięć oczek.', answer: 'P' },
      ],
      explanation: [
        'Na jednej kostce jest $1 + 2 + 3 + 4 + 5 + 6 = 21$ oczek, na czterech $84$.',
        'Na niewidocznych ścianach jest razem $84 - 76 = 8$ oczek.',
        'Gdyby wszędzie było $1$, byłoby tylko $4$. Za to $5 + 1 + 1 + 1 = 8$ jest możliwe.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-12', skill: 'Przystawanie trójkątów', number: 12, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono dwa trójkąty oraz podano niektóre ich wymiary i miary kilku kątów.'],
      figure: { src: TRIS_12, alt: 'Pierwszy trójkąt: kąty 80° i 49°, bok a łączy wierzchołki z tymi kątami. Drugi trójkąt: kąty 49° i 51°, bok a leży przy kącie 49° i przy trzecim, niezaznaczonym kącie.', width: 370 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Te trójkąty są równoramienne.', answer: 'F' },
        { text: 'Te trójkąty są przystające.', answer: 'P' },
      ],
      explanation: [
        'Trzeci kąt w pierwszym trójkącie: $180° - 80° - 49° = 51°$. W drugim: $180° - 49° - 51° = 80°$.',
        'Oba mają kąty $80°$, $49°$, $51°$ – wszystkie różne, więc żaden nie jest równoramienny.',
        'W obu bok $a$ leży między kątami $80°$ i $49°$. Cecha kąt–bok–kąt: trójkąty są przystające.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-13', skill: 'Obwody trójkątów i wysokość', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W trójkącie $ABC$, w którym $|AC| = |BC|$, poprowadzono wysokość $CD$. Obwód trójkąta $ACD$ jest równy $24$ cm, a obwód trójkąta $ABC$ jest równy $36$ cm.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Obwód trójkąta $BCD$ jest równy $18$ cm.', answer: 'F' },
        { text: 'Wysokość $CD$ ma długość $6$ cm.', answer: 'P' },
      ],
      explanation: [
        'Wysokość w trójkącie równoramiennym dzieli go na dwa jednakowe trójkąty, więc obwód $BCD$ też wynosi $24$ cm.',
        'Oba obwody razem: $48 = $ obwód $ABC + 2|CD| = 36 + 2|CD|$. Stąd $|CD| = 6$ cm.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-14', skill: 'Siatka prostopadłościanu', number: 14, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono fragment siatki prostopadłościanu oraz podano długości niektórych jego krawędzi.'],
      figure: { src: NET_14, alt: 'Fragment siatki: prostokąt 5 na 4, obok niego z lewej węższy prostokąt o wysokości 4, pod nim prostokąt 5 na 3.', width: 220 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Suma długości wszystkich krawędzi prostopadłościanu jest równa',
      options: [{ label: 'A', text: '$12$' }, { label: 'B', text: '$39$' }, { label: 'C', text: '$48$' }, { label: 'D', text: '$74$' }],
      answer: 'C',
      explanation: [
        'Z siatki: krawędzie mają długości $5$, $4$ i $3$.',
        'Prostopadłościan ma po $4$ krawędzie każdej długości: $4(5 + 4 + 3) = 48$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-15', skill: 'Pole powierzchni brył z sześcianów', number: 15, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Z sześciu jednakowych sześciennych klocków o krawędzi $1$ cm zbudowano bryłę I. Następnie z bryły tej usunięto dwa sześciany i otrzymano bryłę II.'],
      figure: { src: CUBES_15, alt: 'Bryła I: dwie warstwy po trzy sześciany w rzędzie. Bryła II: trzy sześciany w rzędzie i jeden sześcian na lewym z nich.', width: 330 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni bryły II jest mniejsze od pola powierzchni bryły I o',
      options: [{ label: 'A', text: '$2$ cm$^2$' }, { label: 'B', text: '$4$ cm$^2$' }, { label: 'C', text: '$7$ cm$^2$' }, { label: 'D', text: '$10$ cm$^2$' }, { label: 'E', text: '$12$ cm$^2$' }],
      answer: 'B',
      explanation: [
        'Bryła I to prostopadłościan $3 \\times 2 \\times 1$: $2(6 + 3 + 2) = 22$ cm$^2$.',
        'Bryła II: przód i tył po $4$, góra $3$ (na różnych wysokościach), spód $3$, lewa ściana $2$, prawa $1$, schodek $1$. Razem $18$ cm$^2$.',
        '$22 - 18 = 4$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2019-czerwiec-16', skill: 'Koszt zakupów i procent', number: 16, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['We wtorek w kwiaciarni obowiązywały ceny zapisane poniżej.'],
      table: { head: ['Kwiat', 'Cena'], rows: [['róża', '$8$ zł'], ['goździk', '$3$ zł'], ['gerbera', '$5$ zł'], ['tulipan', '$3$ zł']] },
      instruction: 'Za dodatki użyte do wykonania bukietu dolicza się $20\\%$ wartości kwiatów, z których wykonano ten bukiet. Ile zapłaci tego dnia klient za bukiet złożony z $3$ tulipanów, $2$ róż i $5$ goździków? Zapisz obliczenia.',
      hint: 'Najpierw policz wartość samych kwiatów, potem dolicz $20\\%$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie kosztu bukietu (48 zł).' },
        { points: 1, description: 'Poprawna metoda obliczenia kosztu bukietu.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Kwiaty plus 20%', steps: [
          'Kwiaty: $3 \\cdot 3 + 2 \\cdot 8 + 5 \\cdot 3 = 9 + 16 + 15 = 40$ zł.',
          'Dodatki: $20\\%$ z $40$ zł to $8$ zł.',
          'Razem: $40 + 8 = 48$ zł (albo od razu $1{,}2 \\cdot 40 = 48$ zł).',
        ] },
      ],
      finalAnswer: '48 zł',
      explanation: [],
    },
    {
      id: 'cke-2019-czerwiec-17', skill: 'Równanie z treści – banknoty', number: 17, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Pan Jan wybrał z bankomatu $2900$ zł. Na tę kwotę składały się łącznie $22$ banknoty $200$-złotowe i $100$-złotowe.'],
      instruction: 'Ile banknotów $100$-złotowych pan Jan wybrał z bankomatu? Zapisz obliczenia.',
      hint: 'Gdyby wszystkie $22$ banknoty były po $100$ zł, ile brakowałoby do $2900$ zł?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie liczby banknotów 100-złotowych (15).' },
        { points: 1, description: 'Przedstawienie poprawnego sposobu wyznaczenia liczby banknotów 100-złotowych.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba banknotów $100$-złotowych, $22 - x$ – liczba $200$-złotowych.',
          '$100x + 200(22 - x) = 2900$, czyli $4400 - 100x = 2900$.',
          '$100x = 1500$, więc $x = 15$. Sprawdzenie: $15 \\cdot 100 + 7 \\cdot 200 = 2900$.',
        ] },
        { label: 'Bez równania', steps: [
          '$22$ banknoty po $100$ zł dają $2200$ zł. Brakuje $700$ zł.',
          'Każda zamiana stówki na dwie stówy dokłada $100$ zł, więc $200$-złotowych jest $7$.',
          'Stuzłotowych: $22 - 7 = 15$.',
        ] },
      ],
      finalAnswer: '15',
      explanation: [],
    },
    {
      id: 'cke-2019-czerwiec-18', skill: 'Kąty w trójkącie równoramiennym z wysokościami', number: 18, points: 2, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['W trójkącie równoramiennym $ABC$, w którym $|AC| = |BC|$, poprowadzono dwie wysokości: $AD$ i $CE$. Na rysunku przedstawiono ten trójkąt i zaznaczono w nim niektóre kąty.'],
      figure: { src: TRI_18, alt: 'Trójkąt równoramienny ABC z wierzchołkiem C u góry. Wysokość CE na podstawę AB tworzy z ramieniem AC kąt 20°. Wysokość AD na ramię BC przecina CE; kąt α leży przy tym przecięciu, między odcinkiem prowadzącym do E a odcinkiem prowadzącym do D.', width: 200 },
      instruction: 'Uzasadnij, że kąt $\\alpha$ ma miarę $110°$.',
      hint: 'Wysokość $CE$ dzieli kąt przy $C$ na pół. Ile ma kąt przy $C$, a ile kąty przy podstawie?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: uzasadnienie, że α = 110°.' },
        { points: 1, description: 'Wykazanie, że kąt ABC ma 70° (I sposób) LUB wykazanie, że kąt CSD ma 70°, gdzie S to punkt przecięcia wysokości (II sposób).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przez kąt przy podstawie', steps: [
          'Oznaczmy przez $S$ punkt przecięcia wysokości. W trójkącie równoramiennym wysokość $CE$ dzieli kąt przy $C$ na pół, więc $|\\angle ACB| = 40°$.',
          'Kąty przy podstawie: $(180° - 40°) : 2 = 70°$, więc $|\\angle ABC| = 70°$.',
          'Czworokąt $SEBD$ ma kąty proste przy $E$ i $D$ oraz kąt $70°$ przy $B$. Suma kątów czworokąta to $360°$, więc $\\alpha = 360° - 90° - 90° - 70° = 110°$.',
        ] },
        { label: 'Przez trójkąt CSD', steps: [
          'W trójkącie $CSD$: kąt przy $C$ ma $20°$ (połowa kąta $ACB$), kąt przy $D$ ma $90°$, więc $|\\angle CSD| = 70°$.',
          'Kąty $CSD$ i $\\alpha$ są przyległe (leżą przy prostej $CE$), więc $\\alpha = 180° - 70° = 110°$.',
        ] },
      ],
      finalAnswer: 'α = 110°',
      explanation: [],
    },
    {
      id: 'cke-2019-czerwiec-19', skill: 'Ułamek z liczby i równanie', number: 19, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Bilet normalny na koncert kosztuje $45$ zł, a cena biletu ulgowego stanowi $\\frac{5}{9}$ ceny biletu normalnego. Janek zakupił pięć razy więcej biletów normalnych niż biletów ulgowych. Za wszystkie bilety zapłacił $500$ zł.'],
      instruction: 'Ile biletów każdego rodzaju Janek zakupił? Zapisz obliczenia.',
      hint: 'Policz cenę biletu ulgowego. Ile kosztuje „paczka”: jeden ulgowy i pięć normalnych?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie liczby zakupionych biletów normalnych i ulgowych (10 normalnych, 2 ulgowe).' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby zakupionych biletów normalnych lub ulgowych.' },
        { points: 1, description: 'Poprawny sposób obliczenia ceny biletu ulgowego.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          'Bilet ulgowy: $\\frac{5}{9} \\cdot 45 = 25$ zł.',
          '$x$ – liczba biletów ulgowych, $5x$ – normalnych: $25x + 45 \\cdot 5x = 500$.',
          '$250x = 500$, więc $x = 2$. Normalnych: $10$.',
        ] },
        { label: 'Zestawy', steps: [
          'Zestaw „$1$ ulgowy i $5$ normalnych” kosztuje $25 + 225 = 250$ zł.',
          '$500 : 250 = 2$ zestawy, czyli $2$ ulgowe i $10$ normalnych.',
        ] },
      ],
      finalAnswer: '10 normalnych i 2 ulgowe',
      explanation: [],
    },
    {
      id: 'cke-2019-czerwiec-20', skill: 'Obwód prostokąta złożonego z prostokątów', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Duży prostokąt przedstawiony na rysunku jest podzielony na osiem małych przystających prostokątów.'],
      figure: { src: RECT_20, alt: 'Duży prostokąt o wysokości 8,4. W lewej połowie: trzy pionowe małe prostokąty obok siebie, a pod nimi jeden poziomy. W prawej połowie: jeden poziomy na górze, a pod nim trzy pionowe.', width: 230 },
      instruction: 'Oblicz obwód dużego prostokąta. Zapisz obliczenia.',
      hint: 'Trzy krótkie boki leżą obok siebie na długości jednego długiego boku. Ile krótkich boków mieści się w wysokości $8{,}4$?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawne obliczenie obwodu prostokąta (42).' },
        { points: 2, description: 'Wyznaczenie długości drugiego boku prostokąta (12,6) LUB zauważenie, że obwód składa się z 20 odcinków o długości 2,1 LUB z 4 odcinków o długości 6,3 i 8 odcinków o długości 2,1.' },
        { points: 1, description: 'Zauważenie, że w małym prostokącie jeden bok jest 3 razy dłuższy od drugiego LUB obliczenie długości jednego boku małego prostokąta (2,1 lub 6,3).' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Boki małego prostokąta', steps: [
          'Trzy pionowe prostokąty leżą obok siebie nad jednym poziomym, więc długi bok to trzy krótkie: $b = 3a$.',
          'Wysokość: $b + a = 4a = 8{,}4$, więc $a = 2{,}1$, $b = 6{,}3$.',
          'Szerokość dużego prostokąta: $2b = 12{,}6$.',
          'Obwód: $2 \\cdot (12{,}6 + 8{,}4) = 42$.',
        ] },
      ],
      finalAnswer: '42',
      explanation: [],
    },
    {
      id: 'cke-2019-czerwiec-21', skill: 'Pole trójkąta i bok kwadratu', number: 21, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Przedstawione na rysunku trójkąt prostokątny równoramienny oraz kwadrat mają równe pola.'],
      figure: { src: TRI_SQ_21, alt: 'Trójkąt prostokątny równoramienny z przeciwprostokątną 6√2 oraz kwadrat o boku x.', width: 290 },
      instruction: 'Oblicz obwód kwadratu. Zapisz obliczenia.',
      hint: 'W trójkącie prostokątnym równoramiennym przeciwprostokątna to przyprostokątna razy $\\sqrt{2}$.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie obwodu kwadratu (12√2).' },
        { points: 2, description: 'Przedstawienie poprawnego sposobu wyznaczenia długości boku kwadratu.' },
        { points: 1, description: 'Przedstawienie poprawnego sposobu wyznaczenia długości przyprostokątnych trójkąta (I sposób) LUB przedstawienie poprawnego sposobu obliczenia pola trójkąta (II sposób).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przyprostokątne', steps: [
          'Przyprostokątne mają długość $6$, bo $6\\sqrt{2} = 6 \\cdot \\sqrt{2}$.',
          'Pole trójkąta: $\\frac{6 \\cdot 6}{2} = 18$.',
          '$x^2 = 18$, więc $x = \\sqrt{18} = 3\\sqrt{2}$.',
          'Obwód kwadratu: $4 \\cdot 3\\sqrt{2} = 12\\sqrt{2}$.',
        ] },
      ],
      finalAnswer: '12√2',
      explanation: [],
    },
  ],
};

export default sheet;
