// Egzamin ósmoklasisty z matematyki, lipiec 2020 (CKE, termin dodatkowy, OMAP-100-2006).
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, SOFT, txt, seg, poly, rightAngle, angleArc } from '../rysunki.js';

type P = [number, number];

// Zad. 10: cztery diagramy słupkowe A–D (T, A, R, S).
const DIAGRAMY_10 = (() => {
  const dane: [string, number[]][] = [['A', [30, 45, 36, 69]], ['B', [54, 36, 45, 45]], ['C', [60, 45, 50, 25]], ['D', [54, 45, 36, 45]]];
  const w = 230, h = 120, top = 26, left = 40;
  let g = '';
  dane.forEach(([lit, v], i) => {
    const ox = (i % 2) * w, oy = Math.floor(i / 2) * (h + 70);
    const Y = (x: number) => oy + top + h - (x / 70) * h;
    g += txt(ox + 8, oy + 16, `${lit}.`, 'font-weight="700" font-size="14"');
    for (let t = 0; t <= 70; t += 10) g += `<line x1="${ox + left}" y1="${Y(t)}" x2="${ox + left + 170}" y2="${Y(t)}" stroke="${t === 0 ? INK : '#d9d4cc'}"/>` + txt(ox + left - 6, Y(t) + 4, String(t), 'text-anchor="end" font-size="10"');
    ['T', 'A', 'R', 'S'].forEach((n, k) => {
      const x = ox + left + 12 + k * 40;
      g += `<rect x="${x}" y="${Y(v[k])}" width="22" height="${(v[k] / 70) * h}" fill="#4a4743" stroke="${INK}"/>`;
      g += txt(x + 11, Y(v[k]) + 13, String(v[k]), 'text-anchor="middle" font-size="10" fill="#fff"');
      g += txt(x + 11, oy + top + h + 14, n, 'text-anchor="middle" font-size="11"');
    });
    g += txt(ox + left + 85, oy + top + h + 30, 'środek transportu', 'text-anchor="middle" font-size="10"');
    g += `<text x="${ox + 10}" y="${oy + top + h / 2}" font-size="10" fill="${INK}" text-anchor="middle" transform="rotate(-90 ${ox + 10} ${oy + top + h / 2})">liczba uczniów</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * w} ${2 * (h + 70)}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 11: kostka z punktami K i L oraz cztery siatki z trasami A–D.
const SIATKI_11 = (() => {
  const u = 28;
  let g = '';
  // kostka
  const cx = 190, cy = 20, s = 60, d = 22;
  const F: P[] = [[cx, cy + d], [cx + s, cy + d], [cx + s, cy + d + s], [cx, cy + d + s]];
  const B: P[] = F.map(([x, y]) => [x - d, y - d]);
  g += poly(F, '#fff') + seg(F[0], B[0]) + seg(B[0], B[1]) + seg(B[1], F[1]) + seg(F[3], B[3]) + seg(B[3], B[0]);
  const K: P = F[3], L: P = [(B[1][0] + F[1][0]) / 2, (B[1][1] + F[1][1]) / 2];
  g += `<circle cx="${K[0]}" cy="${K[1]}" r="3.3" fill="${INK}"/><circle cx="${L[0]}" cy="${L[1]}" r="3.3" fill="${INK}"/>`;
  g += txt(K[0] - 6, K[1] + 18, 'K', 'font-style="italic" font-size="14"') + txt(L[0] + 6, L[1] - 2, 'L', 'font-style="italic" font-size="14"');
  // siatki: kolumna 4 kwadratów (wiersze 0–3), ramiona przy wierszu 1
  const net = (ox: number, oy: number, lit: string, path: [number, number][], k: [number, number], l: [number, number]) => {
    const X = (a: number) => ox + a * u, Y = (b: number) => oy + b * u;
    let n = txt(X(1.2), oy - 8, `${lit}.`, 'font-weight="700" font-size="14"');
    const sq = (a: number, b: number) => `<rect x="${X(a)}" y="${Y(b)}" width="${u}" height="${u}" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`;
    n += sq(1, 0) + sq(0, 1) + sq(1, 1) + sq(2, 1) + sq(1, 2) + sq(1, 3);
    for (let i = 0; i + 1 < path.length; i++) n += seg([X(path[i][0]), Y(path[i][1])], [X(path[i + 1][0]), Y(path[i + 1][1])], `stroke="${'#E0362C'}" stroke-width="2.6" stroke-dasharray="4 3"`);
    n += `<circle cx="${X(k[0])}" cy="${Y(k[1])}" r="3.3" fill="${INK}"/><circle cx="${X(l[0])}" cy="${Y(l[1])}" r="3.3" fill="${INK}"/>`;
    n += txt(X(k[0]) + (k[0] >= 2 ? 6 : -16), Y(k[1]) + 14, 'K', 'font-style="italic" font-size="13"') + txt(X(l[0]) + (l[0] >= 1.6 ? 6 : -16), Y(l[1]) - 4, 'L', 'font-style="italic" font-size="13"');
    return n;
  };
  const oy = 140;
  g += net(10, oy, 'A', [[1.5, 1], [2, 3]], [2, 3], [1.5, 1]);
  g += net(110, oy, 'B', [[1, 3], [2, 2.5]], [1, 3], [2, 2.5]);
  g += net(210, oy, 'C', [[1, 3], [2, 1.5]], [1, 3], [2, 1.5]);
  g += net(310, oy, 'D', [[1, 3], [1, 2], [2, 1.5]], [1, 3], [2, 1.5]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 ${oy + 4 * u + 10}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: czworokąt ABCD podzielony przekątną AC, boki opisane wyrażeniami.
const CZWOROKAT_15 = (() => {
  const A: P = [20, 130], B: P = [330, 130], C: P = [170, 40], D: P = [100, 22];
  let g = poly([A, B, C, D], SOFT) + seg(A, C);
  g += txt(10, 148, 'A', 'font-style="italic"') + txt(332, 148, 'B', 'font-style="italic"') + txt(174, 34, 'C', 'font-style="italic"') + txt(90, 16, 'D', 'font-style="italic"');
  g += txt(175, 148, 'x', 'font-style="italic" font-size="13"') + txt(258, 80, 'x − 4', 'font-style="italic" font-size="13"') + txt(110, 74, 'x − 4', 'font-style="italic" font-size="13"') + txt(50, 70, 'x − 5', 'font-style="italic" font-size="13" text-anchor="end"') + txt(124, 24, 'x − 7', 'font-style="italic" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 158" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 16: trzy proste tworzą trójkąt równoramienny ABC (|AC| = |BC|); α przy B, β – kąt wierzchołkowy… przyległy przy C.
const PROSTE_16 = (() => {
  const A: P = [60, 170], B: P = [200, 170], C: P = [130, 40];
  const ext = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  let g = seg(ext(A, C, -0.15), ext(A, C, 1.25)) + seg(ext(B, C, -0.15), ext(B, C, 1.25)) + seg(ext(A, B, -0.25), ext(A, B, 1.25));
  // β: kąt między przedłużeniem BC za C a bokiem CA (przyległy do kąta ACB)
  const BC2 = ext(B, C, 1.25);
  g += angleArc(C, BC2, A, 16, 'β', 28) + angleArc(B, A, C, 22, 'α', 34);
  g += txt(A[0] - 18, A[1] + 16, 'A', 'font-style="italic"') + txt(B[0] + 4, B[1] + 16, 'B', 'font-style="italic"') + txt(C[0] + 10, C[1] + 4, 'C', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 230 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: trapez ABCD (|AB| = 7, |DC| = 5, wysokość 3), podstawa przedłużona do E, trójkąt BEC.
const TRAPEZ_17 = (() => {
  const k = 36, A: P = [20, 140], B: P = [20 + 7 * k, 140], D: P = [20 + 4 * k, 140 - 3 * k], C: P = [20 + 9 * k, 140 - 3 * k], E: P = [20 + 11 * k, 140], H: P = [D[0], 140];
  let g = poly([A, B, C, D], SOFT) + poly([B, E, C], GREEN) + seg(D, H, 'stroke-dasharray="4 3" stroke-width="1.2"') + rightAngle(H, A, D, 8);
  g += txt(A[0] - 6, 158, 'A', 'font-style="italic"') + txt(B[0] - 4, 158, 'B', 'font-style="italic"') + txt(E[0] - 4, 158, 'E', 'font-style="italic"') + txt(D[0] - 6, D[1] - 6, 'D', 'font-style="italic"') + txt(C[0] - 4, C[1] - 6, 'C', 'font-style="italic"');
  g += txt((D[0] + C[0]) / 2, D[1] - 6, '5', 'text-anchor="middle" font-size="13"') + txt(D[0] + 6, 100, '3', 'font-size="13"');
  g += `<path d="M ${A[0]} 164 Q ${A[0]} 170 ${A[0] + 6} 170 L ${(A[0] + B[0]) / 2 - 6} 170 Q ${(A[0] + B[0]) / 2} 170 ${(A[0] + B[0]) / 2} 176 Q ${(A[0] + B[0]) / 2} 170 ${(A[0] + B[0]) / 2 + 6} 170 L ${B[0] - 6} 170 Q ${B[0]} 170 ${B[0]} 164" fill="none" stroke="${INK}"/>` + txt((A[0] + B[0]) / 2, 192, '7', 'text-anchor="middle" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 20: dwa prostopadłościany 7 × 5 × 9 – jeden stoi (7 × 9 z przodu), drugi leży obok (9 × 7 z przodu).
const BRYLA_20 = (() => {
  const k = 14, dx = 30, dy = -26, x0 = 30, y0 = 170;
  const box = (x: number, w: number, h: number) => {
    const F: P[] = [[x, y0], [x + w * k, y0], [x + w * k, y0 - h * k], [x, y0 - h * k]];
    const T: P[] = [[x, y0 - h * k], [x + w * k, y0 - h * k], [x + w * k + dx, y0 - h * k + dy], [x + dx, y0 - h * k + dy]];
    const R: P[] = [[x + w * k, y0], [x + w * k + dx, y0 + dy], [x + w * k + dx, y0 - h * k + dy], [x + w * k, y0 - h * k]];
    return poly(R, '#d8d2c8') + poly(T, '#f2efe9') + poly(F, SOFT);
  };
  let g = box(x0, 7, 9) + box(x0 + 7 * k, 9, 7);
  g += txt(x0 + 3.5 * k, y0 + 18, '7 cm', 'text-anchor="middle" font-size="12"') + txt(x0 + 11.5 * k, y0 + 18, '9 cm', 'text-anchor="middle" font-size="12"');
  g += txt(x0 - 6, y0 - 4.5 * k, '9 cm', 'text-anchor="end" font-size="12"') + txt(x0 + 16 * k + dx / 2 + 8, y0 + dy / 2 + 6, '5 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 0 ${x0 + 16 * k + dx + 50} ${y0 + 26}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2020-lipiec',
  name: 'Egzamin ósmoklasisty, lipiec 2020',
  date: '2020-07-08',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2020-lipiec-01', skill: 'Obliczenia z cennika', number: 1, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe', 'wykres'],
      intro: ['W tabeli przedstawiono fragment cennika, który obowiązuje w wypożyczalni gier planszowych „Świat Gier”.', 'W tej wypożyczalni Janek wypożyczył jedną grę rodzinną i dwie gry logiczne na siedem dni.'],
      table: { head: ['Kategoria gry', 'Cena łącznie za pierwsze 3 dni', 'Cena za każdy kolejny dzień'], rows: [['rodzinna', '$4$ zł', '$1$ zł'], ['logiczna', '$6$ zł', '$2$ zł']] },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Janek za wypożyczenie tych gier zapłacił',
      options: [{ label: 'A', text: '$21$ zł' }, { label: 'B', text: '$30$ zł' }, { label: 'C', text: '$36$ zł' }, { label: 'D', text: '$51$ zł' }, { label: 'E', text: '$52$ zł' }],
      answer: 'C',
      explanation: [
        'Siedem dni to pierwsze $3$ dni i $4$ kolejne.',
        'Gra rodzinna: $4 + 4 \\cdot 1 = 8$ zł. Jedna gra logiczna: $6 + 4 \\cdot 2 = 14$ zł, dwie: $28$ zł.',
        'Razem: $8 + 28 = 36$ zł.',
      ],
    },
    {
      id: 'cke-2020-lipiec-02', skill: 'Szacowanie wartości wyrażeń', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są trzy wyrażenia arytmetyczne: $$\\text{I. } 75{,}5 \\cdot 2 - 7 \\cdot 6{,}99 \\qquad \\text{II. } (4{,}6 + 5{,}5) \\cdot 10 \\qquad \\text{III. } 0{,}26 \\cdot 400$$'],
      instruction: 'Które spośród tych wyrażeń mają wartość większą od $100$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko I i II.' }, { label: 'B', text: 'Tylko I i III.' }, { label: 'C', text: 'Tylko II i III.' }, { label: 'D', text: 'I, II, III.' }],
      answer: 'D',
      explanation: [
        'I: $151 - 48{,}93 = 102{,}07$. II: $10{,}1 \\cdot 10 = 101$. III: $0{,}26 \\cdot 400 = 104$.',
        'Wszystkie trzy wartości są większe od $100$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-03', skill: 'Obniżka o procent', number: 3, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W sklepie obniżono o $15\\%$ ceny wszystkich książek. Zosia wybrała książkę, która przed obniżką kosztowała $45$ zł.'],
      instruction: 'Ile zapłaci Zosia za tę książkę? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$40{,}50$ zł' }, { label: 'B', text: '$39{,}75$ zł' }, { label: 'C', text: '$38{,}25$ zł' }, { label: 'D', text: '$30{,}00$ zł' }],
      answer: 'C',
      explanation: [
        '$15\\%$ z $45$ zł: $0{,}15 \\cdot 45 = 6{,}75$ zł.',
        'Po obniżce: $45 - 6{,}75 = 38{,}25$ zł (albo od razu $0{,}85 \\cdot 45$).',
      ],
    },
    {
      id: 'cke-2020-lipiec-04', skill: 'Ułamki ujemne na osi liczbowej', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Na osi liczbowej między liczbami $\\left(-\\frac{2}{6}\\right)$ oraz $\\left(-\\frac{1}{6}\\right)$ znajduje się liczba',
      options: [{ label: 'A', text: '$-\\frac{1}{4}$' }, { label: 'B', text: '$-\\frac{1}{3}$' }, { label: 'C', text: '$-\\frac{5}{12}$' }, { label: 'D', text: '$-\\frac{1}{2}$' }],
      answer: 'A',
      explanation: [
        'Zamień na dwunaste: $-\\frac{2}{6} = -\\frac{4}{12}$, $-\\frac{1}{6} = -\\frac{2}{12}$.',
        'Między nimi leży $-\\frac{3}{12} = -\\frac{1}{4}$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-05', skill: 'Ruch naprzeciw siebie: droga i czas', number: 5, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Piechur i kolarz wyruszyli naprzeciw siebie na spotkanie tą samą drogą. Droga, która ich dzieliła, miała długość $48$ km. Piechur wyszedł o 8:00 i szedł ze stałą prędkością $4 \\frac{\\text{km}}{\\text{h}}$. Kolarz wyjechał o 10:00 i jechał ze stałą prędkością $16 \\frac{\\text{km}}{\\text{h}}$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'O godzinie 10:30 piechura i kolarza dzieliła droga o długości $30$ km.', answer: 'P' },
        { text: 'Piechur i kolarz spotkają się o godzinie 12:00.', answer: 'P' },
      ],
      explanation: [
        'Do 10:30 piechur szedł $2{,}5$ h, czyli $10$ km. Kolarz jechał $0{,}5$ h, czyli $8$ km. Zostało $48 - 18 = 30$ km.',
        'O 10:00 piechur ma za sobą $8$ km, zostaje $40$ km. Razem zbliżają się o $4 + 16 = 20$ km na godzinę, więc spotkają się po $2$ h, o 12:00.',
      ],
    },
    {
      id: 'cke-2020-lipiec-06', skill: 'Procenty z częścią wspólną', number: 6, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W pewnej klasie przeprowadzono ankietę na temat liczby rodzeństwa uczniów tej klasy. Okazało się, że $44\\%$ liczby uczniów ma siostrę, $72\\%$ – brata, a $4$ uczniów ma i siostrę, i brata. Każdy uczeń tej klasy ma rodzeństwo.'],
      instruction: 'Ilu uczniów brało udział w ankiecie? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$25$' }, { label: 'B', text: '$14$' }, { label: 'C', text: '$11$' }, { label: 'D', text: '$7$' }],
      answer: 'A',
      explanation: [
        '$44\\% + 72\\% = 116\\%$. Nadwyżka ponad $100\\%$ to uczniowie liczeni dwa razy, czyli ci z siostrą i bratem: $16\\%$.',
        '$16\\%$ to $4$ uczniów, więc $100\\%$ to $4 : 0{,}16 = 25$ uczniów.',
      ],
    },
    {
      id: 'cke-2020-lipiec-07', skill: 'Przekształcanie wzoru', number: 7, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Zależność drogi od czasu i przyspieszenia w ruchu jednostajnie przyspieszonym (gdy prędkość początkowa jest równa $0$) opisuje wzór $s = \\frac{at^2}{2}$, gdzie $s$ – droga, $t$ – czas, $a$ – przyspieszenie.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Przyspieszenie $a$ poprawnie wyznaczone z tego wzoru można opisać równaniem',
      options: [{ label: 'A', text: '$a = \\frac{st^2}{2}$' }, { label: 'B', text: '$a = \\frac{t^2}{2s}$' }, { label: 'C', text: '$a = \\frac{2s}{t^2}$' }, { label: 'D', text: '$a = 2st^2$' }],
      answer: 'C',
      explanation: [
        'Mnożymy obie strony przez $2$: $2s = at^2$.',
        'Dzielimy przez $t^2$: $a = \\frac{2s}{t^2}$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-08', skill: 'Działania na potęgach liczby ujemnej', number: 8, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $(-2)^4 : (-2)^3$ jest równa ___.', options: [{ label: 'A', text: '$-2$' }, { label: 'B', text: '$2$' }], answer: 'A' },
        { text: 'Wartość wyrażenia $(-2)^2 \\cdot (-2)^3$ jest równa ___.', options: [{ label: 'C', text: '$(-4)^5$' }, { label: 'D', text: '$(-2)^5$' }], answer: 'D' },
      ],
      explanation: [
        '$(-2)^4 : (-2)^3 = (-2)^{4-3} = -2$. Sprawdzenie: $16 : (-8) = -2$.',
        '$(-2)^2 \\cdot (-2)^3 = (-2)^{2+3} = (-2)^5$. Podstawa się nie zmienia, dodajemy wykładniki.',
      ],
    },
    {
      id: 'cke-2020-lipiec-09', skill: 'Pierwiastek z sumy', number: 9, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $\\sqrt{36 + 64}$ jest równa ___.', options: [{ label: 'A', text: '$10$' }, { label: 'B', text: '$14$' }], answer: 'A' },
        { text: 'Wartość wyrażenia $\\sqrt{1 + \\frac{9}{16}}$ jest równa ___.', options: [{ label: 'C', text: '$1\\frac{1}{4}$' }, { label: 'D', text: '$1\\frac{3}{4}$' }], answer: 'C' },
      ],
      explanation: [
        'Najpierw dodawanie pod pierwiastkiem: $\\sqrt{100} = 10$.',
        '$1 + \\frac{9}{16} = \\frac{25}{16}$, a $\\sqrt{\\frac{25}{16}} = \\frac{5}{4} = 1\\frac{1}{4}$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-10', skill: 'Procent i ułamek z liczby na diagramie', number: 10, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres', 'tekstowe'],
      intro: ['Wśród $180$ uczniów dojeżdżających do szkoły przeprowadzono ankietę. Uczniowie odpowiadali na pytanie, z jakiego środka transportu korzystają w drodze do szkoły. Każdy uczeń wskazał jeden środek transportu. Otrzymano następujące wyniki: $30\\%$ uczniów dojeżdża tramwajem (T), $\\frac{1}{4}$ uczniów – autobusem (A), co piąty – rowerem (R), a pozostali – samochodem (S).'],
      figure: { src: DIAGRAMY_10, alt: 'Cztery diagramy słupkowe (liczba uczniów dla T, A, R, S). A: 30, 45, 36, 69. B: 54, 36, 45, 45. C: 60, 45, 50, 25. D: 54, 45, 36, 45.', width: 460 },
      instruction: 'Na którym diagramie przedstawiono wyniki tej ankiety? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Diagram A.' }, { label: 'B', text: 'Diagram B.' }, { label: 'C', text: 'Diagram C.' }, { label: 'D', text: 'Diagram D.' }],
      answer: 'D',
      explanation: [
        'T: $30\\%$ z $180 = 54$. A: $\\frac{1}{4}$ z $180 = 45$. R: $\\frac{1}{5}$ z $180 = 36$.',
        'S: $180 - 54 - 45 - 36 = 45$. Te liczby są na diagramie D.',
      ],
    },
    {
      id: 'cke-2020-lipiec-11', skill: 'Siatka sześcianu i trasa po ścianach', number: 11, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Na drewnianej kostce w kształcie sześcianu zaznaczono punkty $K$ i $L$ tak, jak na rysunku (u góry). $K$ jest wierzchołkiem kostki, a $L$ – środkiem krawędzi. Po ścianach tej kostki od punktu $K$ do punktu $L$ przeszła mrówka.'],
      figure: { src: SIATKI_11, alt: 'U góry sześcian: K to przedni lewy dolny wierzchołek, L to środek prawej krawędzi górnej ściany. Poniżej cztery siatki sześcianu (krzyż: kolumna czterech kwadratów, ramiona przy drugim kwadracie) z trasami. A: z K w prawym dolnym rogu trzeciego kwadratu do środka górnej krawędzi drugiego kwadratu. B: z K w lewym dolnym rogu trzeciego kwadratu do środka prawej krawędzi tego samego kwadratu. C: z K w lewym dolnym rogu trzeciego kwadratu do środka prawej krawędzi drugiego kwadratu. D: z K w lewym dolnym rogu trzeciego kwadratu w górę po krawędzi, potem do środka prawej krawędzi drugiego kwadratu.', width: 420 },
      instruction: 'Na której z siatek sześcianu przedstawiono trasę, której nie mogła pokonać mrówka? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Siatka A.' }, { label: 'B', text: 'Siatka B.' }, { label: 'C', text: 'Siatka C.' }, { label: 'D', text: 'Siatka D.' }],
      answer: 'B',
      explanation: [
        '$K$ jest wierzchołkiem ściany przedniej, lewej i dolnej. $L$ leży na krawędzi między ścianą górną a prawą.',
        'Nie ma ściany, na której leżą oba punkty. Trasa musi więc przejść przez co najmniej dwie ściany.',
        'Na siatce B cała trasa leży w jednym kwadracie, czyli na jednej ścianie. Takiej trasy mrówka nie mogła przejść.',
      ],
    },
    {
      id: 'cke-2020-lipiec-12', skill: 'Ustawienie na przemian i liczenie', number: 12, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Uczniowie klasy 8a utworzyli jeden szereg, a uczniowie klasy 8b – drugi. W obu szeregach chłopcy i dziewczęta stali na przemian: chłopiec – dziewczyna – chłopiec – dziewczyna itd. W klasie 8a na pierwszym i ostatnim miejscu stali chłopcy, a w klasie 8b na pierwszym i ostatnim miejscu stały dziewczęta. W klasie 8a jest $12$ dziewcząt, a w klasie 8b jest o dwóch chłopców mniej niż w klasie 8a.'],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W klasie 8a jest ___ chłopców.', options: [{ label: 'A', text: '$11$' }, { label: 'B', text: '$13$' }], answer: 'B' },
        { text: 'W klasie 8b jest ___ uczniów.', options: [{ label: 'C', text: '$21$' }, { label: 'D', text: '$23$' }], answer: 'D' },
      ],
      explanation: [
        'W 8a szereg zaczyna się i kończy chłopcem, więc chłopców jest o jednego więcej niż dziewcząt: $13$.',
        'W 8b chłopców jest $13 - 2 = 11$. Szereg zaczyna się i kończy dziewczyną, więc dziewcząt jest $12$. Razem $23$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-13', skill: 'Trapez prostokątny i trójkąty równoramienne', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Krótsza przekątna trapezu prostokątnego dzieli go na dwa trójkąty prostokątne równoramienne.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Wysokość trapezu i krótsza podstawa trapezu mają taką samą długość.', answer: 'P' },
        { text: 'Wysokość trapezu jest równa połowie dłuższej podstawy trapezu.', answer: 'P' },
      ],
      explanation: [
        'Górny trójkąt ma przyprostokątne: wysokość i krótszą podstawę. Jest równoramienny, więc są równe (oznaczmy $h$).',
        'Przekątna tworzy z dłuższą podstawą kąt $45°$, więc drugi trójkąt ma kąty $45°$, $90°$, $45°$, a dłuższa podstawa to jego najdłuższy bok.',
        'Z wierzchołka kąta prostego opuść na dłuższą podstawę wysokość. Jest równa $h$, bo to też wysokość trapezu. Dzieli trójkąt na dwa mniejsze, też z kątami $45°$, więc każdy z nich ma dwa boki równe $h$. Dłuższa podstawa to $h + h = 2h$, czyli wysokość to jej połowa.',
      ],
    },
    {
      id: 'cke-2020-lipiec-14', skill: 'Trójkąt o kątach 30°, 60°, 90°', number: 14, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W trójkącie prostokątnym o kącie ostrym $30°$ suma długości krótszej przyprostokątnej i przeciwprostokątnej jest równa $12$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Dłuższa przyprostokątna tego trójkąta ma długość',
      options: [{ label: 'A', text: '$4\\sqrt{2}$ cm' }, { label: 'B', text: '$4\\sqrt{3}$ cm' }, { label: 'C', text: '$6$ cm' }, { label: 'D', text: '$8$ cm' }],
      answer: 'B',
      explanation: [
        'W takim trójkącie przeciwprostokątna jest dwa razy dłuższa od krótszej przyprostokątnej: $a + 2a = 12$, więc $a = 4$ cm, przeciwprostokątna $8$ cm.',
        'Dłuższa przyprostokątna: $\\sqrt{8^2 - 4^2} = \\sqrt{48} = 4\\sqrt{3}$ cm.',
      ],
    },
    {
      id: 'cke-2020-lipiec-15', skill: 'Obwody z wyrażeniami algebraicznymi', number: 15, points: 1, kind: 'truefalse', dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Na rysunku przedstawiono czworokąt $ABCD$, który podzielono na dwa trójkąty. Długości boków otrzymanych trójkątów opisano za pomocą wyrażeń algebraicznych. Obwód trójkąta $ABC$ jest równy $31$.'],
      figure: { src: CZWOROKAT_15, alt: 'Czworokąt ABCD z przekątną AC. |AB| = x, |BC| = x − 4, |AC| = x − 4, |AD| = x − 5, |DC| = x − 7.', width: 340 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Odcinek $AC$ jest o $4$ jednostki dłuższy od odcinka $CD$.', answer: 'F' },
        { text: 'Obwód trójkąta $ACD$ jest równy $23$.', answer: 'P' },
      ],
      explanation: [
        'Obwód $ABC$: $x + (x - 4) + (x - 4) = 3x - 8 = 31$, więc $x = 13$.',
        '$|AC| = 9$, $|CD| = 6$: różnica to $3$, a nie $4$ (widać to też bez liczb: $(x - 4) - (x - 7) = 3$).',
        'Obwód $ACD$: $9 + 6 + 8 = 23$.',
      ],
    },
    {
      id: 'cke-2020-lipiec-16', skill: 'Dowód: kąty w trójkącie równoramiennym', number: 16, points: 2, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['Trzy proste przecinają się w punktach $A$, $B$ i $C$ tak, jak pokazano na rysunku. Odcinki $AC$ i $BC$ są równej długości.'],
      figure: { src: PROSTE_16, alt: 'Trzy proste tworzą trójkąt ABC z |AC| = |BC|. Kąt α to kąt wewnętrzny przy B. Kąt β przy C leży między przedłużeniem prostej BC za punkt C a bokiem CA (kąt przyległy do kąta ACB).', width: 220 },
      instruction: 'Wykaż, że miara kąta $\\alpha$ stanowi połowę miary kąta $\\beta$.',
      hint: 'Trójkąt jest równoramienny, więc kąt przy $A$ też ma miarę $\\alpha$. Kąt $\\beta$ jest przyległy do kąta $ACB$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: uzasadnienie, że kąt β ma miarę 2 razy większą niż kąt α.' },
        { points: 1, description: 'Stwierdzenie, że suma kątów trójkąta jest równa sumie kąta β i kąta do niego przyległego, np. α + α + γ = β + γ. LUB stwierdzenie, że kąt przyległy do β ma miarę 180° − 2α.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uzasadnienie na konkretnych miarach kątów: 0 punktów.' },
      ],
      solutions: [
        { label: 'Suma kątów', steps: [
          'Trójkąt $ABC$ jest równoramienny ($|AC| = |BC|$), więc kąt $CAB$ też ma miarę $\\alpha$. Oznaczmy kąt $ACB$ przez $\\gamma$.',
          'Suma kątów trójkąta: $\\alpha + \\alpha + \\gamma = 180°$.',
          'Kąty przyległe: $\\beta + \\gamma = 180°$.',
          'Stąd $2\\alpha + \\gamma = \\beta + \\gamma$, czyli $2\\alpha = \\beta$ i $\\alpha = \\frac{1}{2}\\beta$.',
        ] },
      ],
      finalAnswer: 'α + α + γ = 180° = β + γ, więc β = 2α',
      explanation: [],
    },
    {
      id: 'cke-2020-lipiec-17', skill: 'Pole trapezu i trójkąta: równanie', number: 17, points: 2, kind: 'open', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Czworokąt $ABCD$ jest trapezem. Podstawa $AB$ została przedłużona do punktu $E$. Długości niektórych odcinków w tym czworokącie opisano na rysunku: $|AB| = 7$, $|DC| = 5$, wysokość trapezu $3$.'],
      figure: { src: TRAPEZ_17, alt: 'Trapez ABCD z podstawami AB = 7 i DC = 5 oraz wysokością 3 (przerywana z D). Podstawa AB przedłużona do punktu E. Trójkąt BEC zaznaczony obok trapezu.', width: 400 },
      instruction: 'Pole trapezu $ABCD$ jest trzy razy większe od pola trójkąta $BEC$. Oblicz długość odcinka $BE$. Zapisz obliczenia.',
      hint: 'Policz pole trapezu. Trójkąt $BEC$ ma tę samą wysokość $3$, a podstawę $BE$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie długości odcinka BE (4).' },
        { points: 1, description: 'Poprawny sposób obliczenia długości odcinka BE (np. 3 · ½ · |BE| · 3 = (7 + 5)/2 · 3). LUB obliczenie pola trójkąta BEC (6).' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Pola', steps: [
          'Pole trapezu: $\\frac{7 + 5}{2} \\cdot 3 = 18$.',
          'Pole trójkąta $BEC$: $18 : 3 = 6$.',
          'Trójkąt ma wysokość $3$: $\\frac{|BE| \\cdot 3}{2} = 6$, więc $|BE| = 4$.',
        ] },
      ],
      finalAnswer: '|BE| = 4',
      explanation: [],
    },
    {
      id: 'cke-2020-lipiec-18', skill: 'Podział proporcjonalny', number: 18, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Rada rodziców na nagrody dla dwóch klas ósmych przeznaczyła $1080$ zł. W klasie 8a jest $32$ uczniów, a w klasie 8b jest $28$ uczniów. Pieniądze podzielono proporcjonalnie do liczby uczniów w danej klasie.'],
      instruction: 'Oblicz kwotę, jaką każda z klas otrzymała na nagrody. Zapisz obliczenia.',
      hint: 'Policz, ile przypada na jednego ucznia: cała kwota przez liczbę wszystkich uczniów.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie kwot obu klas (8a – 576 zł, 8b – 504 zł).' },
        { points: 1, description: 'Poprawny sposób obliczenia kwoty co najmniej jednej klasy (np. 32/60 · 1080). LUB obliczenie kwoty na jednego ucznia (18 zł).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Na jednego ucznia', steps: [
          'Uczniów razem: $32 + 28 = 60$. Na jednego: $1080 : 60 = 18$ zł.',
          '8a: $32 \\cdot 18 = 576$ zł. 8b: $28 \\cdot 18 = 504$ zł.',
        ] },
      ],
      finalAnswer: '8a: 576 zł, 8b: 504 zł',
      explanation: [],
    },
    {
      id: 'cke-2020-lipiec-19', skill: 'Układanie równania z treści zadania', number: 19, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Do pracowni komputerowej kupiono $6$ myszek bezprzewodowych i $6$ myszek przewodowych. Cena myszki bezprzewodowej była o $11$ zł wyższa od ceny myszki z przewodem. Za zakup wszystkich myszek zapłacono $234$ zł.'],
      instruction: 'Ile najwięcej myszek bezprzewodowych można by kupić za tę kwotę? Zapisz obliczenia.',
      hint: 'Najpierw cena myszki bezprzewodowej z równania. Potem podziel $234$ zł przez tę cenę i weź pełną liczbę myszek.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie liczby myszek bezprzewodowych (9).' },
        { points: 2, description: 'Poprawny sposób obliczenia, ile myszek bezprzewodowych można kupić za tę kwotę. LUB obliczenie ceny myszki bezprzewodowej (25 zł).' },
        { points: 1, description: 'Poprawny sposób obliczenia ceny myszki bezprzewodowej albo przewodowej (np. równanie 6x + 6(x − 11) = 234). LUB obliczenie łącznego kosztu jednej myszki każdego rodzaju (39 zł). LUB poprawny sposób obliczenia kosztu 12 myszek przewodowych (234 − 6 · 11).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – cena myszki bezprzewodowej, $x - 11$ – przewodowej.',
          '$6x + 6(x - 11) = 234$, czyli $12x - 66 = 234$, $12x = 300$, $x = 25$ zł.',
          '$234 : 25 = 9{,}36$. Można kupić najwyżej $9$ myszek bezprzewodowych.',
        ] },
        { label: 'Bez równania', steps: [
          'Jedna myszka każdego rodzaju: $234 : 6 = 39$ zł. Bezprzewodowa jest o $11$ zł droższa: $(39 + 11) : 2 = 25$ zł.',
          '$9 \\cdot 25 = 225 \\le 234$, a $10 \\cdot 25 = 250 > 234$. Odpowiedź: $9$.',
        ] },
      ],
      finalAnswer: '9 myszek',
      explanation: [],
    },
    {
      id: 'cke-2020-lipiec-20', skill: 'Pole powierzchni bryły z dwóch prostopadłościanów', number: 20, points: 3, kind: 'open', dzialy: ['bryly'],
      intro: ['Dwa jednakowe prostopadłościany, każdy o wymiarach $5$ cm, $7$ cm i $9$ cm, sklejono tak, jak pokazano na rysunku.'],
      figure: { src: BRYLA_20, alt: 'Po lewej prostopadłościan stojący: szerokość 7 cm, wysokość 9 cm, głębokość 5 cm. Po prawej przyklejony drugi, leżący: szerokość 9 cm, wysokość 7 cm, głębokość 5 cm. Sklejone ścianami 7 cm × 5 cm.', width: 360 },
      instruction: 'Oblicz pole powierzchni całkowitej powstałej bryły. Zapisz obliczenia.',
      hint: 'Po sklejeniu część powierzchni znika w środku bryły. Które ściany i ile ich jest?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie pola powierzchni powstałej bryły (502 cm²).' },
        { points: 2, description: 'Poprawny sposób obliczenia pola powierzchni powstałej bryły (z błędem rachunkowym).' },
        { points: 1, description: 'Poprawny sposób obliczenia pola powierzchni prostopadłościanu 5 cm × 7 cm × 9 cm. LUB poprawny sposób obliczenia pola fragmentu bryły z uwzględnieniem trzech rodzajów ścian.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Dwa pudełka minus sklejenie', steps: [
          'Jeden prostopadłościan: $2 \\cdot (9 \\cdot 7 + 5 \\cdot 7 + 5 \\cdot 9) = 2 \\cdot 143 = 286$ cm$^2$.',
          'Przy sklejeniu każdy traci ścianę $7 \\times 5$ (u leżącego to jego bok, u stojącego dolna część boku): $2 \\cdot 35 = 70$ cm$^2$.',
          'Pole bryły: $2 \\cdot 286 - 70 = 502$ cm$^2$.',
        ] },
      ],
      finalAnswer: '502 cm²',
      explanation: [],
    },
    {
      id: 'cke-2020-lipiec-21', skill: 'Podwyżka w procentach z rocznych zarobków', number: 21, points: 3, kind: 'open', dzialy: ['procenty-proporcje', 'wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Pani Maria w 2015 roku łącznie zarobiła $43\\,740$ zł. W każdym miesiącu od stycznia do września włącznie otrzymywała pensję tej samej wysokości. W październiku otrzymała podwyżkę, po której miesięcznie zarabiała $3780$ zł.'],
      instruction: 'Oblicz, o ile procent wzrosła miesięczna pensja pani Marii po podwyżce. Zapisz obliczenia.',
      hint: 'Ile miesięcy pani Maria zarabiała po podwyżce? Zacznij od kwoty, którą wtedy dostała.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie podwyżki (5%).' },
        { points: 2, description: 'Poprawny sposób obliczenia podwyżki w procentach (np. 3780/3600 · 100% − 100%) z błędem rachunkowym.' },
        { points: 1, description: 'Poprawny sposób obliczenia miesięcznej pensji z pierwszych 9 miesięcy (np. 9x + 3 · 3780 = 43 740).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Pensja przed podwyżką', steps: [
          'Październik–grudzień: $3 \\cdot 3780 = 11\\,340$ zł.',
          'Styczeń–wrzesień: $43\\,740 - 11\\,340 = 32\\,400$ zł, czyli $32\\,400 : 9 = 3600$ zł miesięcznie.',
          'Podwyżka: $3780 - 3600 = 180$ zł, a $\\frac{180}{3600} = 0{,}05 = 5\\%$.',
        ] },
      ],
      finalAnswer: 'o 5%',
      explanation: [],
    },
  ],
};

export default sheet;
