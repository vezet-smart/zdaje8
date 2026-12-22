// Egzamin ósmoklasisty z matematyki CKE, 16 kwietnia 2019 (pierwszy egzamin ósmoklasisty, arkusz OMAP-100-1904).
// 21 zadań, 30 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, txt, seg, poly, rightAngle, angleArc } from '../rysunki.js';

type P = [number, number];

/** Wierzchołek trójkąta nad podstawą X1X2 (y w dół), gdy przy X1 jest kąt a, a przy X2 kąt b (w stopniach). */
const apex = (X1: P, X2: P, a: number, b: number): P => {
  const r = Math.PI / 180, c = Math.hypot(X2[0] - X1[0], X2[1] - X1[1]);
  const d = (c * Math.sin(b * r)) / Math.sin((a + b) * r);
  return [X1[0] + d * Math.cos(a * r), X1[1] - d * Math.sin(a * r)];
};
const it = (x: number, y: number, t: string) => txt(x, y, t, 'font-style="italic"');

// Zad. 1: kartka z kalendarza.
const CAL_1 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 150" font-family="DM Sans, sans-serif">
<rect x="10" y="6" width="140" height="138" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
<text x="80" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">SIERPIEŃ</text>
<text x="80" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">2017</text>
<text x="80" y="82" text-anchor="middle" font-size="38" fill="${INK}">31</text>
<text x="80" y="102" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">Czwartek</text>
<text x="80" y="120" text-anchor="middle" font-size="11" fill="${INK}">Imieniny:</text>
<text x="80" y="135" text-anchor="middle" font-size="11" fill="${INK}">Bogusławy, Augusta</text></svg>`;

// Zad. 9: cztery układy współrzędnych z zakropkowanym obszarem.
const QUADS_9 = (() => {
  const one = (ox: number, label: string, rect: [number, number, number, number]) => {
    const cx = ox + 50, cy = 70;
    let g = `<pattern id="dots${label}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#8f8a82"/></pattern>`;
    g += `<rect x="${ox + rect[0]}" y="${rect[1]}" width="${rect[2]}" height="${rect[3]}" fill="url(#dots${label})" stroke="none"/>`;
    g += `<line x1="${ox + 8}" y1="${cy}" x2="${ox + 96}" y2="${cy}" stroke="${INK}" stroke-width="1.3"/><polygon points="${ox + 100},${cy} ${ox + 92},${cy - 4} ${ox + 92},${cy + 4}" fill="${INK}"/>`;
    g += `<line x1="${cx}" y1="122" x2="${cx}" y2="22" stroke="${INK}" stroke-width="1.3"/><polygon points="${cx},18 ${cx - 4},26 ${cx + 4},26" fill="${INK}"/>`;
    g += seg([cx + 14, cy - 3], [cx + 14, cy + 3], 'stroke-width="1"') + seg([cx - 3, cy - 14], [cx + 3, cy - 14], 'stroke-width="1"');
    g += txt(cx - 12, cy - 10, '1', 'font-size="11"') + txt(cx - 11, cy + 14, '0', 'font-size="11"') + txt(cx + 11, cy + 14, '1', 'font-size="11"');
    g += it(ox + 92, cy + 16, 'x') + it(cx - 14, 26, 'y') + txt(ox + 4, 14, `${label}.`, 'font-weight="700"');
    return g;
  };
  // obszary: A – I ćwiartka, B – II ćwiartka, C – pod osią x, D – IV ćwiartka
  const g = one(0, 'A', [50, 18, 50, 52]) + one(115, 'B', [0, 18, 50, 52]) + one(230, 'C', [0, 70, 100, 52]) + one(345, 'D', [50, 70, 50, 52]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 128" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 10: kwadrat rozcięty na dwa prostokąty i figura z nich ułożona.
const SQ_10 = (() => {
  const a = 70, F = '#b5b0a8';
  let g = poly([[20, 40], [20 + a, 40], [20 + a, 40 + a], [20, 40 + a]], F);
  g += seg([10, 40 + a / 2], [30 + a, 40 + a / 2], 'stroke-dasharray="3 3" stroke-width="1.4"');
  g += txt(20 + a / 2, 40 + a + 22, 'Rysunek I', 'text-anchor="middle" font-size="12"');
  const bx = 180, by = 40 + a;
  g += poly([[bx, by], [bx + a, by], [bx + a, by + a / 2], [bx, by + a / 2]], F);
  g += poly([[bx + 12, by - a], [bx + 12 + a / 2, by - a], [bx + 12 + a / 2, by], [bx + 12, by]], F);
  g += txt(bx + a / 2, by + a / 2 + 22, 'Rysunek II', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 ${by + a / 2 + 30}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 11: trzy trójkąty.
const TRIS_11 = (() => {
  let g = '';
  // ABC: przy A 45°, przy C 76°, więc przy B 59°; bok BC = 7
  const A: P = [10, 120], B: P = [140, 120], C = apex(A, B, 45, 59);
  g += poly([A, B, C], '#fff') + angleArc(A, B, C, 20, '45°', 34) + angleArc(C, A, B, 16, '76°', 30);
  g += it(A[0] - 4, 136, 'A') + it(B[0] + 2, 136, 'B') + it(C[0] - 4, C[1] - 8, 'C') + txt((B[0] + C[0]) / 2 + 8, (B[1] + C[1]) / 2, '7');
  // KLM: przy M 49°, przy L 55°, więc przy K 76°; bok KL = 7
  const K: P = [180, 120], L: P = [270, 120], M = apex(K, L, 76, 55);
  g += poly([K, L, M], '#fff') + angleArc(M, K, L, 18, '49°', 32) + angleArc(L, M, K, 16, '55°', 30);
  g += it(K[0] - 12, 136, 'K') + it(L[0] + 2, 136, 'L') + it(M[0] - 4, M[1] - 8, 'M') + txt((K[0] + L[0]) / 2 - 4, 136, '7');
  // PQR: przy P 55°, przy R 76°, więc przy Q 49°; bok PR = 7
  const Pp: P = [310, 120], Q: P = [450, 120], R = apex(Pp, Q, 55, 49);
  g += poly([Pp, Q, R], '#fff') + angleArc(Pp, Q, R, 18, '55°', 32) + angleArc(R, Pp, Q, 16, '76°', 30);
  g += it(Pp[0] - 12, 136, 'P') + it(Q[0] + 2, 136, 'Q') + it(R[0] - 4, R[1] - 8, 'R') + txt((Pp[0] + R[0]) / 2 - 14, (Pp[1] + R[1]) / 2, '7');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 145" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: równoległobok ABCD i trójkąt równoramienny AED (|DE| = |AE|).
const PAR_12 = (() => {
  const r = Math.PI / 180, L = 80, ox = 20, oy = 26;
  const D: P = [ox, oy], A: P = [ox + L * Math.cos(74 * r), oy + L * Math.sin(74 * r)];
  const E: P = [ox + L / (2 * Math.cos(74 * r)), oy], C: P = [ox + 200, oy], B: P = [C[0] + A[0] - ox, A[1]];
  let g = poly([A, B, C, D], '#fff') + seg(A, E);
  g += angleArc(C, B, E, 18, '106°', 34) + angleArc(E, A, C, 16, '', 0);
  g += it(D[0] - 12, D[1] - 6, 'D') + it(E[0] - 4, E[1] - 8, 'E') + it(C[0] - 2, C[1] - 8, 'C') + it(A[0] - 6, A[1] + 18, 'A') + it(B[0] + 2, B[1] + 16, 'B');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 135" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: czworokąt ABCD z dwóch trójkątów prostokątnych.
const QUAD_13 = (() => {
  const u = 80, ox = 20, oy = 150, S = Math.SQRT2, s3 = Math.sqrt(3);
  const A: P = [ox, oy], B: P = [ox + u, oy], D: P = [ox, oy - S * u];
  const C: P = [B[0] + (S / s3) * u, B[1] - (1 / s3) * u];
  let g = poly([A, B, C, D], '#fff') + seg(B, D) + rightAngle(A, B, D, 9) + rightAngle(B, C, D, 9);
  g += it(A[0] - 6, A[1] + 16, 'A') + it(B[0] - 4, B[1] + 16, 'B') + it(C[0] + 6, C[1] + 4, 'C') + it(D[0] - 6, D[1] - 6, 'D');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 200 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: fragment siatki ostrosłupa prawidłowego czworokątnego.
const NET_15 = (() => {
  const s = 80, h = Math.sqrt(50 * 50 - 20 * 20) * 2; // wysokość ściany bocznej w tej samej skali (2 px = 1 cm)
  const x0 = 20 + h, y0 = 20;
  let g = poly([[x0, y0], [x0 + s, y0], [x0 + s, y0 + s], [x0, y0 + s]], SOFT);
  g += poly([[x0, y0], [x0, y0 + s], [x0 - h, y0 + s / 2]], '#d9d4cc');
  g += txt(x0 - h / 2, y0 + s / 2 - 30, '50 cm', 'text-anchor="middle" font-size="12"') + txt(x0 - h / 2, y0 + s / 2 + 40, '50 cm', 'text-anchor="middle" font-size="12"') + txt(x0 + s + 6, y0 + s / 2 + 4, '40 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x0 + s + 50} 120" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 16: diagram kołowy wyników meczów.
const PIE_16 = (() => {
  const cx = 160, cy = 90, r = 66;
  const slices: [number, string][] = [[25, '#8f8a82'], [30, '#d4cfc7'], [45, '#b5b0a8']];
  let a = -90, g = '';
  for (const [pct, fill] of slices) {
    const a2 = a + pct * 3.6, Pt = (d: number) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(1));
    const [x1, y1] = Pt(a), [x2, y2] = Pt(a2);
    g += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2},${y2} Z" fill="${fill}" stroke="${INK}" stroke-width="1"/>`;
    a = a2;
  }
  g += txt(236, 30, 'mecze wygrane', 'font-size="12"') + txt(236, 44, '25%', 'font-size="12" font-weight="700"');
  g += txt(236, 150, 'mecze przegrane', 'font-size="12"');
  g += txt(84, 70, 'mecze', 'text-anchor="end" font-size="12"') + txt(84, 84, 'zremisowane', 'text-anchor="end" font-size="12"') + txt(84, 98, '45%', 'text-anchor="end" font-size="12" font-weight="700"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 15 340 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 20: działka podzielona na trzy jednakowe prostokąty.
const PLOT_20 = (() => {
  const w = 34;
  const g = poly([[20, 10], [20 + 3 * w, 10], [20 + 3 * w, 10 + 2 * w], [20, 10 + 2 * w]], '#fff') + seg([20 + w, 10], [20 + w, 10 + 2 * w]) + seg([20 + w, 10 + w], [20 + 3 * w, 10 + w]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${40 + 3 * w} ${20 + 2 * w}">${g}</svg>`;
})();

// Zad. 21: trójkąt ABC z linią cięcia i trapez PRST z niego złożony.
const CUT_21 = (() => {
  const k = 7;
  const A: P = [30, 20 + 16 * k], B: P = [30 + 12 * k, A[1]], C: P = [30, 20];
  let g = poly([A, B, C], '#fff') + seg([30, 20 + 8 * k], [30 + 6 * k, 20 + 8 * k], 'stroke-dasharray="4 3" stroke-width="1.3"') + rightAngle(A, B, C, 9);
  g += it(A[0] - 14, A[1] + 14, 'A') + it(B[0] + 2, B[1] + 14, 'B') + it(C[0] - 4, C[1] - 6, 'C');
  g += txt(A[0] + 6 * k, A[1] + 16, '12 cm', 'text-anchor="middle" font-size="12"') + `<text x="20" y="${20 + 8 * k}" font-size="12" fill="${INK}" text-anchor="middle" transform="rotate(-90 20 ${20 + 8 * k})">16 cm</text>`;
  g += txt(A[0] + 6 * k, A[1] + 34, 'Rysunek I', 'text-anchor="middle" font-size="12"');
  const ox = 160, yb = A[1], Pp: P = [ox, yb], F: P = [ox + 6 * k, yb], T: P = [ox + 6 * k, yb - 8 * k], S: P = [ox + 12 * k, yb - 8 * k], R: P = [ox + 18 * k, yb];
  g += poly([Pp, R, S, T], '#fff') + seg(T, F, 'stroke-width="1.4"');
  g += it(Pp[0] - 6, yb + 16, 'P') + it(R[0], yb + 16, 'R') + it(T[0] - 4, T[1] - 6, 'T') + it(S[0] - 4, S[1] - 6, 'S');
  g += txt(ox + 9 * k, yb + 34, 'Rysunek II', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ox + 18 * k + 20} ${16 * k + 60}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2019-kwiecien',
  name: 'Egzamin ósmoklasisty, kwiecień 2019',
  date: '2019-04-16',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2019-kwiecien-01', skill: 'Obliczenia kalendarzowe', number: 1, points: 1, kind: 'truefalse', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Na rysunku przedstawiono kartkę z kalendarza na rok $2017$.', 'Natalia obchodzi urodziny $31$ sierpnia, jej siostra Ewa – $18$ sierpnia, a brat Karol – $2$ października.'],
      figure: { src: CAL_1, alt: 'Kartka z kalendarza: sierpień 2017, 31, czwartek, imieniny Bogusławy i Augusta.', width: 160 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'W $2017$ r. urodziny Ewy wypadły w piątek.', answer: 'P' },
        { text: 'W $2017$ r. dniem urodzin Karola był poniedziałek.', answer: 'P' },
      ],
      explanation: [
        '$31$ sierpnia to czwartek, więc $24$ i $17$ sierpnia też były czwartkami. $18$ sierpnia – piątek.',
        'Od $31$ sierpnia do $2$ października mija $30 + 2 = 32$ dni, czyli $4$ tygodnie i $4$ dni. Czwartek $+ 4$ dni $=$ poniedziałek.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-02', skill: 'Zaokrąglanie liczb naturalnych', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Liczba $1450$ jest zaokrągleniem do rzędu dziesiątek kilku liczb naturalnych.'],
      instruction: 'Ile jest wszystkich liczb naturalnych różnych od $1450$, które mają takie zaokrąglenie? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$4$' }, { label: 'B', text: '$5$' }, { label: 'C', text: '$9$' }, { label: 'D', text: '$10$' }],
      answer: 'C',
      explanation: [
        'Do $1450$ zaokrąglamy liczby od $1445$ (cyfra jedności $5$ – w górę) do $1454$ (cyfra $4$ – w dół).',
        'To $10$ liczb, a bez samej $1450$ zostaje $9$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-03', skill: 'Działania na potęgach', number: 3, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['W tabeli zapisano trzy wyrażenia.'],
      table: { head: ['', 'Wyrażenie'], rows: [['I', '$5^2 \\cdot 10^8 \\cdot 5^4$'], ['II', '$(5^{10} : 5^2) \\cdot 10^8$'], ['III', '$2^8 \\cdot 5^8 \\cdot 5^8$']] },
      instruction: 'Które z tych wyrażeń są równe $50^8$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko I i II.' }, { label: 'B', text: 'Tylko II i III.' }, { label: 'C', text: 'Tylko II.' }, { label: 'D', text: 'Tylko III.' }],
      answer: 'B',
      explanation: [
        '$50^8 = (5 \\cdot 10)^8 = 5^8 \\cdot 10^8$.',
        'I: $5^2 \\cdot 5^4 = 5^6$, więc $5^6 \\cdot 10^8$ – za mało piątek.',
        'II: $5^{10} : 5^2 = 5^8$, więc $5^8 \\cdot 10^8$ – pasuje.',
        'III: $2^8 \\cdot 5^8 = 10^8$, więc $10^8 \\cdot 5^8$ – pasuje.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-04', skill: 'Szacowanie pierwiastków', number: 4, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są cztery wyrażenia:', 'I. $4 + \\sqrt{35}$ II. $6 + \\sqrt{17}$ III. $17 - \\sqrt{48}$ IV. $15 - \\sqrt{26}$'],
      instruction: 'Wartości których wyrażeń są mniejsze od $10$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I i II' }, { label: 'B', text: 'II i III' }, { label: 'C', text: 'III i IV' }, { label: 'D', text: 'I i IV' }],
      answer: 'D',
      explanation: [
        'I: $\\sqrt{35} < \\sqrt{36} = 6$, więc $4 + \\sqrt{35} < 10$.',
        'II: $\\sqrt{17} > \\sqrt{16} = 4$, więc $6 + \\sqrt{17} > 10$.',
        'III: $\\sqrt{48} < 7$, więc $17 - \\sqrt{48} > 10$.',
        'IV: $\\sqrt{26} > 5$, więc $15 - \\sqrt{26} < 10$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-05', skill: 'Dzielenie z resztą', number: 5, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Adam przygotował karty do gry z czterech arkuszy kartonu. Najpierw podzielił każdy arkusz kartonu na cztery części, a następnie każdą z nich ponownie podzielił na cztery części. Tak powstał komplet kart. W grze bierze udział $5$ graczy, z których każdy otrzymuje jednakową liczbę kart.'],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Adam przygotował ___ karty do gry.', options: [{ label: 'A', text: '$32$' }, { label: 'B', text: '$64$' }], answer: 'B' },
        { text: 'Każdy gracz może otrzymać maksymalnie ___ kart.', options: [{ label: 'C', text: '$12$' }, { label: 'D', text: '$13$' }], answer: 'C' },
      ],
      explanation: [
        'Kart: $4 \\cdot 4 \\cdot 4 = 64$.',
        '$64 : 5 = 12$ reszty $4$. Po $13$ kart potrzeba by $65$ kart.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-06', skill: 'Stosunek i procent', number: 6, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Dorota sporządziła z cukru i wody syrop do deseru. Stosunek masy cukru do masy wody w tym syropie jest równy $5 : 3$.'],
      instruction: 'Ile procent masy tego syropu stanowi masa cukru? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$25\\%$' }, { label: 'B', text: '$37{,}5\\%$' }, { label: 'C', text: '$40\\%$' }, { label: 'D', text: '$60\\%$' }, { label: 'E', text: '$62{,}5\\%$' }],
      answer: 'E',
      explanation: [
        'Syrop to $5 + 3 = 8$ równych części, z czego cukier to $5$.',
        '$\\frac{5}{8} = 0{,}625 = 62{,}5\\%$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-07', skill: 'Średnia arytmetyczna', number: 7, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['W pewnej firmie zatrudnionych jest więcej niż $10$ pracowników. Połowa z nich zarabia po $3000$ zł, a druga połowa – po $4000$ zł.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Średnia arytmetyczna zarobków w tej firmie jest równa $3500$ zł.', answer: 'P' },
        { text: 'Gdy z pracy w tej firmie zrezygnują dwie osoby, z których jedna zarabia $3000$ zł, a druga $4000$ zł, to średnia arytmetyczna zarobków się nie zmieni.', answer: 'P' },
      ],
      explanation: [
        'Gdy po równo jest osób z $3000$ i $4000$ zł, średnia to $\\frac{3000 + 4000}{2} = 3500$ zł.',
        'Po odejściu jednej osoby z każdej grupy grupy nadal są równe, więc średnia nadal wynosi $3500$ zł.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-08', skill: 'Mnożenie sum algebraicznych', number: 8, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wyrażenie $(2a + 3b)(3b - 2a)$ jest równe',
      options: [{ label: 'A', text: '$4a^2 - 12ab + 9b^2$' }, { label: 'B', text: '$9b^2 + 12ab + 4a^2$' }, { label: 'C', text: '$9b^2 - 4a^2$' }, { label: 'D', text: '$4a^2 - 9b^2$' }],
      answer: 'C',
      explanation: [
        'Mnożymy wyraz po wyrazie: $2a \\cdot 3b - 2a \\cdot 2a + 3b \\cdot 3b - 3b \\cdot 2a$.',
        '$6ab - 4a^2 + 9b^2 - 6ab = 9b^2 - 4a^2$. Wyrazy z $ab$ się znoszą.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-09', skill: 'Środek odcinka w układzie współrzędnych', number: 9, points: 1, kind: 'choice', dzialy: ['figury-plaskie'], tagi: ['wykres'],
      intro: ['W układzie współrzędnych wyznaczono odcinek o końcach w punktach $K$ i $L$. Punkty te mają współrzędne $K = (-17, 6)$ oraz $L = (15, -4)$.'],
      figure: { src: QUADS_9, alt: 'Cztery układy współrzędnych. A: zakropkowana I ćwiartka (x > 0, y > 0). B: zakropkowana II ćwiartka (x < 0, y > 0). C: zakropkowana cała część pod osią x. D: zakropkowana IV ćwiartka (x > 0, y < 0).', width: 450 },
      instruction: 'Na którym rysunku zakropkowana część płaszczyzny zawiera środek odcinka $KL$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Rysunek A.' }, { label: 'B', text: 'Rysunek B.' }, { label: 'C', text: 'Rysunek C.' }, { label: 'D', text: 'Rysunek D.' }],
      answer: 'B',
      explanation: [
        'Środek: $\\left(\\frac{-17 + 15}{2}, \\frac{6 + (-4)}{2}\\right) = (-1, 1)$.',
        'Ma ujemne $x$ i dodatnie $y$, więc leży w lewej górnej ćwiartce – na rysunku B.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-10', skill: 'Obwód figury złożonej', number: 10, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Kwadrat o boku $a$ przedstawiony na rysunku I rozcięto na dwa przystające prostokąty, z których ułożono figurę, jak na rysunku II. Pole ułożonej figury jest równe polu kwadratu.'],
      figure: { src: SQ_10, alt: 'Rysunek I: kwadrat przecięty linią przerywaną w połowie wysokości. Rysunek II: jeden prostokąt leży poziomo, a drugi stoi na nim pionowo.', width: 280 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Obwód ułożonej figury jest większy o $1{,}5a$ od obwodu kwadratu.', answer: 'F' },
        { text: 'Obwód ułożonej figury jest równy $5a$.', answer: 'P' },
      ],
      explanation: [
        'Każdy prostokąt ma boki $a$ i $\\frac{a}{2}$, a obwód $3a$.',
        'Dwa obwody to $6a$, ale na styku znika dwa razy odcinek $\\frac{a}{2}$: $6a - a = 5a$.',
        'Kwadrat ma obwód $4a$, więc figura ma obwód większy o $a$, a nie o $1{,}5a$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-11', skill: 'Cechy przystawania trójkątów', number: 11, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono trzy trójkąty.'],
      figure: { src: TRIS_11, alt: 'Trójkąt ABC: kąt A 45°, kąt C 76°, bok BC = 7. Trójkąt KLM: kąt M 49°, kąt L 55°, bok KL = 7. Trójkąt PQR: kąt P 55°, kąt R 76°, bok PR = 7.', width: 470 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Na podstawie informacji przedstawionych na rysunku można stwierdzić, że',
      options: [
        { label: 'A', text: 'trójkąt $ABC$ jest przystający do trójkąta $KLM$.' },
        { label: 'B', text: 'trójkąt $KLM$ jest przystający do trójkąta $PQR$.' },
        { label: 'C', text: 'trójkąt $PQR$ jest przystający do trójkąta $ABC$.' },
        { label: 'D', text: 'wszystkie trójkąty są do siebie przystające.' },
      ],
      answer: 'B',
      explanation: [
        'Uzupełniamy trzecie kąty: w $ABC$ przy $B$ jest $59°$, w $KLM$ przy $K$ jest $76°$, w $PQR$ przy $Q$ jest $49°$.',
        'W $KLM$ bok $7$ leży między kątami $76°$ i $55°$. W $PQR$ też: między $55°$ i $76°$. Cecha kąt–bok–kąt.',
        '$ABC$ ma inne kąty ($45°$, $59°$, $76°$), więc nie przystaje do pozostałych.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-12', skill: 'Kąty w równoległoboku i trójkącie', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono równoległobok $ABCD$ i trójkąt równoramienny $AED$, w którym $|DE| = |AE|$. Miara kąta $BCE$ jest równa $106°$.'],
      figure: { src: PAR_12, alt: 'Równoległobok ABCD (D lewy górny, C prawy górny, A lewy dolny, B prawy dolny). Punkt E na boku DC połączony z A. Kąt przy C ma 106°; zaznaczono kąt AEC.', width: 270 },
      instruction: 'Jaką miarę ma kąt $AEC$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$148°$' }, { label: 'B', text: '$122°$' }, { label: 'C', text: '$74°$' }, { label: 'D', text: '$58°$' }],
      answer: 'A',
      explanation: [
        'W równoległoboku kąty przy jednym boku sumują się do $180°$: kąt przy $D$ ma $180° - 106° = 74°$.',
        'Trójkąt $AED$ jest równoramienny z ramionami $DE$ i $AE$, więc kąty przy $D$ i $A$ są równe: po $74°$. Kąt $AED = 180° - 148° = 32°$.',
        'Kąty $AED$ i $AEC$ są przyległe: $180° - 32° = 148°$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-13', skill: 'Twierdzenie Pitagorasa – dwa trójkąty', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Na rysunku przedstawiono czworokąt zbudowany z dwóch trójkątów prostokątnych. Dane są długości boków $|AB| = |BC| = 1$ oraz $|AD| = \\sqrt{2}$.'],
      figure: { src: QUAD_13, alt: 'Czworokąt ABCD podzielony przekątną BD. Kąt prosty przy A w trójkącie ABD i kąt prosty przy B w trójkącie BCD.', width: 200 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Długość boku $CD$ jest równa',
      options: [{ label: 'A', text: '$\\sqrt{3}$' }, { label: 'B', text: '$2$' }, { label: 'C', text: '$3$' }, { label: 'D', text: '$2\\sqrt{2}$' }],
      answer: 'B',
      explanation: [
        'Trójkąt $ABD$: $|BD|^2 = 1^2 + (\\sqrt{2})^2 = 3$.',
        'Trójkąt $DBC$ z kątem prostym przy $B$: $|CD|^2 = |BD|^2 + |BC|^2 = 3 + 1 = 4$, więc $|CD| = 2$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-14', skill: 'Sześciany liczb', number: 14, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki', 'bryly'], tagi: ['tekstowe'],
      intro: ['W koszu były $203$ jednakowe sześcienne klocki. Zbudowano z nich możliwie największy sześcian, a pozostałe odłożono.'],
      instruction: 'Ile klocków odłożono? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$150$' }, { label: 'B', text: '$125$' }, { label: 'C', text: '$78$' }, { label: 'D', text: '$53$' }],
      answer: 'C',
      explanation: [
        '$5^3 = 125$, a $6^3 = 216$ – to już za dużo.',
        'Największy sześcian ma $125$ klocków, odłożono $203 - 125 = 78$.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-15', skill: 'Krawędzie ostrosłupa', number: 15, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono fragment siatki ostrosłupa prawidłowego czworokątnego.'],
      figure: { src: NET_15, alt: 'Kwadrat o boku 40 cm i przyłożony do niego trójkąt o ramionach 50 cm i 50 cm.', width: 260 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Suma długości wszystkich krawędzi tego ostrosłupa jest równa',
      options: [{ label: 'A', text: '$560$ cm' }, { label: 'B', text: '$360$ cm' }, { label: 'C', text: '$260$ cm' }, { label: 'D', text: '$220$ cm' }],
      answer: 'B',
      explanation: [
        'Ostrosłup czworokątny ma $4$ krawędzie podstawy (po $40$ cm) i $4$ krawędzie boczne (po $50$ cm).',
        '$4 \\cdot 40 + 4 \\cdot 50 = 160 + 200 = 360$ cm.',
      ],
    },
    {
      id: 'cke-2019-kwiecien-16', skill: 'Diagram kołowy i procent', number: 16, points: 2, kind: 'open', dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'], tagi: ['wykres', 'tekstowe'],
      intro: ['Na diagramie przedstawiono informacje, jaki procent meczów w ciągu całego sezonu drużyna piłkarska zakończyła wygraną, jaki – przegraną, a jaki – remisem.'],
      figure: { src: PIE_16, alt: 'Diagram kołowy: mecze wygrane 25%, mecze zremisowane 45%, mecze przegrane – bez podanego procentu.', width: 340 },
      instruction: 'W ciągu całego sezonu drużyna wygrała $10$ meczów. Ile meczów w sezonie ta drużyna przegrała? Zapisz obliczenia.',
      hint: 'Ile procent meczów przegrano? $10$ meczów to $25\\%$ – ile meczów rozegrano w ogóle?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie liczby przegranych meczów (12).' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby przegranych meczów LUB obliczenie liczby wszystkich rozegranych meczów (40).' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Wszystkie mecze', steps: [
          'Przegrane: $100\\% - 25\\% - 45\\% = 30\\%$.',
          '$10$ meczów to $25\\% = \\frac{1}{4}$, więc wszystkich meczów było $40$.',
          '$30\\%$ z $40$ to $12$ meczów.',
        ] },
        { label: 'Proporcja', steps: [
          '$25\\%$ to $10$ meczów, więc $5\\%$ to $2$ mecze.',
          '$30\\% = 6 \\cdot 5\\%$, czyli $6 \\cdot 2 = 12$ meczów.',
        ] },
      ],
      finalAnswer: '12',
      explanation: [],
    },
    {
      id: 'cke-2019-kwiecien-17', skill: 'Droga, prędkość i czas', number: 17, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Samochód osobowy przebył drogę $120$ km w czasie $75$ minut. Prędkość średnia busa na tej samej trasie wyniosła $80\\,\\frac{\\text{km}}{\\text{h}}$.'],
      instruction: 'O ile krótszy był czas przejazdu tej drogi samochodem osobowym od czasu przejazdu busem? Zapisz obliczenia.',
      hint: 'Policz, ile czasu bus jedzie $120$ km.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: wyznaczenie różnicy czasu (15 minut lub 1/4 godziny).' },
        { points: 1, description: 'Poprawny sposób obliczenia czasu jazdy busa LUB poprawny sposób obliczenia, o ile kilometrów mniej przejechał bus od samochodu w ciągu 75 minut LUB poprawny sposób obliczenia różnicy czasu potrzebnego na pokonanie tej samej drogi przez oba pojazdy.' },
        { points: 0, description: 'Rozwiązanie, w którym nie dokonano istotnego postępu.' },
      ],
      solutions: [
        { label: 'Czas busa', steps: [
          'Bus: $120 : 80 = 1{,}5$ h $= 90$ minut.',
          'Różnica: $90 - 75 = 15$ minut.',
        ] },
      ],
      finalAnswer: '15 minut',
      explanation: [],
    },
    {
      id: 'cke-2019-kwiecien-18', skill: 'Uzasadnianie z wyrażeniem algebraicznym', number: 18, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['Adam zamówił bukiet złożony tylko z goździków i róż, w którym goździków było $2$ razy więcej niż róż. Jedna róża kosztowała $4$ zł, a cena jednego goździka wynosiła $3$ zł.'],
      instruction: 'Czy wszystkie kwiaty w tym bukiecie mogły kosztować $35$ zł? Uzasadnij odpowiedź.',
      hint: 'Zapisz koszt bukietu, gdy róż jest $r$. Przez co ten koszt zawsze się dzieli?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne uzasadnienie, że bukiet nie może kosztować 35 zł.' },
        { points: 1, description: 'Zapisanie poprawnego równania z jedną niewiadomą LUB wyrażenia algebraicznego z jedną zmienną opisującego koszt bukietu LUB poprawny sposób obliczenia kosztów co najmniej dwóch różnych bukietów spełniających warunki zadania.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wyrażenie', steps: [
          'Róż: $r$, goździków: $2r$. Koszt: $4r + 3 \\cdot 2r = 10r$ zł.',
          'Koszt zawsze jest wielokrotnością $10$, a $35$ nie dzieli się przez $10$ ($10r = 35$ daje $r = 3{,}5$ – pół róży).',
          'Odpowiedź: nie, bukiet nie mógł kosztować $35$ zł.',
        ] },
        { label: 'Zestawy', steps: [
          'Zestaw „$1$ róża i $2$ goździki” kosztuje $4 + 6 = 10$ zł. Bukiet składa się z całych zestawów.',
          'Możliwe ceny: $10$, $20$, $30$, $40$ zł… Wśród nich nie ma $35$ zł.',
        ] },
      ],
      finalAnswer: 'Nie – koszt zawsze jest wielokrotnością 10 zł',
      explanation: [],
    },
    {
      id: 'cke-2019-kwiecien-19', skill: 'Ułamki w zadaniu tekstowym', number: 19, points: 3, kind: 'open', dzialy: ['liczby', 'wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Z okazji dnia sportu w godzinach od $9{:}00$ do $12{:}00$ przeprowadzono połowę z wszystkich konkurencji zaplanowanych na cały dzień, a między $12{:}00$ a $14{:}00$ – jeszcze $\\frac{1}{3}$ z pozostałych. O godzinie $14{:}00$ z powodu deszczu zakończono zawody. W tym dniu nie przeprowadzono $12$ zaplanowanych konkurencji.'],
      instruction: 'Ile konkurencji planowano przeprowadzić podczas całego dnia sportu? Zapisz obliczenia.',
      hint: 'Po $12{:}00$ została połowa. Jaką część tej połowy przeprowadzono, a jaką nie?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie liczby zaplanowanych konkurencji (36).' },
        { points: 2, description: 'Ustalenie, że 12 konkurencji stanowi 1/3 wszystkich zaplanowanych LUB zapisanie równania pozwalającego wyznaczyć liczbę konkurencji LUB obliczenie połowy zaplanowanych konkurencji (18).' },
        { points: 1, description: 'Opisanie, jaką częścią wszystkich są konkurencje z godzin 12–14 (1/2 · 1/3 = 1/6) LUB opisanie ich liczby wyrażeniem algebraicznym LUB sposób obliczenia połowy zaplanowanych konkurencji LUB ustalenie, że 12 to 2/3 połowy (z komentarzem).' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania. Uwaga: przy metodzie prób i błędów 3 pkt za sprawdzenie co najmniej dwóch przypadków, w tym poprawnego, z odpowiedzią; 2 pkt bez odpowiedzi; 1 pkt za sprawdzenie tylko poprawnego przypadku.' },
      ],
      solutions: [
        { label: 'Części', steps: [
          'Po $12{:}00$ została połowa konkurencji. Z niej przeprowadzono $\\frac{1}{3}$, a nie przeprowadzono $\\frac{2}{3}$.',
          '$\\frac{2}{3}$ połowy to $12$, więc połowa to $18$.',
          'Wszystkich zaplanowano $36$.',
        ] },
        { label: 'Równanie', steps: [
          '$x$ – liczba zaplanowanych konkurencji. Przeprowadzono $\\frac{1}{2}x + \\frac{1}{3} \\cdot \\frac{1}{2}x = \\frac{2}{3}x$.',
          'Nie przeprowadzono $\\frac{1}{3}x = 12$, więc $x = 36$.',
        ] },
      ],
      finalAnswer: '36',
      explanation: [],
    },
    {
      id: 'cke-2019-kwiecien-20', skill: 'Pole prostokąta i proporcja boków', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Prostokątną działkę o powierzchni $3750$ m$^2$ podzielono na trzy prostokątne działki o jednakowych wymiarach, w sposób przedstawiony na rysunku.'],
      figure: { src: PLOT_20, alt: 'Prostokąt podzielony na trzy jednakowe prostokąty: jeden wąski pionowy po lewej przez całą wysokość, a po prawej dwa poziome jeden nad drugim.', width: 150 },
      instruction: 'Jakie wymiary miała działka przed podziałem? Zapisz obliczenia.',
      hint: 'Porównaj lewą działkę z prawymi: wysokość lewej to dwie wysokości prawej.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie wymiarów działki przed podziałem (50 m i 75 m).' },
        { points: 2, description: 'Poprawny sposób obliczenia jednego wymiaru prostokąta.' },
        { points: 1, description: 'Ustalenie, że wymiary małej działki są w stosunku 2 : 1 LUB że wymiary dużej działki są w stosunku 3 : 2. Uwaga: podanie wymiarów bez sposobu obliczenia daje 1 punkt.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Boki małej działki', steps: [
          'Mała działka ma boki $x$ (krótszy) i $2x$ (dłuższy): lewa stoi pionowo, a dwie prawe ułożone jedna na drugiej mają razem wysokość $2x$.',
          'Pole małej działki: $3750 : 3 = 1250$ m$^2$, czyli $2x^2 = 1250$, $x^2 = 625$, $x = 25$ m.',
          'Duża działka: szerokość $x + 2x = 75$ m, wysokość $2x = 50$ m.',
        ] },
      ],
      finalAnswer: '75 m × 50 m',
      explanation: [],
    },
    {
      id: 'cke-2019-kwiecien-21', skill: 'Twierdzenie Pitagorasa i obwody', number: 21, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Paweł wyciął z kartonu trójkąt prostokątny $ABC$ o przyprostokątnych $12$ cm i $16$ cm (rysunek I). Następnie połączył środki dłuższej przyprostokątnej i przeciwprostokątnej linią przerywaną równoległą do krótszej przyprostokątnej, a potem rozciął trójkąt $ABC$ wzdłuż tej linii na dwie figury. Z tych figur złożył trapez $PRST$ (rysunek II).'],
      figure: { src: CUT_21, alt: 'Rysunek I: trójkąt prostokątny ABC z kątem prostym przy A, |AB| = 12 cm, |AC| = 16 cm, linia przerywana w połowie wysokości. Rysunek II: trapez PRST złożony z odciętego trójkąta (po lewej) i dolnego trapezu (po prawej), z pionowym odcinkiem z T.', width: 320 },
      instruction: 'Oblicz różnicę obwodów trójkąta $ABC$ i trapezu $PRST$. Zapisz obliczenia.',
      hint: 'Policz przeciwprostokątną. Jakie boki ma odcięty trójkąt i gdzie trafia w trapezie?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie różnicy obwodów trójkąta ABC i trapezu PRST (4 cm).' },
        { points: 2, description: 'Przedstawienie poprawnego sposobu obliczenia obwodu trójkąta ABC i obwodu trapezu PRST LUB poprawnego sposobu obliczenia różnicy obwodów LUB obliczenie obwodu trapezu (44).' },
        { points: 1, description: 'Przedstawienie poprawnego sposobu obliczenia długości przeciwprostokątnej trójkąta ABC.' },
        { points: 0, description: 'Rozwiązanie błędne lub brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Oba obwody', steps: [
          '$|BC| = \\sqrt{12^2 + 16^2} = \\sqrt{400} = 20$ cm. Obwód $ABC$: $12 + 16 + 20 = 48$ cm.',
          'Linia cięcia łączy środki boków, więc ma długość $6$ cm i dzieli $AC$ na $8 + 8$, a $BC$ na $10 + 10$.',
          'Odcięty trójkąt ma boki $6$, $8$, $10$. Dolny kawałek to trapez o bokach $12$, $8$, $6$, $10$.',
          'Trapez $PRST$: podstawy $6 + 12 = 18$ i $6$, ramiona po $10$. Obwód: $18 + 6 + 10 + 10 = 44$ cm.',
          'Różnica: $48 - 44 = 4$ cm.',
        ] },
      ],
      finalAnswer: '4 cm',
      explanation: [],
    },
  ],
};

export default sheet;
