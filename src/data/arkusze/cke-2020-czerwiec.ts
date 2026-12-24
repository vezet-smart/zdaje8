// Egzamin ósmoklasisty z matematyki, czerwiec 2020 (CKE, termin główny, OMAP-100-2004).
// Na arkuszu wydrukowano pierwotną datę 22 kwietnia 2020 r.; egzamin odbył się 17 czerwca 2020 r.
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE (wersja X).
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, SOFT, txt, seg, poly, rightAngle, grid, numberLine } from '../rysunki.js';

type P = [number, number];

// Zad. 4: oś liczbowa, RW podzielony na 5 równych części.
const OS_4 = numberLine({ from: 0, to: 5, unit: 48, ticks: [[2, '287'], [5, '311']], points: [[0, 'R'], [2, 'S'], [3, 'T'], [5, 'W']], allTicks: true });

// Zad. 5: pociąg wjeżdża do tunelu (1) i wyjeżdża z niego (2).
const POCIAG_5 = (() => {
  const train = (x: number, y: number) => { let s = ''; for (let i = 0; i < 3; i++) s += `<rect x="${x + i * 62}" y="${y}" width="60" height="14" rx="3" fill="#d8d2c8" stroke="${INK}"/>`; return s; };
  let g = '';
  // rysunek 1: czoło pociągu na wjeździe (tunel po lewej)
  g += `<path d="M 20 70 L 20 22 Q 40 6 60 22 L 60 70 Z" fill="#4a4743"/>` + seg([10, 70], [270, 70]) + train(60, 56);
  g += seg([60, 82], [246, 82], 'stroke-width="1"') + seg([60, 78], [60, 86], 'stroke-width="1"') + seg([246, 78], [246, 86], 'stroke-width="1"') + txt(153, 96, 'l', 'font-style="italic" text-anchor="middle" font-size="13"') + txt(150, 114, 'Rysunek 1.', 'text-anchor="middle" font-size="12"');
  // rysunek 2: koniec pociągu na wyjeździe (tunel po prawej)
  const y2 = 150;
  g += `<path d="M 230 ${y2 + 48} L 230 ${y2} Q 250 ${y2 - 16} 270 ${y2} L 270 ${y2 + 48} Z" fill="#4a4743"/>` + seg([10, y2 + 48], [280, y2 + 48]) + train(44, y2 + 34);
  g += txt(150, y2 + 70, 'Rysunek 2.', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 230" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 8: poziomy diagram słupkowy wyników skoku wzwyż (oś od 196 cm).
const SKOK_8 = (() => {
  const wyn = [200, 205, 202, 206, 208, 198, 202];
  const left = 60, top = 10, u = 24, bh = 14, rowH = 22, X = (v: number) => left + (v - 196) * u;
  let g = '';
  for (let v = 196; v <= 209; v++) g += `<line x1="${X(v)}" y1="${top}" x2="${X(v)}" y2="${top + 7 * rowH + 6}" stroke="#d9d4cc"/>` + txt(X(v), top + 7 * rowH + 22, String(v), 'text-anchor="middle" font-size="10"');
  wyn.forEach((v, i) => {
    const y = top + (6 - i) * rowH + 6;
    g += `<rect x="${X(196)}" y="${y}" width="${X(v) - X(196)}" height="${bh}" fill="#8f8a82"/>` + txt(left - 8, y + 11, String(i + 1), 'text-anchor="end" font-size="11"');
  });
  g += seg([X(196), top], [X(196), top + 7 * rowH + 6], 'stroke-width="1.2"') + seg([X(196), top + 7 * rowH + 6], [X(209), top + 7 * rowH + 6], 'stroke-width="1.2"');
  g += txt(X(202.5), top + 7 * rowH + 40, 'wysokość skoku w cm', 'text-anchor="middle" font-size="11"');
  g += `<text x="16" y="${top + 3.5 * rowH}" font-size="11" fill="${INK}" text-anchor="middle" transform="rotate(-90 16 ${top + 3.5 * rowH})">numer zawodnika</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${X(209) + 20} ${top + 7 * rowH + 50}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 9: siatka sześcianu z naklejkami i cztery kostki A–D.
const KOSTKI_9 = (() => {
  const shape = (k: string) => {
    const f = k.startsWith('f') ? '#6f6a63' : 'none';
    const t = k.slice(1);
    if (t === 'kolo') return `<circle cx="50" cy="50" r="30" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
    if (t === 'kw') return `<rect x="22" y="22" width="56" height="56" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
    if (t === 'tr') return `<polygon points="50,15 85,82 15,82" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
    if (t === 'trp') return `<polygon points="20,15 85,50 20,85" fill="${f}" stroke="${INK}" stroke-width="3"/>`;
    return '';
  };
  let g = '';
  // siatka: rząd 4 kwadratów + kwadrat nad i pod czwartym
  const u = 40, nx = 70, ny = 10;
  const cell = (c: number, r: number, k: string) => `<g transform="translate(${nx + c * u} ${ny + r * u}) scale(${u / 100})"><rect width="100" height="100" fill="#fff" stroke="${INK}" stroke-width="3"/>${shape(k)}</g>`;
  g += cell(3, 0, 'okolo') + cell(0, 1, 'ftr') + cell(1, 1, 'fkolo') + cell(2, 1, 'fkw') + cell(3, 1, 'otr') + cell(3, 2, 'okw');
  // kostki
  const cube = (cx: number, y0: number, lit: string, top: string, left: string, right: string) => {
    const w = 34, h = 16, s = 46;
    const M = (o: P, e: P, f: P, k: string) => `<g transform="matrix(${e[0] / 100} ${e[1] / 100} ${f[0] / 100} ${f[1] / 100} ${o[0]} ${o[1]})"><polygon points="0,0 100,0 100,100 0,100" fill="#fff" stroke="${INK}" stroke-width="3"/>${shape(k)}</g>`;
    let c = M([cx - w, y0 + h], [w, -h], [w, h], top) + M([cx - w, y0 + h], [w, h], [0, s], left) + M([cx, y0 + 2 * h], [w, -h], [0, s], right);
    c += txt(cx, y0 + 2 * h + s + 22, `${lit}.`, 'text-anchor="middle" font-weight="700" font-size="14"');
    return c;
  };
  const y0 = 150;
  g += cube(50, y0, 'A', 'okolo', 'otr', 'okw') + cube(140, y0, 'B', 'fkw', 'fkolo', 'otrp') + cube(230, y0, 'C', 'fkolo', 'ftr', 'okw') + cube(320, y0, 'D', 'okw', 'okolo', 'fkw');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 ${y0 + 110}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: cztery łamane-spirale na kratce (odcinki 1, 1, 2, 2, …, n, n, n).
const LAMANE_12 = (() => {
  const u = 16, cols = 26, rows = 12, x0 = 6, y0 = 6;
  let g = grid(x0, y0, cols, rows, u);
  const spiral = (sx: number, sy: number, n: number) => {
    const L: number[] = [];
    for (let i = 1; i <= n; i++) L.push(i, i);
    L.push(n);
    const dirs: P[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let x = sx, y = sy, d = '';
    d += `M ${x0 + x * u} ${y0 + y * u}`;
    L.forEach((len, i) => { x += dirs[i % 4][0] * len; y += dirs[i % 4][1] * len; d += ` L ${x0 + x * u} ${y0 + y * u}`; });
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
  };
  g += spiral(3, 6, 1) + spiral(7, 6, 2) + spiral(13, 6, 3) + spiral(21, 6, 4);
  g += txt(x0 + 3.5 * u, y0 + 11 * u, 'I', 'font-weight="700" font-size="12" text-anchor="middle"') + txt(x0 + 7.5 * u, y0 + 11 * u, 'II', 'font-weight="700" font-size="12" text-anchor="middle"') + txt(x0 + 13.5 * u, y0 + 11 * u, 'III', 'font-weight="700" font-size="12" text-anchor="middle"') + txt(x0 + 21.5 * u, y0 + 11 * u, 'IV', 'font-weight="700" font-size="12" text-anchor="middle"');
  g += seg([x0 + u, y0 + 2 * u], [x0 + 2 * u, y0 + 2 * u], 'stroke-width="2.6"') + txt(x0 + 1.5 * u, y0 + 2 * u - 4, '1', 'font-weight="700" font-size="11" text-anchor="middle"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * x0 + cols * u} ${2 * y0 + rows * u}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: trójkąt KLM z wysokością KN opuszczoną na bok LM.
const TROJKAT_15 = (() => {
  const K: P = [30, 150], L: P = [210, 150], M: P = [150, 20];
  const vx = L[0] - M[0], vy = L[1] - M[1], t = ((K[0] - M[0]) * vx + (K[1] - M[1]) * vy) / (vx * vx + vy * vy);
  const N: P = [M[0] + t * vx, M[1] + t * vy];
  let g = poly([K, L, M], SOFT) + seg(K, N) + rightAngle(N, K, M, 9);
  g += txt(K[0] - 14, K[1] + 16, 'K', 'font-style="italic"') + txt(L[0] + 2, L[1] + 16, 'L', 'font-style="italic"') + txt(M[0] - 5, M[1] - 6, 'M', 'font-style="italic"') + txt(N[0] + 8, N[1] + 4, 'N', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 172" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: przedział ośmioosobowy, okno po prawej, pociąg jedzie „w górę”.
// Ciemny pasek przy fotelu to oparcie: górny rząd siedzi tyłem do kierunku jazdy, dolny przodem.
const OPARCIE = (x: number, y: number) => `<rect x="${x}" y="${y}" width="44" height="7" rx="3" fill="${INK}"/>`;
const PRZEDZIAL_17 = (() => {
  let g = `<rect x="60" y="20" width="230" height="110" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`;
  g += `<rect x="52" y="62" width="16" height="26" fill="#fff" stroke="none"/>` + seg([52, 62], [68, 62], 'stroke-width="2.4"') + seg([52, 88], [68, 88], 'stroke-width="2.4"') + txt(44, 80, 'drzwi', 'text-anchor="end" font-size="12"');
  g += seg([290, 55], [290, 95], 'stroke-width="5"') + txt(298, 80, 'okno', 'font-size="12"');
  const gora = ['41', '43', '47', '45'], dol = ['42', '48', '44', '46'];
  gora.forEach((n, i) => { g += `<rect x="${78 + i * 52}" y="32" width="40" height="26" fill="${SOFT}" stroke="${INK}"/>` + OPARCIE(76 + i * 52, 26) + txt(98 + i * 52, 50, n, 'text-anchor="middle" font-weight="700" font-size="12"'); });
  dol.forEach((n, i) => { g += `<rect x="${78 + i * 52}" y="92" width="40" height="26" fill="${SOFT}" stroke="${INK}"/>` + OPARCIE(76 + i * 52, 117) + txt(98 + i * 52, 110, n, 'text-anchor="middle" font-weight="700" font-size="12"'); });
  g += seg([380, 120], [380, 40], 'stroke-width="2.4"') + `<polygon points="380,30 374,44 386,44" fill="${INK}"/>` + txt(380, 140, 'kierunek jazdy pociągu', 'text-anchor="middle" font-size="11"');
  g += OPARCIE(78, 141) + txt(128, 148, '– oparcie fotela', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 156" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 21: siatka ostrosłupa o podstawie kwadratu 5 cm, wierzchołek nad wierzchołkiem podstawy (H = 12).
const SIATKA_21 = (() => {
  const k = 9, A: P = [150, 150], B: P = [150 + 5 * k, 150], C: P = [150 + 5 * k, 150 + 5 * k], D: P = [150, 150 + 5 * k];
  let g = `<rect x="${A[0]}" y="${A[1]}" width="${5 * k}" height="${5 * k}" fill="${GREEN}" stroke="${INK}" stroke-width="1.8"/>`;
  g += poly([A, B, [A[0], A[1] - 12 * k]], SOFT) + poly([A, D, [A[0] - 12 * k, A[1]]], SOFT);
  g += poly([B, C, [B[0] + 13 * k, B[1]]], SOFT) + poly([D, C, [D[0], D[1] + 13 * k]], SOFT);
  g += rightAngle(A, B, [A[0], A[1] - 10], 8) + rightAngle(B, C, [B[0] + 10, B[1]], 8);
  g += txt(A[0] - 6, A[1] - 6 * k, 'H', 'text-anchor="end" font-style="italic" font-size="13"') + txt(B[0] + 6.5 * k, B[1] - 6, '13 cm', 'text-anchor="middle" font-size="12"') + txt(A[0] + 2.5 * k, A[1] + 3 * k, '5 cm', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 30 300 300" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2020-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2020',
  date: '2020-06-17',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2020-czerwiec-01', skill: 'Procent i ułamek całej trasy z tabeli', number: 1, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: ['Rowerzysta uczestniczył w rajdzie rowerowym. Całą trasę rajdu pokonał w ciągu czterech dni. W tabeli poniżej przedstawiono długości kolejnych etapów trasy, które przebył każdego dnia.'],
      table: { head: ['Dzień', 'Długość etapu trasy (w km)'], rows: [['poniedziałek', '$26$'], ['wtorek', '$27$'], ['środa', '$21$'], ['czwartek', '$31$']] },
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W poniedziałek i wtorek rowerzysta przejechał łącznie ___ długości całej trasy rajdu.', options: [{ label: 'A', text: 'więcej niż $50\\%$' }, { label: 'B', text: 'mniej niż $50\\%$' }], answer: 'A' },
        { text: 'W środę rowerzysta przejechał ___ długości całej trasy rajdu.', options: [{ label: 'C', text: '$\\frac{1}{4}$' }, { label: 'D', text: '$\\frac{1}{5}$' }], answer: 'D' },
      ],
      explanation: [
        'Cała trasa: $26 + 27 + 21 + 31 = 105$ km. Połowa to $52{,}5$ km.',
        'Poniedziałek i wtorek: $53$ km, czyli więcej niż połowa. Środa: $\\frac{21}{105} = \\frac{1}{5}$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-02', skill: 'Kolejność działań na ułamkach', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $\\frac{5}{7} - \\frac{2}{7} \\cdot \\left(-\\frac{3}{2}\\right)$ jest równa',
      options: [{ label: 'A', text: '$-\\frac{15}{14}$' }, { label: 'B', text: '$-\\frac{9}{14}$' }, { label: 'C', text: '$\\frac{2}{7}$' }, { label: 'D', text: '$\\frac{8}{7}$' }],
      answer: 'D',
      explanation: [
        'Najpierw mnożenie: $\\frac{2}{7} \\cdot \\left(-\\frac{3}{2}\\right) = -\\frac{3}{7}$.',
        'Potem: $\\frac{5}{7} - \\left(-\\frac{3}{7}\\right) = \\frac{8}{7}$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-03', skill: 'Podział w stosunku', number: 3, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Trzej właściciele firmy – Adam, Janusz i Oskar – kupili samochód dostawczy za kwotę $154\\,000$ zł. Kwoty wpłacone przez Adama, Janusza i Oskara są – odpowiednio – w stosunku $2 : 3 : 6$.'],
      instruction: 'Jaką kwotę wpłacił Janusz? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$14\\,000$ zł' }, { label: 'B', text: '$28\\,000$ zł' }, { label: 'C', text: '$42\\,000$ zł' }, { label: 'D', text: '$84\\,000$ zł' }],
      answer: 'C',
      explanation: [
        'Części: $2 + 3 + 6 = 11$. Jedna część: $154\\,000 : 11 = 14\\,000$ zł.',
        'Janusz wpłacił $3$ części: $42\\,000$ zł.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-04', skill: 'Oś liczbowa: długość podziałki', number: 4, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: ['Na przedstawionym poniżej fragmencie osi liczbowej oznaczono cztery punkty: $R$, $S$, $T$, $W$. Współrzędne punktów $S$ i $W$ są równe $287$ i $311$. Odcinek $RW$ jest podzielony na pięć równych części.'],
      figure: { src: OS_4, alt: 'Oś liczbowa z sześcioma kreskami w równych odstępach. Kolejno: R, kreska, S (287), T, kreska, W (311).', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Współrzędne punktów $R$ i $T$ różnią się o $24$.', answer: 'P' },
        { text: 'Współrzędna punktu $R$ jest równa $271$.', answer: 'P' },
      ],
      explanation: [
        'Od $S$ do $W$ są $3$ części: $311 - 287 = 24$, więc jedna część to $8$.',
        '$R$ leży $2$ części przed $S$: $287 - 16 = 271$. $T = 287 + 8 = 295$, a $295 - 271 = 24$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-05', skill: 'Droga, prędkość i czas: pociąg w tunelu', number: 5, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Pociąg o długości $l = 150$ m przejechał przez tunel o długości $d = 350$ m ze stałą prędkością $v = 20 \\frac{\\text{m}}{\\text{s}}$.'],
      figure: { src: POCIAG_5, alt: 'Rysunek 1: czoło pociągu na wjeździe do tunelu. Rysunek 2: koniec ostatniego wagonu na wyjeździe z tunelu.', width: 300 },
      instruction: 'Ile czasu upłynęło od momentu wjazdu czoła pociągu do tunelu (rysunek 1.) do momentu wyjazdu z tunelu końca ostatniego wagonu (rysunek 2.)? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$7{,}5$ s' }, { label: 'B', text: '$17{,}5$ s' }, { label: 'C', text: '$25$ s' }, { label: 'D', text: '$36$ s' }],
      answer: 'C',
      explanation: [
        'Czoło pociągu musi przejechać cały tunel ($350$ m) i jeszcze długość pociągu ($150$ m), żeby koniec wyjechał: $500$ m.',
        'Czas: $500 : 20 = 25$ s.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-06', skill: 'Działania na pierwiastkach', number: 6, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $\\sqrt{3}\\left(\\sqrt{27} - \\sqrt{12}\\right)$ jest równa',
      options: [{ label: 'A', text: '$\\sqrt{3}$' }, { label: 'B', text: '$3$' }, { label: 'C', text: '$\\sqrt{45}$' }, { label: 'D', text: '$\\sqrt{69}$' }],
      answer: 'B',
      explanation: [
        '$\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{12} = 2\\sqrt{3}$, więc w nawiasie jest $\\sqrt{3}$.',
        '$\\sqrt{3} \\cdot \\sqrt{3} = 3$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-07', skill: 'Działania na potęgach', number: 7, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Która z podanych niżej liczb nie jest równa $3^{15}$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$3 \\cdot 3^{14}$' }, { label: 'B', text: '$3^9 \\cdot 3^6$' }, { label: 'C', text: '$3^{17} : 9$' }, { label: 'D', text: '$(3^5)^3$' }, { label: 'E', text: '$9^{15} : 3$' }],
      answer: 'E',
      explanation: [
        'A, B, C, D dają $3^{15}$: $3^{1+14}$, $3^{9+6}$, $3^{17-2}$, $3^{5 \\cdot 3}$.',
        'E: $9^{15} = 3^{30}$, a $3^{30} : 3 = 3^{29}$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-08', skill: 'Średnia z diagramu słupkowego', number: 8, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: ['Na diagramie przedstawiono wyniki (w centymetrach) uzyskane przez zawodników uczestniczących w finale konkursu skoku wzwyż.'],
      figure: { src: SKOK_8, alt: 'Poziomy diagram słupkowy, oś od 196 do 209 cm. Zawodnicy 1–7: 200, 205, 202, 206, 208, 198, 202 cm.', width: 420 },
      instruction: 'Ilu zawodników uzyskało wynik wyższy od średniej arytmetycznej wyników wszystkich uczestników finału tego konkursu? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$2$' }, { label: 'B', text: '$3$' }, { label: 'C', text: '$4$' }, { label: 'D', text: '$5$' }],
      answer: 'B',
      explanation: [
        'Wyniki: $200, 205, 202, 206, 208, 198, 202$. Suma: $1421$, średnia: $1421 : 7 = 203$ cm.',
        'Więcej niż $203$ cm mają zawodnicy z wynikami $205$, $206$ i $208$, czyli $3$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-09', skill: 'Siatka sześcianu: ściany przeciwległe', number: 9, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Na kartonowej siatce sześcianu Mariusz nakleił $6$ figur tak, jak pokazano na rysunku. Następnie z tej siatki skleił kostkę.'],
      figure: { src: KOSTKI_9, alt: 'Siatka: w rzędzie zamalowany trójkąt, zamalowane koło, zamalowany kwadrat, pusty trójkąt; nad pustym trójkątem puste koło, pod nim pusty kwadrat. Kostki: A – góra puste koło, ściany puste: trójkąt i kwadrat. B – góra zamalowany kwadrat, ściany: zamalowane koło i pusty trójkąt. C – góra zamalowane koło, ściany: zamalowany trójkąt i pusty kwadrat. D – góra pusty kwadrat, ściany: puste koło i zamalowany kwadrat.', width: 380 },
      instruction: 'Który rysunek przedstawia kostkę sklejoną przez Mariusza? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Kostka A.' }, { label: 'B', text: 'Kostka B.' }, { label: 'C', text: 'Kostka C.' }, { label: 'D', text: 'Kostka D.' }],
      answer: 'C',
      explanation: [
        'W rzędzie czterech kwadratów ściany przeciwległe są co drugą: zamalowany trójkąt – zamalowany kwadrat, zamalowane koło – pusty trójkąt. Kwadraty nad i pod rzędem też są przeciwległe: puste koło – pusty kwadrat.',
        'Ściany przeciwległe nie mogą być widoczne naraz. A pokazuje puste koło i pusty kwadrat, B – zamalowane koło i pusty trójkąt, D – puste koło i pusty kwadrat. Zostaje C.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-10', skill: 'Przekształcanie wzoru', number: 10, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Dany jest wzór opisujący pole trapezu: $P = \\frac{(x + y) \\cdot h}{2}$, gdzie $x$ i $y$ oznaczają długości podstaw trapezu, a $h$ oznacza wysokość trapezu.'],
      instruction: 'Którym równaniem opisano $x$ wyznaczone poprawnie z tego wzoru? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$x = \\frac{P}{2} - hy$' }, { label: 'B', text: '$x = \\frac{P}{2h} - y$' }, { label: 'C', text: '$x = 2P - hy$' }, { label: 'D', text: '$x = \\frac{2P}{h} - y$' }],
      answer: 'D',
      explanation: [
        'Mnożymy przez $2$: $2P = (x + y) \\cdot h$. Dzielimy przez $h$: $\\frac{2P}{h} = x + y$.',
        'Odejmujemy $y$: $x = \\frac{2P}{h} - y$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-11', skill: 'Romb o kącie 60°', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Kąt ostry rombu ma miarę $60°$, a bok tego rombu ma długość równą $4$ cm.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Krótsza przekątna dzieli ten romb na dwa trójkąty równoboczne.', answer: 'P' },
        { text: 'Pole tego rombu jest równe $8\\sqrt{3}$ cm$^2$.', answer: 'P' },
      ],
      explanation: [
        'Krótsza przekątna tworzy trójkąt z dwoma bokami po $4$ cm i kątem $60°$ między nimi. Pozostałe kąty też mają $60°$, więc trójkąt jest równoboczny.',
        'Pole trójkąta równobocznego o boku $4$: $\\frac{16\\sqrt{3}}{4} = 4\\sqrt{3}$. Romb to dwa takie trójkąty: $8\\sqrt{3}$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-12', skill: 'Reguła w ciągu figur', number: 12, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'], tagi: ['wykres'],
      intro: ['Na kartce w kratkę Tomek narysował według pewnej reguły cztery łamane (patrz rysunek). Długości tych łamanych zapisał w tabeli. Kolejne łamane – od numeru V – Tomek rysował zgodnie z tą samą regułą.'],
      figure: { src: LAMANE_12, alt: 'Cztery łamane w kształcie spirali na kratce, coraz większe. Bok kratki ma długość 1.', width: 440 },
      table: { head: ['Numer łamanej', 'I', 'II', 'III', 'IV'], rows: [['Długość łamanej', '$3$', '$8$', '$15$', '$24$']] },
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Łamana o długości $48$ ma numer ___.', options: [{ label: 'A', text: 'VI' }, { label: 'B', text: 'VII' }], answer: 'A' },
        { text: 'Łamana o numerze VIII ma długość ___.', options: [{ label: 'C', text: '$63$' }, { label: 'D', text: '$80$' }], answer: 'D' },
      ],
      explanation: [
        'Długości rosną o $5$, $7$, $9$, … Kolejne: V – $35$, VI – $48$, VII – $63$, VIII – $80$.',
        'Wzór: łamana numer $n$ ma długość $n(n + 2)$, np. $6 \\cdot 8 = 48$, $8 \\cdot 10 = 80$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-13', skill: 'Porównanie obniżek: ułamek i procent', number: 13, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W grudniu, w trzech sklepach sportowych: Alfa, Beta i Gamma, sprzedawano łyżwy figurowe w tej samej cenie. Na wiosnę w każdym sklepie ogłoszono obniżkę cen tych łyżew.'],
      table: { head: ['Sklep Alfa', 'Sklep Beta', 'Sklep Gamma'], rows: [['Płacisz tylko $\\frac{2}{3}$ ceny.', 'Obniżka o $30\\%$.', 'Ścinamy ćwierć ceny.']] },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Po obniżce cena łyżew figurowych była',
      options: [{ label: 'A', text: 'najniższa w sklepie Alfa.' }, { label: 'B', text: 'najniższa w sklepie Beta.' }, { label: 'C', text: 'najniższa w sklepie Gamma.' }, { label: 'D', text: 'taka sama w trzech sklepach.' }],
      answer: 'A',
      explanation: [
        'Po obniżce płacimy: Alfa $\\frac{2}{3} \\approx 66{,}7\\%$ ceny, Beta $70\\%$, Gamma $\\frac{3}{4} = 75\\%$.',
        'Najmniej trzeba zapłacić w sklepie Alfa.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-14', skill: 'Wysokość trójkąta równobocznego', number: 14, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Dany jest trójkąt równoboczny $ABC$ o boku długości $10$ cm. W tym trójkącie poprowadzono wysokość $CD$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód trójkąta $ADC$ jest równy',
      options: [{ label: 'A', text: '$10\\sqrt{3}$ cm' }, { label: 'B', text: '$20\\sqrt{3}$ cm' }, { label: 'C', text: '$(5 + 5\\sqrt{3})$ cm' }, { label: 'D', text: '$(15 + 5\\sqrt{3})$ cm' }],
      answer: 'D',
      explanation: [
        'Wysokość dzieli bok na pół: $|AD| = 5$ cm, $|AC| = 10$ cm.',
        '$|CD| = \\sqrt{10^2 - 5^2} = \\sqrt{75} = 5\\sqrt{3}$ cm. Obwód: $5 + 10 + 5\\sqrt{3} = (15 + 5\\sqrt{3})$ cm.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-15', skill: 'Pole trójkąta z wyrażeń algebraicznych', number: 15, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['W trójkącie $KLM$ poprowadzono wysokość $KN$. Długości niektórych odcinków opisano za pomocą wyrażeń algebraicznych: $|KL| = 2y$, $|LM| = 2x$, $|KN| = k + 1$.'],
      figure: { src: TROJKAT_15, alt: 'Trójkąt KLM. Z wierzchołka K poprowadzona wysokość KN prostopadła do boku LM.', width: 240 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole trójkąta $KLM$ opisano wyrażeniem',
      options: [{ label: 'A', text: '$x(k + 1)$' }, { label: 'B', text: '$2x(k + 1)$' }, { label: 'C', text: '$y(k + 1)$' }, { label: 'D', text: '$2y(k + 1)$' }],
      answer: 'A',
      explanation: [
        'Wysokość $KN$ jest opuszczona na bok $LM$, więc liczymy pole z tego boku: $\\frac{|LM| \\cdot |KN|}{2}$.',
        '$\\frac{2x \\cdot (k + 1)}{2} = x(k + 1)$.',
      ],
    },
    {
      id: 'cke-2020-czerwiec-16', skill: 'Uzasadnienie z sumy kątów trójkąta', number: 16, points: 2, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['W trójkącie o kątach wewnętrznych $\\alpha$, $\\beta$, $\\gamma$ miara kąta $\\alpha$ jest równa różnicy miar dwóch pozostałych kątów.'],
      instruction: 'Uzasadnij, że ten trójkąt jest prostokątny.',
      hint: 'Zapisz pierwsze zdanie zadania jako równanie. Jaką drugą równość spełniają kąty każdego trójkąta?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: wykazanie, że jeden z kątów (β albo γ) ma miarę 90°.' },
        { points: 1, description: 'Poprawne równanie z dwiema niewiadomymi, które łączy zależność między kątami z sumą kątów trójkąta. LUB zapisanie α + β + γ = 180° i β = α + γ (albo γ = α + β).' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu. Uzasadnienie tylko na konkretnych miarach kątów: 0 punktów.' },
      ],
      solutions: [
        { label: 'Podstawienie', steps: [
          '$\\alpha = \\beta - \\gamma$ oraz $\\alpha + \\beta + \\gamma = 180°$.',
          '$(\\beta - \\gamma) + \\beta + \\gamma = 180°$, czyli $2\\beta = 180°$.',
          '$\\beta = 90°$, więc trójkąt jest prostokątny. (Gdy $\\alpha = \\gamma - \\beta$, tak samo wychodzi $\\gamma = 90°$.)',
        ] },
      ],
      finalAnswer: '2β = 180°, więc β = 90°',
      explanation: [],
    },
    {
      id: 'cke-2020-czerwiec-17', skill: 'Wypisywanie wszystkich możliwości', number: 17, points: 2, kind: 'open', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Na rysunku przedstawiono układ miejsc w przedziale ośmioosobowym wagonu kolejowego i zaznaczono kierunek jazdy pociągu.', 'Edyta z Agnieszką planują zakup biletów na wspólną podróż. Wszystkie miejsca w przedziale są wolne. Edyta chce siedzieć przy oknie, natomiast Agnieszka chce siedzieć przodem do kierunku jazdy.'],
      figure: { src: PRZEDZIAL_17, alt: 'Przedział: drzwi po lewej, okno po prawej. Górny rząd foteli: 41, 43, 47, 45. Dolny rząd: 42, 48, 44, 46. Oparcia górnych foteli są u góry, a dolnych na dole, więc oba rzędy są zwrócone do siebie. Strzałka kierunku jazdy skierowana w górę.', width: 440 },
      instruction: 'Podaj wszystkie możliwości wyboru miejsc spełniające jednocześnie powyższe warunki. Zapisz rozwiązanie.',
      hint: 'Wypisz osobno miejsca przy oknie i miejsca przodem do kierunku jazdy. Potem łącz je w pary.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: wszystkie możliwości (Edyta, Agnieszka): 45 i 42, 45 i 48, 45 i 44, 45 i 46, 46 i 42, 46 i 48, 46 i 44. Uwaga: CKE uznaje też komplety dla innego przyjętego ustawienia foteli, jeśli są pełne i spójne z tym założeniem.' },
        { points: 1, description: 'Wszystkie możliwości dla Edyty na miejscu 45 (45 i 42, 45 i 48, 45 i 44, 45 i 46). LUB wszystkie dla Edyty na miejscu 46 (46 i 42, 46 i 48, 46 i 44). LUB wszystkie miejsca Edyty (45, 46) i wszystkie miejsca Agnieszki (42, 48, 44, 46). LUB pełna lista plus jedna para niespełniająca warunków.' },
        { points: 0, description: 'Rozwiązanie bez istotnego postępu. Pełna lista plus więcej niż jedna zła para: 0 punktów. Sama liczba możliwości bez numerów miejsc: 0 punktów.' },
      ],
      solutions: [
        { label: 'Lista par (Edyta, Agnieszka)', steps: [
          'Edyta przy oknie: $45$ albo $46$. Agnieszka przodem do kierunku jazdy: $42$, $48$, $44$ albo $46$.',
          'Edyta na $45$: $(45, 42)$, $(45, 48)$, $(45, 44)$, $(45, 46)$.',
          'Edyta na $46$: $(46, 42)$, $(46, 48)$, $(46, 44)$ – miejsce $46$ jest już zajęte.',
          'Razem $7$ możliwości.',
        ] },
      ],
      finalAnswer: '7 możliwości: 45 i 42, 45 i 48, 45 i 44, 45 i 46, 46 i 42, 46 i 48, 46 i 44',
      explanation: [],
    },
    {
      id: 'cke-2020-czerwiec-18', skill: 'Ułamek całości i różnica: równanie', number: 18, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W domu kultury zorganizowano konkurs recytatorski. Dla uczestników kupiono nagrody: książki i e-booki. Książki stanowiły $\\frac{2}{3}$ liczby kupionych nagród. E-booków było o $8$ mniej niż książek.'],
      instruction: 'Ile kupiono książek? Zapisz obliczenia.',
      hint: 'Jaką częścią nagród są e-booki? O jaką część nagród jest ich mniej niż książek?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie liczby książek (16). LUB metodą prób: sprawdzenie warunków dla co najmniej dwóch przypadków, w tym 8 i 16 (albo 24 nagród), z podaniem 16.' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby nagród, książek albo e-booków (np. równanie 2/3 x − 1/3 x = 8). LUB próby dla co najmniej dwóch przypadków bez właściwego. LUB sprawdzenie tylko liczby 16 albo tylko 24 nagród z poprawną odpowiedzią.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba książek, $x - 8$ – liczba e-booków.',
          'Książki to $\\frac{2}{3}$ wszystkich: $x = \\frac{2}{3}(x + x - 8)$.',
          '$3x = 4x - 16$, więc $x = 16$.',
          'Kupiono $16$ książek (i $8$ e-booków, razem $24$ nagrody).',
        ] },
        { label: 'Części', steps: [
          'Książki $\\frac{2}{3}$, e-booki $\\frac{1}{3}$ nagród. Różnica to $\\frac{1}{3}$ nagród, czyli $8$.',
          'Książki to dwie takie części: $16$.',
        ] },
      ],
      finalAnswer: '16 książek',
      explanation: [],
    },
    {
      id: 'cke-2020-czerwiec-19', skill: 'Obliczenia kalendarzowe i praca', number: 19, points: 3, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['W zakładzie krawieckim są szyte poduszki dla zwierząt domowych. Praca w tym zakładzie trwa pięć dni w tygodniu – od poniedziałku do piątku – po $7$ godzin dziennie. W 2020 roku 1 marca wypadł w niedzielę i w tym miesiącu nie było żadnych dni wolnych oprócz sobót i niedziel. W ciągu każdej godziny pracy szyto średnio $3$ poduszki.'],
      instruction: 'Ile poduszek uszyto w tym zakładzie w marcu 2020 roku? Zapisz obliczenia.',
      hint: 'Marzec ma $31$ dni. Zaczyna się w niedzielę, więc policz soboty i niedziele. Potem dni robocze razy $7$ godzin razy $3$ poduszki.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie liczby poduszek uszytych w marcu (462) poprawnym sposobem.' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby godzin pracy w marcu. LUB dni robocze i poduszki na dzień. LUB poduszki na tydzień. LUB poduszki w marcu przy jednej godzinie dziennie. Uwaga: marzec przyjęty jako 30 dni albo błędna liczba dni wolnych (8 lub 10), reszta poprawna i bez błędów: 2 punkty.' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby dni roboczych w marcu. LUB poduszek w ciągu dnia. LUB godzin pracy w tygodniu. LUB czasu na jedną poduszkę.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu. Błędy w zliczaniu dni roboczych traktuje się jako błędy rachunkowe.' },
      ],
      solutions: [
        { label: 'Godziny pracy', steps: [
          'Marzec 2020: $31$ dni, w tym $5$ niedziel (1, 8, 15, 22, 29) i $4$ soboty (7, 14, 21, 28).',
          'Dni robocze: $31 - 9 = 22$. Godziny: $22 \\cdot 7 = 154$.',
          'Poduszki: $154 \\cdot 3 = 462$.',
        ] },
      ],
      finalAnswer: '462 poduszki',
      explanation: [],
    },
    {
      id: 'cke-2020-czerwiec-20', skill: 'Pole, zużycie i zaokrąglenie w górę', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Boisko szkolne ma kształt prostokąta o wymiarach $46$ m i $30$ m. Postanowiono posiać na nim trawę. Do obsiania $40$ m$^2$ powierzchni jest potrzebny jeden kilogram nasion trawy. Nasiona trawy są sprzedawane tylko w $10$-kilogramowych workach, po $163$ zł za jeden worek.'],
      instruction: 'Oblicz koszt zakupu nasion trawy potrzebnych do obsiania tego boiska. Zapisz obliczenia.',
      hint: 'Pole boiska, potem kilogramy nasion, potem worki. Worków nie da się kupić „trochę”, więc zaokrąglasz w górę.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie kosztu nasion (652 zł) poprawnym sposobem.' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby worków (zaokrąglenie w górę). LUB poprawne oszacowanie liczby worków.' },
        { points: 1, description: 'Poprawny sposób obliczenia, ile kilogramów nasion potrzeba (34,5 kg). LUB poprawne oszacowanie, jaką powierzchnię obsieją 3 albo 4 worki. Uwaga: pole boiska policzone, a 4 worki podane bez uzasadnienia i koszt obliczony: 1 punkt.' },
        { points: 0, description: 'Rozwiązanie bez istotnego postępu. Same 4 worki bez uzasadnienia i koszt: 0 punktów. Jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Pole, kilogramy, worki', steps: [
          'Pole boiska: $46 \\cdot 30 = 1380$ m$^2$.',
          'Nasiona: $1380 : 40 = 34{,}5$ kg. Worki: $34{,}5 : 10 = 3{,}45$, czyli trzeba kupić $4$ worki.',
          'Koszt: $4 \\cdot 163 = 652$ zł.',
        ] },
      ],
      finalAnswer: '652 zł',
      explanation: [],
    },
    {
      id: 'cke-2020-czerwiec-21', skill: 'Siatka ostrosłupa: Pitagoras i objętość', number: 21, points: 3, kind: 'open', dzialy: ['bryly', 'figury-plaskie'],
      intro: ['Podstawą ostrosłupa o wysokości $H$ jest kwadrat. Na rysunku przedstawiono siatkę i podano długości niektórych krawędzi tego ostrosłupa.'],
      figure: { src: SIATKA_21, alt: 'Siatka ostrosłupa: kwadrat o boku 5 cm i cztery trójkąty. Górny trójkąt jest prostokątny, z kątem prostym przy lewym górnym wierzchołku kwadratu; jego pionowa przyprostokątna to wysokość H. Prawy trójkąt ma kąt prosty przy prawym górnym wierzchołku kwadratu, jego dłuższa przyprostokątna ma 13 cm.', width: 260 },
      instruction: 'Oblicz objętość tego ostrosłupa. Zapisz obliczenia.',
      hint: 'Wysokość $H$ jest przyprostokątną trójkąta o drugiej przyprostokątnej $5$ cm i przeciwprostokątnej $13$ cm.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie objętości ostrosłupa (100 cm³).' },
        { points: 2, description: 'Poprawny sposób obliczenia objętości ostrosłupa (wysokość wyznaczona poprawnie, wzór V = 1/3 · P · H).' },
        { points: 1, description: 'Poprawny sposób obliczenia wysokości ostrosłupa (H² + 5² = 13²) albo H = 12 cm bez obliczeń. Uwaga: błędny sposób wyznaczenia H, ale dalej poprawnie do końca: 1 punkt.' },
        { points: 0, description: 'Rozwiązanie bez istotnego postępu. Jednostki ocenia się tylko w wyniku końcowym; zła jednostka to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Pitagoras i wzór', steps: [
          'Pole podstawy: $5^2 = 25$ cm$^2$.',
          '$H^2 + 5^2 = 13^2$, czyli $H^2 = 169 - 25 = 144$ i $H = 12$ cm.',
          '$V = \\frac{1}{3} \\cdot 25 \\cdot 12 = 100$ cm$^3$.',
        ] },
      ],
      finalAnswer: '100 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
