// Próbny egzamin ósmoklasisty z matematyki, 13 stycznia 2026 (CKE, arkusz OMAP-100-2602).
// Treść zadań i kryteria oceniania przepisane z materiałów CKE. Rysunki narysowane na nowo.
// Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';

const INK = '#1D1B19';
const GRID = '#E4DFD8';
const FONT = 'font-family="DM Sans, sans-serif"';

const PROFIT = (() => {
  const vals = [300, 450, 600, 500];
  const labels = ['I kwartał', 'II kwartał', 'III kwartał', 'IV kwartał'];
  const x0 = 60, y0 = 200, h = 170, w = 300;
  const Y = (v: number) => y0 - (v / 700) * h;
  let g = '';
  for (let v = 0; v <= 700; v += 100) {
    g += `<line x1="${x0}" x2="${x0 + w}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>`;
    g += `<text x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11">${v}</text>`;
  }
  vals.forEach((v, i) => {
    const cx = x0 + 38 + i * 75;
    g += `<rect x="${cx - 14}" y="${Y(v)}" width="28" height="${y0 - Y(v)}" fill="#E0362C"/>`;
    g += `<text x="${cx}" y="${y0 + 16}" text-anchor="middle" font-size="11">${labels[i]}</text>`;
  });
  g += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${Y(700) - 6}" stroke="${INK}"/><line x1="${x0}" x2="${x0 + w}" y1="${y0}" y2="${y0}" stroke="${INK}"/>`;
  g += `<text x="${x0 - 4}" y="12" font-size="11">zysk w tys. zł</text><text x="${x0 + w / 2}" y="${y0 + 34}" text-anchor="middle" font-size="12">Rok 2024</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 240" ${FONT} fill="${INK}">${g}</svg>`;
})();

const NUMLINE = (() => {
  const x0 = 20, step = 36;
  let g = `<line x1="10" x2="${x0 + 10 * step + 30}" y1="40" y2="40" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<polygon points="${x0 + 10 * step + 34},40 ${x0 + 10 * step + 24},35 ${x0 + 10 * step + 24},45" fill="${INK}"/>`;
  for (let i = 0; i <= 10; i++) g += `<line x1="${x0 + i * step}" x2="${x0 + i * step}" y1="33" y2="47" stroke="${INK}"/>`;
  for (const [i, n] of [[0, 'K'], [4, 'L'], [10, 'M']] as const)
    g += `<circle cx="${x0 + i * step}" cy="40" r="4" fill="#E0362C"/><text x="${x0 + i * step}" y="22" text-anchor="middle" font-style="italic" font-weight="700" font-size="15">${n}</text>`;
  g += `<text x="${x0 + 3 * step}" y="66" text-anchor="middle" font-size="14">6</text><text x="${x0 + 8 * step}" y="66" text-anchor="middle" font-size="14">21</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 76" ${FONT} fill="${INK}">${g}</svg>`;
})();

const TRIANGLES = (() => {
  // A(0,0), B(10,0), C(5; 5·tg50°), D: |BD| = 10, kąt ABD = 40°. Skala 20 px.
  const s = 20, ox = 30, oy = 160;
  const P = (x: number, y: number) => `${(ox + x * s).toFixed(1)},${(oy - y * s).toFixed(1)}`;
  const C: [number, number] = [5, 5 * Math.tan((50 * Math.PI) / 180)];
  const D: [number, number] = [10 - 10 * Math.cos((40 * Math.PI) / 180), 10 * Math.sin((40 * Math.PI) / 180)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180" ${FONT} fill="${INK}" font-size="14">
<polygon points="${P(0, 0)} ${P(10, 0)} ${P(...C)}" fill="#F2B33D33" stroke="${INK}" stroke-width="1.8"/>
<polygon points="${P(0, 0)} ${P(10, 0)} ${P(...D)}" fill="none" stroke="${INK}" stroke-width="1.8"/>
<text x="${ox - 14}" y="${oy + 6}" font-style="italic">A</text><text x="${ox + 10 * s + 6}" y="${oy + 6}" font-style="italic">B</text>
<text x="${ox + C[0] * s + 4}" y="${oy - C[1] * s - 4}" font-style="italic">C</text><text x="${ox + D[0] * s - 14}" y="${oy - D[1] * s - 4}" font-style="italic">D</text>
<text x="${ox + C[0] * s + 8}" y="${oy - C[1] * s + 14}" font-size="12">80°</text>
<text x="${ox + 10 * s - 40}" y="${oy - 6}" font-size="12">40°</text>
<circle cx="${ox + 4.13 * s}" cy="${oy - 4.93 * s}" r="2.5"/><text x="${ox + 4.13 * s - 16}" y="${oy - 4.93 * s + 4}" font-style="italic">S</text></svg>`;
})();

const TRAPEZ_SEQ = (() => {
  const a = 24, h = a * Math.sqrt(3) / 2;
  let g = '';
  let x = 6;
  for (let n = 1; n <= 5; n++) {
    for (let i = 0; i < n; i++) {
      const k = Math.floor(i / 2);
      const pts = i % 2 === 0
        ? [[x + k * a, 50], [x + k * a + a, 50], [x + k * a + a / 2, 50 - h]]
        : [[x + k * a + a / 2, 50 - h], [x + k * a + 1.5 * a, 50 - h], [x + k * a + a, 50]];
      g += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    }
    x += Math.ceil(n / 2) * a + (n % 2 === 0 ? a / 2 : 0) + 20;
  }
  g += `<text x="${x - 6}" y="48" font-size="16">…</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x + 14} 60" ${FONT} fill="${INK}">${g}</svg>`;
})();

const ROAD = (() => {
  const x0 = 44, y0 = 190, sx = 1.5, sy = 0.6;
  const X = (t: number) => x0 + t * sx, Y = (d: number) => y0 - d * sy;
  let g = '';
  for (let t = 0; t <= 255; t += 15) g += `<line x1="${X(t)}" x2="${X(t)}" y1="${Y(0)}" y2="${Y(280)}" stroke="${GRID}"/><text x="${X(t)}" y="${y0 + 14}" text-anchor="middle" font-size="9">${t}</text>`;
  for (let d = 0; d <= 280; d += 40) g += `<line x1="${X(0)}" x2="${X(255)}" y1="${Y(d)}" y2="${Y(d)}" stroke="${GRID}"/><text x="${x0 - 5}" y="${Y(d) + 3}" text-anchor="end" font-size="10">${d}</text>`;
  const pts = [[0, 0], [90, 120], [105, 120], [180, 200], [195, 200], [240, 240], [255, 240]];
  g += `<polyline points="${pts.map(([t, d]) => `${X(t)},${Y(d)}`).join(' ')}" fill="none" stroke="#E0362C" stroke-width="2.5"/>`;
  g += `<text x="${X(48)}" y="${Y(78)}" font-size="12" font-weight="700">I</text><text x="${X(140)}" y="${Y(175)}" font-size="12" font-weight="700">II</text><text x="${X(212)}" y="${Y(234)}" font-size="12" font-weight="700">III</text>`;
  g += `<text x="6" y="${Y(280) - 6}" font-size="11">droga, km</text><text x="${X(255)}" y="${y0 + 30}" text-anchor="end" font-size="11">czas, min</text>`;
  g += `<line x1="${X(0)}" x2="${X(0)}" y1="${Y(0)}" y2="${Y(285)}" stroke="${INK}"/><line x1="${X(0)}" x2="${X(258)}" y1="${Y(0)}" y2="${Y(0)}" stroke="${INK}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 228" ${FONT} fill="${INK}">${g}</svg>`;
})();

const RHOMB = (() => {
  // A(0,0) B(10,0) D(2,8; 9,6) C(12,8; 9,6). Skala 14 px.
  const s = 14, ox = 24, oy = 160;
  const P = (x: number, y: number) => `${ox + x * s},${oy - y * s}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 180" ${FONT} fill="${INK}" font-size="14" font-style="italic">
<polygon points="${P(0, 0)} ${P(10, 0)} ${P(12.8, 9.6)} ${P(2.8, 9.6)}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<line x1="${ox + 2.8 * s}" y1="${oy - 9.6 * s}" x2="${ox + 10 * s}" y2="${oy}" stroke="${INK}" stroke-width="1.5"/>
<line x1="${ox + 2.8 * s}" y1="${oy - 9.6 * s}" x2="${ox + 2.8 * s}" y2="${oy}" stroke="#E0362C" stroke-width="1.8"/>
<polyline points="${ox + 2.8 * s},${oy - 10} ${ox + 2.8 * s + 10},${oy - 10} ${ox + 2.8 * s + 10},${oy}" fill="none" stroke="#E0362C"/>
<text x="${ox - 16}" y="${oy + 6}">A</text><text x="${ox + 10 * s + 4}" y="${oy + 12}">B</text><text x="${ox + 12.8 * s + 4}" y="${oy - 9.6 * s}">C</text><text x="${ox + 2.8 * s - 16}" y="${oy - 9.6 * s}">D</text></svg>`;
})();

const KITE = (() => {
  // D(0,0) B(√18,0) C(0,√18) A(√18/2, −√18/2). Skala 30 px.
  const r = Math.sqrt(18), s = 30, ox = 40, oy = 150;
  const P = (x: number, y: number) => `${(ox + x * s).toFixed(1)},${(oy - y * s).toFixed(1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" ${FONT} fill="${INK}" font-size="14" font-style="italic">
<polygon points="${P(0, 0)} ${P(r / 2, -r / 2)} ${P(r, 0)} ${P(0, r)}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<line x1="${ox}" y1="${oy}" x2="${(ox + r * s).toFixed(1)}" y2="${oy}" stroke="${INK}" stroke-width="1.5"/>
<polyline points="${ox},${oy - 12} ${ox + 12},${oy - 12} ${ox + 12},${oy}" fill="none" stroke="${INK}"/>
<text x="${ox - 16}" y="${oy + 5}">D</text><text x="${(ox + r * s + 6).toFixed(1)}" y="${oy + 5}">B</text><text x="${ox - 4}" y="${(oy - r * s - 8).toFixed(1)}">C</text><text x="${(ox + (r / 2) * s - 4).toFixed(1)}" y="${(oy + (r / 2) * s + 20).toFixed(1)}">A</text></svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2026-styczen',
  name: 'Próbny egzamin, styczeń 2026',
  date: '2026-01-13',
  source: 'Arkusz próbny CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2026-sty-01', skill: 'Odczyt diagramu słupkowego i ułamek całości', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'liczby'],
      intro: ['Na diagramie przedstawiono zysk pewnej firmy w kolejnych kwartałach $2024$ roku.'],
      figure: { src: PROFIT, alt: 'Diagram słupkowy zysku w tys. zł: I kwartał 300, II kwartał 450, III kwartał 600, IV kwartał 500.', width: 420 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Zysk tej firmy w I kwartale stanowi $\\frac{1}{6}$ zysku z całego roku $2024$.', answer: 'F' },
        { text: 'Zysk tej firmy w drugim półroczu $2024$ roku był o $350$ tysięcy złotych większy niż jej zysk w pierwszym półroczu $2024$ roku.', answer: 'P' },
      ],
      explanation: [
        'Z diagramu: $300$, $450$, $600$, $500$ tys. zł. Cały rok: $1850$ tys. zł.',
        '$\\frac{1}{6}$ z $1850$ to około $308$, a nie $300$. Pierwsze zdanie jest fałszywe.',
        'Pierwsze półrocze (I i II kwartał): $750$. Drugie (III i IV): $1100$. Różnica $350$, więc drugie zdanie jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2026-sty-02', skill: 'Kolejność wykonywania działań z potęgami', number: 2, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $4^3 - 8^2 : 2^4$ jest równa',
      options: [{ label: 'A', text: '$0$' }, { label: 'B', text: '$10$' }, { label: 'C', text: '$56$' }, { label: 'D', text: '$60$' }],
      answer: 'D',
      explanation: [
        'Kolejność: potęgi, potem dzielenie, na końcu odejmowanie.',
        '$4^3 = 64$, $8^2 = 64$, $2^4 = 16$. Dzielenie: $64 : 16 = 4$.',
        '$64 - 4 = 60$. Pułapka A: odejmowanie przed dzieleniem daje $0$.',
      ],
    },
    {
      id: 'cke-2026-sty-03', skill: 'Działania na liczbach ujemnych i ułamkach', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane jest wyrażenie $$\\left(0{,}75 \\cdot 8 + 8 \\cdot \\frac{1}{2}\\right) : (-2)$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość tego wyrażenia jest równa',
      options: [{ label: 'A', text: '$-5$' }, { label: 'B', text: '$-3{,}5$' }, { label: 'C', text: '$3{,}5$' }, { label: 'D', text: '$5$' }],
      answer: 'A',
      explanation: [
        'W nawiasie: $0{,}75 \\cdot 8 = 6$ oraz $8 \\cdot \\frac{1}{2} = 4$. Razem $10$.',
        '$10 : (-2) = -5$. Dodatnia przez ujemną daje ujemną.',
      ],
    },
    {
      id: 'cke-2026-sty-04', skill: 'Zadanie tekstowe na sumy', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Uczniowie trzech klas: 8A, 8B i 8C, zebrali łącznie $132{,}9$ kg makulatury. Uczniowie klas 8A i 8B zebrali łącznie $90{,}6$ kg makulatury, a uczniowie klas 8B i 8C zebrali łącznie $86{,}8$ kg makulatury.'],
      instruction: 'Ile kilogramów makulatury zebrali uczniowie klasy 8B? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$43{,}4$' }, { label: 'B', text: '$44{,}3$' }, { label: 'C', text: '$44{,}5$' }, { label: 'D', text: '$47{,}2$' }],
      answer: 'C',
      explanation: [
        'Dodajmy obie pary: $(8A + 8B) + (8B + 8C) = 90{,}6 + 86{,}8 = 177{,}4$ kg. Klasa 8B jest tu liczona dwa razy.',
        'Odejmujemy wszystkie trzy klasy raz: $177{,}4 - 132{,}9 = 44{,}5$ kg. To jest 8B.',
      ],
    },
    {
      id: 'cke-2026-sty-05', skill: 'Równanie i minus przed nawiasem', number: 5, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Równość $3a - 4 = a + 2$ jest spełniona dla liczby $a$ równej ___.', options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$1$' }], answer: 'A' },
        { text: 'Wyrażenie $(3a - 4) - (a + 2)$ jest równe ___.', options: [{ label: 'C', text: '$2a - 2$' }, { label: 'D', text: '$2a - 6$' }], answer: 'D' },
      ],
      explanation: [
        '$3a - 4 = a + 2$, czyli $2a = 6$ i $a = 3$. Sprawdzenie: $9 - 4 = 5 = 3 + 2$.',
        'Minus przed nawiasem zmienia znaki: $3a - 4 - a - 2 = 2a - 6$.',
        'Pułapka C: $-(a + 2)$ to $-a - 2$, a nie $-a + 2$.',
      ],
    },
    {
      id: 'cke-2026-sty-06', skill: 'Zapis zakupów wyrażeniem', number: 6, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Aleks kupił jeden komplet słuchawek bezprzewodowych, dwie jednakowe ładowarki i dwa jednakowe dyski USB. Jeden dysk USB był $2$ razy tańszy od ładowarki, a komplet słuchawek bezprzewodowych był $4$ razy droższy od jednej ładowarki.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeżeli przez $x$ oznaczymy cenę jednej ładowarki, to wartość zakupów Aleksa opiszemy wyrażeniem',
      options: [{ label: 'A', text: '$10{,}5x$' }, { label: 'B', text: '$7x$' }, { label: 'C', text: '$6{,}5x$' }, { label: 'D', text: '$6x$' }],
      answer: 'B',
      explanation: [
        'Ładowarka: $x$, dysk: $0{,}5x$, słuchawki: $4x$.',
        'Zakupy: $4x + 2 \\cdot x + 2 \\cdot 0{,}5x = 4x + 2x + x = 7x$.',
      ],
    },
    {
      id: 'cke-2026-sty-07', skill: 'Notacja wykładnicza i porównywanie liczb', number: 7, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki', 'liczby'],
      intro: ['Dane są trzy liczby: $x = 5{,}27 \\cdot 10^{-3}$, $y = 0{,}0023$, $z = 1400 \\cdot 10^{-5}$. Uporządkowano te liczby w kolejności od najmniejszej do największej.'],
      instruction: 'Który zapis przedstawia poprawny sposób uporządkowania liczb $x$, $y$, $z$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$x < y < z$' }, { label: 'B', text: '$y < x < z$' }, { label: 'C', text: '$z < y < x$' }, { label: 'D', text: '$x < z < y$' }],
      answer: 'B',
      explanation: [
        'Zapisujemy wszystkie liczby zwykłym zapisem dziesiętnym.',
        '$x = 0{,}00527$, $y = 0{,}0023$, $z = 1400 \\cdot 0{,}00001 = 0{,}014$.',
        'Kolejność: $0{,}0023 < 0{,}00527 < 0{,}014$, czyli $y < x < z$.',
      ],
    },
    {
      id: 'cke-2026-sty-08', skill: 'Oś liczbowa i podzielność', number: 8, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Na osi liczbowej zaznaczono punkty $K$, $L$ i $M$. Odcinek $KM$ jest podzielony na $10$ równych części (zobacz rysunek).', 'Z liczb, które są współrzędnymi punktów $K$, $L$ i $M$, utworzono sumy: I. $K + L + M$, II. $K + L$, III. $K + M$, IV. $L + M$.'],
      figure: { src: NUMLINE, alt: 'Oś liczbowa podzielona na 10 równych części od K do M. Liczba 6 jest pod trzecią kreską, L pod czwartą, liczba 21 pod ósmą, M pod dziesiątą.', width: 460 },
      instruction: 'Która z utworzonych sum jest liczbą podzielną przez $9$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I' }, { label: 'B', text: 'II' }, { label: 'C', text: 'III' }, { label: 'D', text: 'IV' }],
      answer: 'D',
      explanation: [
        'Między $6$ a $21$ jest $5$ działek, a różnica to $15$. Jedna działka to $3$.',
        '$K$ jest $3$ działki przed $6$: $K = 6 - 9 = -3$. $L$ jest działkę za $6$: $L = 9$. $M$ jest $2$ działki za $21$: $M = 27$.',
        'Sumy: I $= 33$, II $= 6$, III $= 24$, IV $= 36$. Tylko $36$ dzieli się przez $9$.',
      ],
    },
    {
      id: 'cke-2026-sty-09', skill: 'Kąty w trójkątach równoramiennych', number: 9, points: 1, kind: 'pair', dzialy: ['figury-plaskie'],
      intro: ['Trójkąty $ABC$ i $ABD$ są równoramienne. Miara kąta między ramionami trójkąta $ABC$ jest równa $80°$, a miara kąta między ramionami trójkąta $ABD$ jest równa $40°$. Punkt $S$ jest punktem przecięcia odcinków $AC$ i $BD$ (zobacz rysunek).'],
      figure: { src: TRIANGLES, alt: 'Trójkąty ABC i ABD o wspólnej podstawie AB. Przy wierzchołku C kąt 80°, przy wierzchołku B w trójkącie ABD kąt 40°. Odcinki AC i BD przecinają się w punkcie S.', width: 300 },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Kąt $ASB$ jest ___.', options: [{ label: 'A', text: 'ostry' }, { label: 'B', text: 'prosty' }], answer: 'B' },
        { text: 'Miara kąta $DAC$ jest równa ___.', options: [{ label: 'C', text: '$20°$' }, { label: 'D', text: '$40°$' }], answer: 'C' },
      ],
      explanation: [
        'W $ABC$ kąt $80°$ jest przy $C$, więc kąty przy podstawie mają po $(180° - 80°) : 2 = 50°$.',
        'W $ABD$ kąt $40°$ jest przy $B$ (między ramionami $BA$ i $BD$), więc kąty przy $A$ i $D$ mają po $70°$.',
        'Trójkąt $ASB$: kąty $50°$ przy $A$ i $40°$ przy $B$, więc $\\angle ASB = 90°$.',
        '$\\angle DAC = \\angle DAB - \\angle CAB = 70° - 50° = 20°$.',
      ],
    },
    {
      id: 'cke-2026-sty-10', skill: 'Średnia arytmetyczna i suma', number: 10, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Na tablicy zapisano osiem liczb całkowitych dodatnich, których średnia arytmetyczna jest równa $9$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Po dopisaniu do tych ośmiu liczb dodatkowej liczby równej $9$ średnia arytmetyczna',
      options: [{ label: 'A', text: 'wzrośnie o $1$.' }, { label: 'B', text: 'zmaleje o $1$.' }, { label: 'C', text: 'się nie zmieni.' }, { label: 'D', text: 'wzrośnie o $9$.' }],
      answer: 'C',
      explanation: [
        'Suma ośmiu liczb: $8 \\cdot 9 = 72$. Po dopisaniu $9$: suma $81$, liczb $9$.',
        'Nowa średnia: $81 : 9 = 9$. Dopisanie liczby równej średniej nie zmienia średniej.',
      ],
    },
    {
      id: 'cke-2026-sty-11', skill: 'Skala, obwód i pole', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Dany jest prostokąt $ABCD$ o bokach długości $4$ cm i $9$ cm. Ten prostokąt narysowano w skali $2 : 1$ i otrzymano prostokąt $EFGH$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Obwód prostokąta $EFGH$ jest dwukrotnie większy od obwodu prostokąta $ABCD$.', answer: 'P' },
        { text: 'Pole prostokąta $EFGH$ jest równe $144$ cm$^2$.', answer: 'P' },
      ],
      explanation: [
        'Skala $2 : 1$ oznacza powiększenie dwa razy: boki $EFGH$ to $8$ cm i $18$ cm.',
        'Obwody: $26$ cm i $52$ cm, czyli dwa razy więcej.',
        'Pole $EFGH$: $8 \\cdot 18 = 144$ cm$^2$. Uwaga: pole rośnie $4$ razy, nie $2$ ($36 \\cdot 4 = 144$).',
      ],
    },
    {
      id: 'cke-2026-sty-12', skill: 'Szukanie reguły w ciągu figur', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Z kart w kształcie trójkąta równobocznego o boku długości $2$ cm układano figury w sposób przedstawiony na rysunku.'],
      figure: { src: TRAPEZ_SEQ, alt: 'Ciąg figur z trójkątów równobocznych: 1, 2, 3, 4 i 5 trójkątów ułożonych w pasek.', width: 520 },
      instruction: 'Ile takich trójkątów należy ułożyć, aby otrzymać trapez o obwodzie równym $42$ cm? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$7$' }, { label: 'B', text: '$11$' }, { label: 'C', text: '$19$' }, { label: 'D', text: '$21$' }],
      answer: 'C',
      explanation: [
        'Trapez powstaje przy nieparzystej liczbie trójkątów. Gdy dolna podstawa ma $k + 1$ boków trójkąta, górna ma $k$, a trójkątów jest $2k + 1$.',
        'Obwód w centymetrach: dolna $2(k + 1)$, górna $2k$, ramiona $2 + 2$. Razem $4k + 6$.',
        '$4k + 6 = 42$, więc $k = 9$ i trójkątów jest $2 \\cdot 9 + 1 = 19$.',
      ],
    },
    {
      id: 'cke-2026-sty-13', skill: 'Objętość prostopadłościanu', number: 13, points: 1, kind: 'pair', dzialy: ['bryly'],
      intro: ['Informacja do zadań 13.–14. Adam zbudował dwa prostopadłościany. Pierwszy prostopadłościan ma wymiary $5$, $6$, $10$. Drugi prostopadłościan ma wymiary $6$, $6$, $10$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Objętość pierwszego prostopadłościanu jest równa ___.', options: [{ label: 'A', text: '$300$' }, { label: 'B', text: '$600$' }], answer: 'A' },
        { text: 'Różnica objętości tych prostopadłościanów jest równa ___.', options: [{ label: 'C', text: '$60$' }, { label: 'D', text: '$120$' }], answer: 'C' },
      ],
      explanation: [
        '$V_1 = 5 \\cdot 6 \\cdot 10 = 300$, $V_2 = 6 \\cdot 6 \\cdot 10 = 360$.',
        'Różnica: $360 - 300 = 60$.',
      ],
    },
    {
      id: 'cke-2026-sty-14', skill: 'Pole powierzchni złożonej bryły', number: 14, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Pierwszy prostopadłościan ma wymiary $5$, $6$, $10$, a drugi $6$, $6$, $10$. Adam ustawił te prostopadłościany jeden na drugim tak, że powstał większy prostopadłościan.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni całkowitej otrzymanego prostopadłościanu jest równe',
      options: [{ label: 'A', text: '$412$' }, { label: 'B', text: '$472$' }, { label: 'C', text: '$532$' }, { label: 'D', text: '$592$' }],
      answer: 'B',
      explanation: [
        'Żeby powstał prostopadłościan, bryły muszą się stykać takimi samymi ścianami. Wspólna ściana to $6 \\times 10$.',
        'Nowy prostopadłościan ma wymiary $6 \\times 10 \\times 11$ ($5 + 6 = 11$).',
        'Pole: $2(6 \\cdot 10 + 6 \\cdot 11 + 10 \\cdot 11) = 2(60 + 66 + 110) = 472$.',
      ],
    },
    {
      id: 'cke-2026-sty-15', skill: 'Szacowanie pierwiastka', number: 15, points: 2, kind: 'open', dzialy: ['potegi-pierwiastki'],
      intro: ['Dana jest liczba $$a = \\frac{2\\sqrt{3} \\cdot \\sqrt{10}}{\\sqrt{6}}$$'],
      instruction: 'Wyznacz dwie kolejne liczby całkowite dodatnie, między którymi na osi liczbowej znajduje się liczba $a$. Zapisz obliczenia.',
      hint: 'Pierwiastki można mnożyć i dzielić pod jednym pierwiastkiem. Uprość $a$, a potem porównaj z pierwiastkami z kwadratów liczb.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób wyznaczenia dwóch kolejnych liczb naturalnych, między którymi znajduje się wartość wyrażenia, prawidłowe obliczenia i wynik 4 oraz 5.' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby a.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          '$\\sqrt{3} \\cdot \\sqrt{10} = \\sqrt{30}$, a $\\frac{\\sqrt{30}}{\\sqrt{6}} = \\sqrt{5}$. Zatem $a = 2\\sqrt{5}$.',
          '$2\\sqrt{5} = \\sqrt{4 \\cdot 5} = \\sqrt{20}$.',
          '$\\sqrt{16} < \\sqrt{20} < \\sqrt{25}$, czyli $4 < a < 5$.',
        ] },
      ],
      finalAnswer: 'a = 2√5 = √20, leży między 4 a 5',
      explanation: [],
    },
    {
      id: 'cke-2026-sty-16', skill: 'Układanie równania z treści zadania', number: 16, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Drużynę harcerską można podzielić na $4$-osobowe zespoły. Gdyby ta drużyna liczyła o $3$ osoby mniej, to wtedy harcerzy można by podzielić na zespoły $5$-osobowe. Liczba zespołów $5$-osobowych byłaby o $2$ mniejsza od liczby zespołów $4$-osobowych.'],
      instruction: 'Oblicz, ile osób jest w tej drużynie harcerskiej. Zapisz obliczenia.',
      hint: 'Oznacz literą liczbę zespołów 4-osobowych. Zapisz liczbę harcerzy na dwa sposoby i porównaj.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia liczby osób, prawidłowe obliczenia i wynik 28 osób. LUB metoda prób i błędów: sprawdzenie warunków dla co najmniej dwóch liczb zespołów 4-osobowych, w tym 7, prawidłowe obliczenia i wynik 28.' },
        { points: 2, description: 'Poprawne równanie prowadzące do liczby zespołów 4- lub 5-osobowych, np. 4x = 5(x − 2) + 3 albo 4(x + 2) = 5x + 3. LUB poprawne równanie prowadzące do liczby harcerzy, np. x/4 = (x − 3)/5 + 2. LUB metoda prób i błędów dla co najmniej dwóch liczb zespołów 4-osobowych, w tym 7.' },
        { points: 1, description: 'Poprawne wyrażenia jednej zmiennej opisujące liczbę osób w zespołach 4- i 5-osobowych, np. 4x oraz 5(x − 2) + 3. LUB wyrażenia opisujące liczbę zespołów, np. x/4 oraz (x − 3)/5. LUB metoda prób i błędów dla co najmniej dwóch liczb zespołów, ale bez 7.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: sprawdzenie warunków tylko dla 7 zespołów albo 28 osób bez błędów rachunkowych daje 1 punkt.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba zespołów 4-osobowych. Harcerzy jest $4x$.',
          'Bez $3$ osób byłoby $4x - 3$ harcerzy w $x - 2$ zespołach 5-osobowych: $4x - 3 = 5(x - 2)$.',
          '$4x - 3 = 5x - 10$, więc $x = 7$.',
          'Harcerzy: $4 \\cdot 7 = 28$. Sprawdzenie: $28 - 3 = 25 = 5 \\cdot 5$, a $5 = 7 - 2$.',
        ] },
      ],
      finalAnswer: '28 osób',
      explanation: [],
    },
    {
      id: 'cke-2026-sty-17', skill: 'Prędkość z wykresu drogi od czasu', number: 17, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: ['Kierowca pokonał drogę podzieloną na trzy odcinki (I, II, III). Po przejechaniu każdego odcinka drogi zatrzymywał się na postój. Na wykresie przedstawiono zależność przebytej przez kierowcę drogi od czasu.'],
      figure: { src: ROAD, alt: 'Wykres drogi od czasu. Odcinek I: od 0 do 120 km w czasie od 0 do 90 min. Postój do 105 min. Odcinek II: od 120 do 200 km w czasie od 105 do 180 min. Postój do 195 min. Odcinek III: od 200 do 240 km w czasie od 195 do 240 min. Postój do 255 min.', width: 480 },
      instruction: 'Oblicz, z jaką prędkością, wyrażoną w $\\frac{\\text{km}}{\\text{h}}$, kierowca pokonał II odcinek drogi. Zapisz obliczenia.',
      hint: 'Odczytaj z wykresu, gdzie zaczyna się i kończy odcinek II: ile kilometrów i ile minut. Zamień minuty na godziny.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia prędkości na II odcinku, prawidłowe obliczenia i wynik 64 km/h.' },
        { points: 2, description: 'Poprawny związek między prędkością, drogą i czasem, np. v = (200 − 120) km / (180 − 105) min. LUB długość II odcinka (200 − 120) km oraz czas wyrażony jako część godziny, np. (180 − 105)/60 h.' },
        { points: 1, description: 'Poprawny sposób obliczenia długości II odcinka oraz czasu jego przejazdu. LUB odczytanie z wykresu: 80 km i 75 minut.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: błąd przy zamianie jednostek to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Odcinek II: od $120$ km do $200$ km, czyli $80$ km.',
          'Czas: od $105$ min do $180$ min, czyli $75$ min $= 1{,}25$ h.',
          '$v = 80 : 1{,}25 = 64$ km/h.',
        ] },
      ],
      finalAnswer: '64 km/h',
      explanation: [],
    },
    {
      id: 'cke-2026-sty-18', skill: 'Graniastosłup: z objętości do pola', number: 18, points: 2, kind: 'open', dzialy: ['bryly'],
      intro: ['Graniastosłup prawidłowy czworokątny o objętości $567$ cm$^3$ ma wysokość równą $7$ cm.'],
      instruction: 'Oblicz, ile cm$^2$ ma pole powierzchni całkowitej tego graniastosłupa. Zapisz obliczenia.',
      hint: '„Prawidłowy czworokątny” oznacza, że w podstawie jest kwadrat. Z objętości wylicz pole podstawy.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola powierzchni całkowitej, prawidłowe obliczenia i wynik 414 cm².' },
        { points: 1, description: 'Poprawny sposób obliczenia długości krawędzi podstawy graniastosłupa.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Pole podstawy: $567 : 7 = 81$ cm$^2$. To kwadrat, więc krawędź podstawy $a = 9$ cm.',
          'Pole całkowite: $2 \\cdot 81 + 4 \\cdot 9 \\cdot 7 = 162 + 252 = 414$ cm$^2$.',
        ] },
      ],
      finalAnswer: '414 cm²',
      explanation: [],
    },
    {
      id: 'cke-2026-sty-19', skill: 'Pole rombu i twierdzenie Pitagorasa', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['W rombie $ABCD$ poprowadzono przekątną $BD$ oraz wysokość opuszczoną z wierzchołka $D$ na bok $AB$ (zobacz rysunek). Długość boku tego rombu jest równa $10$ cm, a długość przekątnej $BD$ jest równa $12$ cm.'],
      figure: { src: RHOMB, alt: 'Romb ABCD z przekątną BD i wysokością opuszczoną z D na bok AB.', width: 240 },
      instruction: 'Oblicz wysokość rombu $ABCD$ poprowadzoną z wierzchołka $D$ na bok $AB$. Zapisz obliczenia.',
      hint: 'Przekątne rombu przecinają się pod kątem prostym i dzielą się na połowy. Pole rombu policzysz na dwa sposoby.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia wysokości rombu z wierzchołka D na bok AB, prawidłowe obliczenia i wynik 9,6 cm.' },
        { points: 2, description: 'Poprawny sposób obliczenia pola rombu.' },
        { points: 1, description: 'Poprawny sposób obliczenia połowy długości przekątnej AC. LUB podanie (np. na rysunku) połowy przekątnej AC: 8 cm.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przez pole', steps: [
          'Połowa $BD$: $6$ cm. Połowa $AC$ z twierdzenia Pitagorasa: $\\sqrt{10^2 - 6^2} = \\sqrt{64} = 8$ cm, więc $|AC| = 16$ cm.',
          'Pole rombu z przekątnych: $P = \\frac{12 \\cdot 16}{2} = 96$ cm$^2$.',
          'Pole z boku i wysokości: $P = 10 \\cdot h$, więc $h = 96 : 10 = 9{,}6$ cm.',
        ] },
      ],
      finalAnswer: '9,6 cm',
      explanation: [],
    },
    {
      id: 'cke-2026-sty-20', skill: 'Trójkąty prostokątne równoramienne', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Dany jest czworokąt $ABCD$. Przekątna $BD$ o długości $\\sqrt{18}$ dzieli ten czworokąt na dwa trójkąty prostokątne równoramienne w sposób pokazany na rysunku.'],
      figure: { src: KITE, alt: 'Czworokąt ABCD. Trójkąt BCD ma kąt prosty przy D, trójkąt ABD ma kąt prosty przy A. Przekątna BD jest wspólna.', width: 200 },
      instruction: 'Oblicz obwód czworokąta $ABCD$. Zapisz obliczenia.',
      hint: 'W jednym trójkącie $BD$ jest przyprostokątną, w drugim przeciwprostokątną.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia obwodu ABCD, prawidłowe obliczenia i wynik 12 + √18 lub 12 + 3√2.' },
        { points: 2, description: 'Poprawny sposób obliczenia długości AB oraz BC. LUB podanie (np. na rysunku) długości AB i poprawny sposób obliczenia BC. LUB podanie długości BC i poprawny sposób obliczenia AB.' },
        { points: 1, description: 'Poprawny sposób obliczenia albo podanie (np. na rysunku) długości AB lub AD. LUB poprawny sposób obliczenia albo podanie długości BC.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Trójkąt $ABD$: kąt prosty przy $A$, $BD$ to przeciwprostokątna. $|AB| = |AD| = a$, $a^2 + a^2 = 18$, więc $a = 3$.',
          'Trójkąt $BCD$: kąt prosty przy $D$, $|CD| = |DB| = \\sqrt{18}$. $|BC|^2 = 18 + 18 = 36$, więc $|BC| = 6$.',
          'Obwód: $3 + 6 + \\sqrt{18} + 3 = 12 + \\sqrt{18} = 12 + 3\\sqrt{2}$.',
        ] },
      ],
      finalAnswer: '12 + √18 = 12 + 3√2',
      explanation: [],
    },
  ],
};

export default sheet;
