// Próbny egzamin ósmoklasisty z matematyki, 15 grudnia 2026 (CKE, arkusz OMAP-100-2612).
// Nowy układ: 21 zadań (15 zamkniętych po 1 pkt, 6 otwartych), razem 30 pkt.
// Treść zadań przepisana z arkusza CKE. Rysunki narysowane na nowo. Odpowiedzi, wyjaśnienia
// i wskazówki opracowane samodzielnie (bez opracowań innych serwisów).
// UWAGA: kryteria oceniania zadań 16–21 są TYMCZASOWE, napisane w stylu CKE. Do podmiany na
// „Zasady oceniania rozwiązań zadań” OMAP-100-2612 (CKE opublikowała je 16.12.2026).
import type { Sheet } from '../types.js';

const INK = '#1D1B19';
const GRID = '#E4DFD8';
const SHADE = '#F2B33D55';
const FONT = 'font-family="DM Sans, sans-serif"';
const f1 = (n: number) => n.toFixed(1);

/** Zad. 1: masy metali w próbce stopu. */
const METALE = (() => {
  const vals = [220, 140, 80, 40, 20];
  const labels = ['tytan', 'skand', 'glin', 'magnez', 'lit'];
  const x0 = 56, y0 = 222, h = 190, w = 330;
  const Y = (v: number) => y0 - (v / 250) * h;
  let g = '';
  for (let v = 0; v <= 250; v += 10) g += `<line x1="${x0}" x2="${x0 + w}" y1="${f1(Y(v))}" y2="${f1(Y(v))}" stroke="${v % 50 === 0 ? '#C9C2B8' : GRID}"/>`;
  for (let v = 0; v <= 250; v += 50) g += `<text x="${x0 - 6}" y="${f1(Y(v) + 4)}" text-anchor="end" font-size="11">${v}</text>`;
  vals.forEach((v, i) => {
    const cx = x0 + 36 + i * 66;
    g += `<rect x="${cx - 13}" y="${f1(Y(v))}" width="26" height="${f1(y0 - Y(v))}" fill="#2F6B47"/>`;
    g += `<text x="${cx}" y="${y0 + 16}" text-anchor="middle" font-size="12">${labels[i]}</text>`;
  });
  g += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${f1(Y(250))}" stroke="${INK}"/><line x1="${x0}" x2="${x0 + w}" y1="${y0}" y2="${y0}" stroke="${INK}"/>`;
  g += `<text x="6" y="${f1(Y(250) - 8)}" font-size="11">masa, g</text><text x="${x0 + w / 2}" y="${y0 + 34}" text-anchor="middle" font-size="12">nazwa metalu</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 264" ${FONT} fill="${INK}">${g}</svg>`;
})();

/** Zad. 9: trójkąt prostokątny ABC (kąt prosty przy A), punkt D na BC, kąt ADB = 110°. */
const TROJKAT_9 = (() => {
  const b = 10, c = b * Math.tan(Math.PI / 6); // kąt przy B = 30°
  // D: przecięcie BC z półprostą z A pod kątem 40° do AB (bo kąt BAD = 40°).
  const t = Math.tan((40 * Math.PI) / 180);
  const dx = 1 / (1 / b + t / c), dy = t * dx;
  const s = 26, ox = 30, oy = 190;
  const X = (x: number) => f1(ox + x * s), Y = (y: number) => f1(oy - y * s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" ${FONT} fill="${INK}" font-size="14">
<polygon points="${X(0)},${Y(0)} ${X(b)},${Y(0)} ${X(0)},${Y(c)}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<line x1="${X(0)}" y1="${Y(0)}" x2="${X(dx)}" y2="${Y(dy)}" stroke="${INK}" stroke-width="1.8"/>
<polyline points="${X(0)},${f1(oy - 12)} ${f1(ox + 12)},${f1(oy - 12)} ${f1(ox + 12)},${Y(0)}" fill="none" stroke="${INK}"/>
<text x="${f1(ox - 16)}" y="${f1(oy + 6)}" font-style="italic">A</text><text x="${f1(ox + b * s + 6)}" y="${f1(oy + 6)}" font-style="italic">B</text>
<text x="${f1(ox - 6)}" y="${f1(oy - c * s - 8)}" font-style="italic">C</text><text x="${f1(ox + dx * s + 6)}" y="${f1(oy - dy * s - 6)}" font-style="italic">D</text>
<text x="${f1(ox + 6)}" y="${f1(oy - c * s + 30)}" font-size="12">60°</text><text x="${f1(ox + b * s - 50)}" y="${f1(oy - 6)}" font-size="12">30°</text>
<text x="${f1(ox + dx * s - 8)}" y="${f1(oy - dy * s + 26)}" font-size="12">110°</text></svg>`;
})();

/** Zad. 10: czworokąt ABCD w układzie współrzędnych. */
const UKLAD_10 = (() => {
  const s = 26, ox = 6 * s, oy = 5 * s; // x od −5 do 6, y od −3 do 4
  const X = (x: number) => ox + x * s, Y = (y: number) => oy - y * s;
  let g = '';
  for (let x = -5; x <= 6; x++) g += `<line x1="${X(x)}" x2="${X(x)}" y1="${Y(4)}" y2="${Y(-3)}" stroke="${GRID}"/>`;
  for (let y = -3; y <= 4; y++) g += `<line x1="${X(-5)}" x2="${X(6)}" y1="${Y(y)}" y2="${Y(y)}" stroke="${GRID}"/>`;
  g += `<line x1="${X(-5)}" x2="${X(6) + 8}" y1="${Y(0)}" y2="${Y(0)}" stroke="${INK}"/><polygon points="${X(6) + 12},${Y(0)} ${X(6) + 2},${Y(0) - 5} ${X(6) + 2},${Y(0) + 5}"/>`;
  g += `<line x1="${X(0)}" x2="${X(0)}" y1="${Y(-3)}" y2="${Y(4) - 8}" stroke="${INK}"/><polygon points="${X(0)},${Y(4) - 12} ${X(0) - 5},${Y(4) - 2} ${X(0) + 5},${Y(4) - 2}"/>`;
  g += `<text x="${X(6) + 4}" y="${Y(0) + 18}" font-style="italic">x</text><text x="${X(0) + 8}" y="${Y(4) - 2}" font-style="italic">y</text>`;
  g += `<text x="${X(1) - 4}" y="${Y(0) + 16}" font-size="12">1</text><text x="${X(0) - 12}" y="${Y(1) + 4}" font-size="12">1</text>`;
  const P: Record<string, [number, number]> = { A: [-1, -2], B: [4, 1], C: [2, 3], D: [-4, 1] };
  g += `<polygon points="${['A', 'B', 'C', 'D'].map((k) => `${X(P[k][0])},${Y(P[k][1])}`).join(' ')}" fill="#E0362C14" stroke="${INK}" stroke-width="1.8"/>`;
  const off: Record<string, [number, number]> = { A: [-16, 14], B: [6, 16], C: [4, -6], D: [-16, -6] };
  for (const k of Object.keys(P)) g += `<circle cx="${X(P[k][0])}" cy="${Y(P[k][1])}" r="3"/><text x="${X(P[k][0]) + off[k][0]}" y="${Y(P[k][1]) + off[k][1]}" font-style="italic">${k}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${12 * s + 24} ${8 * s + 20}" ${FONT} fill="${INK}" font-size="14">${g}</svg>`;
})();

/** Zad. 14: prostokąt KLMN z półkolem o średnicy MN. */
const FIGURA_14 = (() => {
  const s = 26, ox = 30, oy = 214; // K(0,0) L(6,0) M(6,4) N(0,4)
  const X = (x: number) => ox + x * s, Y = (y: number) => oy - y * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 236" ${FONT} fill="${INK}" font-size="14">
<path d="M${X(0)},${Y(0)} L${X(6)},${Y(0)} L${X(6)},${Y(4)} A${3 * s},${3 * s} 0 0 0 ${X(0)},${Y(4)} Z" fill="#DCEBDF" stroke="${INK}" stroke-width="1.8"/>
<line x1="${X(0)}" y1="${Y(4)}" x2="${X(6)}" y2="${Y(4)}" stroke="${INK}" stroke-width="1.2"/>
<text x="${X(0) - 16}" y="${Y(0) + 6}" font-style="italic">K</text><text x="${X(6) + 6}" y="${Y(0) + 6}" font-style="italic">L</text>
<text x="${X(6) + 6}" y="${Y(4) + 5}" font-style="italic">M</text><text x="${X(0) - 18}" y="${Y(4) + 5}" font-style="italic">N</text>
<text x="${X(3)}" y="${Y(4) - 3 * s - 8}" text-anchor="middle">Figura ℱ</text></svg>`;
})();

/** Zad. 15: graniastosłup prosty o podstawie trójkąta prostokątnego (przyprostokątne 9 i 12, wysokość 10). */
const GRAN_15 = (() => {
  // Rzut: przednia krawędź podstawy (przeciwprostokątna) pozioma, wierzchołek kąta prostego z tyłu.
  const L = [40, 190], R = [220, 190], Bk = [130, 140], hgt = 110;
  const up = (p: number[]) => [p[0], p[1] - hgt];
  const pt = (p: number[]) => `${p[0]},${p[1]}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 210" ${FONT} fill="${INK}" font-size="14">
<polygon points="${pt(L)} ${pt(R)} ${pt(up(R))} ${pt(up(L))}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.6"/>
<polygon points="${pt(up(L))} ${pt(up(R))} ${pt(up(Bk))}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.6"/>
<line x1="${L[0]}" y1="${L[1]}" x2="${Bk[0]}" y2="${Bk[1]}" stroke="${INK}" stroke-dasharray="5 4"/>
<line x1="${R[0]}" y1="${R[1]}" x2="${Bk[0]}" y2="${Bk[1]}" stroke="${INK}" stroke-dasharray="5 4"/>
<line x1="${Bk[0]}" y1="${Bk[1]}" x2="${Bk[0]}" y2="${Bk[1] - hgt}" stroke="${INK}" stroke-dasharray="5 4"/>
<path d="M${Bk[0] - 12},${Bk[1] + 6} Q${Bk[0]},${Bk[1] + 16} ${Bk[0] + 14},${Bk[1] + 5}" fill="none" stroke="${INK}"/><circle cx="${Bk[0]}" cy="${Bk[1] + 8}" r="1.6"/>
<text x="${(L[0] + Bk[0]) / 2 - 18}" y="${(L[1] + Bk[1]) / 2 + 2}">9</text><text x="${(R[0] + Bk[0]) / 2 + 2}" y="${(R[1] + Bk[1]) / 2 + 2}">12</text>
<text x="${R[0] + 8}" y="${R[1] - hgt / 2 + 5}">10</text></svg>`;
})();

/** Zad. 19: prostokąt ABCD i trójkąt KLM (środki boków AB, BC, CD). */
const PROSTOKAT_19 = (() => {
  const ox = 30, oy = 150, w = 230, h = 110;
  const A = [ox, oy], B = [ox + w, oy], C = [ox + w, oy - h], D = [ox, oy - h];
  const K = [ox + w / 2, oy], Lp = [ox + w, oy - h / 2], M = [ox + w / 2, oy - h];
  const pt = (p: number[]) => `${p[0]},${p[1]}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 175" ${FONT} fill="${INK}" font-size="14" font-style="italic">
<polygon points="${pt(A)} ${pt(B)} ${pt(C)} ${pt(D)}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
<polygon points="${pt(K)} ${pt(Lp)} ${pt(M)}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<text x="${A[0] - 16}" y="${A[1] + 16}">A</text><text x="${B[0] + 4}" y="${B[1] + 16}">B</text><text x="${C[0] + 4}" y="${C[1] - 6}">C</text><text x="${D[0] - 16}" y="${D[1] - 6}">D</text>
<text x="${K[0] - 5}" y="${K[1] + 18}">K</text><text x="${Lp[0] + 6}" y="${Lp[1] + 5}">L</text><text x="${M[0] - 6}" y="${M[1] - 6}">M</text></svg>`;
})();

/** Zad. 20: kwadrat ABCD (bok 5), odcinek EF ∥ AD, |DF| = 1, przekątna AC przecina EF w P. */
const KWADRAT_20 = (() => {
  const s = 34, ox = 28, oy = 196;
  const X = (x: number) => ox + x * s, Y = (y: number) => oy - y * s;
  const p = (x: number, y: number) => `${X(x)},${Y(y)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 222" ${FONT} fill="${INK}" font-size="14" font-style="italic">
<polygon points="${p(0, 0)} ${p(1, 1)} ${p(1, 5)} ${p(0, 5)}" fill="${SHADE}"/>
<polygon points="${p(1, 0)} ${p(5, 0)} ${p(5, 5)} ${p(1, 1)}" fill="${SHADE}"/>
<polygon points="${p(0, 0)} ${p(5, 0)} ${p(5, 5)} ${p(0, 5)}" fill="none" stroke="${INK}" stroke-width="1.8"/>
<line x1="${X(1)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(5)}" stroke="${INK}" stroke-width="1.6"/>
<line x1="${X(0)}" y1="${Y(0)}" x2="${X(5)}" y2="${Y(5)}" stroke="${INK}" stroke-width="1.6"/>
<text x="${X(0) - 16}" y="${Y(0) + 6}">A</text><text x="${X(5) + 6}" y="${Y(0) + 6}">B</text><text x="${X(5) + 6}" y="${Y(5) + 4}">C</text><text x="${X(0) - 18}" y="${Y(5) + 4}">D</text>
<text x="${X(1) - 4}" y="${Y(0) + 18}">E</text><text x="${X(1) - 4}" y="${Y(5) - 6}">F</text><text x="${X(1) - 16}" y="${Y(1) - 4}">P</text></svg>`;
})();

/** Zad. 21: graniastosłup prosty o podstawie trapezu prostokątnego ABFE. */
const GRAN_21 = (() => {
  const s = 30, ox = 58, oy = 200;
  const dv = [2.6 * s, -1.4 * s]; // kierunek „w głąb” (krawędź BC)
  const A = [ox, oy], B = [ox + 4 * s, oy + 0.5 * s], E = [ox, oy - 2.5 * s], F = [ox + 4 * s, oy + 0.5 * s - 3.5 * s];
  const back = (q: number[]) => [q[0] + dv[0], q[1] + dv[1]];
  const D = back(A), C = back(B), H = back(E), G = back(F);
  const pt = (q: number[]) => `${f1(q[0])},${f1(q[1])}`;
  const line = (a: number[], b: number[], dash = false) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${INK}" stroke-width="1.6"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
  const lab = (q: number[], t: string, dx: number, dy: number) => `<text x="${f1(q[0] + dx)}" y="${f1(q[1] + dy)}" font-style="italic">${t}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 240" ${FONT} fill="${INK}" font-size="14">
<polygon points="${pt(A)} ${pt(B)} ${pt(F)} ${pt(E)}" fill="#F4F1EC"/>
${line(A, B)}${line(B, F)}${line(F, E)}${line(E, A)}${line(B, C)}${line(C, G)}${line(G, F)}${line(G, H)}${line(H, E)}
${line(A, D, true)}${line(D, C, true)}${line(D, H, true)}
${lab(A, 'A', -16, 6)}${lab(B, 'B', -4, 20)}${lab(C, 'C', 6, 8)}${lab(D, 'D', -16, -4)}${lab(E, 'E', -16, 4)}${lab(F, 'F', 6, 14)}${lab(G, 'G', 4, -6)}${lab(H, 'H', -8, -8)}
<text x="${ox - 8}" y="${oy - 1.1 * s}" font-size="13" text-anchor="end">2,5 cm</text><text x="${ox + 1.5 * s}" y="${oy + 0.6 * s + 16}" font-size="13">4 cm</text>
<text x="${f1(C[0] + 8)}" y="${f1((C[1] + G[1]) / 2 + 4)}" font-size="13">3,5 cm</text></svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2026-grudzien',
  name: 'Próbny egzamin, grudzień 2026',
  date: '2026-12-15',
  source: 'Arkusz próbny CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2026-gru-01', skill: 'Odczyt diagramu słupkowego i porównywanie ilorazowe', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'liczby'], tagi: ['wykres'],
      intro: ['Pewien stop składa się z pięciu metali: z tytanu, ze skandu, z glinu, z magnezu oraz z litu. Na diagramie przedstawiono masę każdego z tych pięciu metali w badanej próbce tego stopu.'],
      figure: { src: METALE, alt: 'Diagram słupkowy mas metali w gramach: tytan 220, skand 140, glin 80, magnez 40, lit 20.', width: 420 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'W badanej próbce tego stopu masa magnezu jest siedem razy mniejsza niż masa tytanu.', answer: 'F' },
        { text: 'W badanej próbce tego stopu łączna masa glinu, magnezu i litu jest mniejsza od masy skandu.', answer: 'F' },
      ],
      explanation: [
        'Z diagramu: tytan $220$ g, skand $140$ g, glin $80$ g, magnez $40$ g, lit $20$ g. Każda kratka to $10$ g.',
        '$220 : 40 = 5{,}5$. Magnez jest $5{,}5$ raza lżejszy od tytanu, a nie $7$ razy. Pierwsze zdanie jest fałszywe.',
        'Glin, magnez i lit: $80 + 40 + 20 = 140$ g, czyli tyle samo co skand, a nie mniej. Drugie zdanie też jest fałszywe.',
      ],
    },
    {
      id: 'cke-2026-gru-02', skill: 'Mnożenie i włączanie czynnika pod pierwiastek', number: 2, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Janek zapisał trzy równości:', 'I. $6\\sqrt{2} \\cdot \\sqrt{8} = 24$', 'II. $5\\sqrt{5} = \\sqrt{125}$', 'III. $\\sqrt{25 - 16} = 1$'],
      instruction: 'Które z równości I–III są prawdziwe? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I, II, III' }, { label: 'B', text: 'Tylko I i II' }, { label: 'C', text: 'Tylko II i III' }, { label: 'D', text: 'Tylko I i III' }],
      answer: 'B',
      explanation: [
        'I: $\\sqrt{2} \\cdot \\sqrt{8} = \\sqrt{16} = 4$, więc $6 \\cdot 4 = 24$. Prawda.',
        'II: $5\\sqrt{5} = \\sqrt{25} \\cdot \\sqrt{5} = \\sqrt{125}$. Prawda.',
        'III: najpierw działanie pod pierwiastkiem: $\\sqrt{25 - 16} = \\sqrt{9} = 3$, a nie $1$. Fałsz.',
      ],
    },
    {
      id: 'cke-2026-gru-03', skill: 'Działania na potęgach o różnych podstawach', number: 3, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane jest wyrażenie $$\\frac{25^4 \\cdot 5^{12}}{125^6}$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość tego wyrażenia jest równa',
      options: [{ label: 'A', text: '$1$' }, { label: 'B', text: '$25$' }, { label: 'C', text: '$125^8$' }, { label: 'D', text: '$125^{10}$' }],
      answer: 'B',
      explanation: [
        'Sprowadź wszystko do podstawy $5$: $25^4 = (5^2)^4 = 5^8$, a $125^6 = (5^3)^6 = 5^{18}$.',
        'Licznik: $5^8 \\cdot 5^{12} = 5^{20}$.',
        '$5^{20} : 5^{18} = 5^2 = 25$.',
      ],
    },
    {
      id: 'cke-2026-gru-04', skill: 'Mnożenie sum algebraicznych', number: 4, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wyrażenie $(3 - x)(x + 2)$ po poprawnym przekształceniu ma postać',
      options: [{ label: 'A', text: '$-x^2 + 5x - 6$' }, { label: 'B', text: '$-x^2 + x - 6$' }, { label: 'C', text: '$-x^2 + 5x + 6$' }, { label: 'D', text: '$-x^2 + x + 6$' }],
      answer: 'D',
      explanation: [
        'Każdy składnik pierwszego nawiasu mnożymy przez każdy składnik drugiego.',
        '$3 \\cdot x = 3x$, $3 \\cdot 2 = 6$, $(-x) \\cdot x = -x^2$, $(-x) \\cdot 2 = -2x$.',
        'Razem: $-x^2 + 3x - 2x + 6 = -x^2 + x + 6$.',
      ],
    },
    {
      id: 'cke-2026-gru-05', skill: 'Zapis treści zadania równaniem', number: 5, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Stefan wypłacił w bankomacie kwotę $950$ zł w banknotach: $200$ zł, $100$ zł i $50$ zł. Banknotów $100$-złotowych było dwa razy więcej niż banknotów $200$-złotowych i o jeden więcej niż banknotów $50$-złotowych.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeżeli liczbę banknotów $200$-złotowych oznaczymy przez $x$, to sytuację przedstawioną w zadaniu opisuje równanie',
      options: [
        { label: 'A', text: '$200x + 100 \\cdot 2x + 50(2x - 1) = 950$' },
        { label: 'B', text: '$200x + 100 \\cdot 2x + 50(2x + 1) = 950$' },
        { label: 'C', text: '$200 \\cdot 2x + 100x + 50(x + 1) = 950$' },
        { label: 'D', text: '$200 \\cdot 2x + 100x + 50(x - 1) = 950$' },
      ],
      answer: 'A',
      explanation: [
        'Dwusetek jest $x$, setek dwa razy więcej: $2x$.',
        'Setek jest o jeden więcej niż pięćdziesiątek, więc pięćdziesiątek jest o jeden mniej niż setek: $2x - 1$.',
        'Kwota: $200 \\cdot x + 100 \\cdot 2x + 50 \\cdot (2x - 1) = 950$.',
      ],
    },
    {
      id: 'cke-2026-gru-06', skill: 'Procent danej liczby', number: 6, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'],
      intro: ['Dane są liczby $a$ i $b$. Liczba $a$ stanowi $4\\%$ liczby $60$. Liczba $b$ stanowi $8\\%$ liczby $30$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba $a$ jest równa ___.', options: [{ label: 'A', text: '$2{,}4$' }, { label: 'B', text: '$1{,}5$' }], answer: 'A' },
        { text: 'Liczby $a$ i $b$ są ___.', options: [{ label: 'C', text: 'równe' }, { label: 'D', text: 'różne' }], answer: 'C' },
      ],
      explanation: [
        '$4\\% = 0{,}04$, więc $a = 0{,}04 \\cdot 60 = 2{,}4$.',
        '$b = 0{,}08 \\cdot 30 = 2{,}4$. Liczby są równe: dwa razy większy procent z dwa razy mniejszej liczby daje to samo.',
      ],
    },
    {
      id: 'cke-2026-gru-07', skill: 'Dzielenie z resztą', number: 7, points: 1, kind: 'choice', dzialy: ['liczby', 'wyrazenia-rownania'],
      intro: ['Pewną liczbę całkowitą $k$ podzielono przez $9$ i otrzymano iloraz $l$ oraz resztę $3$. Tę samą liczbę $k$ podzielono przez $8$ i otrzymano iloraz o $1$ większy od $l$ oraz resztę $7$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczba $k$ jest równa',
      options: [{ label: 'A', text: '$30$' }, { label: 'B', text: '$57$' }, { label: 'C', text: '$111$' }, { label: 'D', text: '$120$' }],
      answer: 'C',
      explanation: [
        'Z pierwszego dzielenia: $k = 9l + 3$. Z drugiego: $k = 8(l + 1) + 7$.',
        '$9l + 3 = 8l + 15$, więc $l = 12$.',
        '$k = 9 \\cdot 12 + 3 = 111$. Sprawdzenie: $111 : 8 = 13$ reszty $7$, a $13 = 12 + 1$.',
      ],
    },
    {
      id: 'cke-2026-gru-08', skill: 'Średnia arytmetyczna', number: 8, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Dany jest zestaw pięciu liczb: $10$, $19$, $21$, $26$, $29$. Z tego zestawu skreślono jedną liczbę. Średnia arytmetyczna pozostałych czterech liczb jest równa średniej arytmetycznej zestawu tych pięciu liczb.'],
      instruction: 'Którą liczbę skreślono z tego zestawu? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$10$' }, { label: 'B', text: '$19$' }, { label: 'C', text: '$21$' }, { label: 'D', text: '$26$' }, { label: 'E', text: '$29$' }],
      answer: 'C',
      explanation: [
        'Średnia pięciu liczb: $(10 + 19 + 21 + 26 + 29) : 5 = 105 : 5 = 21$.',
        'Średnia się nie zmieni, gdy skreślimy liczbę równą średniej. Sprawdzenie: $(105 - 21) : 4 = 84 : 4 = 21$.',
      ],
    },
    {
      id: 'cke-2026-gru-09', skill: 'Kąty w trójkącie i kąty przyległe', number: 9, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dany jest trójkąt prostokątny $ABC$. Miary kątów ostrych w tym trójkącie są równe $30°$ i $60°$. Na boku $BC$ zaznaczono punkt $D$ oraz poprowadzono odcinek $AD$. Miara kąta $ADB$ jest równa $110°$ (zobacz rysunek).'],
      figure: { src: TROJKAT_9, alt: 'Trójkąt prostokątny ABC z kątem prostym przy A, kątem 60° przy C i 30° przy B. Odcinek AD, gdzie D leży na BC, a kąt ADB ma 110°.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Kąt $BAD$ trójkąta $ABD$ ma miarę $60°$.', answer: 'F' },
        { text: 'Jeden z kątów wewnętrznych trójkąta $ADC$ ma miarę $50°$.', answer: 'P' },
      ],
      explanation: [
        'Trójkąt $ABD$: kąty $110°$ przy $D$ i $30°$ przy $B$, więc $\\angle BAD = 180° - 110° - 30° = 40°$. Pierwsze zdanie jest fałszywe.',
        'Kąt $ADC$ jest przyległy do $ADB$: $180° - 110° = 70°$. W trójkącie $ADC$ przy $C$ jest $60°$, więc $\\angle DAC = 180° - 70° - 60° = 50°$. Drugie zdanie jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2026-gru-10', skill: 'Pole wielokąta w układzie współrzędnych', number: 10, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W układzie współrzędnych $(x, y)$ narysowano czworokąt $ABCD$, przy czym $A = (-1, -2)$, $B = (4, 1)$, $C = (2, 3)$, $D = (-4, 1)$ (zobacz rysunek).'],
      figure: { src: UKLAD_10, alt: 'Układ współrzędnych z kratką. Czworokąt o wierzchołkach A(−1, −2), B(4, 1), C(2, 3), D(−4, 1).', width: 340 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole czworokąta $ABCD$ jest równe',
      options: [{ label: 'A', text: '$16$' }, { label: 'B', text: '$20$' }, { label: 'C', text: '$32$' }, { label: 'D', text: '$40$' }],
      answer: 'B',
      explanation: [
        'Punkty $D$ i $B$ mają tę samą drugą współrzędną ($1$), więc przekątna $DB$ jest pozioma i ma długość $4 - (-4) = 8$.',
        'Dzieli czworokąt na trójkąty $ABD$ i $BCD$. Wysokość z $A$: $1 - (-2) = 3$. Wysokość z $C$: $3 - 1 = 2$.',
        'Pole: $\\frac{1}{2} \\cdot 8 \\cdot 3 + \\frac{1}{2} \\cdot 8 \\cdot 2 = 12 + 8 = 20$.',
      ],
    },
    {
      id: 'cke-2026-gru-11', skill: 'Prędkość i zamiana jednostek', number: 11, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Podczas zawodów lekkoatletycznych Marek przebiegł dystans $600$ metrów w czasie dokładnie $1{,}5$ minuty.'],
      instruction: 'Z jaką prędkością Marek przebiegł ten dystans? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$9\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'B', text: '$15\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'C', text: '$24\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'D', text: '$25\\ \\frac{\\text{km}}{\\text{h}}$' }],
      answer: 'C',
      explanation: [
        'W minutę Marek przebiega $600 : 1{,}5 = 400$ m.',
        'W godzinę (60 minut): $400 \\cdot 60 = 24\\,000$ m $= 24$ km. Prędkość: $24\\ \\frac{\\text{km}}{\\text{h}}$.',
      ],
    },
    {
      id: 'cke-2026-gru-12', skill: 'Skala i pole w rzeczywistości', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Na planie pewnego mieszkania wykonanym w skali $1 : 80$ podłoga sypialni jest prostokątem o wymiarach $5$ cm $\\times$ $4{,}5$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni podłogi tej sypialni w m$^2$ jest równe',
      options: [{ label: 'A', text: '$14{,}4$' }, { label: 'B', text: '$18$' }, { label: 'C', text: '$19$' }, { label: 'D', text: '$22{,}5$' }],
      answer: 'A',
      explanation: [
        'Najpierw prawdziwe wymiary: $5 \\cdot 80 = 400$ cm $= 4$ m oraz $4{,}5 \\cdot 80 = 360$ cm $= 3{,}6$ m.',
        'Pole: $4 \\cdot 3{,}6 = 14{,}4$ m$^2$.',
      ],
    },
    {
      id: 'cke-2026-gru-13', skill: 'Nierówność trójkąta', number: 13, points: 1, kind: 'pair', dzialy: ['figury-plaskie'],
      intro: ['Długości trzech boków trójkąta $\\mathcal{T}$ są liczbami całkowitymi. Jeden z boków tego trójkąta ma długość $9$, a drugi bok ma długość $1$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Trójkąt $\\mathcal{T}$ jest ___.', options: [{ label: 'A', text: 'różnoboczny' }, { label: 'B', text: 'równoramienny' }], answer: 'B' },
        { text: 'Obwód trójkąta $\\mathcal{T}$ jest równy ___.', options: [{ label: 'C', text: '$19$' }, { label: 'D', text: '$18$' }], answer: 'C' },
      ],
      explanation: [
        'Trzeci bok musi być dłuższy niż różnica i krótszy niż suma dwóch pozostałych: $9 - 1 < a < 9 + 1$, czyli $8 < a < 10$.',
        'Jedyna liczba całkowita w tym przedziale to $9$. Boki: $9$, $9$, $1$, więc trójkąt jest równoramienny.',
        'Obwód: $9 + 9 + 1 = 19$.',
      ],
    },
    {
      id: 'cke-2026-gru-14', skill: 'Pole figury złożonej z prostokąta i półkola', number: 14, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Z prostokąta $KLMN$ oraz z połowy koła o średnicy $MN$ zbudowano figurę $\\mathcal{F}$ (zobacz rysunek). Długość odcinka $MN$ jest równa $6$, a długość odcinka $LM$ jest równa $4$.'],
      figure: { src: FIGURA_14, alt: 'Figura złożona z prostokąta KLMN (dolna część) i półkola o średnicy MN nad nim.', width: 220 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole figury $\\mathcal{F}$ jest równe',
      options: [{ label: 'A', text: '$14 + 3\\pi$' }, { label: 'B', text: '$20 + 3\\pi$' }, { label: 'C', text: '$24 + 4{,}5\\pi$' }, { label: 'D', text: '$24 + 9\\pi$' }],
      answer: 'C',
      explanation: [
        'Prostokąt: $6 \\cdot 4 = 24$.',
        'Średnica $6$, więc promień $3$. Pole półkola: $\\frac{1}{2} \\cdot \\pi \\cdot 3^2 = 4{,}5\\pi$.',
        'Razem: $24 + 4{,}5\\pi$.',
      ],
    },
    {
      id: 'cke-2026-gru-15', skill: 'Objętość i pole boczne graniastosłupa trójkątnego', number: 15, points: 1, kind: 'pair', dzialy: ['bryly', 'potegi-pierwiastki'],
      intro: ['Na rysunku przedstawiono graniastosłup prosty oraz zapisano długości niektórych jego krawędzi. Podstawą tego graniastosłupa jest trójkąt prostokątny.'],
      figure: { src: GRAN_15, alt: 'Graniastosłup prosty o podstawie trójkąta prostokątnego. Przyprostokątne podstawy mają 9 i 12, wysokość graniastosłupa 10.', width: 270 },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Objętość tego graniastosłupa jest równa ___.', options: [{ label: 'A', text: '$540$' }, { label: 'B', text: '$1080$' }], answer: 'A' },
        { text: 'Pole powierzchni bocznej tego graniastosłupa jest równe ___.', options: [{ label: 'C', text: '$210$' }, { label: 'D', text: '$360$' }], answer: 'D' },
      ],
      explanation: [
        'Pole podstawy (trójkąt prostokątny): $\\frac{1}{2} \\cdot 9 \\cdot 12 = 54$. Objętość: $54 \\cdot 10 = 540$.',
        'Trzeci bok podstawy z twierdzenia Pitagorasa: $\\sqrt{9^2 + 12^2} = \\sqrt{225} = 15$.',
        'Pole boczne to obwód podstawy razy wysokość: $(9 + 12 + 15) \\cdot 10 = 360$.',
      ],
    },
    {
      id: 'cke-2026-gru-16', skill: 'Prawdopodobieństwo: wypisanie wszystkich wyników', number: 16, points: 2, kind: 'open', dzialy: ['dane-prawdopodobienstwo', 'liczby'],
      intro: ['Każdą liczbę dwucyfrową, której suma cyfr jest większa od $15$, zapisano na dokładnie jednej piłeczce pingpongowej. Następnie te wszystkie piłeczki włożono do pustego koszyka. Ewa losuje jedną piłeczkę z tego koszyka.'],
      instruction: 'Oblicz prawdopodobieństwo wylosowania przez Ewę piłeczki z liczbą podzielną przez $11$. Zapisz obliczenia.',
      hint: 'Największa suma cyfr liczby dwucyfrowej to $9 + 9 = 18$. Wypisz po kolei liczby z sumą cyfr $16$, $17$ i $18$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: wypisanie wszystkich liczb dwucyfrowych o sumie cyfr większej od 15 (79, 88, 89, 97, 98, 99), wskazanie liczb podzielnych przez 11 (88 i 99) i prawdopodobieństwo 2/6 = 1/3.' },
        { points: 1, description: 'Poprawne wypisanie wszystkich sześciu liczb o sumie cyfr większej od 15 (albo ustalenie, że jest ich 6). LUB poprawne wskazanie liczb 88 i 99 jako sprzyjających i zapis prawdopodobieństwa jako ilorazu z błędną liczbą wszystkich wyników.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wypisanie liczb', steps: [
          'Suma cyfr $16$: $79$, $88$, $97$. Suma $17$: $89$, $98$. Suma $18$: $99$. Wszystkich piłeczek jest $6$.',
          'Podzielne przez $11$: $88$ i $99$, czyli $2$ piłeczki.',
          '$P = \\frac{2}{6} = \\frac{1}{3}$.',
        ] },
      ],
      finalAnswer: '1/3',
      explanation: [],
    },
    {
      id: 'cke-2026-gru-17', skill: 'Równanie z jedną niewiadomą w zadaniu tekstowym', number: 17, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Na polu namiotowym ustawiono łącznie $31$ namiotów. Wśród nich są tylko namioty: dwuosobowe, czteroosobowe i sześcioosobowe. Namiotów dwuosobowych jest o $5$ więcej niż namiotów czteroosobowych, a namiotów sześcioosobowych jest $2$ razy więcej niż namiotów dwuosobowych.'],
      instruction: 'Oblicz, ile namiotów sześcioosobowych jest na tym polu namiotowym. Zapisz obliczenia.',
      hint: 'Oznacz literą liczbę namiotów czteroosobowych. Pozostałe dwie liczby zapisz za pomocą tej litery.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia liczby namiotów sześcioosobowych, prawidłowe obliczenia i wynik 18. LUB metoda prób i błędów: sprawdzenie warunków zadania dla 4 namiotów czteroosobowych (9 dwuosobowych, 18 sześcioosobowych, razem 31) i wynik 18.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą, np. x + (x + 5) + 2(x + 5) = 31, albo poprawny układ równań. LUB metoda prób i błędów: sprawdzenie warunków dla co najmniej dwóch liczb namiotów bez dojścia do wyniku.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba namiotów czteroosobowych. Dwuosobowych: $x + 5$. Sześcioosobowych: $2(x + 5)$.',
          '$x + (x + 5) + 2(x + 5) = 31$, więc $4x + 15 = 31$ i $x = 4$.',
          'Sześcioosobowych: $2 \\cdot (4 + 5) = 18$. Sprawdzenie: $4 + 9 + 18 = 31$.',
        ] },
      ],
      finalAnswer: '18 namiotów sześcioosobowych',
      explanation: [],
    },
    {
      id: 'cke-2026-gru-18', skill: 'Ten sam koszt zapisany na dwa sposoby', number: 18, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Z okazji urodzin babci wszystkie jej wnuki postanowiły kupić prezent wybrany wcześniej. Okazało się, że jeśli każdy z nich przeznaczy $70$ zł, to na zakup prezentu zabraknie $30$ zł. Natomiast jeśli każdy z nich przeznaczy $80$ zł, to zostanie jeszcze $40$ zł.'],
      instruction: 'Oblicz, ile złotych kosztował prezent wybrany dla babci. Zapisz obliczenia.',
      hint: 'Oznacz literą liczbę wnuków. Cenę prezentu zapisz na dwa sposoby: gdy brakuje i gdy zostaje.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia ceny prezentu, prawidłowe obliczenia i wynik 520 zł.' },
        { points: 2, description: 'Poprawne równanie prowadzące do liczby wnuków, np. 70x + 30 = 80x − 40, albo do ceny prezentu, np. (c − 30)/70 = (c + 40)/80. LUB poprawne obliczenie liczby wnuków (7) bez ceny prezentu.' },
        { points: 1, description: 'Poprawne zapisanie ceny prezentu na dwa sposoby za pomocą liczby wnuków, np. 70x + 30 oraz 80x − 40. LUB zauważenie, że różnica 10 zł na osobę daje 70 zł różnicy (30 + 40).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba wnuków. Gdy każdy daje $70$ zł, brakuje $30$ zł: cena $= 70x + 30$.',
          'Gdy każdy daje $80$ zł, zostaje $40$ zł: cena $= 80x - 40$.',
          '$70x + 30 = 80x - 40$, więc $10x = 70$ i $x = 7$.',
          'Cena: $70 \\cdot 7 + 30 = 520$ zł. Sprawdzenie: $80 \\cdot 7 - 40 = 520$.',
        ] },
        { label: 'Bez równania', steps: [
          'Gdy każdy dokłada $10$ zł więcej, zmiana wynosi $30 + 40 = 70$ zł (z braku robi się nadwyżka).',
          'Wnuków jest więc $70 : 10 = 7$, a prezent kosztuje $7 \\cdot 70 + 30 = 520$ zł.',
        ] },
      ],
      finalAnswer: '520 zł',
      explanation: [],
    },
    {
      id: 'cke-2026-gru-19', skill: 'Uzasadnienie: pole trójkąta w prostokącie', number: 19, points: 2, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['uzasadnienie'],
      intro: ['Dany jest prostokąt $ABCD$. Punkty $K$, $L$, $M$ są środkami boków – odpowiednio – $AB$, $BC$ oraz $CD$ tego prostokąta i wierzchołkami trójkąta $KLM$ (zobacz rysunek).'],
      figure: { src: PROSTOKAT_19, alt: 'Prostokąt ABCD. K jest środkiem AB, L środkiem BC, M środkiem CD. Trójkąt KLM ma bok KM równoległy do BC.', width: 290 },
      instruction: 'Uzasadnij, że pole prostokąta $ABCD$ jest $4$ razy większe od pola trójkąta $KLM$. Zapisz obliczenia.',
      hint: 'Oznacz boki prostokąta literami $a$ i $b$. Który bok trójkąta $KLM$ łatwo wyrazić przez $b$ i jaka jest wysokość opuszczona na ten bok?',
      grading: [
        { points: 2, description: 'Pełne rozumowanie: wyrażenie pola trójkąta KLM przez boki prostokąta (np. |KM| = b, wysokość z L równa a/2, pole ab/4) i porównanie z polem prostokąta ab. LUB podział prostokąta na części, z którego wynika, że trójkąt KLM to połowa prostokąta KBCM, który jest połową ABCD.' },
        { points: 1, description: 'Poprawne wyrażenie pola trójkąta KLM w zależności od długości boków prostokąta (np. ½ · b · a/2) bez porównania z polem prostokąta. LUB zauważenie, że pole KLM jest połową pola prostokąta KBCM, bez dalszego uzasadnienia.' },
        { points: 0, description: 'Rozumowanie błędne albo brak rozumowania. Uwaga: sprawdzenie na przykładowych liczbach nie jest uzasadnieniem.' },
      ],
      solutions: [
        { label: 'Wzór na pole', steps: [
          '$a = |AB|$, $b = |BC|$. Pole prostokąta: $ab$.',
          '$K$ i $M$ są środkami przeciwległych boków, więc $KM$ jest równoległy do $BC$ i $|KM| = b$.',
          'Wysokość trójkąta $KLM$ opuszczona z $L$ na $KM$ to odległość między $KM$ a $BC$, czyli $\\frac{a}{2}$.',
          'Pole $KLM = \\frac{1}{2} \\cdot b \\cdot \\frac{a}{2} = \\frac{ab}{4}$, więc pole $ABCD = ab = 4 \\cdot \\frac{ab}{4}$.',
        ] },
        { label: 'Połowa połowy', steps: [
          'Odcinek $KM$ dzieli prostokąt $ABCD$ na dwa równe prostokąty, więc pole $KBCM$ to połowa pola $ABCD$.',
          'Trójkąt $KLM$ ma podstawę $KM$ i wierzchołek na przeciwległym boku $BC$ prostokąta $KBCM$, więc jego pole to połowa pola $KBCM$.',
          'Pole $KLM = \\frac{1}{2} \\cdot \\frac{1}{2} \\cdot$ pole $ABCD$, czyli pole $ABCD$ jest $4$ razy większe.',
        ] },
      ],
      finalAnswer: 'Pole KLM = ab/4, a pole ABCD = ab',
      explanation: [],
    },
    {
      id: 'cke-2026-gru-20', skill: 'Pole części kwadratu: trójkąty prostokątne równoramienne', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['W kwadracie $ABCD$ na boku $AB$ zaznaczono punkt $E$ i na boku $CD$ zaznaczono punkt $F$ tak, że odcinek $EF$ jest równoległy do boku $AD$. Przekątna $AC$ przecina odcinek $EF$ w punkcie $P$ (zobacz rysunek). Długość odcinka $DF$ jest równa $1$ cm, a długość boku $BC$ jest równa $5$ cm.'],
      figure: { src: KWADRAT_20, alt: 'Kwadrat ABCD z pionowym odcinkiem EF blisko boku AD i przekątną AC przecinającą EF w punkcie P. Zacieniowane: czworokąt APFD i czworokąt EBCP. Niezacieniowane: trójkąty AEP i PFC.', width: 230 },
      instruction: 'Oblicz pole zacieniowanej części kwadratu. Zapisz obliczenia.',
      hint: 'Przekątna kwadratu tworzy z bokiem kąt $45°$. Jakie trójkąty powstają przy $A$ i przy $C$?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola zacieniowanej części, prawidłowe obliczenia i wynik 16,5 cm².' },
        { points: 2, description: 'Poprawny sposób obliczenia pól obu niezacieniowanych trójkątów AEP (0,5 cm²) i PFC (8 cm²). LUB poprawny sposób obliczenia pól obu zacieniowanych czworokątów.' },
        { points: 1, description: 'Wyznaczenie długości odcinków |AE| = |EP| = 1 cm albo |PF| = |FC| = 4 cm (np. z tego, że trójkąt jest prostokątny równoramienny). LUB poprawny sposób obliczenia pola jednego z niezacieniowanych trójkątów.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Kwadrat minus dwa trójkąty', steps: [
          '$EF \\parallel AD$, więc $|AE| = |DF| = 1$ cm i $|FC| = 5 - 1 = 4$ cm.',
          'Przekątna tworzy z bokami kąt $45°$, więc trójkąty $AEP$ i $PFC$ są prostokątne i równoramienne: $|EP| = 1$ cm, $|PF| = 4$ cm.',
          'Pola trójkątów: $\\frac{1}{2} \\cdot 1 \\cdot 1 = 0{,}5$ cm$^2$ i $\\frac{1}{2} \\cdot 4 \\cdot 4 = 8$ cm$^2$.',
          'Pole zacieniowane: $25 - 0{,}5 - 8 = 16{,}5$ cm$^2$.',
        ] },
      ],
      finalAnswer: '16,5 cm²',
      explanation: [],
    },
    {
      id: 'cke-2026-gru-21', skill: 'Graniastosłup o podstawie trapezu: z objętości do krawędzi', number: 21, points: 3, kind: 'open', dzialy: ['bryly', 'figury-plaskie'],
      intro: ['Graniastosłup prosty $ABCDEFGH$ ma objętość równą $66$ cm$^3$. W tym graniastosłupie $|AE| = |DH| = 2{,}5$ cm, $|BF| = |CG| = 3{,}5$ cm oraz $|AB| = |CD| = 4$ cm (zobacz rysunek). Czworokąt $ABFE$ jest trapezem prostokątnym.'],
      figure: { src: GRAN_21, alt: 'Graniastosłup prosty, którego podstawą jest trapez prostokątny ABFE: AE = 2,5 cm, BF = 3,5 cm, AB = 4 cm, kąty proste przy A i B. Krawędzie boczne AD, BC, EH, FG.', width: 330 },
      instruction: 'Oblicz długość krawędzi $BC$ tego graniastosłupa. Zapisz obliczenia.',
      hint: 'Podstawą nie jest „dolna ściana”, tylko trapez $ABFE$. Wtedy $BC$ jest wysokością graniastosłupa.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia długości krawędzi BC, prawidłowe obliczenia i wynik 5,5 cm.' },
        { points: 2, description: 'Poprawny sposób obliczenia pola podstawy ABFE (12 cm²) i zapisanie zależności między objętością a długością BC, np. 12 · |BC| = 66.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola trapezu ABFE, np. ½ · (2,5 + 3,5) · 4. LUB zauważenie, że podstawą jest trapez ABFE, a BC jest wysokością graniastosłupa, i zapisanie wzoru na objętość.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Podstawą jest trapez prostokątny $ABFE$: podstawy trapezu $|AE| = 2{,}5$ cm i $|BF| = 3{,}5$ cm, wysokość trapezu $|AB| = 4$ cm.',
          'Pole podstawy: $\\frac{1}{2} \\cdot (2{,}5 + 3{,}5) \\cdot 4 = 12$ cm$^2$.',
          'Wysokością graniastosłupa jest krawędź $BC$: $12 \\cdot |BC| = 66$, więc $|BC| = 5{,}5$ cm.',
        ] },
      ],
      finalAnswer: '5,5 cm',
      explanation: [],
    },
  ],
};

export default sheet;
