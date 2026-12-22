// Próbny egzamin ósmoklasisty z matematyki CKE, 19 grudnia 2018 (arkusz OMAP-100-1812).
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, txt, seg, poly } from '../rysunki.js';

type P = [number, number];
const it = (x: number, y: number, t: string) => txt(x, y, t, 'font-style="italic"');

// Zad. 5: podłoga z kafli (kwadraty 60 cm i prostokąty 60 × 30 cm) bez dywanu i z dywanem.
const FLOOR_5 = (() => {
  const u = 30;
  // [kolumna, wiersz, rodzaj]: 'S' – kwadrat, 'H' – dwa prostokąty poziome, 'V' – dwa prostokąty pionowe
  const cells: [number, number, string][] = [
    [0, 0, 'H'], [1, 0, 'S'], [2, 0, 'V'], [3, 0, 'S'], [4, 0, 'H'], [5, 0, 'S'],
    [0, 1, 'S'], [1, 1, 'H'], [2, 1, 'S'], [3, 1, 'V'], [4, 1, 'S'], [5, 1, 'H'],
    [1, 2, 'S'], [2, 2, 'H'], [3, 2, 'S'], [4, 2, 'V'], [5, 2, 'S'],
    [3, 3, 'H'], [4, 3, 'S'], [5, 3, 'V'],
  ];
  const floor = (ox: number, oy: number) => {
    let g = '';
    for (const [c, r, k] of cells) {
      const x = ox + c * u, y = oy + r * u;
      g += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`;
      if (k === 'H') g += seg([x, y + u / 2], [x + u, y + u / 2], 'stroke-width="1.3"');
      if (k === 'V') g += seg([x + u / 2, y], [x + u / 2, y + u], 'stroke-width="1.3"');
    }
    return g;
  };
  let g = floor(10, 40) + floor(220, 40);
  g += seg([10, 22], [10 + 6 * u, 22], 'stroke-width="1.2"') + `<path d="M18,18 L10,22 L18,26 M${2 + 6 * u},18 L${10 + 6 * u},22 L${2 + 6 * u},26" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  g += txt(10 + 3 * u, 16, '3,6 m', 'text-anchor="middle" font-size="12"');
  g += `<rect x="${220 + 2.5 * u}" y="${40 + u}" width="${2.5 * u}" height="${1.5 * u}" fill="#cfc9bf" stroke="${INK}" stroke-width="2"/>`;
  g += txt(220 + 3.75 * u, 40 + 1.75 * u + 4, 'dywan', 'text-anchor="middle" font-size="12" font-weight="700"');
  g += txt(10 + 3 * u, 40 + 4 * u + 18, 'Rysunek I. Podłoga bez dywanu', 'text-anchor="middle" font-size="11"');
  g += txt(220 + 3 * u, 40 + 4 * u + 18, 'Rysunek II. Podłoga z dywanem', 'text-anchor="middle" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 ${40 + 4 * u + 26}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 10: tarcze bączków – pięciokąt (1–5) i sześciokąt (1–6).
const TOPS_10 = (() => {
  const dial = (cx: number, cy: number, n: number, labels: number[]) => {
    const R = 52, start = n === 5 ? -90 : -60;
    const V: P[] = Array.from({ length: n }, (_, i) => {
      const t = ((start + (360 / n) * i) * Math.PI) / 180;
      return [cx + R * Math.cos(t), cy + R * Math.sin(t)];
    });
    let g = poly(V, '#e4e0d9');
    for (const v of V) g += seg([cx, cy], v, 'stroke-width="1"');
    V.forEach((v, i) => {
      const w = V[(i + 1) % n], mx = (cx + v[0] + w[0]) / 3, my = (cy + v[1] + w[1]) / 3;
      g += txt(mx, my + 5, String(labels[i]), 'text-anchor="middle" font-size="14"');
    });
    return g;
  };
  let g = dial(80, 70, 5, [2, 3, 4, 5, 1]) + dial(240, 70, 6, [2, 3, 4, 5, 6, 1]);
  g += txt(80, 146, 'Rysunek I', 'text-anchor="middle" font-size="12"') + txt(240, 146, 'Rysunek II', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 154" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: ramka z czterech belek 2 × 2 × 9 (widok z góry) i odlew 7 × 7 × 2.
const FRAME_14 = (() => {
  const k = 12, ox = 20, oy = 20;
  const R = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${ox + x * k}" y="${oy + y * k}" width="${w * k}" height="${h * k}" fill="${f}" stroke="${INK}" stroke-width="1.4"/>`;
  let g = R(0, 0, 9, 2, '#d8c3a5') + R(9, 0, 2, 9, '#d8c3a5') + R(2, 9, 9, 2, '#d8c3a5') + R(0, 2, 2, 9, '#d8c3a5');
  g += txt(ox + 4.5 * k, oy - 6, '9 cm', 'text-anchor="middle" font-size="11"') + txt(ox + 10 * k, oy - 6, '2 cm', 'text-anchor="middle" font-size="11"');
  g += txt(ox + 5.5 * k, oy + 11 * k + 18, 'Rysunek I (widok z góry)', 'text-anchor="middle" font-size="11"');
  // odlew: prostopadłościan 7 × 7 × 2 w rzucie ukośnym
  const bx = 200, by = 70, s = k, d = 0.5;
  const fr: P[] = [[bx, by], [bx + 7 * s, by], [bx + 7 * s, by + 2 * s], [bx, by + 2 * s]];
  const top: P[] = [[bx, by], [bx + 7 * s * d, by - 7 * s * d], [bx + 7 * s + 7 * s * d, by - 7 * s * d], [bx + 7 * s, by]];
  const side: P[] = [[bx + 7 * s, by], [bx + 7 * s + 7 * s * d, by - 7 * s * d], [bx + 7 * s + 7 * s * d, by - 7 * s * d + 2 * s], [bx + 7 * s, by + 2 * s]];
  g += poly(fr, '#b5b0a8') + poly(top, '#d4cfc7') + poly(side, '#8f8a82');
  g += txt(bx + 6 * s, by + 2 * s + 34, 'Rysunek II (gipsowy odlew)', 'text-anchor="middle" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${oy + 11 * k + 26}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: ostrosłup prawidłowy czworokątny i graniastosłup prawidłowy trójkątny.
const SOLIDS_15 = (() => {
  let g = '';
  const A: P = [20, 120], B: P = [100, 120], C: P = [125, 95], D: P = [45, 95], S: P = [72, 20];
  g += seg(A, B) + seg(B, C) + seg(C, D, 'stroke-dasharray="4 3" stroke-width="1.2"') + seg(D, A, 'stroke-dasharray="4 3" stroke-width="1.2"');
  g += seg(S, A) + seg(S, B) + seg(S, C) + seg(S, D, 'stroke-dasharray="4 3" stroke-width="1.2"');
  // graniastosłup trójkątny: podstawy u góry i u dołu
  const T1: P = [170, 30], T2: P = [240, 30], T3: P = [205, 50], B1: P = [170, 120], B2: P = [240, 120], B3: P = [205, 140];
  g += poly([T1, T2, T3], 'none') + seg(B1, B3) + seg(B3, B2) + seg(B1, B2, 'stroke-dasharray="4 3" stroke-width="1.2"');
  g += seg(T1, B1) + seg(T2, B2) + seg(T3, B3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 10 260 140">${g}</svg>`;
})();

// Zad. 16: prostokąt ABCD rozcięty prostą a na dwa trapezy.
const RECT_16 = (() => {
  const k = 16, A: P = [40, 30 + 7 * k], B: P = [40 + 8 * k, A[1]], C: P = [B[0], 30], D: P = [40, 30];
  const L: P = [C[0] - 3.2 * k, 30], K: P = [B[0] - 0.8 * k, A[1]];
  const dx = (K[0] - L[0]) / (K[1] - L[1]);
  let g = poly([A, B, C, D], '#fff') + seg([L[0] - dx * 18, 12], [K[0] + dx * 14, A[1] + 14], 'stroke-width="1.3"');
  g += it(D[0] - 14, D[1] - 4, 'D') + it(C[0] + 4, C[1] - 4, 'C') + it(A[0] - 14, A[1] + 14, 'A') + it(B[0] + 4, B[1] + 14, 'B');
  g += it(L[0] - 14, L[1] - 4, 'L') + it(K[0] - 14, K[1] + 14, 'K') + it(L[0] - dx * 18 + 4, 14, 'a');
  g += txt((L[0] + C[0]) / 2 + 2, 24, '3,2 cm', 'text-anchor="middle" font-size="11"') + txt(34, 30 + 3.5 * k + 4, '7 cm', 'text-anchor="end" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 4 210 ${7 * k + 50}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: budowla z czterech klocków 2 × 1 × 1 (rzut ukośny).
const BLOCKS_18 = (() => {
  const s = 34, dd = 0.55;
  const pt = (x: number, y: number, z: number): P => [40 + x * s + y * s * dd, 150 - z * s - y * s * dd];
  const box = (x: number, y: number, z: number, w: number, dpt: number, h: number) => {
    const p = (a: number, b: number, c: number) => pt(x + a, y + b, z + c);
    return poly([p(0, 0, 0), p(w, 0, 0), p(w, 0, h), p(0, 0, h)], '#fff') +
      poly([p(0, 0, h), p(w, 0, h), p(w, dpt, h), p(0, dpt, h)], '#fff') +
      poly([p(w, 0, 0), p(w, dpt, 0), p(w, dpt, h), p(w, 0, h)], '#d4cfc7');
  };
  const g = box(1, 1, 0, 1, 1, 2) + box(1, 1, 2, 1, 2, 1) + box(0, 0, 0, 2, 1, 1) + box(2, 0, 0, 1, 2, 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 -15 200 175">${g}</svg>`;
})();

// Zad. 19: kartka 15 × 18 cm ze wzorem z kwadratów ustawionych na rogu.
const CARD_19 = (() => {
  const k = 12, d = 4.2 * k, W = 15 * k, H = 18 * k, ox = 10, oy = 10, DARK = '#6b6661', LIGHT = '#d9d6d1';
  const P2 = (x: number, y: number): string => `${(ox + x).toFixed(1)},${(oy + y).toFixed(1)}`;
  const tri = (a: P, b: P, c: P) => `<polygon points="${P2(...a)} ${P2(...b)} ${P2(...c)}" fill="${DARK}" stroke="${INK}" stroke-width="0.8"/>`;
  const dia = (cx: number, cy: number) => `<polygon points="${P2(cx, cy - d / 2)} ${P2(cx + d / 2, cy)} ${P2(cx, cy + d / 2)} ${P2(cx - d / 2, cy)}" fill="${LIGHT}" stroke="${INK}" stroke-width="0.8"/>`;
  let g = `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`;
  g += tri([0, 0], [d / 2, 0], [0, d / 2]);
  for (let i = 0; i < 2; i++) g += tri([d / 2 + i * d, 0], [d + i * d, d / 2], [1.5 * d + i * d, 0]);
  g += tri([2.5 * d, 0], [3 * d, d / 2], [3 * d, 0]);
  for (let j = 0; j < 3; j++) g += tri([0, d / 2 + j * d], [d / 2, d + j * d], [0, 1.5 * d + j * d]);
  g += tri([0, 3.5 * d], [d / 2, 4 * d], [0, 4 * d]);
  for (let i = 0; i < 3; i++) g += dia(d / 2 + i * d, d / 2);
  for (let j = 1; j < 4; j++) g += dia(d / 2, d / 2 + j * d);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W + 20} ${H + 20}">${g}</svg>`;
})();

// Zad. 21: wykres prędkości Ani od czasu.
const SPEED_21 = (() => {
  const cx = 10, cy = 9, ox = 70, oy = 180; // 1 kratka = 5 min w poziomie, 6 km/h w pionie
  const X = (min: number) => ox + (min / 5) * cx, Y = (v: number) => oy - (v / 6) * cy;
  let g = '';
  for (let i = 0; i <= 20; i++) g += `<line x1="${ox + i * cx}" y1="${oy}" x2="${ox + i * cx}" y2="${oy - 18 * cy}" stroke="#ddd8d0" stroke-width="0.8"/>`;
  for (let j = 0; j <= 18; j++) g += `<line x1="${ox}" y1="${oy - j * cy}" x2="${ox + 20 * cx}" y2="${oy - j * cy}" stroke="#ddd8d0" stroke-width="0.8"/>`;
  g += `<line x1="${ox}" y1="${oy}" x2="${ox + 20 * cx + 8}" y2="${oy}" stroke="${INK}" stroke-width="1.4"/><polygon points="${ox + 20 * cx + 14},${oy} ${ox + 20 * cx + 6},${oy - 4} ${ox + 20 * cx + 6},${oy + 4}" fill="${INK}"/>`;
  g += `<line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - 18 * cy - 8}" stroke="${INK}" stroke-width="1.4"/><polygon points="${ox},${oy - 18 * cy - 14} ${ox - 4},${oy - 18 * cy - 6} ${ox + 4},${oy - 18 * cy - 6}" fill="${INK}"/>`;
  g += seg([X(0), Y(6)], [X(10), Y(6)], 'stroke-width="3"') + seg([X(10), Y(0)], [X(15), Y(0)], 'stroke-width="3"') + seg([X(15), Y(60)], [X(90), Y(60)], 'stroke-width="3"');
  g += txt(ox - 6, Y(6) + 4, '6 km/h', 'text-anchor="end" font-size="11"') + txt(ox - 6, Y(60) + 4, '60 km/h', 'text-anchor="end" font-size="11"');
  g += txt(ox - 6, oy - 18 * cy - 2, 'prędkość', 'text-anchor="end" font-size="11"') + txt(ox + 20 * cx + 18, oy + 4, 'godzina', 'font-size="11"');
  for (const [m, t, dy, an, dx] of [[0, '8:00', 16, 'end', 8], [10, '8:10', 16, 'start', -6], [15, '8:15', 30, 'middle', 0], [90, '9:30', 16, 'middle', 0]] as [number, string, number, string, number][]) g += txt(X(m) + dx, oy + dy, t, `text-anchor="${an}" font-size="11"`);
  g += seg([X(15), oy + 2], [X(15), oy + 20], 'stroke-width="0.8" stroke-dasharray="2 2"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${oy - 18 * cy - 20} ${ox + 20 * cx + 70} ${18 * cy + 56}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2018-grudzien',
  name: 'Próbny egzamin ósmoklasisty, grudzień 2018',
  date: '2018-12-19',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2018-grudzien-01', skill: 'Porównywanie wymiarów i masy', number: 1, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: [
        'Firma przesyłkowa Wielpak korzysta z paczkomatów do samodzielnego nadawania i odbierania przesyłek przez klientów. Maksymalne wymiary prostopadłościennej paczki, którą można nadać za pośrednictwem tej firmy, wynoszą $38$ cm $\\times$ $41$ cm $\\times$ $64$ cm, a masa przesyłki nie może być większa niż $25$ kg.',
        'W tabeli zapisano wymiary i masę czterech paczek.',
      ],
      table: { head: ['Nr paczki', 'Wymiary', 'Masa'], rows: [['1', '$37$ cm × $41$ cm × $66$ cm', '$23$ kg'], ['2', '$38$ cm × $38$ cm × $59$ cm', '$25$ kg'], ['3', '$35$ cm × $40$ cm × $64$ cm', '$26$ kg'], ['4', '$26$ cm × $39$ cm × $63$ cm', '$22$ kg']] },
      instruction: 'Które z tych paczek mogą być nadane przez paczkomat tej firmy? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko 1, 2 i 4.' }, { label: 'B', text: 'Tylko 2 i 3.' }, { label: 'C', text: 'Tylko 3 i 4.' }, { label: 'D', text: 'Tylko 2 i 4.' }, { label: 'E', text: 'Tylko 4.' }],
      answer: 'D',
      explanation: [
        'Paczka 1 ma $66$ cm, a wolno najwyżej $64$ cm – odpada.',
        'Paczka 3 waży $26$ kg, a wolno najwyżej $25$ kg – odpada.',
        'Paczka 2 mieści się dokładnie w limitach ($25$ kg to jeszcze nie „więcej niż $25$”), paczka 4 też.',
      ],
    },
    {
      id: 'cke-2018-grudzien-02', skill: 'Proporcje i jednostki masy', number: 2, points: 1, kind: 'pair', dzialy: ['procenty-proporcje', 'liczby'],
      intro: ['Poniżej zamieszczono fragment etykiety z jogurtu o masie $150$ g.'],
      table: { head: ['Wartość odżywcza', 'w 100 g'], rows: [['energia', '290 kJ / 69 kcal'], ['tłuszcz', '3,0 g'], ['w tym kwasy nasycone', '1,9 g'], ['węglowodany', '5,9 g'], ['w tym cukry', '5,9 g'], ['błonnik', '0 g'], ['białko', '4,6 g'], ['sól', '0,15 g'], ['wapń', '167 mg*'], ['witamina B2', '0,25 mg*']] },
      instruction: '* $1$ mg $= 0{,}001$ g. Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Zjedzenie całego jogurtu dostarcza organizmowi około ___ wapnia.', options: [{ label: 'A', text: '$167$ mg' }, { label: 'B', text: '$250$ mg' }], answer: 'B' },
        { text: 'Zjedzenie całego jogurtu dostarcza organizmowi ___ razy więcej białka niż witaminy B2.', options: [{ label: 'C', text: '$18{,}4$' }, { label: 'D', text: '$18\\,400$' }], answer: 'D' },
      ],
      explanation: [
        'Tabela podaje wartości na $100$ g, a jogurt ma $150$ g: wapnia $1{,}5 \\cdot 167 \\approx 250$ mg.',
        'Stosunek nie zależy od masy jogurtu, ale trzeba mieć te same jednostki: $4{,}6$ g $= 4600$ mg. $4600 : 0{,}25 = 18\\,400$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-03', skill: 'Procent liczby', number: 3, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: '$120\\%$ liczby $180$ to tyle samo, co $180\\%$ liczby $120$.', answer: 'P' },
        { text: '$20\\%$ liczby $36$ to tyle samo, co $40\\%$ liczby $18$.', answer: 'P' },
      ],
      explanation: [
        '$1{,}2 \\cdot 180 = 216$ i $1{,}8 \\cdot 120 = 216$. W obu jest iloczyn $1{,}2 \\cdot 1{,}8 \\cdot 100$.',
        '$0{,}2 \\cdot 36 = 7{,}2$ i $0{,}4 \\cdot 18 = 7{,}2$. Podwojenie procentu i połowa liczby dają to samo.',
      ],
    },
    {
      id: 'cke-2018-grudzien-04', skill: 'Najmniejsza wspólna wielokrotność', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Liczba $x$ jest najmniejszą liczbą dodatnią podzielną przez $3$ i $4$, a liczba $y$ jest największą liczbą dwucyfrową podzielną przez $2$ i $9$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Najmniejsza wspólna wielokrotność liczb $x$ i $y$ jest równa',
      options: [{ label: 'A', text: '$72$' }, { label: 'B', text: '$108$' }, { label: 'C', text: '$180$' }, { label: 'D', text: '$216$' }],
      answer: 'C',
      explanation: [
        '$x = 12$. $y$ dzieli się przez $18$; największa dwucyfrowa taka liczba to $90$.',
        '$12 = 2^2 \\cdot 3$, $90 = 2 \\cdot 3^2 \\cdot 5$. NWW $= 2^2 \\cdot 3^2 \\cdot 5 = 180$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-05', skill: 'Wymiary i pole na rysunku w skali', number: 5, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono fragment podłogi pokrytej kaflami w kształcie kwadratów o boku długości $60$ cm i kaflami w kształcie jednakowych prostokątów (rysunek I). Na podłodze tej położono prostokątny dywan (rysunek II).'],
      figure: { src: FLOOR_5, alt: 'Podłoga z kwadratowych kafli 60 cm i prostokątnych kafli 60 na 30 cm; sześć kwadratów na szerokości daje 3,6 m. Na rysunku II dywan zajmuje 2,5 kwadratu na szerokość i 1,5 kwadratu na wysokość.', width: 410 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Dywan ma powierzchnię większą niż powierzchnia $4$ kwadratowych kafli.', answer: 'F' },
        { text: 'Dywan ma wymiary $90$ cm $\\times$ $120$ cm.', answer: 'F' },
      ],
      explanation: [
        'Dywan zajmuje $2{,}5$ kafla na szerokość i $1{,}5$ kafla na wysokość: $150$ cm $\\times$ $90$ cm.',
        'Pole dywanu: $2{,}5 \\cdot 1{,}5 = 3{,}75$ kafla – mniej niż $4$ kafle.',
      ],
    },
    {
      id: 'cke-2018-grudzien-06', skill: 'Zamiana jednostek prędkości', number: 6, points: 1, kind: 'choice', dzialy: ['procenty-proporcje', 'liczby'], tagi: ['tekstowe'],
      intro: ['Prędkość rozchodzenia się impulsu elektrycznego u człowieka wynosi około $2$ metrów na sekundę. U roślin impuls elektryczny może rozchodzić się z prędkością około $60$ centymetrów na minutę.'],
      instruction: 'Ile razy prędkość rozchodzenia się impulsu elektrycznego u człowieka jest większa od prędkości rozchodzenia się impulsu elektrycznego u roślin? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'W przybliżeniu $2$ razy.' }, { label: 'B', text: 'W przybliżeniu $20$ razy.' }, { label: 'C', text: 'W przybliżeniu $200$ razy.' }, { label: 'D', text: 'W przybliżeniu $2000$ razy.' }],
      answer: 'C',
      explanation: [
        'U roślin: $60$ cm na minutę to $1$ cm na sekundę.',
        'U człowieka: $2$ m $= 200$ cm na sekundę. $200 : 1 = 200$ razy.',
      ],
    },
    {
      id: 'cke-2018-grudzien-07', skill: 'Zaokrąglanie liczb', number: 7, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: ['Monika poprawnie zaokrągliła liczbę $3465$ do pełnych setek i otrzymała liczbę $x$, a Paweł poprawnie zaokrąglił liczbę $3495$ do pełnych tysięcy i otrzymał liczbę $y$.'],
      instruction: 'Czy liczby $x$ i $y$ są równe? Wybierz odpowiedź A (Tak) albo B (Nie) i jej uzasadnienie spośród 1, 2 albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'B' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'początkowa liczba Moniki jest mniejsza od początkowej liczby Pawła.' }, { label: '2', text: 'cyfra tysięcy każdej z początkowych liczb jest taka sama.' }, { label: '3', text: 'otrzymane zaokrąglenia różnią się o $500$.' }], answer: '3' },
      ],
      explanation: [
        'Monika: $3465 \\approx 3500$ (cyfra dziesiątek $6$, więc w górę). Paweł: $3495 \\approx 3000$ (cyfra setek $4$, więc w dół).',
        '$x = 3500$, $y = 3000$ – różnią się o $500$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-08', skill: 'Wyrażenia z pierwiastkami', number: 8, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki', 'wyrazenia-rownania'],
      intro: ['Dana jest liczba $a = 3\\sqrt{2} - 4$.'],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba o $2$ większa od liczby $a$ jest równa ___.', options: [{ label: 'A', text: '$5\\sqrt{2} - 4$' }, { label: 'B', text: '$3\\sqrt{2} - 2$' }], answer: 'B' },
        { text: 'Liczba $2$ razy większa od liczby $a$ jest równa ___.', options: [{ label: 'C', text: '$6\\sqrt{4} - 8$' }, { label: 'D', text: '$6\\sqrt{2} - 8$' }], answer: 'D' },
      ],
      explanation: [
        '$a + 2 = 3\\sqrt{2} - 4 + 2 = 3\\sqrt{2} - 2$. Dwójkę dodajemy do liczby $-4$, nie do współczynnika przy $\\sqrt{2}$.',
        '$2a = 2 \\cdot 3\\sqrt{2} - 2 \\cdot 4 = 6\\sqrt{2} - 8$. Pod pierwiastkiem nic się nie zmienia.',
      ],
    },
    {
      id: 'cke-2018-grudzien-09', skill: 'Średnia arytmetyczna', number: 9, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Państwo Nowakowie mają trzy córki i jednego syna. Średnia wieku wszystkich dzieci państwa Nowaków jest równa $10$ lat, a średnia wieku wszystkich córek jest równa $8$ lat.'],
      instruction: 'Ile lat ma syn państwa Nowaków? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$9$' }, { label: 'B', text: '$11$' }, { label: 'C', text: '$12$' }, { label: 'D', text: '$16$' }],
      answer: 'D',
      explanation: [
        'Czworo dzieci ma razem $4 \\cdot 10 = 40$ lat. Trzy córki mają razem $3 \\cdot 8 = 24$ lata.',
        'Syn: $40 - 24 = 16$ lat.',
      ],
    },
    {
      id: 'cke-2018-grudzien-10', skill: 'Prawdopodobieństwo', number: 10, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Do gry planszowej używane są dwa bączki. Każdy bączek po zatrzymaniu na jednym boku wielokąta wskazuje liczbę umieszczoną na jego tarczy. Na rysunku I bączek ma kształt pięciokąta foremnego z zaznaczonymi liczbami od $1$ do $5$. Na rysunku II bączek ma kształt sześciokąta foremnego z zaznaczonymi liczbami od $1$ do $6$.'],
      figure: { src: TOPS_10, alt: 'Tarcza w kształcie pięciokąta foremnego podzielona na 5 trójkątów z liczbami 1–5 oraz tarcza w kształcie sześciokąta foremnego podzielona na 6 trójkątów z liczbami 1–6.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Prawdopodobieństwo otrzymania liczby większej niż $3$ na bączku z rysunku I jest większe niż $\\frac{1}{2}$.', answer: 'F' },
        { text: 'Uzyskanie nieparzystej liczby na bączku z rysunku I jest tak samo prawdopodobne, jak uzyskanie nieparzystej liczby na bączku z rysunku II.', answer: 'F' },
      ],
      explanation: [
        'Na bączku I więcej niż $3$ to $4$ i $5$: $\\frac{2}{5} < \\frac{1}{2}$.',
        'Liczby nieparzyste: na I to $1, 3, 5$ – $\\frac{3}{5}$; na II też $1, 3, 5$ – $\\frac{3}{6} = \\frac{1}{2}$. Nie są równe.',
      ],
    },
    {
      id: 'cke-2018-grudzien-11', skill: 'Układanie równania z treści', number: 11, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['O liczbie $x$ wiemy, że $\\frac{1}{3}$ tej liczby jest o $\\frac{3}{4}$ większa od $\\frac{1}{6}$ tej liczby.'],
      instruction: 'Które równanie pozwoli wyznaczyć liczbę $x$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [
        { label: 'A', text: '$\\frac{2}{3}x = \\frac{1}{6}x + \\frac{3}{4}$' },
        { label: 'B', text: '$\\frac{1}{3}x + \\frac{3}{4} = \\frac{5}{6}x$' },
        { label: 'C', text: '$\\frac{1}{3}x = \\frac{1}{6}x + \\frac{3}{4}$' },
        { label: 'D', text: '$\\frac{1}{3}x + \\frac{3}{4} = \\frac{1}{6}x$' },
      ],
      answer: 'C',
      explanation: [
        '„$\\frac{1}{3}x$ jest o $\\frac{3}{4}$ większa od $\\frac{1}{6}x$” znaczy: do mniejszej liczby dodajemy $\\frac{3}{4}$ i dostajemy większą.',
        '$\\frac{1}{3}x = \\frac{1}{6}x + \\frac{3}{4}$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-12', skill: 'Suma kątów w trójkącie', number: 12, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['W trójkącie $ABC$ największą miarę ma kąt przy wierzchołku $C$. Miara kąta przy wierzchołku $A$ jest równa $48°$, a miara kąta przy wierzchołku $B$ jest równa różnicy miary kąta przy wierzchołku $C$ oraz miary kąta przy wierzchołku $A$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Kąt przy wierzchołku $B$ ma miarę $48°$.', answer: 'F' },
        { text: 'Trójkąt $ABC$ jest prostokątny.', answer: 'P' },
      ],
      explanation: [
        'Kąt $B = C - 48°$. Suma: $48° + (C - 48°) + C = 2C = 180°$, więc $C = 90°$.',
        '$B = 90° - 48° = 42°$, a trójkąt jest prostokątny.',
      ],
    },
    {
      id: 'cke-2018-grudzien-13', skill: 'Środek odcinka', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W układzie współrzędnych zaznaczono dwa punkty: $A = (-8, -4)$ i $P = (-2, 2)$. Punkt $P$ jest środkiem odcinka $AB$.'],
      instruction: 'Jakie współrzędne ma punkt $B$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$(4, 8)$' }, { label: 'B', text: '$(-10, -2)$' }, { label: 'C', text: '$(-10, 8)$' }, { label: 'D', text: '$(4, -2)$' }],
      answer: 'A',
      explanation: [
        'Z $A$ do $P$: $x$ rośnie o $6$, $y$ rośnie o $6$.',
        'Z $P$ do $B$ tak samo: $B = (-2 + 6, 2 + 6) = (4, 8)$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-14', skill: 'Objętość prostopadłościanu', number: 14, points: 1, kind: 'pair', dzialy: ['bryly'],
      intro: [
        'Cztery jednakowe drewniane elementy, każdy w kształcie prostopadłościanu o wymiarach $2$ cm $\\times$ $2$ cm $\\times$ $9$ cm, przyklejono do metalowej płytki w sposób pokazany na rysunku I.',
        'W ten sposób przygotowano formę, którą wypełniono masą gipsową, i tak otrzymano gipsowy odlew w kształcie prostopadłościanu, pokazany na rysunku II.',
      ],
      figure: { src: FRAME_14, alt: 'Widok z góry: cztery belki 2 na 9 cm ułożone w ramkę, każda zachodzi na koniec następnej, tworząc kwadrat 11 na 11 cm z kwadratowym otworem w środku. Obok gipsowy odlew w kształcie płaskiego prostopadłościanu.', width: 360 },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Objętość drewna, z którego zbudowano formę, jest równa ___.', options: [{ label: 'A', text: '$144$ cm$^3$' }, { label: 'B', text: '$36$ cm$^3$' }], answer: 'A' },
        { text: 'Objętość gipsowego odlewu jest równa ___.', options: [{ label: 'C', text: '$162$ cm$^3$' }, { label: 'D', text: '$98$ cm$^3$' }], answer: 'D' },
      ],
      explanation: [
        'Jeden element: $2 \\cdot 2 \\cdot 9 = 36$ cm$^3$, cztery: $144$ cm$^3$.',
        'Ramka ma bok $9 + 2 = 11$ cm, a otwór w środku: $11 - 2 - 2 = 7$ cm. Wysokość formy to $2$ cm.',
        'Odlew: $7 \\cdot 7 \\cdot 2 = 98$ cm$^3$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-15', skill: 'Krawędzie i pole powierzchni brył', number: 15, points: 1, kind: 'truefalse', dzialy: ['bryly'],
      intro: ['Na rysunkach przedstawiono ostrosłup prawidłowy i graniastosłup prawidłowy. Wszystkie krawędzie obu brył są jednakowej długości.'],
      figure: { src: SOLIDS_15, alt: 'Ostrosłup prawidłowy czworokątny oraz graniastosłup prawidłowy trójkątny.', width: 260 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Suma długości wszystkich krawędzi ostrosłupa jest większa niż suma długości wszystkich krawędzi graniastosłupa.', answer: 'F' },
        { text: 'Całkowite pole powierzchni ostrosłupa jest większe niż całkowite pole powierzchni graniastosłupa.', answer: 'F' },
      ],
      explanation: [
        'Niech krawędź ma długość $a$. Ostrosłup czworokątny ma $8$ krawędzi, graniastosłup trójkątny $9$. $8a < 9a$.',
        'Ostrosłup: kwadrat i $4$ trójkąty równoboczne. Graniastosłup: $3$ kwadraty i $2$ trójkąty równoboczne.',
        'Wspólną część (kwadrat i $2$ trójkąty) pomijamy. Zostaje: $2$ trójkąty w ostrosłupie wobec $2$ kwadratów w graniastosłupie. Trójkąt równoboczny o boku $a$ ma mniejsze pole niż kwadrat o boku $a$.',
      ],
    },
    {
      id: 'cke-2018-grudzien-16', skill: 'Pole trapezu', number: 16, points: 2, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Prostokąt $ABCD$ o wymiarach $7$ cm i $8$ cm rozcięto wzdłuż prostej $a$ na dwa trapezy tak, jak pokazano na rysunku. Odcinek $CL$ ma długość $3{,}2$ cm.'],
      figure: { src: RECT_16, alt: 'Prostokąt ABCD: |AB| = 8 cm, |AD| = 7 cm. Prosta a przecina bok DC w punkcie L (|CL| = 3,2 cm) i bok AB w punkcie K blisko B.', width: 220 },
      instruction: 'Pole trapezu $KBCL$ jest czterokrotnie mniejsze od pola prostokąta $ABCD$. Oblicz długość odcinka $KB$. Zapisz obliczenia.',
      hint: 'Trapez $KBCL$ ma podstawy $KB$ i $CL$, a wysokość to bok $BC$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie długości odcinka KB (0,8 cm).' },
        { points: 1, description: 'Opisanie na dwa sposoby pola trapezu KBCL (wyrażeniem z KB, np. 7 · (3,2 + |KB|) : 2, i liczbowo, np. 0,25 · 7 · 8) LUB opisanie tak pola trapezu AKLD LUB przedstawienie innego poprawnego sposobu obliczenia KB.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: jednostki nie podlegają ocenie.' },
      ],
      solutions: [
        { label: 'Pole trapezu', steps: [
          'Pole prostokąta: $7 \\cdot 8 = 56$ cm$^2$, a trapezu $KBCL$: $56 : 4 = 14$ cm$^2$.',
          '$\\frac{(|KB| + 3{,}2) \\cdot 7}{2} = 14$, czyli $|KB| + 3{,}2 = 4$.',
          '$|KB| = 0{,}8$ cm.',
        ] },
      ],
      finalAnswer: '0,8 cm',
      explanation: [],
    },
    {
      id: 'cke-2018-grudzien-17', skill: 'Zasada szufladkowa', number: 17, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: ['Na pozalekcyjne zajęcia sportowe zapisanych jest $37$ osób.'],
      instruction: 'Uzasadnij, że w tej grupie są co najmniej $4$ osoby, które urodziły się w tym samym miesiącu.',
      hint: 'Ile osób najwyżej zmieści się, jeśli w żadnym miesiącu nie urodziło się więcej niż $3$?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: uzasadnienie, że w grupie 37 osób co najmniej cztery osoby urodziły się w tym samym miesiącu.' },
        { points: 1, description: 'Przedstawienie poprawnego sposobu rozdzielenia po 3 osoby poszczególnym miesiącom roku. Uwaga: przypisanie 37. osoby do konkretnego miesiąca bez uogólnienia wniosku daje 1 punkt.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przypuśćmy, że nie', steps: [
          'Przypuśćmy, że w każdym miesiącu urodziły się najwyżej $3$ osoby.',
          'Wtedy w grupie byłoby najwyżej $12 \\cdot 3 = 36$ osób.',
          'Osób jest $37$, więc to niemożliwe: w którymś miesiącu (nieważne którym) urodziły się co najmniej $4$ osoby.',
        ] },
      ],
      finalAnswer: '12 · 3 = 36 < 37, więc w którymś miesiącu są co najmniej 4 osoby',
      explanation: [],
    },
    {
      id: 'cke-2018-grudzien-18', skill: 'Objętość i wymiary prostopadłościanu z klocków', number: 18, points: 2, kind: 'open', dzialy: ['bryly'],
      intro: [
        'Cztery jednakowe prostopadłościenne klocki, każdy o wymiarach $2$ cm $\\times$ $1$ cm $\\times$ $1$ cm, ułożono tak, jak przedstawiono na rysunku.',
        'Następnie do tej budowli dołożono sześcienne klocki o krawędzi długości $1$ cm tak, aby powstał prostopadłościan najmniejszy z możliwych.',
      ],
      figure: { src: BLOCKS_18, alt: 'Budowla z czterech klocków 2 × 1 × 1: na dole jeden leży wzdłuż, drugi obok w poprzek, za nimi stoi pionowo trzeci, a na nim leży czwarty. Budowla ma 3 cm szerokości, 3 cm głębokości i 3 cm wysokości.', width: 200 },
      instruction: 'Uzupełnij zdania. Wpisz w każdą lukę odpowiednią liczbę. Liczba sześciennych klocków o krawędzi długości $1$ cm, które należy dołożyć do budowli, jest równa ___. Najmniejszy z możliwych prostopadłościanów, który w ten sposób otrzymano, ma wymiary ___ cm $\\times$ ___ cm $\\times$ ___ cm.',
      hint: 'Jaką szerokość, głębokość i wysokość zajmuje budowla? Ile sześcianików $1 \\times 1 \\times 1$ ma już w sobie?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: liczba sześciennych klocków i wymiary prostopadłościanu (19; 3 cm × 3 cm × 3 cm).' },
        { points: 1, description: 'Wyznaczenie liczby klocków, które trzeba dołożyć (19) LUB wyznaczenie wymiarów prostopadłościanu (3 cm × 3 cm × 3 cm).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Objętości', steps: [
          'Budowla zajmuje $3$ cm wszerz, $3$ cm w głąb i $3$ cm w górę, więc najmniejszy prostopadłościan to sześcian $3 \\times 3 \\times 3$.',
          'Jego objętość: $27$ cm$^3$. Cztery klocki mają razem $4 \\cdot 2 = 8$ cm$^3$.',
          'Trzeba dołożyć $27 - 8 = 19$ sześcianików.',
        ] },
      ],
      finalAnswer: '19; 3 cm × 3 cm × 3 cm',
      explanation: [],
    },
    {
      id: 'cke-2018-grudzien-19', skill: 'Przekątna kwadratu i szacowanie', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Agata postanowiła przygotować kartkę okolicznościową w kształcie prostokąta, ozdobioną wzorem dokładnie takim, jak przedstawiony na rysunku. Kartka ta będzie miała wymiary $15$ cm $\\times$ $18$ cm. Do jej ozdobienia Agata chce użyć jednakowych kwadratów, których bok wyraża się całkowitą liczbą centymetrów. Niektóre z tych kwadratów będzie musiała przeciąć na dwie lub na cztery jednakowe części.'],
      figure: { src: CARD_19, alt: 'Prostokątna kartka. Wzdłuż górnego boku trzy kwadraty postawione na rogu, wzdłuż lewego boku jeszcze trzy pod pierwszym. Puste trójkąty przy brzegu wypełniają połówki i ćwiartki kwadratów. Wzór zajmuje 3 przekątne kwadratu wzdłuż krótszego boku i 4 przekątne wzdłuż dłuższego.', width: 200 },
      instruction: 'Oblicz maksymalną długość boku jednego kwadratu. Do obliczeń przyjmij przybliżenie $\\sqrt{2} \\approx 1{,}4$. Zapisz obliczenia.',
      hint: 'Wzór wzdłuż boku kartki składa się z przekątnych kwadratów. Ile przekątnych mieści się wzdłuż krótszego, a ile wzdłuż dłuższego boku?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie maksymalnej długości boku kwadratu (3 cm).' },
        { points: 2, description: 'Poprawny sposób wyznaczenia długości boku z uwzględnieniem obu boków prostokąta LUB obliczenie maksymalnej długości boku (3 cm) z uwzględnieniem tylko jednego boku.' },
        { points: 1, description: 'Poprawny sposób wyznaczenia długości boku z uwzględnieniem krótszego boku prostokąta LUB z uwzględnieniem dłuższego boku LUB zapisanie wyrażeń opisujących sumę długości przekątnych kwadratów na jednym i na drugim boku kartki.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przekątne wzdłuż boków', steps: [
          'Bok kwadratu: $a$, przekątna: $a\\sqrt{2} \\approx 1{,}4a$.',
          'Wzdłuż krótszego boku ($15$ cm) są $3$ przekątne: $3 \\cdot 1{,}4a \\le 15$, czyli $a \\le 3{,}57$.',
          'Wzdłuż dłuższego boku ($18$ cm) są $4$ przekątne: $4 \\cdot 1{,}4a \\le 18$, czyli $a \\le 3{,}21$.',
          'Oba warunki i całkowita długość boku dają $a = 3$ cm.',
        ] },
      ],
      finalAnswer: '3 cm',
      explanation: [],
    },
    {
      id: 'cke-2018-grudzien-20', skill: 'Procent i równanie', number: 20, points: 3, kind: 'open', dzialy: ['procenty-proporcje', 'wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W wyborach na przewodniczącego klasy kandydowało troje uczniów: Jacek, Helena i Grzegorz. Każdy uczeń tej klasy oddał jeden ważny głos. Jacek otrzymał $9$ głosów, co stanowiło $36\\%$ wszystkich głosów. Helena otrzymała o $6$ głosów więcej niż Grzegorz.'],
      instruction: 'Oblicz, ile głosów otrzymała Helena, a ile – Grzegorz. Zapisz obliczenia.',
      hint: 'Z $9$ głosów i $36\\%$ policz, ilu jest uczniów w klasie.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie liczby głosów na Grzegorza (5) i na Helenę (11).' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby głosów na Grzegorza i na Helenę LUB poprawny sposób ustalenia procentu głosów na Grzegorza i na Helenę.' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby wszystkich głosów LUB liczby głosów oddanych łącznie na Grzegorza i Helenę.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wszystkie głosy', steps: [
          '$36\\%$ to $9$ głosów, więc $4\\%$ to $1$ głos, a $100\\%$ to $25$ głosów.',
          'Helena i Grzegorz razem: $25 - 9 = 16$ głosów.',
          'Grzegorz: $g$, Helena: $g + 6$. $2g + 6 = 16$, więc $g = 5$.',
          'Grzegorz $5$ głosów, Helena $11$ głosów.',
        ] },
      ],
      finalAnswer: 'Helena 11, Grzegorz 5',
      explanation: [],
    },
    {
      id: 'cke-2018-grudzien-21', skill: 'Odczyt wykresu prędkości i droga', number: 21, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['wykres', 'tekstowe'],
      intro: ['Ania postanowiła pojechać autobusem do babci do miejscowości Sokółka. Z domu wyszła o godzinie $8{:}00$, kilka minut czekała na przystanku, a następnie jechała autobusem. Do Sokółki dotarła o godzinie $9{:}30$ i tam na przystanku spotkała się z babcią. Na wykresie w sposób uproszczony przedstawiono zależność prędkości, z jaką poruszała się Ania, od czasu.'],
      figure: { src: SPEED_21, alt: 'Wykres prędkości od czasu: od 8:00 do 8:10 prędkość 6 km/h, od 8:10 do 8:15 prędkość 0, od 8:15 do 9:30 prędkość 60 km/h.', width: 340 },
      instruction: 'Oblicz długość trasy pokonanej przez Anię od wyjścia z domu do chwili spotkania z babcią. Zapisz obliczenia.',
      hint: 'Podziel czas na trzy etapy: marsz, czekanie i jazdę. Zamień minuty na godziny.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie łącznej trasy pokonanej przez Anię (76 km).' },
        { points: 2, description: 'Poprawny sposób obliczenia długości trasy przebytej pieszo i przebytej autobusem.' },
        { points: 1, description: 'Poprawny sposób obliczenia długości trasy przebytej pieszo LUB trasy pokonanej autobusem.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: dobry odcinek wykresu, ale źle ustalony czas ruchu – błąd rachunkowy; błędna zamiana jednostek – błąd metody.' },
      ],
      solutions: [
        { label: 'Trzy etapy', steps: [
          'Pieszo: $8{:}00$–$8{:}10$, czyli $10$ min $= \\frac{1}{6}$ h. Droga: $6 \\cdot \\frac{1}{6} = 1$ km.',
          'Czekanie: $8{:}10$–$8{:}15$, prędkość $0$ – droga $0$ km.',
          'Autobus: $8{:}15$–$9{:}30$, czyli $75$ min $= 1{,}25$ h. Droga: $60 \\cdot 1{,}25 = 75$ km.',
          'Razem: $1 + 75 = 76$ km.',
        ] },
      ],
      finalAnswer: '76 km',
      explanation: [],
    },
  ],
};

export default sheet;
