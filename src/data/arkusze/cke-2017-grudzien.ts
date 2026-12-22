// Przykładowy arkusz egzaminacyjny CKE z matematyki (EO_1), grudzień 2017 – pierwszy przykładowy arkusz egzaminu ósmoklasisty.
// 22 zadania, 32 punkty, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, txt, seg, poly, rightAngle, angleArc } from '../rysunki.js';

type P = [number, number];
const it = (x: number, y: number, t: string) => txt(x, y, t, 'font-style="italic"');

// Zad. 1: diagram kołowy wyników quizu.
const PIE_1 = (() => {
  const cx = 190, cy = 110, r = 70;
  const slices: [number, string, string][] = [[4, 'Poziom I', '4%'], [12, 'Poziom II', '12%'], [16, 'Poziom III', '16%'], [28, 'Poziom IV', '28%'], [32, 'Poziom V', '32%'], [8, 'Poziom VI', '8%']];
  const fills = ['#efece6', '#d4cfc7', '#b5b0a8', '#8f8a82', '#c9c3b8', '#e1ddd6'];
  let a = -90, g = '';
  slices.forEach(([pct, l, p], i) => {
    const a2 = a + pct * 3.6, R = (d: number, rr: number) => [cx + rr * Math.cos((d * Math.PI) / 180), cy + rr * Math.sin((d * Math.PI) / 180)];
    const [x1, y1] = R(a, r), [x2, y2] = R(a2, r);
    g += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${fills[i]}" stroke="${INK}" stroke-width="1"/>`;
    const m = (a + a2) / 2, [lx, ly] = R(m, r + 30), an = Math.cos((m * Math.PI) / 180) > 0.2 ? 'start' : Math.cos((m * Math.PI) / 180) < -0.2 ? 'end' : 'middle';
    g += txt(lx, ly, l, `text-anchor="${an}" font-size="11"`) + txt(lx, ly + 13, p, `text-anchor="${an}" font-size="11" font-weight="700"`);
    a = a2;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 0 300 225" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 5: kwadrat „magiczny” z potęgami liczby 5.
const MAGIC_5 = (() => {
  const s = 46, ox = 10, oy = 10;
  const cells: [number, number, string][] = [[0, 0, '6'], [1, 0, '1'], [2, 0, '8'], [0, 1, '7'], [1, 1, '5'], [0, 2, '2']];
  let g = `<rect x="${ox + s}" y="${oy + 2 * s}" width="${s}" height="${s}" fill="#b5b0a8"/>`;
  for (let i = 0; i <= 3; i++) g += seg([ox, oy + i * s], [ox + 3 * s, oy + i * s], 'stroke-width="1.4"') + seg([ox + i * s, oy], [ox + i * s, oy + 3 * s], 'stroke-width="1.4"');
  for (const [c, r, e] of cells) g += `<text x="${ox + c * s + s / 2 - 4}" y="${oy + r * s + s / 2 + 6}" text-anchor="middle" font-size="17" fill="${INK}">5${e === '1' ? '' : `<tspan dy="-8" font-size="11">${e}</tspan>`}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${3 * s + 20} ${3 * s + 20}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Informacja do zadań 8 i 9: wielokąt na siatce (wzór Picka).
const PICK_8 = (() => {
  const u = 26, ox = 10, oy = 10;
  const X = (c: number) => ox + c * u, Y = (r: number) => oy + r * u;
  let g = '';
  for (let i = 0; i <= 8; i++) g += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(7)}" stroke="#c9c4bb" stroke-width="1"/>`;
  for (let j = 0; j <= 7; j++) g += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(8)}" y2="${Y(j)}" stroke="#c9c4bb" stroke-width="1"/>`;
  g += poly([[X(4), Y(1)], [X(6), Y(4)], [X(4), Y(4)], [X(3), Y(3)]], 'none', 'stroke-width="1.8"');
  for (const [c, r] of [[4, 1], [6, 4], [5, 4], [4, 4], [3, 3]]) g += `<circle cx="${X(c)}" cy="${Y(r)}" r="4" fill="${INK}"/>`;
  for (const [c, r] of [[4, 2], [4, 3], [5, 3]]) g += `<circle cx="${X(c)}" cy="${Y(r)}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`;
  g += seg([X(1), Y(6)], [X(2), Y(6)], 'stroke-width="2"') + txt(X(1.5), Y(6) + 16, '1', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${8 * u + 20} ${7 * u + 20}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 10: dwie kostki z wyciętym sześcianem przy jednym narożniku (mały i duży).
const CUBES_10 = (() => {
  const cube = (ox: number, oy: number, c: number) => {
    const s = 100, dx = 40, dy = 40;
    const p = (x: number, y: number, z: number): P => [ox + x * s + y * dx, oy - z * s - y * dy];
    const f = (pts: number[][], fill: string) => poly(pts.map(([x, y, z]) => p(x, y, z)), fill, 'stroke-width="1.4"');
    const k = 1 - c, W = '#fff', G = '#dedad3';
    return f([[0, 0, 0], [1, 0, 0], [1, 0, k], [k, 0, k], [k, 0, 1], [0, 0, 1]], W) +
      f([[0, 0, 1], [k, 0, 1], [k, c, 1], [1, c, 1], [1, 1, 1], [0, 1, 1]], W) +
      f([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, c, 1], [1, c, k], [1, 0, k]], G) +
      f([[k, c, k], [1, c, k], [1, c, 1], [k, c, 1]], W) +
      f([[k, 0, k], [1, 0, k], [1, c, k], [k, c, k]], W) +
      f([[k, 0, k], [k, c, k], [k, c, 1], [k, 0, 1]], G);
  };
  let g = cube(20, 160, 0.2) + cube(240, 160, 0.8);
  g += txt(90, 186, 'Bryła I', 'text-anchor="middle" font-size="13"') + txt(310, 186, 'Bryła II', 'text-anchor="middle" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 380 185" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 11: trójkąt prostokątny ABC z odcinkiem DE.
const TRI_11 = (() => {
  const k = 34, A: P = [20, 160], B: P = [20 + 4 * Math.sqrt(3) * k, 160], C: P = [B[0], 160 - 4 * k];
  const D: P = [20 + 3 * Math.sqrt(3) * k, 160], E: P = [D[0], 160 - 3 * k];
  let g = poly([A, B, C], '#fff') + seg(D, E) + rightAngle(D, A, E, 8) + rightAngle(B, A, C, 8) + angleArc(A, B, C, 30, '30°', 46);
  g += it(A[0] - 6, A[1] + 18, 'A') + it(D[0] - 6, D[1] + 18, 'D') + it(B[0] + 2, B[1] + 18, 'B') + it(E[0] - 14, E[1] - 4, 'E') + it(C[0] + 4, C[1] - 2, 'C');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 290 175" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: prostokąt ABCD z przekątnymi przecinającymi się pod kątem 140°.
const RECT_13 = (() => {
  const w = 220, t = Math.tan((70 * Math.PI) / 180), h = w / t, ox = 20, oy = 24;
  const A: P = [ox, oy + h], B: P = [ox + w, oy + h], C: P = [ox + w, oy], D: P = [ox, oy], O: P = [ox + w / 2, oy + h / 2];
  let g = poly([A, B, C, D], '#fff') + seg(A, C) + seg(B, D) + angleArc(O, D, C, 16);
  g += txt(O[0], O[1] - 20, '140°', 'text-anchor="middle" font-size="12"');
  g += it(D[0] - 6, D[1] - 8, 'D') + it(C[0], C[1] - 8, 'C') + it(A[0] - 6, A[1] + 18, 'A') + it(B[0], B[1] + 18, 'B');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 40} ${h + 50}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: dwie ściany prostopadłościanu.
const FACES_17 = (() => {
  const k = 16, G = '#c9c4bb';
  let g = poly([[20, 24], [20 + 5 * k, 24], [20 + 5 * k, 24 + 5 * k], [20, 24 + 5 * k]], G) + poly([[160, 40], [160 + 5 * k, 40], [160 + 5 * k, 40 + 3 * k], [160, 40 + 3 * k]], G);
  g += txt(20 + 2.5 * k, 18, '5 cm', 'text-anchor="middle" font-size="12"') + txt(26 + 5 * k, 24 + 2.5 * k + 4, '5 cm', 'font-size="12"');
  g += txt(160 + 2.5 * k, 34, '5 cm', 'text-anchor="middle" font-size="12"') + txt(166 + 5 * k, 40 + 1.5 * k + 4, '3 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 ${30 + 5 * k}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 21: złożony pasek papieru (biała część pionowa, szara pozioma).
const STRIP_21 = (() => {
  const k = 16, ox = 30, by = 20 + 8 * k;
  const X = (x: number) => ox + x * k, Y = (y: number) => by - y * k;
  let g = poly([[X(0), Y(0)], [X(2), Y(0)], [X(2), Y(8)], [X(0), Y(6)]], '#fff');
  g += poly([[X(2), Y(6)], [X(6), Y(6)], [X(6), Y(8)], [X(2), Y(8)]], '#b5b0a8');
  g += rightAngle([X(2), Y(6)], [X(2), Y(5)], [X(3), Y(6)], 7);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 ${X(6) + 30} ${8 * k + 20}">${g}</svg>`;
})();

const PICK_INFO = [
  'Punkt kratowy to miejsce przecięcia się linii kwadratowej siatki. Pole wielokąta, którego wierzchołki znajdują się w punktach kratowych kwadratowej siatki na płaszczyźnie, można obliczyć ze wzoru Picka: $P = W + \\frac{1}{2}B - 1$, gdzie $P$ oznacza pole wielokąta, $W$ – liczbę punktów kratowych leżących wewnątrz wielokąta, a $B$ – liczbę punktów kratowych leżących na brzegu tego wielokąta.',
  'W wielokącie przedstawionym na rysunku $W = 3$ oraz $B = 5$, zatem $P = 4{,}5$.',
];
const PICK_FIG = { src: PICK_8, alt: 'Czworokąt na kratkach z wierzchołkami w punktach kratowych. Na brzegu 5 punktów kratowych (zaczernione), w środku 3 punkty (puste kółka). Długość boku kratki: 1.', width: 230 };

const sheet: Sheet = {
  id: 'cke-2017-grudzien',
  name: 'Przykładowy arkusz egzaminacyjny, grudzień 2017',
  date: '2017-12-01',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 32,
  tasks: [
    {
      id: 'cke-2017-grudzien-01', skill: 'Diagram kołowy – suma procentów', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: [
        'Z okazji Światowego Dnia Książki uczniowie klasy VII zorganizowali quiz wiedzy o postaciach literackich. Quiz można było zakończyć na jednym z poziomów, które zaliczało się kolejno od I do VI. Na diagramie przedstawiono, ile procent uczniów zakończyło quiz na danym poziomie.',
        'Na poziomach niższych niż Asia quiz zakończyło dokładnie $32\\%$ uczniów biorących w nim udział.',
      ],
      figure: { src: PIE_1, alt: 'Wyniki quizu (w %): poziom I – 4%, poziom II – 12%, poziom III – 16%, poziom IV – 28%, poziom V – 32%, poziom VI – 8%.', width: 300 },
      instruction: 'Ile procent uczniów zakończyło ten quiz na poziomach wyższych niż Asia? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$40\\%$' }, { label: 'B', text: '$32\\%$' }, { label: 'C', text: '$28\\%$' }, { label: 'D', text: '$8\\%$' }],
      answer: 'A',
      explanation: [
        'Sumujemy od najniższego: I $4\\%$, I–II $16\\%$, I–III $32\\%$. Asia skończyła więc na poziomie IV.',
        'Wyżej są poziomy V i VI: $32\\% + 8\\% = 40\\%$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-02', skill: 'Działania na ułamkach dziesiętnych', number: 2, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $4{,}5 : 0{,}75$ jest równa wartości wyrażenia ___.', options: [{ label: 'A', text: '$\\frac{450}{75}$' }, { label: 'B', text: '$\\frac{45}{75}$' }], answer: 'A' },
        { text: 'Wartość wyrażenia $1{,}25 \\cdot 0{,}4$ jest równa wartości wyrażenia ___.', options: [{ label: 'C', text: '$\\frac{125 \\cdot 4}{100}$' }, { label: 'D', text: '$\\frac{125 \\cdot 4}{1000}$' }], answer: 'D' },
      ],
      explanation: [
        'Dzielną i dzielnik mnożymy przez $100$: $4{,}5 : 0{,}75 = 450 : 75 = \\frac{450}{75}$.',
        '$1{,}25 = \\frac{125}{100}$, $0{,}4 = \\frac{4}{10}$, więc iloczyn to $\\frac{125 \\cdot 4}{1000}$ (razem trzy miejsca po przecinku).',
      ],
    },
    {
      id: 'cke-2017-grudzien-03', skill: 'Obliczenia zegarowe z tabeli', number: 3, points: 1, kind: 'truefalse', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Tata Bartka przed wyjazdem z Krakowa do Warszawy analizuje niektóre bezpośrednie połączenia między tymi miastami. Do wyboru ma cztery połączenia przedstawione w poniższej tabeli.'],
      table: { head: ['Wyjazd z Krakowa', 'Przyjazd do Warszawy', 'Środek transportu', 'Długość trasy', 'Cena biletu'], rows: [['1:35', '6:30', 'autobus', '298 km', '27 zł'], ['2:32', '5:12', 'pociąg', '293 km', '60 zł'], ['5:00', '8:48', 'pociąg', '364 km', '65 zł'], ['5:53', '8:10', 'pociąg', '293 km', '49 zł']] },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Za przejazd w najkrótszym czasie należy zapłacić $49$ zł.', answer: 'P' },
        { text: 'Zgodnie z rozkładem jazdy tylko przejazd autobusem trwa dłużej niż $4$ godziny.', answer: 'P' },
      ],
      explanation: [
        'Czasy przejazdu: autobus $4$ h $55$ min, pociągi: $2$ h $40$ min, $3$ h $48$ min i $2$ h $17$ min.',
        'Najkrótszy jest ostatni pociąg ($49$ zł). Ponad $4$ godziny trwa tylko autobus.',
      ],
    },
    {
      id: 'cke-2017-grudzien-04', skill: 'Obwody prostokąta i kwadratu', number: 4, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Prosta $EF$ dzieli prostokąt $ABCD$ na kwadrat $EFCD$ o obwodzie $32$ cm i prostokąt $ABFE$ o obwodzie o $6$ cm mniejszym od obwodu kwadratu $EFCD$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Długość odcinka $AE$ jest równa',
      options: [{ label: 'A', text: '$2$ cm' }, { label: 'B', text: '$4$ cm' }, { label: 'C', text: '$5$ cm' }, { label: 'D', text: '$8$ cm' }],
      answer: 'C',
      explanation: [
        'Bok kwadratu: $32 : 4 = 8$ cm. To także bok $EF$ prostokąta $ABFE$.',
        'Obwód $ABFE$: $32 - 6 = 26$ cm, więc $2 \\cdot (8 + |AE|) = 26$ i $|AE| = 5$ cm.',
      ],
    },
    {
      id: 'cke-2017-grudzien-05', skill: 'Działania na potęgach', number: 5, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: ['Narysowany kwadrat należy wypełnić tak, aby iloczyny liczb w każdym wierszu, każdej kolumnie i na obu przekątnych kwadratu były takie same.'],
      figure: { src: MAGIC_5, alt: 'Kwadrat 3 na 3. Pierwszy wiersz: 5 do potęgi 6, 5, 5 do potęgi 8. Drugi wiersz: 5 do potęgi 7, 5 do potęgi 5, puste pole. Trzeci wiersz: 5 do potęgi 2, zacieniowane pole, puste pole.', width: 170 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Iloczyn liczb na przekątnej kwadratu jest równy $5^{15}$.', answer: 'P' },
        { text: 'W zacieniowane pole kwadratu należy wpisać liczbę $5^9$.', answer: 'P' },
      ],
      explanation: [
        'Iloczyn potęg o podstawie $5$ to $5$ do sumy wykładników. Pierwszy wiersz: $5^{6 + 1 + 8} = 5^{15}$, więc każda linia ma dawać $5^{15}$.',
        'Przekątna z $5^8$, $5^5$, $5^2$: $8 + 5 + 2 = 15$.',
        'Środkowa kolumna: $1 + 5 + x = 15$, więc w zacieniowane pole wpisujemy $5^9$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-06', skill: 'Prędkość i zamiana jednostek', number: 6, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Jacek i Ola testują swoje elektryczne deskorolki. W tym celu zmierzyli czasy przejazdu na trasie $400$ m. Ola pokonała tę trasę w czasie $160$ s, a Jacek – w czasie $100$ s.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Różnica średnich prędkości uzyskanych przez Jacka i przez Olę jest równa',
      options: [{ label: 'A', text: '$1{,}5\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'B', text: '$5{,}4\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'C', text: '$9\\,\\frac{\\text{km}}{\\text{h}}$' }, { label: 'D', text: '$14{,}4\\,\\frac{\\text{km}}{\\text{h}}$' }],
      answer: 'B',
      explanation: [
        'Jacek: $400 : 100 = 4$ m/s, Ola: $400 : 160 = 2{,}5$ m/s. Różnica: $1{,}5$ m/s.',
        '$1$ m/s $= 3{,}6$ km/h, więc $1{,}5 \\cdot 3{,}6 = 5{,}4$ km/h.',
      ],
    },
    {
      id: 'cke-2017-grudzien-07', skill: 'Kostka do gry – sumy oczek', number: 7, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'W pięciu rzutach standardową sześcienną kostką do gry, jeżeli wynik każdego rzutu będzie inny, można otrzymać łącznie dokładnie $20$ oczek.', answer: 'P' },
        { text: 'W $16$ rzutach standardową sześcienną kostką do gry można otrzymać łącznie ponad $100$ oczek.', answer: 'F' },
      ],
      explanation: [
        'Pięć różnych wyników to wszystkie liczby od $1$ do $6$ bez jednej. Bez jedynki: $2 + 3 + 4 + 5 + 6 = 20$.',
        'W $16$ rzutach najwięcej jest $16 \\cdot 6 = 96$ oczek – mniej niż $100$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-08', skill: 'Podstawianie do wzoru', number: 8, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: PICK_INFO,
      figure: PICK_FIG,
      instruction: 'Wewnątrz pewnego wielokąta znajduje się $5$ punktów kratowych, a na jego brzegu jest $6$ punktów kratowych. Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole tego wielokąta jest równe',
      options: [{ label: 'A', text: '$6$' }, { label: 'B', text: '$6{,}5$' }, { label: 'C', text: '$7$' }, { label: 'D', text: '$7{,}5$' }],
      answer: 'C',
      explanation: [
        '$W = 5$, $B = 6$: $P = 5 + \\frac{1}{2} \\cdot 6 - 1 = 5 + 3 - 1 = 7$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-09', skill: 'Wzór i parzystość', number: 9, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania', 'liczby'],
      intro: PICK_INFO,
      figure: PICK_FIG,
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wielokąt, którego pole jest równe $15$, może mieć ___ punktów kratowych leżących na brzegu wielokąta.', options: [{ label: 'A', text: '$7$' }, { label: 'B', text: '$8$' }], answer: 'B' },
        { text: 'Pole wielokąta, który ma dwukrotnie więcej punktów kratowych leżących na brzegu wielokąta niż punktów leżących wewnątrz, wyraża się liczbą ___.', options: [{ label: 'C', text: 'parzystą' }, { label: 'D', text: 'nieparzystą' }], answer: 'D' },
      ],
      explanation: [
        'Pole $15$ jest całkowite, a $W$ i $1$ są całkowite, więc $\\frac{1}{2}B$ też musi być całkowite – $B$ jest parzyste. Pasuje $8$ (wtedy $W = 12$).',
        'Gdy $B = 2W$: $P = W + W - 1 = 2W - 1$ – liczba nieparzysta.',
      ],
    },
    {
      id: 'cke-2017-grudzien-10', skill: 'Pole powierzchni bryły z wycięciem', number: 10, points: 1, kind: 'pair', dzialy: ['bryly'], tagi: ['uzasadnienie'],
      intro: ['Z każdej z dwóch jednakowych kostek sześciennych wycięto sześcian i otrzymano bryły przedstawione na rysunku.'],
      figure: { src: CUBES_10, alt: 'Bryła I: sześcian z małym sześcianem wyciętym przy jednym narożniku. Bryła II: taki sam sześcian z dużym sześcianem wyciętym przy narożniku; zostały ścianki tylna, lewa i dolna.', width: 380 },
      instruction: 'Czy całkowite pole powierzchni bryły I jest większe od całkowitego pola powierzchni bryły II? Wybierz odpowiedź T albo N i jej uzasadnienie spośród A, B albo C.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'T', text: 'Tak,' }, { label: 'N', text: 'Nie,' }], answer: 'N' },
        { text: 'ponieważ ___', options: [{ label: 'A', text: 'z pierwszej kostki usunięto mniejszy sześcian niż z drugiej kostki.' }, { label: 'B', text: 'całkowite pole powierzchni każdej z otrzymanych brył jest równe całkowitemu polu powierzchni początkowej kostki.' }, { label: 'C', text: 'pole powierzchni „wnęki” w II bryle jest większe niż pole powierzchni „wnęki” w I bryle.' }], answer: 'B' },
      ],
      explanation: [
        'Wycięcie sześcianu przy narożniku zabiera z powierzchni trzy jego kwadraty (z trzech ścian kostki).',
        'W ich miejsce odsłaniają się trzy takie same kwadraty we wnęce. Pole się nie zmienia, niezależnie od wielkości wycięcia.',
        'Obie bryły mają więc pole jak początkowa kostka – pola są równe.',
      ],
    },
    {
      id: 'cke-2017-grudzien-11', skill: 'Trójkąt o kątach 30°, 60°, 90°', number: 11, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Na bokach trójkąta prostokątnego $ABC$ zaznaczono punkty $D$ i $E$. Odcinek $DE$ podzielił trójkąt $ABC$ na dwa wielokąty: trójkąt prostokątny $ADE$ i czworokąt $DBCE$, jak na rysunku. Odcinek $AB$ ma długość $4\\sqrt{3}$ cm, a odcinek $DE$ ma długość $3$ cm.'],
      figure: { src: TRI_11, alt: 'Trójkąt prostokątny ABC z kątem prostym przy B i kątem 30° przy A. Punkt D na AB, punkt E na AC, odcinek DE prostopadły do AB.', width: 290 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Długość odcinka $EC$ jest równa',
      options: [{ label: 'A', text: '$1$ cm' }, { label: 'B', text: '$\\sqrt{3}$ cm' }, { label: 'C', text: '$2$ cm' }, { label: 'D', text: '$4$ cm' }, { label: 'E', text: '$3\\sqrt{3}$ cm' }],
      answer: 'C',
      explanation: [
        'W trójkącie o kątach $30°$, $60°$, $90°$ przeciwprostokątna jest dwa razy dłuższa od przyprostokątnej leżącej naprzeciw kąta $30°$.',
        'Trójkąt $ADE$: $|AE| = 2 \\cdot 3 = 6$ cm.',
        'Trójkąt $ABC$: $|BC| = \\frac{4\\sqrt{3}}{\\sqrt{3}} = 4$ cm, więc $|AC| = 8$ cm.',
        '$|EC| = 8 - 6 = 2$ cm.',
      ],
    },
    {
      id: 'cke-2017-grudzien-12', skill: 'Procentowy wzrost', number: 12, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Maja grała z przyjaciółmi w ekonomiczną grę strategiczną. W trakcie tej gry zainwestowała w zakup nieruchomości $56$ tys. gambitów – wirtualnych monet. Po upływie $30$ minut odsprzedała tę nieruchomość za $280$ tys. gambitów.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość nieruchomości od momentu jej zakupienia do momentu sprzedaży',
      options: [{ label: 'A', text: 'wzrosła o $500\\%$.' }, { label: 'B', text: 'wzrosła o $400\\%$.' }, { label: 'C', text: 'wzrosła o $80\\%$.' }, { label: 'D', text: 'wzrosła o $20\\%$.' }],
      answer: 'B',
      explanation: [
        '$280 : 56 = 5$ – nowa wartość to $500\\%$ starej.',
        'Wzrost to $500\\% - 100\\% = 400\\%$ (wzrost o $224$ tys., a $224 : 56 = 4$).',
      ],
    },
    {
      id: 'cke-2017-grudzien-13', skill: 'Kąty w prostokącie z przekątnymi', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Przekątne prostokąta $ABCD$ przedstawionego na rysunku przecinają się pod kątem $140°$.'],
      figure: { src: RECT_13, alt: 'Prostokąt ABCD (D i C u góry) z przekątnymi. Kąt między przekątnymi zwrócony do boku DC ma 140°.', width: 260 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Kąt $DCA$ ma miarę $40°$.', answer: 'F' },
        { text: 'Kąt $DAC$ ma miarę $70°$.', answer: 'P' },
      ],
      explanation: [
        'Przekątne prostokąta są równe i dzielą się na pół, więc trójkąt $DOC$ ($O$ – punkt przecięcia) jest równoramienny.',
        'Kąty przy $D$ i $C$: $(180° - 140°) : 2 = 20°$. Kąt $DCA$ ma $20°$.',
        'W trójkącie $ACD$ kąt przy $D$ jest prosty: $|\\angle DAC| = 90° - 20° = 70°$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-14', skill: 'Szacowanie pierwiastków', number: 14, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba $a = \\sqrt{125} - 1$ jest ___.', options: [{ label: 'A', text: 'mniejsza od $10$' }, { label: 'B', text: 'większa od $10$' }], answer: 'B' },
        { text: 'Liczba $b = 4\\sqrt{6} - 10$ jest ___.', options: [{ label: 'C', text: 'ujemna' }, { label: 'D', text: 'dodatnia' }], answer: 'C' },
      ],
      explanation: [
        '$\\sqrt{125} > \\sqrt{121} = 11$, więc $a > 11 - 1 = 10$.',
        '$4\\sqrt{6} = \\sqrt{16 \\cdot 6} = \\sqrt{96} < \\sqrt{100} = 10$, więc $b < 0$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-15', skill: 'Środek odcinka', number: 15, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Punkt $S = (3, 2)$ jest środkiem odcinka $AB$, w którym $A = (5, 5)$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Punkt $B$ ma współrzędne',
      options: [{ label: 'A', text: '$(8, 7)$' }, { label: 'B', text: '$(7, 8)$' }, { label: 'C', text: '$(-1, 1)$' }, { label: 'D', text: '$(1, -1)$' }],
      answer: 'D',
      explanation: [
        'Z $A$ do $S$: $x$ maleje o $2$, $y$ maleje o $3$.',
        'Z $S$ do $B$ tak samo: $B = (3 - 2, 2 - 3) = (1, -1)$.',
      ],
    },
    {
      id: 'cke-2017-grudzien-16', skill: 'Sześcian pocięty na małe sześciany', number: 16, points: 1, kind: 'truefalse', dzialy: ['bryly'],
      intro: ['Jedną ścianę drewnianego sześcianu pomalowano na czerwono, a pozostałe – na biało. Ten sześcian rozcięto na $27$ jednakowych sześcianów.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Tylko cztery małe sześciany mają dokładnie jedną ścianę pomalowaną na biało.', answer: 'F' },
        { text: 'Tylko cztery małe sześciany mają trzy ściany pomalowane na biało.', answer: 'P' },
      ],
      explanation: [
        'Jedną białą ścianę mają: środki $5$ białych ścian ($5$ sześcianików) oraz środkowe sześciany krawędzi czerwonej ściany ($4$ – mają jedną ścianę czerwoną i jedną białą). Razem $9$, a nie $4$.',
        'Trzy białe ściany mają tylko narożniki, które nie dotykają czerwonej ściany – to $4$ narożniki przeciwległej ściany.',
      ],
    },
    {
      id: 'cke-2017-grudzien-17', skill: 'Krawędzie prostopadłościanu', number: 17, points: 2, kind: 'open', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono dwie różne ściany prostopadłościanu. Jedna jest kwadratem o boku $5$ cm, a druga – prostokątem o bokach $3$ cm i $5$ cm.'],
      figure: { src: FACES_17, alt: 'Kwadrat o boku 5 cm i prostokąt 5 cm na 3 cm.', width: 290 },
      instruction: 'Oblicz sumę długości wszystkich krawędzi prostopadłościanu o takich wymiarach. Zapisz obliczenia.',
      hint: 'Z dwóch ścian odczytaj trzy wymiary prostopadłościanu. Ile jest krawędzi każdej długości?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne wyznaczenie sumy długości wszystkich krawędzi prostopadłościanu (52 cm).' },
        { points: 1, description: 'Ustalenie liczby ścian kwadratowych i prostokątnych prostopadłościanu LUB ustalenie liczby krawędzi o długości 5 cm lub 3 cm.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Krawędzie', steps: [
          'Wymiary prostopadłościanu: $5$ cm, $5$ cm, $3$ cm.',
          'Krawędzi po $5$ cm jest $8$, po $3$ cm – $4$.',
          'Suma: $8 \\cdot 5 + 4 \\cdot 3 = 40 + 12 = 52$ cm.',
        ] },
      ],
      finalAnswer: '52 cm',
      explanation: [],
    },
    {
      id: 'cke-2017-grudzien-18', skill: 'Rozumowanie – strategia w grze', number: 18, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: [
        'Ania i Jarek grali w kamienie. Na początku gry kamienie układa się w dwóch stosach. Następnie gracze wykonują ruchy na przemian. Ruch w grze polega na wzięciu dowolnej liczby kamieni tylko z jednego ze stosów. Przegrywa ten, kto nie może już wykonać ruchu.',
        'Na pewnym etapie gry pierwszy stos zmalał do jednego kamienia, a na drugim znajdowały się trzy kamienie. Ruch miała wykonać Ania.',
      ],
      instruction: 'Uzasadnij, że aby zagwarantować sobie wygraną, Ania musiała wziąć dwa kamienie z drugiego stosu.',
      hint: 'Co się dzieje, gdy na obu stosach leży po jednym kamieniu, a ruch ma przeciwnik? Sprawdź też inne ruchy Ani.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: pełne uzasadnienie strategii wygrywającej Ani przy wzięciu 2 kamieni z drugiego stosu.' },
        { points: 1, description: 'Przedstawienie przebiegu gry dla co najmniej dwóch przypadków, w których Ania nie bierze dwóch kamieni z drugiego stosu LUB przebiegu gry, w którym Ania bierze dwa kamienie z drugiego stosu, a Jarek jeden kamień – i na tym kończy się opis.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Wszystkie ruchy Ani', steps: [
          'Ania bierze $2$ kamienie z drugiego stosu: zostaje $1$ i $1$. Jarek musi wziąć jeden kamień, Ania bierze ostatni i Jarek nie ma ruchu – Ania wygrywa.',
          'Ania bierze kamień z pierwszego stosu: zostaje $0$ i $3$. Jarek zabiera wszystkie $3$ i Ania przegrywa.',
          'Ania bierze $1$ kamień z drugiego stosu: zostaje $1$ i $2$. Jarek bierze $1$ z drugiego, zostaje $1$ i $1$ z ruchem Ani – Ania przegrywa.',
          'Ania bierze $3$ kamienie z drugiego stosu: zostaje $1$ i $0$. Jarek bierze ostatni kamień i Ania przegrywa.',
          'Tylko wzięcie $2$ kamieni z drugiego stosu daje Ani pewną wygraną.',
        ] },
      ],
      finalAnswer: 'Po wzięciu 2 kamieni zostaje 1 i 1 – Jarek bierze jeden, Ania ostatni. Każdy inny ruch pozwala Jarkowi wygrać.',
      explanation: [],
    },
    {
      id: 'cke-2017-grudzien-19', skill: 'Promocja i liczba wejść', number: 19, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Na pływalni w marcu obowiązywała promocja: jednorazowe wejście na pływalnię – $9$ zł; co czwarte wejście gratis.', 'Wojtek był w marcu codziennie jeden raz na pływalni i wykorzystał wszystkie ulgi promocyjne.'],
      instruction: 'Ile kosztowało go korzystanie z pływalni w marcu? Zapisz obliczenia.',
      hint: 'Ile dni ma marzec? Które wejścia były darmowe?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie kosztu korzystania z pływalni przez cały marzec (216 zł).' },
        { points: 1, description: 'Poprawna metoda obliczenia liczby płatnych wejść LUB kwoty zniżki LUB kosztu korzystania z pływalni przez cały marzec.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Płatne wejścia', steps: [
          'Marzec ma $31$ dni, więc Wojtek był na pływalni $31$ razy.',
          'Darmowe były wejścia $4., 8., \\ldots, 28.$, czyli $7$ wejść ($31 : 4 = 7$ reszty $3$).',
          'Płatnych: $31 - 7 = 24$. Koszt: $24 \\cdot 9 = 216$ zł.',
        ] },
      ],
      finalAnswer: '216 zł',
      explanation: [],
    },
    {
      id: 'cke-2017-grudzien-20', skill: 'Równanie z dwiema niewiadomymi w liczbach naturalnych', number: 20, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Trener chce zamówić $25$ nowych piłek do tenisa. Piłki wybranej firmy sprzedawane są w opakowaniach po $3$ sztuki albo po $4$ sztuki.'],
      instruction: 'Ile opakowań każdego rodzaju powinien zamówić trener, aby mieć dokładnie $25$ nowych piłek? Podaj wszystkie możliwości. Zapisz rozwiązanie.',
      hint: 'Sprawdzaj po kolei liczbę opakowań po $4$ sztuki: $0, 1, 2, \\ldots$ Czy reszta dzieli się przez $3$?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: podanie dwóch możliwości (7 opakowań po 3 i 1 po 4; 3 opakowania po 3 i 4 po 4).' },
        { points: 2, description: 'Podanie jednej możliwości.' },
        { points: 1, description: 'Zapisanie poprawnego równania z dwiema niewiadomymi LUB poprawny sposób poszukiwania rozwiązań (co najmniej 3 próby) bez wskazania rozwiązania.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Sprawdzanie przypadków', steps: [
          '$x$ – opakowania po $3$, $y$ – po $4$: $3x + 4y = 25$.',
          '$y = 0$: $25$ nie dzieli się przez $3$. $y = 1$: $21 = 3 \\cdot 7$ – pasuje. $y = 2$: $17$ – nie. $y = 3$: $13$ – nie. $y = 4$: $9 = 3 \\cdot 3$ – pasuje. $y = 5$: $5$ – nie. $y = 6$: $1$ – nie.',
          'Możliwości: $7$ opakowań po $3$ i $1$ po $4$ albo $3$ opakowania po $3$ i $4$ po $4$.',
        ] },
      ],
      finalAnswer: '7 po 3 i 1 po 4 albo 3 po 3 i 4 po 4',
      explanation: [],
    },
    {
      id: 'cke-2017-grudzien-21', skill: 'Pole trapezu – składanie paska', number: 21, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Prostokątny pasek papieru o wymiarach $12$ cm na $2$ cm jest z jednej strony biały, a z drugiej – szary. Ten pasek złożono w sposób pokazany na rysunku.'],
      figure: { src: STRIP_21, alt: 'Pasek złożony pod kątem prostym: pionowa biała część zakończona u góry ukośnym zagięciem i pozioma szara część wychodząca w prawo od góry białej części.', width: 140 },
      instruction: 'Pole widocznej szarej części paska jest równe $8$ cm$^2$. Jakie pole ma widoczna biała część paska? Zapisz obliczenia.',
      hint: 'Szara część to prostokąt o szerokości $2$ cm – policz jego długość. Biała część to trapez. Jakie ma podstawy?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie pola widocznej białej części paska (14 cm²).' },
        { points: 2, description: 'Poprawny sposób obliczenia pola widocznej białej części paska.' },
        { points: 1, description: 'Poprawny sposób obliczenia wymiarów białego trapezu.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Długości wzdłuż paska', steps: [
          'Szara część: prostokąt $2$ cm na $8 : 2 = 4$ cm.',
          'Zagięcie pod kątem $45°$ tworzy kwadrat $2 \\times 2$ podzielony przekątną. Na długość paska $12$ cm składa się: $4$ cm szarej części, $2$ cm zagięcia i biała część.',
          'Biała część ma więc wzdłuż jednego brzegu $12 - 4 = 8$ cm, a wzdłuż drugiego $8 - 2 = 6$ cm. To trapez o podstawach $8$ i $6$ cm i wysokości $2$ cm.',
          'Pole: $\\frac{(8 + 6) \\cdot 2}{2} = 14$ cm$^2$.',
        ] },
      ],
      finalAnswer: '14 cm²',
      explanation: [],
    },
    {
      id: 'cke-2017-grudzien-22', skill: 'Porównanie cenników i równanie', number: 22, points: 4, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W wypożyczalni Gierka za wypożyczenie gry planszowej trzeba zapłacić $8$ zł za $3$ dni i dodatkowo po $2{,}50$ zł za każdy kolejny dzień wypożyczenia. Natomiast w wypożyczalni Planszówka płaci się $12$ zł za $3$ dni i po $2$ zł za każdy kolejny dzień.'],
      instruction: 'Przy jakiej liczbie dni koszty wypożyczenia tej gry w jednej i drugiej wypożyczalni są jednakowe? Zapisz obliczenia.',
      hint: 'Planszówka zaczyna o $4$ zł drożej, ale każdy kolejny dzień jest w niej o $0{,}50$ zł tańszy. Pamiętaj o pierwszych $3$ dniach.',
      grading: [
        { points: 4, description: 'Pełne rozwiązanie: obliczenie liczby dni wypożyczenia przy jednakowych kosztach (11).' },
        { points: 3, description: 'Poprawny sposób obliczenia liczby dni przy jednakowych kosztach z uwzględnieniem 3 dni objętych stałą opłatą.' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby dni bez uwzględnienia 3 dni objętych stałą opłatą LUB zapisanie poprawnego równania LUB poprawny sposób poszukiwania rozwiązania (co najmniej 2 próby) bez wskazania rozwiązania.' },
        { points: 1, description: 'Ustalenie różnicy w opłacie stałej oraz różnicy w kosztach każdego dnia powyżej 3 dni LUB zapisanie wyrażenia opisującego koszt w co najmniej jednej wypożyczalni LUB poprawny sposób obliczenia kosztów w obu wypożyczalniach przy tej samej liczbie dni.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba dni ponad pierwsze $3$. Gierka: $8 + 2{,}5x$, Planszówka: $12 + 2x$.',
          '$8 + 2{,}5x = 12 + 2x$, czyli $0{,}5x = 4$ i $x = 8$.',
          'Liczba dni: $3 + 8 = 11$. Sprawdzenie: $8 + 20 = 28$ zł i $12 + 16 = 28$ zł.',
        ] },
        { label: 'Bez równania', steps: [
          'Na starcie Planszówka jest droższa o $4$ zł, a każdy dodatkowy dzień zmniejsza różnicę o $0{,}50$ zł.',
          'Różnica zniknie po $4 : 0{,}5 = 8$ dodatkowych dniach, czyli po $11$ dniach.',
        ] },
      ],
      finalAnswer: '11 dni',
      explanation: [],
    },
  ],
};

export default sheet;
