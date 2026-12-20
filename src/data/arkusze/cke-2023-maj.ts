// Egzamin ósmoklasisty z matematyki, 24 maja 2023 (CKE, termin główny).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo (zad. 19 jako widok z góry). Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, txt, seg, poly, grid, angleArc } from '../rysunki.js';

// Zad. 4: półka I wypełniona 12 leżącymi książkami (2 × 6), półka II z kilkoma stojącymi.
const SHELF_4 = (() => {
  const k = 4.6, o = 30, w = 28 * k, h = 21 * k;
  const cols = ['#f2b33d', '#7a8fb8', '#e9c3a0', '#3a6fb0', '#e07b39', '#4f9a52', '#b9d3e8', '#c4302b', '#cfe3c0', '#9a958d', '#f6d36b'];
  let g = `<rect x="${o}" y="10" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) g += `<rect x="${o + c * w / 2}" y="${10 + r * h / 6}" width="${w / 2}" height="${h / 6}" fill="${cols[(r * 2 + c) % cols.length]}" stroke="${INK}" stroke-width="0.8"/>`;
  g += seg([o - 10, 10], [o - 10, 10 + h], 'stroke-width="1"') + txt(o - 14, 10 + h / 2 + 4, '21 cm', 'text-anchor="end" font-size="12"');
  g += seg([o, h + 20], [o + w, h + 20], 'stroke-width="1"') + txt(o + w / 2, h + 36, '28 cm', 'text-anchor="middle" font-size="12"');
  g += txt(o + w / 2, 6, 'I', 'text-anchor="middle" font-size="12"');
  const o2 = o + w + 40;
  g += `<rect x="${o2}" y="10" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
  for (let i = 0; i < 3; i++) g += `<rect x="${o2 + i * 3.5 * k}" y="${10 + h - 14 * k}" width="${3.5 * k}" height="${14 * k}" fill="${cols[i * 3]}" stroke="${INK}" stroke-width="0.8"/>`;
  g += txt(o2 + w / 2, 6, 'II', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -6 370 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 10: schemat planu z dwoma przystankami.
const MAP_10 = (() => {
  let g = `<rect x="0" y="0" width="300" height="110" rx="6" fill="#f3ead3" stroke="${INK}"/><path d="M 0 80 C 80 40, 160 120, 300 60" fill="none" stroke="#8fb3d9" stroke-width="16"/>`;
  g += `<circle cx="40" cy="52" r="5" fill="#c4302b"/><circle cx="260" cy="32" r="5" fill="#c4302b"/>` + seg([40, 52], [260, 32], 'stroke="#c4302b" stroke-width="2"');
  g += txt(150, 34, '8 cm', 'text-anchor="middle" font-size="13" font-weight="700" fill="#c4302b"');
  g += txt(40, 74, 'Galeria', 'text-anchor="middle" font-size="12"') + txt(260, 54, 'Dworzec', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 304 114" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: prostokąt ABCD, E i F – środki boków BC i CD.
const RECT_12 = (() => {
  const A: [number, number] = [20, 110], B: [number, number] = [148, 110], C: [number, number] = [148, 14], D: [number, number] = [20, 14], E: [number, number] = [148, 62], F: [number, number] = [84, 14];
  let g = poly([A, B, C, D], '#fff') + seg(F, E);
  g += txt(6, 124, 'A', 'font-style="italic"') + txt(152, 124, 'B', 'font-style="italic"') + txt(152, 12, 'C', 'font-style="italic"') + txt(6, 12, 'D', 'font-style="italic"') + txt(154, 66, 'E', 'font-style="italic"') + txt(80, 8, 'F', 'font-style="italic"');
  for (const p of [E, F]) g += `<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="${INK}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 172 136" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: łamana z ośmiu odcinków na kratce (wzór powtarza się co 4 odcinki).
const ZIGZAG_13 = (() => {
  const u = 14;
  let g = grid(0, 0, 18, 6, u);
  const pts: [number, number][] = [[1, 4], [3, 2], [5, 2], [7, 4], [9, 4], [11, 2], [13, 2], [15, 4], [17, 4]];
  g += `<polyline points="${pts.map(([x, y]) => `${x * u},${y * u}`).join(' ')}" fill="none" stroke="#4f9a52" stroke-width="2.2"/>`;
  pts.slice(0, -1).forEach(([x, y], i) => { const [x2, y2] = pts[i + 1]; g += txt(((x + x2) / 2) * u - (i % 2 ? 0 : 8), ((y + y2) / 2) * u - 5, String(i + 1), 'font-size="11"'); });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 256 88" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: figury F1 (5 × 5), F2 (3 × 3), F3 (5 × 3).
const FIGS_14 = (() => {
  const k = 9;
  let g = `<rect x="10" y="10" width="${5 * k}" height="${5 * k}" fill="${GREEN}" stroke="${INK}"/>` + txt(10 + 2.5 * k, 10 + 2.5 * k + 5, 'F₁', 'text-anchor="middle" font-style="italic"');
  g += txt(10 + 5 * k + 4, 10 + 2.5 * k + 4, '5 cm', 'font-size="11"') + txt(10 + 2.5 * k, 10 + 5 * k + 14, '5 cm', 'text-anchor="middle" font-size="11"');
  g += `<rect x="120" y="${10 + 2 * k}" width="${3 * k}" height="${3 * k}" fill="${GREEN}" stroke="${INK}"/>` + txt(120 + 1.5 * k, 10 + 3.5 * k + 5, 'F₂', 'text-anchor="middle" font-style="italic"');
  g += txt(120 + 3 * k + 4, 10 + 3.5 * k + 4, '3 cm', 'font-size="11"') + txt(120 + 1.5 * k, 10 + 5 * k + 14, '3 cm', 'text-anchor="middle" font-size="11"');
  g += `<rect x="210" y="${10 + 2 * k}" width="${5 * k}" height="${3 * k}" fill="${GREEN}" stroke="${INK}"/>` + txt(210 + 2.5 * k, 10 + 3.5 * k + 5, 'F₃', 'text-anchor="middle" font-style="italic"');
  g += txt(210 + 5 * k + 4, 10 + 3.5 * k + 4, '3 cm', 'font-size="11"') + txt(210 + 2.5 * k, 10 + 5 * k + 14, '5 cm', 'text-anchor="middle" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 74" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: czworokąt ABCD z przekątną AC.
const QUAD_15 = (() => {
  const A: [number, number] = [90, 150], D: [number, number] = [20, 30], C: [number, number] = [150, 36], B: [number, number] = [200, 95];
  let g = poly([A, B, C, D], '#fff') + seg(A, C, 'stroke-dasharray="3 3" stroke-width="1.1"');
  g += angleArc(C, D, B, 18, '131°', 0);
  g += txt(84, 168, 'A', 'font-style="italic"') + txt(206, 100, 'B', 'font-style="italic"') + txt(154, 30, 'C', 'font-style="italic"') + txt(6, 30, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 224 166" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: czworokąt ABCD z przekątną AC.
const QUAD_18 = (() => {
  const A: [number, number] = [40, 150], B: [number, number] = [220, 150], C: [number, number] = [90, 20], D: [number, number] = [30, 90];
  const g = poly([A, B, C, D], '#fff') + seg(A, C) + txt(26, 166, 'A', 'font-style="italic"') + txt(224, 166, 'B', 'font-style="italic"') + txt(92, 14, 'C', 'font-style="italic"') + txt(14, 90, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 172" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: rama z pięciu jednakowych klocków, widok z góry.
const FRAME_19 = (() => {
  const k = 8, o = 30; // 1 cm = 8 px; klocek 2,5 cm × 18 cm; X w prawo, D w górę rysunku
  const R = (x: number, d: number, w: number, h: number) => `<rect x="${o + x * k}" y="${o + (23 - d - h) * k}" width="${w * k}" height="${h * k}" fill="${GREEN}" stroke="${INK}" stroke-width="1.3"/>`;
  let g = R(0, 0, 2.5, 18) + R(2.5, 0, 18, 2.5) + R(18, 2.5, 2.5, 18) + R(0, 18, 18, 2.5) + R(2.5, 20.5, 18, 2.5);
  const xr = o + 20.5 * k + 16, xl = o - 14;
  g += seg([xr, o], [xr, o + 23 * k], 'stroke-width="1"') + txt(xr + 6, o + 11.5 * k + 4, '23 cm', 'font-size="12"');
  g += seg([xl, o + 2.5 * k], [xl, o + 23 * k], 'stroke-width="1"') + txt(xl - 4, o + 12.75 * k + 4, '20,5 cm', 'text-anchor="end" font-size="12"');
  g += txt(o + 10.25 * k, o + 23 * k + 22, 'widok z góry, wysokość figury: 5 cm', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 10 300 230" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2023-maj',
  name: 'Egzamin ósmoklasisty, maj 2023',
  date: '2023-05-24',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2023-maj-01', skill: 'Proporcje w przepisie', number: 1, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje', 'liczby'], tagi: ['tekstowe'],
      intro: ['Poniżej przedstawiono składniki potrzebne do przygotowania ciasta na $8$ gofrów.', 'Składniki na $8$ gofrów: $1\\frac{1}{2}$ szklanki mąki, $1\\frac{1}{3}$ szklanki mleka, $2$ jajka, $1\\frac{1}{2}$ łyżeczki proszku do pieczenia, $2$ łyżeczki cukru pudru, $\\frac{1}{2}$ szklanki oleju, szczypta soli.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Do przygotowania ciasta na $40$ gofrów, przy zachowaniu właściwych proporcji odpowiednich składników, potrzeba $10$ jajek.', answer: 'P' },
        { text: 'Do przygotowania ciasta na $72$ gofry, przy zachowaniu właściwych proporcji odpowiednich składników, potrzeba $12$ szklanek mleka.', answer: 'P' },
      ],
      explanation: [
        '$40$ gofrów to $5$ razy więcej niż $8$: jajek $5 \\cdot 2 = 10$.',
        '$72$ gofry to $9$ razy więcej niż $8$: mleka $9 \\cdot 1\\frac{1}{3} = 9 + 3 = 12$ szklanek.',
      ],
    },
    {
      id: 'cke-2023-maj-02', skill: 'Potęgi i najmniejszy wspólny mianownik', number: 2, points: 1, kind: 'choice', dzialy: ['liczby', 'potegi-pierwiastki'],
      intro: ['Dostęp do pliku jest chroniony hasłem $**T**$ złożonym z dwóch liczb dwucyfrowych oddzielonych literą T. Pierwsza liczba hasła to sześcian liczby $4$, a druga to najmniejszy wspólny mianownik ułamków $\\frac{1}{15}$ i $\\frac{1}{25}$.'],
      instruction: 'Jakie jest hasło do pliku? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$24T45$' }, { label: 'B', text: '$24T75$' }, { label: 'C', text: '$64T45$' }, { label: 'D', text: '$64T75$' }],
      answer: 'D',
      explanation: [
        'Sześcian liczby $4$: $4^3 = 64$.',
        'Najmniejszy wspólny mianownik $15$ i $25$ to ich najmniejsza wspólna wielokrotność: $15 = 3 \\cdot 5$, $25 = 5 \\cdot 5$, więc $3 \\cdot 5 \\cdot 5 = 75$.',
      ],
    },
    {
      id: 'cke-2023-maj-03', skill: 'Wartość wyrażenia dla danej liczby', number: 3, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Dane są cztery wyrażenia: $$G = 2x^2 + 2 \\qquad H = 2x^2 + 2x \\qquad J = 2x^2 - 2 \\qquad K = 2x^2 - 2x$$', 'Jedno z tych wyrażeń przyjmuje wartość $0$ dla $x = 1$ oraz dla $x = -1$.'],
      instruction: 'Które to wyrażenie? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$G$' }, { label: 'B', text: '$H$' }, { label: 'C', text: '$J$' }, { label: 'D', text: '$K$' }],
      answer: 'C',
      explanation: [
        'Dla $x = 1$ i $x = -1$: $x^2 = 1$, więc $2x^2 = 2$.',
        '$J = 2 - 2 = 0$ dla obu liczb.',
        '$H$ i $K$ dają $0$ tylko dla jednej z nich ($H$ dla $-1$, $K$ dla $1$), a $G$ zawsze daje $4$.',
      ],
    },
    {
      id: 'cke-2023-maj-04', skill: 'Wymiary z rysunku i dzielenie', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: [
        'Marta układała książki na dwóch półkach o tych samych wymiarach wewnętrznych. Wszystkie książki były jednakowych rozmiarów.',
        'Pierwszą półkę (I) całkowicie wypełniła $12$ książkami. Na drugiej półce (II) postanowiła ustawić książki jedna przy drugiej na całej szerokości półki tak, aby zostało nad nimi wolne miejsce, w sposób pokazany na rysunku.',
        'Uwaga: na rysunku przedstawiono całkowite wypełnienie książkami pierwszej półki (I) oraz częściowe wypełnienie książkami drugiej półki (II).',
      ],
      figure: { src: SHELF_4, alt: 'Półka I o szerokości 28 cm i wysokości 21 cm wypełniona 12 leżącymi książkami: 2 kolumny po 6. Półka II z trzema książkami stojącymi pionowo obok siebie.', width: 360 },
      instruction: 'Ile najwięcej książek Marta mogła zmieścić na drugiej półce (II) przy wskazanym sposobie ustawienia? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$7$' }, { label: 'B', text: '$8$' }, { label: 'C', text: '$10$' }, { label: 'D', text: '$11$' }],
      answer: 'B',
      explanation: [
        'Na półce I dwie książki leżą obok siebie na szerokości $28$ cm, więc książka ma $14$ cm długości.',
        'Sześć książek leży jedna na drugiej na wysokości $21$ cm, więc grzbiet ma $21 : 6 = 3{,}5$ cm.',
        'Na półce II książki stoją grzbietami obok siebie: $28 : 3{,}5 = 8$. Stoją na wysokość $14$ cm, więc nad nimi zostaje wolne miejsce.',
      ],
    },
    {
      id: 'cke-2023-maj-05', skill: 'Pierwiastki z liczb', number: 5, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wyrażenie $\\sqrt{81} - \\sqrt{49}$ jest równe ___.', options: [{ label: 'A', text: '$2$' }, { label: 'B', text: '$\\sqrt{32}$' }], answer: 'A' },
        { text: 'Wyrażenie $\\sqrt{144} + \\sqrt{25}$ jest równe ___.', options: [{ label: 'C', text: '$13$' }, { label: 'D', text: '$17$' }], answer: 'D' },
      ],
      explanation: [
        '$\\sqrt{81} - \\sqrt{49} = 9 - 7 = 2$.',
        '$\\sqrt{144} + \\sqrt{25} = 12 + 5 = 17$.',
        'Pułapka: pierwiastek z różnicy (sumy) to nie różnica (suma) pierwiastków. Liczymy każdy pierwiastek osobno.',
      ],
    },
    {
      id: 'cke-2023-maj-06', skill: 'O ile procent więcej', number: 6, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W sadzie rosną drzewa owocowe: grusze i jabłonie. Liczba grusz jest o $40\\%$ większa od liczby jabłoni. Jabłoni jest o $50$ mniej niż grusz.'],
      instruction: 'Ile jabłoni rośnie w tym sadzie? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$20$' }, { label: 'B', text: '$30$' }, { label: 'C', text: '$70$' }, { label: 'D', text: '$125$' }],
      answer: 'D',
      explanation: [
        'Grusz jest o $40\\%$ liczby jabłoni więcej. Ta różnica to $50$ drzew.',
        '$40\\%$ liczby jabłoni to $50$, więc $10\\%$ to $12{,}5$, a $100\\%$ to $125$.',
        'Sprawdzenie: grusz $125 + 50 = 175 = 1{,}4 \\cdot 125$.',
      ],
    },
    {
      id: 'cke-2023-maj-07', skill: 'Działania na potęgach', number: 7, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Iloraz $\\frac{10^8}{5^8}$ jest równy ___.', options: [{ label: 'A', text: '$5^8$' }, { label: 'B', text: '$2^8$' }], answer: 'B' },
        { text: 'Iloczyn $2^6 \\cdot 25^3$ jest równy ___.', options: [{ label: 'C', text: '$50^9$' }, { label: 'D', text: '$10^6$' }], answer: 'D' },
      ],
      explanation: [
        'Przy tym samym wykładniku dzielimy podstawy: $\\frac{10^8}{5^8} = \\left(\\frac{10}{5}\\right)^8 = 2^8$.',
        '$25^3 = (5^2)^3 = 5^6$, więc $2^6 \\cdot 5^6 = (2 \\cdot 5)^6 = 10^6$.',
      ],
    },
    {
      id: 'cke-2023-maj-08', skill: 'Zapisywanie działań wyrażeniem', number: 8, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Liczbę $x$ powiększono o $7$, a następnie otrzymany wynik zwiększono $4$-krotnie.', 'Liczbę $y$ zwiększono $5$-krotnie, a otrzymany wynik powiększono o $3$.'],
      instruction: 'Która para wyrażeń algebraicznych poprawnie opisuje wykonane działania? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$4(x + 7)$ oraz $5y + 3$' }, { label: 'B', text: '$4x + 7$ oraz $5y + 3$' }, { label: 'C', text: '$4(x + 7)$ oraz $5(y + 3)$' }, { label: 'D', text: '$4x + 7$ oraz $5(y + 3)$' }],
      answer: 'A',
      explanation: [
        'Przy $x$ najpierw dodajemy $7$, potem cały wynik mnożymy przez $4$: potrzebny nawias, $4(x + 7)$.',
        'Przy $y$ najpierw mnożymy przez $5$, potem dodajemy $3$: $5y + 3$, bez nawiasu.',
      ],
    },
    {
      id: 'cke-2023-maj-09', skill: 'Wierzchołki ostrosłupa i graniastosłupa', number: 9, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Pewien ostrosłup ma $16$ wierzchołków.'],
      instruction: 'Ile wierzchołków ma graniastosłup o takiej samej podstawie, jaką ma ten ostrosłup? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$17$' }, { label: 'B', text: '$30$' }, { label: 'C', text: '$32$' }, { label: 'D', text: '$45$' }],
      answer: 'B',
      explanation: [
        'Ostrosłup ma wierzchołki podstawy i jeden wierzchołek na górze. Podstawa ma więc $16 - 1 = 15$ wierzchołków.',
        'Graniastosłup ma dwie takie podstawy: $2 \\cdot 15 = 30$ wierzchołków.',
      ],
    },
    {
      id: 'cke-2023-maj-10', skill: 'Skala i zamiana jednostek', number: 10, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Na planie miasta odległość w linii prostej od punktu oznaczającego przystanek autobusowy Dworzec do punktu oznaczającego przystanek autobusowy Galeria jest równa $8$ cm. Plan miasta został wykonany w skali $1 : 4\\,000$.'],
      figure: { src: MAP_10, alt: 'Schemat planu miasta z rzeką. Przystanki Galeria i Dworzec połączone czerwonym odcinkiem długości 8 cm.', width: 320 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Odległość w linii prostej w terenie między tymi przystankami jest równa',
      options: [{ label: 'A', text: '$320$ m' }, { label: 'B', text: '$500$ m' }, { label: 'C', text: '$3\\,200$ m' }, { label: 'D', text: '$5\\,000$ m' }],
      answer: 'A',
      explanation: [
        '$8$ cm na planie to $8 \\cdot 4000 = 32\\,000$ cm w terenie.',
        '$32\\,000$ cm $= 320$ m (w metrze jest $100$ cm).',
      ],
    },
    {
      id: 'cke-2023-maj-11', skill: 'Prawdopodobieństwo i porównywanie ułamków', number: 11, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Z urny, w której jest wyłącznie $18$ kul białych i $12$ kul czarnych, losujemy $1$ kulę.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Prawdopodobieństwo wylosowania kuli białej jest równe $\\frac{3}{5}$.', answer: 'P' },
        { text: 'Prawdopodobieństwo wylosowania kuli czarnej jest mniejsze od $\\frac{1}{3}$.', answer: 'F' },
      ],
      explanation: [
        'Wszystkich kul jest $30$. Białe: $\\frac{18}{30} = \\frac{3}{5}$.',
        'Czarne: $\\frac{12}{30} = \\frac{2}{5}$. Porównanie: $\\frac{2}{5} = \\frac{6}{15}$, a $\\frac{1}{3} = \\frac{5}{15}$, więc $\\frac{2}{5}$ jest większe.',
      ],
    },
    {
      id: 'cke-2023-maj-12', skill: 'Pitagoras w prostokącie', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W prostokącie $ABCD$ punkty $E$ i $F$ są środkami boków $BC$ i $CD$ (zobacz rysunek). Długość odcinka $EC$ jest równa $6$ cm, a długość odcinka $EF$ jest równa $10$ cm.'],
      figure: { src: RECT_12, alt: 'Prostokąt ABCD. E jest środkiem boku BC, F środkiem boku CD. Odcinek EF.', width: 190 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód prostokąta $ABCD$ jest równy',
      options: [{ label: 'A', text: '$64$ cm' }, { label: 'B', text: '$56$ cm' }, { label: 'C', text: '$40$ cm' }, { label: 'D', text: '$28$ cm' }],
      answer: 'B',
      explanation: [
        'Trójkąt $ECF$ jest prostokątny. $|FC|^2 = 10^2 - 6^2 = 64$, więc $|FC| = 8$ cm.',
        '$E$ i $F$ to środki boków: $|BC| = 12$ cm, $|CD| = 16$ cm.',
        'Obwód: $2 \\cdot (12 + 16) = 56$ cm.',
      ],
    },
    {
      id: 'cke-2023-maj-13', skill: 'Proste równoległe i prostopadłe, regularność', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie', 'liczby'], tagi: ['uzasadnienie'],
      intro: [
        'Agata na dużej kartce w kratkę narysowała figurę złożoną z $40$ połączonych odcinków, które kolejno ponumerowała liczbami naturalnymi od $1$ do $40$.',
        'Na rysunku przedstawiono fragment tej figury, złożony z ośmiu początkowych odcinków. Kolejne odcinki tej figury Agata narysowała według tej samej reguły, którą zastosowała do narysowania odcinków $1$–$8$.',
        'Uwaga: wszystkie komórki kratki są takimi samymi kwadratami.',
      ],
      figure: { src: ZIGZAG_13, alt: 'Łamana na kratce: odcinek 1 ukośnie w górę, 2 poziomo, 3 ukośnie w dół, 4 poziomo, 5 ukośnie w górę, 6 poziomo, 7 ukośnie w dół, 8 poziomo. Ukośne odcinki biegną po przekątnych kratek.', width: 300 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Proste zawierające odcinki o numerach $1$ oraz $7$ są wzajemnie prostopadłe.', answer: 'P' },
        { text: 'Proste zawierające odcinki o numerach $5$ oraz $33$ są wzajemnie równoległe.', answer: 'P' },
      ],
      explanation: [
        'Ukośne odcinki biegną po przekątnych kratek, czyli pod kątem $45°$. Odcinek $1$ idzie w górę, odcinek $7$ w dół, więc tworzą kąt $90°$.',
        'Wzór powtarza się co $4$ odcinki: $1, 5, 9, \\ldots$ idą ukośnie w górę. $33 = 1 + 4 \\cdot 8$, więc odcinek $33$ jest ułożony jak $1$ i $5$.',
      ],
    },
    {
      id: 'cke-2023-maj-14', skill: 'Pole i układanie figur', number: 14, points: 1, kind: 'pair', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['Na rysunku przedstawiono trzy figury: kwadrat $F_1$, kwadrat $F_2$ i prostokąt $F_3$, oraz podano ich wymiary.'],
      figure: { src: FIGS_14, alt: 'Kwadrat F1 o boku 5 cm, kwadrat F2 o boku 3 cm i prostokąt F3 o wymiarach 5 cm na 3 cm.', width: 320 },
      instruction: 'Czy z figur $F_1$, $F_2$, $F_3$ można ułożyć, bez rozcinania tych figur, kwadrat $K$ o polu $49$ cm$^2$? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'B' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'suma obwodów figur $F_2$ i $F_3$ jest równa obwodowi kwadratu $K$.' }, { label: '2', text: 'suma pól figur $F_1$, $F_2$ i $F_3$ jest równa $49$ cm$^2$.' }, { label: '3', text: 'suma długości dowolnych boków figur $F_1$, $F_2$, $F_3$ nie jest równa $7$ cm.' }], answer: '3' },
      ],
      explanation: [
        'Pola się zgadzają: $25 + 9 + 15 = 49$. Ale to nie wystarczy.',
        'Kwadrat $K$ ma bok $7$ cm. Każdy jego bok musiałby się składać z boków figur. Boki mają po $5$ cm albo $3$ cm, a z piątek i trójek nie da się złożyć $7$.',
        'Dlatego nie, z uzasadnieniem 3.',
      ],
    },
    {
      id: 'cke-2023-maj-15', skill: 'Kąty w trójkątach równoramiennych', number: 15, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W czworokącie $ABCD$ boki $AB$, $CD$ i $DA$ mają równe długości, a kąt $BCD$ ma miarę $131°$. Przekątna $AC$ dzieli ten czworokąt na trójkąt równoboczny i na trójkąt równoramienny (zobacz rysunek).'],
      figure: { src: QUAD_15, alt: 'Czworokąt ABCD z przekątną AC. Kąt BCD ma 131°.', width: 240 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Kąt $ABC$ ma miarę $60°$.', answer: 'F' },
        { text: 'Kąt $DAB$ ma miarę $98°$.', answer: 'P' },
      ],
      explanation: [
        'Trójkąt $ACD$ jest równoboczny ($|AD| = |DC| = |AC|$), więc ma kąty po $60°$. Wtedy $|AB| = |AC|$, czyli $ABC$ jest równoramienny.',
        '$|\\angle ACB| = 131° - 60° = 71°$. W trójkącie równoramiennym $ABC$ kąty przy $B$ i $C$ są równe: $|\\angle ABC| = 71°$.',
        '$|\\angle BAC| = 180° - 71° - 71° = 38°$, więc $|\\angle DAB| = 60° + 38° = 98°$.',
      ],
    },
    {
      id: 'cke-2023-maj-16', skill: 'Układanie równania z treści zadania', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Cena biletu do teatru jest o $64$ zł większa od ceny biletu do kina. Za $4$ bilety do teatru i $5$ biletów do kina zapłacono łącznie $400$ zł.'],
      instruction: 'Oblicz cenę jednego biletu do teatru. Zapisz obliczenia.',
      hint: 'Oznacz cenę biletu do kina przez $x$. Bilet do teatru kosztuje wtedy $x + 64$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 80 zł. LUB próby i błędy z uwzględnieniem 80 zł, prawidłowe obliczenia i wynik.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą, np. 4x + 5(x − 64) = 400 albo 4(x + 64) + 5x = 400. LUB dwa równania, np. 4t + 5k = 400 oraz t = k + 64. LUB poprawne wyrażenie, np. (400 + 5 · 64) : 9 albo (400 − 4 · 64) : 9. LUB próby i błędy dla co najmniej dwóch cen bez 80 zł. LUB zapisanie kosztów 80 zł (kino) i 320 zł (teatr) przy cenach 16 zł i 80 zł.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – cena biletu do kina, $x + 64$ – do teatru.',
          '$4(x + 64) + 5x = 400$, czyli $9x + 256 = 400$, $9x = 144$, $x = 16$.',
          'Bilet do teatru: $16 + 64 = 80$ zł.',
          'Sprawdzenie: $4 \\cdot 80 + 5 \\cdot 16 = 320 + 80 = 400$.',
        ] },
      ],
      finalAnswer: '80 zł',
      explanation: [],
    },
    {
      id: 'cke-2023-maj-17', skill: 'Prędkość, droga i czas', number: 17, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Pociąg przebył ze stałą prędkością drogę $700$ metrów w czasie $50$ sekund. Przy zachowaniu tej samej, stałej prędkości ten sam pociąg drogę równą jego długości przebył w czasie $15$ sekund.'],
      instruction: 'Oblicz długość tego pociągu. Zapisz obliczenia.',
      hint: 'Policz, ile metrów pociąg pokonuje w jednej sekundzie.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką (np. 210 m).' },
        { points: 1, description: 'Poprawny sposób obliczenia prędkości (v = 700 m : 50 s) oraz drogi w 15 s (s = 700 m / 50 s · 15 s). LUB poprawna proporcja, np. x / 15 = 700 / 50.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: błąd w zamianie jednostek lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Przez prędkość', steps: [
          'Prędkość: $700 : 50 = 14$ m/s.',
          'W $15$ s: $14 \\cdot 15 = 210$ m. Tyle ma pociąg.',
        ] },
        { label: 'Proporcja', steps: [
          '$\\frac{x}{15} = \\frac{700}{50}$, więc $x = 15 \\cdot 14 = 210$ m.',
        ] },
      ],
      finalAnswer: '210 m',
      explanation: [],
    },
    {
      id: 'cke-2023-maj-18', skill: 'Pole czworokąta przez trójkąty', number: 18, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['W czworokącie $ABCD$ o polu $48$ cm$^2$ przekątna $AC$ ma długość $8$ cm i dzieli ten czworokąt na dwa trójkąty: $ABC$ i $ACD$ (zobacz rysunek). Wysokość trójkąta $ACD$ poprowadzona z wierzchołka $D$ do prostej $AC$ jest równa $2$ cm.'],
      figure: { src: QUAD_18, alt: 'Czworokąt ABCD z przekątną AC dzielącą go na trójkąty ABC i ACD.', width: 250 },
      instruction: 'Oblicz wysokość trójkąta $ABC$ poprowadzoną z wierzchołka $B$ do prostej $AC$. Zapisz obliczenia.',
      hint: 'Oba trójkąty mają wspólną podstawę $AC$. Policz pole trójkąta $ACD$ i odejmij je od pola całego czworokąta.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 10 cm.' },
        { points: 2, description: 'Pole czworokąta jako suma pól trójkątów ze wzorami na oba pola, np. 48 = ½ · 8 · 2 + ½ · 8 · h. LUB pole ABC jako różnica 48 − ½ · 8 · 2 oraz wzór ½ · 8 · h. LUB 48 = ½ · |AC| · x, gdzie x to suma wysokości, oraz h = x − 2.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola trójkąta ACD (½ · 2 · 8). LUB wzór na pole ABC z podstawą 8 (½ · 8 · h). LUB pole czworokąta jako ½ · |AC| · (suma wysokości z B i D).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwagi: założenie, że przekątne są prostopadłe, doprowadzone do końca bez błędów: 2 punkty. Nie akceptuje się pomiaru linijką. Jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Różnica pól', steps: [
          'Pole trójkąta $ACD$: $\\frac{1}{2} \\cdot 8 \\cdot 2 = 8$ cm$^2$.',
          'Pole trójkąta $ABC$: $48 - 8 = 40$ cm$^2$.',
          '$\\frac{1}{2} \\cdot 8 \\cdot h = 40$, czyli $4h = 40$ i $h = 10$ cm.',
        ] },
      ],
      finalAnswer: '10 cm',
      explanation: [],
    },
    {
      id: 'cke-2023-maj-19', skill: 'Wymiary z rysunku i objętość prostopadłościanu', number: 19, points: 3, kind: 'open', dzialy: ['bryly', 'wyrazenia-rownania'],
      intro: ['Z pięciu prostopadłościennych klocków o jednakowych wymiarach ułożono figurę. Kształt i wybrane wymiary tej figury przedstawiono na rysunku.'],
      figure: { src: FRAME_19, alt: 'Widok z góry na prostokątną ramę z pięciu jednakowych podłużnych klocków. Prawa krawędź figury ma 23 cm, lewa 20,5 cm. Wysokość figury to 5 cm.', width: 300 },
      instruction: 'Oblicz objętość jednego klocka. Zapisz obliczenia.',
      hint: 'Porównaj obie krawędzie: dłuższa ma o jedną szerokość klocka więcej. Druga krawędź to długość klocka plus jego szerokość.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 225 cm³.' },
        { points: 2, description: 'Sposób obliczenia dwóch krawędzi klocka oraz objętości, np. x + 20,5 = 23, y = 20,5 − x, V = 5 · x · y. LUB krawędzie 2,5 cm i 18 cm ustalone bez obliczeń i poprawny wzór z podstawieniem, np. V = 5 · 2,5 · 18.' },
        { points: 1, description: 'Sposób obliczenia najkrótszej krawędzi (23 − 20,5). LUB dwie zależności, np. x + y = 20,5 oraz 2x + y = 23. LUB krawędzie 2,5 cm i 18 cm ustalone bez obliczeń. LUB równanie, np. 20,5 + x = 23. LUB wzór na objętość z zależnością, np. V = 5 · x · (20,5 − x).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwagi: dwie złe długości bez obliczeń: 0 punktów. Pomiar linijką nie jest akceptowany. Brak lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Szerokość i długość klocka', steps: [
          'Krawędź $23$ cm to długość klocka i dwie szerokości, krawędź $20{,}5$ cm to długość i jedna szerokość. Szerokość: $x = 23 - 20{,}5 = 2{,}5$ cm.',
          'Długość: $y = 20{,}5 - 2{,}5 = 18$ cm. Wysokość klocka: $5$ cm.',
          '$V = 5 \\cdot 2{,}5 \\cdot 18 = 225$ cm$^3$.',
        ] },
      ],
      finalAnswer: '225 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
