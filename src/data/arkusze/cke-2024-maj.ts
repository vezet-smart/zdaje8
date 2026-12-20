// Egzamin ósmoklasisty z matematyki, 15 maja 2024 (CKE, termin główny).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, txt, seg, poly, rightAngle, angleArc, barChartV, axes, dot } from '../rysunki.js';

const BARS_1 = barChartV({ labels: ['pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'], values: [25, 30, 40, 35, 50, 30], max: 60, step: 10, yLabel: 'czas, minuty', xLabel: 'dzień tygodnia' });

// Zad. 5: trapez ABCD z odcinkiem EC ∥ AD.
const TRAP_5 = (() => {
  const A: [number, number] = [20, 130], E: [number, number] = [130, 130], B: [number, number] = [195, 130], C: [number, number] = [210, 20], D: [number, number] = [100, 20];
  let g = poly([A, B, C, D]) + seg(E, C);
  g += angleArc(D, A, C, 18, '135°', 30) + angleArc(B, C, A, 20, '80°', 34) + angleArc(C, E, B, 22, 'α', 34);
  g += txt(6, 146, 'A', 'font-style="italic"') + txt(124, 148, 'E', 'font-style="italic"') + txt(198, 146, 'B', 'font-style="italic"') + txt(214, 16, 'C', 'font-style="italic"') + txt(88, 16, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 156" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 11: wykres proporcjonalności: 10 litrów – 100 m².
const LINE_11 = (() => {
  const L = 60, T = 34, sx = 10, sy = 0.9; // 1 litr = 10 px, 1 m² = 0.9 px
  const X = (v: number) => L + v * sx, Y = (v: number) => T + 200 * sy - v * sy;
  let g = '';
  for (let v = 0; v <= 200; v += 50) g += `<line x1="${L}" y1="${Y(v)}" x2="${X(23)}" y2="${Y(v)}" stroke="#d9d4cc"/>` + txt(L - 8, Y(v) + 4, String(v), 'text-anchor="end" font-size="11"');
  for (let v = 0; v <= 20; v += 5) g += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(220)}" stroke="#d9d4cc"/>` + txt(X(v), Y(0) + 16, String(v), 'text-anchor="middle" font-size="11"');
  g += seg([X(0), Y(0)], [X(23), Y(0)]) + seg([X(0), Y(0)], [X(0), Y(220)]);
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(23)}" y2="${Y(230)}" stroke="#4f7d3a" stroke-width="2"/>`;
  g += txt(2, 10, 'pole, m²', 'font-size="11"') + txt(X(11.5), Y(0) + 34, 'ilość zużytej farby, litry', 'text-anchor="middle" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 270" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: pięć punktów w układzie współrzędnych.
const PTS_12 = (() => {
  const a = axes({ xmin: -6, xmax: 6, ymin: -3, ymax: 3, u: 18 });
  let g = '';
  for (const [x, y, n] of [[-1, -2, 'P₁'], [3, 1, 'P₂'], [-5, 1, 'P₃'], [2, 2, 'P₄'], [-4, 2, 'P₅']] as const) g += dot(a.X(x), a.Y(y), n, 4, -5);
  return a.wrap(g);
})();

// Zad. 13: prostokąt a × b z sześcioma kwadratami (dwa po lewej, duży i trzy małe po prawej).
const RECT_13 = (() => {
  const k = 3; // b = 48, a = 60 (5 : 4)
  const R = (x: number, y: number, w: number, h: number) => `<rect x="${10 + x * k}" y="${10 + y * k}" width="${w * k}" height="${h * k}" fill="${GREEN}" stroke="${INK}" stroke-width="1.3"/>`;
  let g = R(0, 0, 24, 24) + R(0, 24, 24, 24) + R(24, 0, 36, 36) + R(24, 36, 12, 12) + R(36, 36, 12, 12) + R(48, 36, 12, 12);
  g += seg([10, 164], [190, 164], 'stroke-width="1"') + txt(100, 182, 'a', 'text-anchor="middle" font-style="italic"');
  g += seg([200, 10], [200, 154], 'stroke-width="1"') + txt(208, 86, 'b', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 190" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: trójkąty ABC i ADE z kątem prostym przy A.
const TRI_14 = (() => {
  const s = 7, A: [number, number] = [30, 170], E: [number, number] = [30, 170 - 20 * s], C: [number, number] = [30, 170 - 13 * s], B: [number, number] = [30 + 8 * s, 170], D: [number, number] = [30 + 20 * s, 170];
  let g = poly([A, D, E], '#fff') + poly([A, B, C], GREEN) + rightAngle(A, B, C, 10);
  g += txt(14, 186, 'A', 'font-style="italic"') + txt(B[0] - 4, 188, 'B', 'font-style="italic"') + txt(D[0] + 4, 186, 'D', 'font-style="italic"') + txt(14, C[1] + 4, 'C', 'font-style="italic"') + txt(14, E[1] + 4, 'E', 'font-style="italic"');
  g += txt(B[0] + 42, 188, '12 cm', 'text-anchor="middle" font-size="12"') + txt(26, (E[1] + C[1]) / 2 + 4, '7 cm', 'text-anchor="end" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 0 240 196" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: prostokąt ABCD z odcinkami AE i AC.
const RECT_17 = (() => {
  const k = 4.2, A: [number, number] = [30, 110], B: [number, number] = [30 + 40 * k, 110], C: [number, number] = [30 + 40 * k, 110 - 20 * k], D: [number, number] = [30, 110 - 20 * k], E: [number, number] = [30 + 15 * k, 110 - 20 * k];
  let g = poly([A, B, C, D], '#fff') + seg(A, E) + seg(A, C);
  g += angleArc(A, E, C, 26, 'α', 38) + angleArc(C, E, A, 26, 'α', 38);
  g += txt(16, 124, 'A', 'font-style="italic"') + txt(B[0] + 4, 124, 'B', 'font-style="italic"') + txt(C[0] + 4, C[1] - 2, 'C', 'font-style="italic"') + txt(16, D[1] - 2, 'D', 'font-style="italic"') + txt(E[0] - 4, E[1] - 6, 'E', 'font-style="italic"');
  g += txt((D[0] + E[0]) / 2, D[1] - 6, '15 cm', 'text-anchor="middle" font-size="12"') + txt(26, 70, '20 cm', 'text-anchor="end" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 0 240 130" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: dwie wieże z klocków.
const TOWERS_19 = (() => {
  const cube = (x: number, y: number) => `<rect x="${x}" y="${y}" width="44" height="44" fill="#f6d36b" stroke="${INK}"/><polygon points="${x + 44},${y} ${x + 54},${y - 8} ${x + 54},${y + 36} ${x + 44},${y + 44}" fill="#dcb24c" stroke="${INK}"/><polygon points="${x},${y} ${x + 10},${y - 8} ${x + 54},${y - 8} ${x + 44},${y}" fill="#fbe39a" stroke="${INK}"/>`;
  let g = cube(30, 120) + `<polygon points="${30},${120} ${74},${120} ${57},${60}" fill="#9db4e0" stroke="${INK}"/><polygon points="${74},${120} ${84},${112} ${57},${60}" fill="#7d96c8" stroke="${INK}"/>`;
  g += cube(140, 120) + cube(140, 76);
  g += txt(57, 182, 'I wieża', 'text-anchor="middle" font-size="12"') + txt(167, 182, 'II wieża', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 40 220 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2024-maj',
  name: 'Egzamin ósmoklasisty, maj 2024',
  date: '2024-05-15',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2024-maj-01', skill: 'Odczyt diagramu i procent różnicy', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: ['Ala codziennie uczyła się języka hiszpańskiego. Na diagramie przedstawiono, ile czasu przeznaczyła na naukę tego języka w kolejnych dniach tygodnia od poniedziałku do soboty.'],
      figure: { src: BARS_1, alt: 'Diagram słupkowy, czas w minutach: poniedziałek 25, wtorek 30, środa 40, czwartek 35, piątek 50, sobota 30.', width: 440 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Ala przez cztery dni – od poniedziałku do czwartku – na naukę języka hiszpańskiego przeznaczyła łącznie $2$ godziny i $10$ minut.', answer: 'P' },
        { text: 'Na naukę języka hiszpańskiego w sobotę Ala przeznaczyła o $40\\%$ czasu mniej niż w piątek.', answer: 'P' },
      ],
      explanation: [
        'Od poniedziałku do czwartku: $25 + 30 + 40 + 35 = 130$ minut, czyli $2$ h $10$ min.',
        'Piątek $50$ min, sobota $30$ min: o $20$ min mniej. Względem piątku: $\\frac{20}{50} = 40\\%$.',
      ],
    },
    {
      id: 'cke-2024-maj-02', skill: 'Ułamki na osi i porównywanie', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Wypisano ułamki spełniające łącznie następujące warunki:', '• mianownik każdego z nich jest równy $4$', '• licznik każdego z nich jest liczbą naturalną większą od mianownika', '• każdy z tych ułamków jest większy od liczby $3$ oraz mniejszy od liczby $5$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wszystkich ułamków spełniających powyższe warunki jest',
      options: [{ label: 'A', text: 'sześć.' }, { label: 'B', text: 'siedem.' }, { label: 'C', text: 'osiem.' }, { label: 'D', text: 'dziewięć.' }],
      answer: 'B',
      explanation: [
        '$3 = \\frac{12}{4}$, a $5 = \\frac{20}{4}$. Licznik musi być większy od $12$ i mniejszy od $20$.',
        'Pasują liczniki $13, 14, 15, 16, 17, 18, 19$, czyli $7$ ułamków.',
      ],
    },
    {
      id: 'cke-2024-maj-03', skill: 'Średnia arytmetyczna', number: 3, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Średnia arytmetyczna trzech liczb: $12$, $14$, $k$, jest równa $16$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Liczba $k$ jest równa $22$.', answer: 'P' },
        { text: 'Średnia arytmetyczna liczb: $12$, $14$, $k$, $11$, $17$, jest większa od $16$.', answer: 'F' },
      ],
      explanation: [
        'Suma trzech liczb: $3 \\cdot 16 = 48$, więc $k = 48 - 12 - 14 = 22$.',
        'Pięć liczb: $48 + 11 + 17 = 76$, średnia $76 : 5 = 15{,}2$, czyli mniej niż $16$.',
      ],
    },
    {
      id: 'cke-2024-maj-04', skill: 'Działania na ułamkach ze znakiem', number: 4, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: ['Dane są dwie liczby $x$ i $y$ zapisane za pomocą wyrażeń arytmetycznych: $$x = \\frac{4}{5} \\cdot \\left(-\\frac{4}{3}\\right) \\qquad y = \\frac{4}{5} + \\left(-\\frac{4}{3}\\right)$$'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba $y$ jest liczbą ___.', options: [{ label: 'A', text: 'ujemną' }, { label: 'B', text: 'dodatnią' }], answer: 'A' },
        { text: 'Liczba $x$ jest ___ od liczby $y$.', options: [{ label: 'C', text: 'mniejsza' }, { label: 'D', text: 'większa' }], answer: 'C' },
      ],
      explanation: [
        '$y = \\frac{12}{15} - \\frac{20}{15} = -\\frac{8}{15}$, liczba ujemna.',
        '$x = -\\frac{16}{15}$. Na osi $-\\frac{16}{15}$ leży dalej w lewo niż $-\\frac{8}{15}$, więc $x < y$.',
      ],
    },
    {
      id: 'cke-2024-maj-05', skill: 'Kąty w trapezie i równoległoboku', number: 5, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Dany jest trapez $ABCD$, w którym bok $AB$ jest równoległy do boku $DC$. W tym trapezie poprowadzono odcinek $EC$ równoległy do boku $AD$, podano miary dwóch kątów oraz oznaczono kąt $\\alpha$ (zobacz rysunek).'],
      figure: { src: TRAP_5, alt: 'Trapez ABCD z odcinkiem EC równoległym do AD. Kąt przy D ma 135°, kąt przy B ma 80°, kąt α leży przy C między EC i CB.', width: 280 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Kąt $\\alpha$ ma miarę',
      options: [{ label: 'A', text: '$55°$' }, { label: 'B', text: '$50°$' }, { label: 'C', text: '$45°$' }, { label: 'D', text: '$20°$' }],
      answer: 'A',
      explanation: [
        'Kąty przy ramieniu $AD$ sumują się do $180°$: $|\\angle A| = 180° - 135° = 45°$.',
        '$EC \\parallel AD$, więc $|\\angle CEB| = |\\angle A| = 45°$ (kąty odpowiadające).',
        'W trójkącie $EBC$: $\\alpha = 180° - 45° - 80° = 55°$.',
      ],
    },
    {
      id: 'cke-2024-maj-06', skill: 'Przekształcanie wzoru', number: 6, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: ['Dane jest równanie $5x = \\frac{y}{w}$, gdzie $x, y, w$ są różne od $0$.', 'Zadaniem Pawła było przekształcanie tego równania tak, aby wyznaczyć $x$, $y$, $w$. Paweł otrzymał trzy równania: $$\\text{I. } x = \\frac{y}{5w} \\qquad \\text{II. } y = \\frac{5x}{w} \\qquad \\text{III. } w = \\frac{y}{5x}$$'],
      instruction: 'Które z równań I–III są poprawnymi przekształceniami równania $5x = \\frac{y}{w}$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I i II' }, { label: 'B', text: 'II i III' }, { label: 'C', text: 'I i III' }, { label: 'D', text: 'I, II, III' }],
      answer: 'C',
      explanation: [
        'I: dzielimy obie strony przez $5$: $x = \\frac{y}{5w}$. Dobrze.',
        'II: mnożymy obie strony przez $w$: $y = 5x \\cdot w$, a nie $\\frac{5x}{w}$. Źle.',
        'III: z $y = 5xw$ dzielimy przez $5x$: $w = \\frac{y}{5x}$. Dobrze.',
      ],
    },
    {
      id: 'cke-2024-maj-07', skill: 'Działania na potęgach', number: 7, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Iloczyn $3 \\cdot 9^5$ jest równy wartości wyrażenia $3^{11}$.', answer: 'P' },
        { text: 'Wyrażenie $\\frac{2^8 \\cdot 2^7}{2^{10}}$ można zapisać w postaci $2^5$.', answer: 'P' },
      ],
      explanation: [
        '$9^5 = (3^2)^5 = 3^{10}$, więc $3 \\cdot 3^{10} = 3^{11}$.',
        '$2^8 \\cdot 2^7 = 2^{15}$, a $2^{15} : 2^{10} = 2^5$.',
      ],
    },
    {
      id: 'cke-2024-maj-08', skill: 'Prawdopodobieństwo po zmianie liczby elementów', number: 8, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Karolina kupiła jedno pudełko balonów. W tabeli podano informacje dotyczące kolorów balonów oraz ich liczby w tym pudełku.'],
      table: { head: ['Kolor balonu', 'czerwony', 'niebieski', 'zielony', 'żółty'], rows: [['Liczba balonów', '$10$', '$8$', '$6$', '$8$']] },
      instruction: 'Karolina wyjmowała losowo po jednym balonie z pudełka. Pierwsze dwa wyjęte balony były w kolorze czerwonym. Jakie jest prawdopodobieństwo, że trzeci balon losowo wyjęty przez Karolinę będzie w kolorze czerwonym? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$\\frac{1}{3}$' }, { label: 'B', text: '$\\frac{5}{16}$' }, { label: 'C', text: '$\\frac{4}{15}$' }, { label: 'D', text: '$\\frac{1}{4}$' }],
      answer: 'C',
      explanation: [
        'Na początku balonów było $10 + 8 + 6 + 8 = 32$. Po wyjęciu dwóch czerwonych zostało $30$, w tym $8$ czerwonych.',
        'Prawdopodobieństwo: $\\frac{8}{30} = \\frac{4}{15}$.',
      ],
    },
    {
      id: 'cke-2024-maj-09', skill: 'Mnożenie nawiasów i redukcja', number: 9, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wyrażenie $x(x + 4) - 3(2x - 5)$ można przekształcić równoważnie do postaci',
      options: [{ label: 'A', text: '$x^2 + 2x - 5$' }, { label: 'B', text: '$x^2 - 2x + 5$' }, { label: 'C', text: '$x^2 + 2x - 15$' }, { label: 'D', text: '$x^2 - 2x + 15$' }],
      answer: 'D',
      explanation: [
        '$x(x + 4) = x^2 + 4x$.',
        '$-3(2x - 5) = -6x + 15$. Minus przed nawiasem zmienia oba znaki.',
        'Razem: $x^2 + 4x - 6x + 15 = x^2 - 2x + 15$.',
      ],
    },
    {
      id: 'cke-2024-maj-10', skill: 'Obliczenia zegarowe', number: 10, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Podróż pociągiem z Olsztyna do Gdyni planowo trwa $2$ godziny i $54$ minuty. Pewnego dnia pociąg wyjechał z Olsztyna punktualnie o wyznaczonej godzinie, ale przyjechał do Gdyni z czterominutowym opóźnieniem o godzinie $17{:}31$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pociąg wyjechał z Olsztyna o godzinie',
      options: [{ label: 'A', text: '$14{:}27$' }, { label: 'B', text: '$14{:}41$' }, { label: 'C', text: '$14{:}31$' }, { label: 'D', text: '$14{:}33$' }],
      answer: 'D',
      explanation: [
        'Bez opóźnienia pociąg przyjechałby o $17{:}27$.',
        '$17{:}27$ minus $2$ h to $15{:}27$, minus jeszcze $54$ min to $14{:}33$.',
      ],
    },
    {
      id: 'cke-2024-maj-11', skill: 'Proporcjonalność prosta z wykresu', number: 11, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje'], tagi: ['wykres'],
      intro: ['Na wykresie przedstawiono zależność pola pomalowanej powierzchni od ilości zużytej farby. Pole pomalowanej powierzchni jest wprost proporcjonalne do ilości zużytej farby.'],
      figure: { src: LINE_11, alt: 'Wykres: prosta z początku układu, przechodzi przez punkty (5 litrów, 50 m²), (10, 100), (15, 150), (20, 200).', width: 340 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: '$18$ litrów tej farby wystarczy na pomalowanie $180$ m$^2$ powierzchni.', answer: 'P' },
        { text: 'Na pomalowanie $125$ m$^2$ powierzchni wystarczy $12$ litrów tej farby.', answer: 'F' },
      ],
      explanation: [
        'Z wykresu: $10$ litrów na $100$ m$^2$, czyli $1$ litr na $10$ m$^2$.',
        '$18$ litrów: $180$ m$^2$. Prawda.',
        '$125$ m$^2$ potrzebuje $12{,}5$ litra. $12$ litrów to za mało.',
      ],
    },
    {
      id: 'cke-2024-maj-12', skill: 'Przesuwanie punktu w układzie współrzędnych', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie'], tagi: ['wykres'],
      intro: ['W układzie współrzędnych $(x, y)$ zaznaczono pięć punktów $P_1$, $P_2$, $P_3$, $P_4$ oraz $P_5$ (zobacz rysunek). Wszystkie współrzędne tych punktów są liczbami całkowitymi. Punkt $P_1$ ma współrzędne $(-1, -2)$.'],
      figure: { src: PTS_12, alt: 'Układ współrzędnych: P1(−1, −2), P2(3, 1), P3(−5, 1), P4(2, 2), P5(−4, 2).', width: 300 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeżeli współrzędną $x$ punktu $P_1$ zwiększymy o $4$, a współrzędną $y$ tego punktu zwiększymy o $3$, to otrzymamy współrzędne punktu',
      options: [{ label: 'A', text: '$P_2$' }, { label: 'B', text: '$P_3$' }, { label: 'C', text: '$P_4$' }, { label: 'D', text: '$P_5$' }],
      answer: 'A',
      explanation: [
        '$x$: $-1 + 4 = 3$. $y$: $-2 + 3 = 1$. Nowy punkt to $(3, 1)$.',
        'Na rysunku $(3, 1)$ to punkt $P_2$.',
      ],
    },
    {
      id: 'cke-2024-maj-13', skill: 'Boki kwadratów i stosunek', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'procenty-proporcje'],
      intro: ['Na rysunku przedstawiono prostokąt o bokach długości $a$ i $b$ podzielony na sześć kwadratów.'],
      figure: { src: RECT_13, alt: 'Prostokąt: po lewej dwa jednakowe kwadraty jeden nad drugim, po prawej duży kwadrat, a pod nim trzy jednakowe małe kwadraty.', width: 240 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Stosunek długości boków $a : b$ tego prostokąta jest równy',
      options: [{ label: 'A', text: '$6 : 5$' }, { label: 'B', text: '$5 : 4$' }, { label: 'C', text: '$4 : 3$' }, { label: 'D', text: '$3 : 2$' }],
      answer: 'B',
      explanation: [
        'Lewe kwadraty leżą jeden na drugim, więc każdy ma bok $\\frac{b}{2}$.',
        'Po prawej: bok dużego kwadratu to $3$ boki małego, a duży i mały razem dają $b$. Mały ma bok $\\frac{b}{4}$, duży $\\frac{3b}{4}$.',
        '$a = \\frac{b}{2} + \\frac{3b}{4} = \\frac{5b}{4}$, czyli $a : b = 5 : 4$.',
      ],
    },
    {
      id: 'cke-2024-maj-14', skill: 'Pole trójkąta prostokątnego', number: 14, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W trójkącie prostokątnym $ABC$ przyprostokątną $AC$ wydłużono o $7$ cm, a przyprostokątną $AB$ wydłużono o $12$ cm i otrzymano trójkąt prostokątny równoramienny $ADE$ o polu równym $200$ cm$^2$ (zobacz rysunek).'],
      figure: { src: TRI_14, alt: 'Trójkąt prostokątny ABC z kątem prostym przy A, wewnątrz większego trójkąta ADE. Odcinek CE ma 7 cm, odcinek BD ma 12 cm.', width: 230 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Przyprostokątna trójkąta $ADE$ jest równa $20$ cm.', answer: 'P' },
        { text: 'Pole trójkąta $ABC$ jest równe $52$ cm$^2$.', answer: 'P' },
      ],
      explanation: [
        'Trójkąt $ADE$ ma równe przyprostokątne $x$: $\\frac{x \\cdot x}{2} = 200$, więc $x^2 = 400$ i $x = 20$ cm.',
        '$|AC| = 20 - 7 = 13$ cm, $|AB| = 20 - 12 = 8$ cm. Pole $ABC$: $\\frac{13 \\cdot 8}{2} = 52$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2024-maj-15', skill: 'Pole powierzchni ostrosłupa', number: 15, points: 1, kind: 'pair', dzialy: ['bryly', 'liczby'],
      intro: ['Dany jest ostrosłup prawidłowy czworokątny. Pole powierzchni całkowitej tej bryły jest równe $P$, a jedna ściana boczna ma pole równe $\\frac{2}{9}P$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Pole powierzchni bocznej tego ostrosłupa jest równe ___.', options: [{ label: 'A', text: '$\\frac{6}{9}P$' }, { label: 'B', text: '$\\frac{8}{9}P$' }], answer: 'B' },
        { text: 'Pole powierzchni podstawy tego ostrosłupa jest dwa razy ___ niż pole powierzchni jego jednej ściany bocznej.', options: [{ label: 'C', text: 'mniejsze' }, { label: 'D', text: 'większe' }], answer: 'C' },
      ],
      explanation: [
        'Ostrosłup czworokątny ma $4$ ściany boczne: $4 \\cdot \\frac{2}{9}P = \\frac{8}{9}P$.',
        'Podstawa to reszta: $P - \\frac{8}{9}P = \\frac{1}{9}P$. To połowa z $\\frac{2}{9}P$, czyli dwa razy mniej niż ściana boczna.',
      ],
    },
    {
      id: 'cke-2024-maj-16', skill: 'Ułamek z liczby i równanie', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania', 'liczby'], tagi: ['tekstowe'],
      intro: ['Ela i Ania dostały w prezencie po jednym zestawie puzzli o takiej samej liczbie elementów. Ela ułożyła $\\frac{2}{5}$ swoich puzzli, a Ania $\\frac{1}{3}$ swoich. Dziewczynki ułożyły łącznie $440$ elementów.'],
      instruction: 'Oblicz, z ilu elementów składa się jeden zestaw puzzli. Zapisz obliczenia.',
      hint: 'Oznacz liczbę elementów w zestawie przez $x$. Obie dziewczynki układają części tego samego $x$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 600. LUB próby i błędy: sprawdzenie warunków dla co najmniej dwóch liczb, w tym 600, albo tylko dla 600, ze wskazaniem wyniku 600.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą, np. (2/5)x + (1/3)x = 440. LUB poprawne wyrażenia z proporcjonalności, np. 11/15 to 440, więc całość to 440 : (11/15). LUB próby i błędy niepełne: dwie liczby bez 600, albo z 600 bez wskazania wyniku.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: jeśli z rozwiązania nie wynika, że 600 to liczba elementów zestawu: 1 punkt. Przybliżenia ułamków zwykłych: 0 punktów.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$\\frac{2}{5}x + \\frac{1}{3}x = 440$',
          '$\\frac{6}{15}x + \\frac{5}{15}x = \\frac{11}{15}x = 440$',
          '$x = 440 \\cdot \\frac{15}{11} = 40 \\cdot 15 = 600$ elementów.',
        ] },
        { label: 'Przez części', steps: [
          'Razem ułożyły $\\frac{11}{15}$ jednego zestawu. $\\frac{1}{15}$ zestawu to $440 : 11 = 40$ elementów.',
          'Cały zestaw: $15 \\cdot 40 = 600$ elementów.',
        ] },
      ],
      finalAnswer: '600 elementów',
      explanation: [],
    },
    {
      id: 'cke-2024-maj-17', skill: 'Pitagoras, trójkąt równoramienny i pole trapezu', number: 17, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Prostokąt $ABCD$ podzielono na trzy trójkąty: $AED$, $ACE$, $ABC$ (zobacz rysunek). Na rysunku podano również długości dwóch boków trójkąta $AED$ oraz zaznaczono dwa kąty trójkąta $ACE$, o takiej samej mierze $\\alpha$.'],
      figure: { src: RECT_17, alt: 'Prostokąt ABCD, punkt E na boku DC, |DE| = 15 cm, |AD| = 20 cm. Odcinki AE i AC. Kąty EAC i ECA są oznaczone tą samą literą α.', width: 280 },
      instruction: 'Oblicz pole trapezu $ABCE$. Zapisz obliczenia.',
      hint: 'Dwa równe kąty w trójkącie $ACE$ oznaczają, że jest on równoramienny. Długość $AE$ policzysz z twierdzenia Pitagorasa.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 650 cm².' },
        { points: 2, description: 'Pitagoras dla AE oraz |AE| = |EC| (trójkąt równoramienny) oraz sposób obliczenia |AB| = 15 + |EC|. LUB AE = 25 cm i AB = 40 cm podane bez obliczeń. LUB wzór na pole trapezu z zależnością podstaw (np. ½(|EC| + |EC| + 15) · 20) oraz Pitagoras dla AE albo |AE| = |EC|. LUB pole prostokąta ze wzoru oraz Pitagoras (albo |AE| = |EC|) i pole trójkąta AED.' },
        { points: 1, description: 'Poprawny Pitagoras: |AE|² = 15² + 20². LUB AE = 25 cm bez obliczeń. LUB |AE| = |EC| z własności trójkąta równoramiennego. LUB wzór na pole trapezu z zależnością podstaw. LUB zapis, że pole trapezu to trójkąt przystający do AED plus prostokąt o bokach EC i CB albo prostokąt ABCD minus trójkąt AED.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: brak lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Trójkąt równoramienny', steps: [
          'Z twierdzenia Pitagorasa w trójkącie $AED$: $|AE|^2 = 15^2 + 20^2 = 225 + 400 = 625$, więc $|AE| = 25$ cm.',
          'W trójkącie $ACE$ kąty przy $A$ i $C$ są równe, więc boki naprzeciw nich też: $|EC| = |AE| = 25$ cm.',
          '$|AB| = |DC| = 15 + 25 = 40$ cm.',
          'Trapez $ABCE$: podstawy $40$ i $25$, wysokość $20$. Pole: $\\frac{(40 + 25) \\cdot 20}{2} = 650$ cm$^2$.',
        ] },
        { label: 'Prostokąt minus trójkąt', steps: [
          'Jak wyżej: $|AB| = 40$ cm. Pole prostokąta: $40 \\cdot 20 = 800$ cm$^2$.',
          'Pole trójkąta $AED$: $\\frac{15 \\cdot 20}{2} = 150$ cm$^2$.',
          'Pole trapezu: $800 - 150 = 650$ cm$^2$.',
        ] },
      ],
      finalAnswer: '650 cm²',
      explanation: [],
    },
    {
      id: 'cke-2024-maj-18', skill: 'Procenty i ceny w kilku krokach', number: 18, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: ['Pan Jan sprzedał w swoim sklepie $120$ kg truskawek. Połowę masy tych truskawek sprzedał w dużych opakowaniach, $10\\%$ masy truskawek – w średnich, a pozostałe truskawki w małych opakowaniach. W tabeli podano informacje dotyczące sprzedaży truskawek w sklepie pana Jana.'],
      table: { head: ['Rodzaj opakowania', 'Masa truskawek w opakowaniu', 'Cena opakowania z truskawkami'], rows: [['duże', '$1$ kg', '$18$ zł'], ['średnie', '$0{,}5$ kg', '$10$ zł'], ['małe', '$0{,}25$ kg', '$6$ zł']] },
      instruction: 'Oblicz, jaką kwotę otrzymał pan Jan ze sprzedaży wszystkich truskawek. Zapisz obliczenia.',
      hint: 'Najpierw masy w każdym rodzaju opakowań, potem liczba opakowań, na końcu kwoty.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawne wyrażenia prowadzące do całej kwoty, prawidłowe obliczenia i wynik 2472 zł.' },
        { points: 2, description: 'Poprawne wyrażenia na kwoty z co najmniej dwóch rodzajów opakowań, np. 0,5 · 120 · 18 oraz 10% · 120 : 0,5 · 10. LUB liczby średnich i małych opakowań oraz kwota z co najmniej jednego rodzaju. LUB masy we wszystkich rodzajach oraz ceny 1 kg w średnich i małych (20 zł i 24 zł).' },
        { points: 1, description: 'Masy w co najmniej dwóch rodzajach opakowań (np. ½ · 120 oraz 10% · 120) albo zapisanie 60 kg, 12 kg i 48 kg. LUB kwota za duże opakowania (½ · 120 · 18). LUB liczba średnich albo małych opakowań. LUB ceny 1 kg w średnich i małych opakowaniach.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: jednostek się nie ocenia. Zła masa jednego rodzaju użyta konsekwentnie albo zamienione masy średnich i małych: 2 punkty bez błędów rachunkowych, 1 z błędami.' },
      ],
      solutions: [
        { label: 'Masy, opakowania, kwoty', steps: [
          'Duże: $60$ kg, czyli $60$ opakowań: $60 \\cdot 18 = 1080$ zł.',
          'Średnie: $10\\%$ z $120$ to $12$ kg, czyli $12 : 0{,}5 = 24$ opakowania: $24 \\cdot 10 = 240$ zł.',
          'Małe: $120 - 60 - 12 = 48$ kg, czyli $48 : 0{,}25 = 192$ opakowania: $192 \\cdot 6 = 1152$ zł.',
          'Razem: $1080 + 240 + 1152 = 2472$ zł.',
        ] },
      ],
      finalAnswer: '2472 zł',
      explanation: [],
    },
    {
      id: 'cke-2024-maj-19', skill: 'Objętość ostrosłupa i wysokość', number: 19, points: 2, kind: 'open', dzialy: ['bryly'],
      intro: ['Z trzech jednakowych klocków w kształcie sześcianu i jednego klocka w kształcie ostrosłupa prawidłowego czworokątnego zbudowano dwie wieże (zobacz rysunek).', 'Krawędź sześcianu ma długość $10$ cm. Krawędź podstawy ostrosłupa prawidłowego czworokątnego ma długość $9$ cm, a jego objętość jest równa $324$ cm$^3$.'],
      figure: { src: TOWERS_19, alt: 'I wieża: sześcian z ostrosłupem na górze. II wieża: dwa sześciany jeden na drugim.', width: 240 },
      instruction: 'Oblicz różnicę wysokości obu wież. Zapisz obliczenia.',
      hint: 'Wysokość ostrosłupa wyznaczysz ze wzoru na objętość. Potem porównaj: sześcian + ostrosłup kontra dwa sześciany.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia różnicy wysokości wież, prawidłowe obliczenia i wynik z jednostką: 2 cm.' },
        { points: 1, description: 'Poprawny sposób obliczenia wysokości ostrosłupa: równanie albo wyrażenia ze wzoru na objętość z uwzględnieniem wszystkich danych (krawędź podstawy 9 cm, objętość 324 cm³).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Wysokość ostrosłupa', steps: [
          'Pole podstawy ostrosłupa: $9^2 = 81$ cm$^2$.',
          '$\\frac{1}{3} \\cdot 81 \\cdot H = 324$, czyli $27H = 324$ i $H = 12$ cm.',
          'I wieża: $10 + 12 = 22$ cm. II wieża: $10 + 10 = 20$ cm. Różnica: $2$ cm.',
        ] },
      ],
      finalAnswer: '2 cm',
      explanation: [],
    },
  ],
};

export default sheet;
