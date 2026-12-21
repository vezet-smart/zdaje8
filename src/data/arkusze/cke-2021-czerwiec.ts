// Egzamin ósmoklasisty z matematyki, 17 czerwca 2021 (CKE, termin dodatkowy, OMAP-100-2106).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, SOFT, txt, seg, poly, rightAngle, angleArc } from '../rysunki.js';

type P = [number, number];

// Zad. 1: diagram kołowy ulubionych zwierząt.
const KOLO_1 = (() => {
  const cx = 150, cy = 120, r = 90;
  const parts: [string, number, string][] = [['pies', 45, '#e9e4dc'], ['pozostałe odpowiedzi 5%', 5, '#ffffff'], ['kot 25%', 25, '#8f8a82'], ['chomik 20%', 20, '#c9c4bb'], ['królik 5%', 5, '#a9a49b']];
  let a = -90, g = '';
  for (const [label, pct, fill] of parts) {
    const a2 = a + pct * 3.6;
    const P1 = (t: number, rr = r): P => [cx + rr * Math.cos((t * Math.PI) / 180), cy + rr * Math.sin((t * Math.PI) / 180)];
    const [x1, y1] = P1(a), [x2, y2] = P1(a2);
    g += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" stroke="${INK}" stroke-width="1.2"/>`;
    const mid = (a + a2) / 2, [lx, ly] = P1(mid, r + 16);
    const right = Math.cos((mid * Math.PI) / 180) >= 0;
    const lines = label.split(/ (?=\d)| (?=odpowiedzi)/);
    lines.forEach((l, i) => { g += txt(lx + (right ? 2 : -2), ly + 4 + i * 14 - (lines.length - 1) * 7, l, `font-size="12" text-anchor="${right ? 'start' : 'end'}"`); });
    a = a2;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 250" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 10: trójkąt równoramienny z bokami opisanymi wyrażeniami.
const TROJKAT_10 = (() => {
  const A: P = [40, 170], B: P = [180, 170], C: P = [110, 20];
  let g = poly([A, B, C], SOFT) + angleArc(A, B, C, 20, 'α', 34) + angleArc(B, C, A, 20, 'α', 34);
  g += txt(54, 92, '3x + 1', 'text-anchor="end" font-style="italic"') + txt(166, 92, '2x + 4', 'font-style="italic"') + txt(110, 192, '2x + 1', 'text-anchor="middle" font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 0 270 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: trójkąt ABC z odcinkiem DE (D na AC, E na AB).
const TROJKAT_13 = (() => {
  const A: P = [20, 110], B: P = [240, 110], C: P = [170, 20], E: P = [95, 110];
  const D: P = [A[0] + 0.72 * (C[0] - A[0]), A[1] + 0.72 * (C[1] - A[1])];
  let g = poly([A, B, C], SOFT) + seg(D, E);
  g += txt(8, 128, 'A', 'font-style="italic"') + txt(242, 128, 'B', 'font-style="italic"') + txt(170, 14, 'C', 'font-style="italic"') + txt(D[0] - 16, D[1] - 6, 'D', 'font-style="italic"') + txt(E[0] - 5, 130, 'E', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 140" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: ostrosłup prawidłowy sześciokątny.
const OSTRO_14 = (() => {
  const cx = 100, cy = 170, rx = 60, ry = 16, S: P = [cx, 14];
  const V = [0, 60, 120, 180, 240, 300].map((d): P => [cx + rx * Math.cos((d * Math.PI) / 180), cy + ry * Math.sin((d * Math.PI) / 180)]);
  const dash = 'stroke-dasharray="5 4" stroke-width="1.1"';
  let g = '';
  // tylne krawędzie (górna część elipsy: kąty 180–360)
  g += seg(V[3], V[4], dash) + seg(V[4], V[5], dash) + seg(V[5], V[0], dash) + seg(S, V[4], dash) + seg(S, V[5], dash);
  g += seg(V[0], V[1]) + seg(V[1], V[2]) + seg(V[2], V[3]) + seg(S, V[0]) + seg(S, V[1]) + seg(S, V[2]) + seg(S, V[3]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 0 140 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: siatka graniastosłupa prostego o podstawie trójkąta prostokątnego 3–4–5, wysokość 7.
const SIATKA_15 = (() => {
  const k = 16, x0 = 20, y0 = 60, h = 7 * k;
  const xs = [x0, x0 + 3 * k, x0 + 7 * k, x0 + 12 * k];
  let g = '';
  for (let i = 0; i < 3; i++) g += `<rect x="${xs[i]}" y="${y0}" width="${xs[i + 1] - xs[i]}" height="${h}" fill="${i === 1 ? GREEN : '#fff'}" stroke="${INK}" stroke-width="1.6"/>`;
  const L = xs[1], R = xs[2];
  g += poly([[L, y0], [R, y0], [L, y0 - 3 * k]], SOFT) + poly([[L, y0 + h], [R, y0 + h], [L, y0 + h + 3 * k]], SOFT);
  g += rightAngle([L, y0], [R, y0], [L, y0 - 10], 8) + rightAngle([L, y0 + h], [R, y0 + h], [L, y0 + h + 10], 8);
  g += txt(L - 6, y0 - 18, '3', 'text-anchor="end" font-size="14"') + txt((L + R) / 2 + 10, y0 - 28, '5', 'font-size="14"') + txt(x0 - 6, y0 + h / 2 + 5, '7', 'text-anchor="end" font-size="14"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 ${y0 + h + 3 * k + 10}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: równoległobok ABCD z czterech przystających trójkątów prostokątnych (12, 5, 13).
const ROWNOLEGLOBOK_19 = (() => {
  const k = 9, y1 = 70, y0 = y1 - 5 * k;
  const A: P = [20, y1], E: P = [20 + 12 * k, y1], B: P = [20 + 24 * k, y1], D: P = [E[0], y0], F: P = [B[0], y0], C: P = [20 + 36 * k, y0];
  const dash = 'stroke-dasharray="5 4" stroke-width="1.2"';
  let g = poly([A, B, C, D], SOFT) + seg(D, E, dash) + seg(E, F, dash) + seg(F, B, dash);
  g += txt(A[0] - 6, y1 + 18, 'A', 'font-style="italic"') + txt(E[0] - 5, y1 + 18, 'E', 'font-style="italic"') + txt(B[0] - 5, y1 + 18, 'B', 'font-style="italic"') + txt(D[0] - 5, y0 - 8, 'D', 'font-style="italic"') + txt(F[0] - 5, y0 - 8, 'F', 'font-style="italic"') + txt(C[0] + 2, y0 - 6, 'C', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y0 - 26} ${C[0] + 24} ${y1 - y0 + 50}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2021-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2021',
  date: '2021-06-17',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2021-czerwiec-01', skill: 'Diagram kołowy i procent z liczby', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: ['Na diagramie przedstawiono wyniki ankiety, w której uczniowie pewnej szkoły odpowiadali na pytanie „Jakie jest twoje ulubione zwierzę domowe?”. Każdy ankietowany uczeń podawał tylko jedno zwierzę. Chomik był ulubieńcem $16$ uczniów.'],
      figure: { src: KOLO_1, alt: 'Diagram kołowy: pies (bez podanego procentu), kot 25%, chomik 20%, królik 5%, pozostałe odpowiedzi 5%.', width: 340 },
      instruction: 'Które z podanych zdań jest fałszywe? Wybierz właściwą odpowiedź spośród podanych.',
      options: [
        { label: 'A', text: 'Pies był ulubieńcem $45\\%$ uczniów biorących udział w ankiecie.' },
        { label: 'B', text: 'Królika wskazało $4$ razy mniej uczniów niż chomika.' },
        { label: 'C', text: 'Kota wskazało $24$ ankietowanych uczniów.' },
        { label: 'D', text: 'W ankiecie wzięło udział $80$ uczniów.' },
      ],
      answer: 'C',
      explanation: [
        '$20\\%$ to $16$ uczniów, więc $100\\%$ to $16 \\cdot 5 = 80$ uczniów (D prawdziwe).',
        'Pies: $100\\% - 5\\% - 20\\% - 25\\% - 5\\% = 45\\%$ (A prawdziwe). Królik $5\\%$, chomik $20\\%$: cztery razy mniej (B prawdziwe).',
        'Kot: $25\\%$ z $80$ to $20$, a nie $24$. Fałszywe jest zdanie C.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-02', skill: 'Wartości ułamków z działaniami i porównywanie', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Poniżej zapisano trzy liczby: $$p = \\frac{27 \\cdot 9}{27 + 9} \\qquad r = \\frac{27 + 9}{27 - 9} \\qquad s = \\frac{27 - 9}{27 : 9}$$'],
      instruction: 'Który zapis przedstawia poprawnie uporządkowane liczby $p$, $r$, $s$ od najmniejszej do największej? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$s, r, p$' }, { label: 'B', text: '$r, s, p$' }, { label: 'C', text: '$s, p, r$' }, { label: 'D', text: '$r, p, s$' }],
      answer: 'B',
      explanation: [
        '$p = \\frac{243}{36} = 6{,}75$, $r = \\frac{36}{18} = 2$, $s = \\frac{18}{3} = 6$.',
        'Od najmniejszej: $r = 2$, $s = 6$, $p = 6{,}75$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-03', skill: 'Cechy podzielności przez 3 i 4', number: 3, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: ['Dane są liczby: $3321$, $1764$, $6114$, $2936$, $1452$, $1627$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wśród danych liczb są dokładnie ___ liczby podzielne przez $3$.', options: [{ label: 'A', text: 'trzy' }, { label: 'B', text: 'cztery' }], answer: 'B' },
        { text: 'Wśród danych liczb są dokładnie ___ liczby podzielne przez $4$.', options: [{ label: 'C', text: 'dwie' }, { label: 'D', text: 'trzy' }], answer: 'D' },
      ],
      explanation: [
        'Przez $3$: sumy cyfr $9$, $18$, $12$, $20$, $12$, $16$. Podzielne: $3321$, $1764$, $6114$, $1452$ – cztery.',
        'Przez $4$: patrzymy na dwie ostatnie cyfry. $64$, $36$ i $52$ dzielą się przez $4$, a $21$, $14$, $27$ nie. Trzy liczby.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-04', skill: 'Działania na ułamkach zwykłych i dziesiętnych', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są cztery wyrażenia: $$\\text{I. } -16{,}55 + 6{,}05 \\qquad \\text{II. } -5\\tfrac{3}{4} - 4{,}75 \\qquad \\text{III. } \\tfrac{2}{3} \\cdot \\left(-15\\tfrac{1}{4}\\right) \\qquad \\text{IV. } (-1{,}5) : \\tfrac{1}{7}$$'],
      instruction: 'Wartość którego wyrażenia nie jest równa $\\left(-10\\frac{1}{2}\\right)$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I' }, { label: 'B', text: 'II' }, { label: 'C', text: 'III' }, { label: 'D', text: 'IV' }],
      answer: 'C',
      explanation: [
        'I: $-16{,}55 + 6{,}05 = -10{,}5$. II: $-5{,}75 - 4{,}75 = -10{,}5$. IV: $-1{,}5 \\cdot 7 = -10{,}5$.',
        'III: $\\frac{2}{3} \\cdot \\left(-\\frac{61}{4}\\right) = -\\frac{61}{6} = -10\\frac{1}{6}$. To nie jest $-10\\frac{1}{2}$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-05', skill: 'Iloraz potęg o różnych podstawach', number: 5, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $\\frac{27^6}{3^6}$ jest równa ___.', options: [{ label: 'A', text: '$3^2$' }, { label: 'B', text: '$3^{12}$' }], answer: 'B' },
        { text: 'Wartość wyrażenia $\\frac{25^8}{5^4}$ jest równa ___.', options: [{ label: 'C', text: '$5^4$' }, { label: 'D', text: '$5^{12}$' }], answer: 'D' },
      ],
      explanation: [
        '$\\frac{27^6}{3^6} = \\left(\\frac{27}{3}\\right)^6 = 9^6 = (3^2)^6 = 3^{12}$.',
        '$25^8 = (5^2)^8 = 5^{16}$, więc $\\frac{5^{16}}{5^4} = 5^{12}$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-06', skill: 'Potęgi i pierwiastki: obliczanie i porównywanie', number: 6, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są cztery liczby: $$a = (-2)^2 \\qquad b = \\sqrt{9 + 16} \\qquad c = \\tfrac{1}{2}(3 - 5)^2 \\qquad d = \\sqrt{\\tfrac{25}{4}}$$'],
      instruction: 'Które zdanie jest fałszywe? Wybierz właściwą odpowiedź spośród podanych.',
      options: [
        { label: 'A', text: 'Wszystkie liczby są dodatnie.' },
        { label: 'B', text: 'Liczba $b$ jest większa niż liczba $c$.' },
        { label: 'C', text: 'Liczba $c$ jest dwa razy mniejsza niż liczba $a$.' },
        { label: 'D', text: 'Liczba $d$ jest $2$ razy mniejsza niż liczba $b$.' },
        { label: 'E', text: 'Liczba $c$ jest większa niż liczba $d$.' },
      ],
      answer: 'E',
      explanation: [
        '$a = 4$, $b = \\sqrt{25} = 5$, $c = \\frac{1}{2} \\cdot 4 = 2$, $d = \\frac{5}{2} = 2{,}5$.',
        'Zdania A–D są prawdziwe. Fałszywe jest E: $c = 2$ jest mniejsze od $d = 2{,}5$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-07', skill: 'Zmiana składników a zmiana sumy', number: 7, points: 1, kind: 'truefalse', dzialy: ['wyrazenia-rownania'],
      intro: ['Suma dwóch dodatnich liczb $a$ i $b$ jest równa $46$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Po zmniejszeniu każdej z tych liczb o $6$ suma otrzymanych liczb będzie równa $34$.', answer: 'P' },
        { text: 'Po zwiększeniu każdej z tych liczb o połowę suma otrzymanych liczb będzie równa $69$.', answer: 'P' },
      ],
      explanation: [
        '$(a - 6) + (b - 6) = a + b - 12 = 46 - 12 = 34$.',
        '$1{,}5a + 1{,}5b = 1{,}5(a + b) = 1{,}5 \\cdot 46 = 69$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-08', skill: 'Porównanie promocji: cena za jednostkę', number: 8, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['Czekolada o masie $20$ dag przed promocją kosztowała $9{,}60$ zł. Producent czekolady przygotował dwie promocje.'],
      table: { head: ['Promocja I', 'Promocja II'], rows: [['Masa czekolady o $20\\%$ większa przy tej samej cenie.', 'Cena czekolady o $20\\%$ mniejsza przy tej samej masie.']] },
      instruction: 'Czy dla klienta kupującego $120$ dag czekolady bardziej opłacalna jest promocja II niż I? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'A' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'w promocji I masa czekolady wzrośnie o $4$ dag, natomiast w promocji II masa się nie zmieni.' }, { label: '2', text: 'w promocji II $1$ dag czekolady kosztuje mniej niż w promocji I.' }, { label: '3', text: 'w promocji II trzeba kupić $6$ czekolad, natomiast w promocji I – tylko $5$.' }], answer: '2' },
      ],
      explanation: [
        'Promocja I: $24$ dag za $9{,}60$ zł, czyli $0{,}40$ zł za dag. Promocja II: $20$ dag za $7{,}68$ zł, czyli $0{,}384$ zł za dag.',
        'W promocji II dekagram jest tańszy. Dla $120$ dag: I – $5 \\cdot 9{,}60 = 48$ zł, II – $6 \\cdot 7{,}68 = 46{,}08$ zł.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-09', skill: 'Znak sumy i iloczynu', number: 9, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: ['Dane są trzy liczby $a$, $b$ i $c$.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Gdy $a + b + c = -1$ oraz $a$ jest liczbą mniejszą od $(-1)$, to suma $(b + c)$ jest ___.', options: [{ label: 'A', text: 'dodatnia' }, { label: 'B', text: 'ujemna' }], answer: 'A' },
        { text: 'Gdy $a \\cdot b \\cdot c = 1$ oraz $a$ jest liczbą większą od zera, to iloczyn $(b \\cdot c)$ jest ___.', options: [{ label: 'C', text: 'dodatni' }, { label: 'D', text: 'ujemny' }], answer: 'C' },
      ],
      explanation: [
        '$b + c = -1 - a$. Gdy np. $a = -3$, to $b + c = -1 + 3 = 2$. Zawsze, gdy $a < -1$, wynik jest dodatni.',
        '$b \\cdot c = 1 : a$. Dzielenie liczby dodatniej przez dodatnią daje liczbę dodatnią.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-10', skill: 'Równanie z boków trójkąta równoramiennego', number: 10, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Długości boków trójkąta równoramiennego przedstawionego na rysunku opisano wyrażeniami algebraicznymi.'],
      figure: { src: TROJKAT_10, alt: 'Trójkąt równoramienny z równymi kątami α przy podstawie. Ramiona: 3x + 1 i 2x + 4, podstawa: 2x + 1.', width: 240 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód tego trójkąta jest równy',
      options: [{ label: 'A', text: '$13$' }, { label: 'B', text: '$21$' }, { label: 'C', text: '$27$' }, { label: 'D', text: '$30$' }],
      answer: 'C',
      explanation: [
        'Równe kąty przy podstawie oznaczają równe ramiona: $3x + 1 = 2x + 4$, więc $x = 3$.',
        'Ramiona po $10$, podstawa $2 \\cdot 3 + 1 = 7$. Obwód: $10 + 10 + 7 = 27$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-11', skill: 'Prawdopodobieństwo po wyjęciu części elementów', number: 11, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['W pudełku znajdowały się piłeczki białe i czarne – łącznie $72$. Wśród wszystkich piłeczek $\\frac{1}{4}$ stanowiły piłeczki czarne. Wyciągnięto $12$ piłeczek, wśród których żadna nie była czarna. Bartek – jako trzynasty – losuje jedną piłeczkę.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Prawdopodobieństwo wylosowania przez Bartka piłeczki czarnej wynosi',
      options: [{ label: 'A', text: '$\\frac{1}{4}$' }, { label: 'B', text: '$\\frac{1}{3}$' }, { label: 'C', text: '$\\frac{3}{10}$' }, { label: 'D', text: '$\\frac{3}{7}$' }],
      answer: 'C',
      explanation: [
        'Czarnych: $\\frac{1}{4} \\cdot 72 = 18$. Po wyjęciu $12$ białych zostało $60$ piłeczek, w tym nadal $18$ czarnych.',
        'Prawdopodobieństwo: $\\frac{18}{60} = \\frac{3}{10}$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-12', skill: 'Pole i obwód prostokąta z danych o figurach', number: 12, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Na krótszym boku prostokąta zbudowano trójkąt równoboczny o obwodzie $18$ cm, a na dłuższym boku prostokąta zbudowano kwadrat o polu równym $64$ cm$^2$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole prostokąta jest o $16$ cm$^2$ mniejsze od pola kwadratu powstałego na dłuższym boku prostokąta.', answer: 'P' },
        { text: 'Obwód prostokąta jest o $10$ cm dłuższy od obwodu trójkąta równobocznego zbudowanego na krótszym boku prostokąta.', answer: 'P' },
      ],
      explanation: [
        'Krótszy bok: $18 : 3 = 6$ cm. Dłuższy bok: $\\sqrt{64} = 8$ cm.',
        'Pole prostokąta: $6 \\cdot 8 = 48$ cm$^2$, czyli o $64 - 48 = 16$ cm$^2$ mniej niż kwadrat.',
        'Obwód prostokąta: $2 \\cdot (6 + 8) = 28$ cm, czyli o $28 - 18 = 10$ cm więcej niż obwód trójkąta.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-13', skill: 'Obwody figur ze wspólnym odcinkiem', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['W trójkącie $ABC$ o obwodzie $34$ cm poprowadzono odcinek $DE$. Obwód trójkąta $AED$ jest równy $16$ cm, a obwód czworokąta $EBCD$ – $30$ cm.'],
      figure: { src: TROJKAT_13, alt: 'Trójkąt ABC. Punkt D na boku AC, punkt E na boku AB. Odcinek DE dzieli trójkąt na trójkąt AED i czworokąt EBCD.', width: 280 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Długość odcinka $DE$ jest równa',
      options: [{ label: 'A', text: '$4$ cm' }, { label: 'B', text: '$6$ cm' }, { label: 'C', text: '$7$ cm' }, { label: 'D', text: '$12$ cm' }],
      answer: 'B',
      explanation: [
        'Suma obwodów $AED$ i $EBCD$ to wszystkie boki trójkąta $ABC$ plus dwa razy odcinek $DE$.',
        '$16 + 30 = 34 + 2|DE|$, więc $2|DE| = 12$ i $|DE| = 6$ cm.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-14', skill: 'Krawędzie ostrosłupa i równanie', number: 14, points: 1, kind: 'choice', dzialy: ['bryly', 'wyrazenia-rownania'],
      intro: ['Suma długości wszystkich krawędzi ostrosłupa prawidłowego sześciokątnego jest równa $450$. Krawędź boczna jest w tym ostrosłupie czterokrotnie dłuższa od krawędzi podstawy.'],
      figure: { src: OSTRO_14, alt: 'Ostrosłup prawidłowy sześciokątny.', width: 140 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Długość krawędzi podstawy tego ostrosłupa jest równa',
      options: [{ label: 'A', text: '$15$' }, { label: 'B', text: '$25$' }, { label: 'C', text: '$50$' }, { label: 'D', text: '$60$' }],
      answer: 'A',
      explanation: [
        'Ostrosłup sześciokątny ma $6$ krawędzi podstawy i $6$ krawędzi bocznych.',
        'Krawędź podstawy $a$, boczna $4a$: $6a + 6 \\cdot 4a = 30a = 450$, więc $a = 15$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-15', skill: 'Siatka graniastosłupa: pola ścian', number: 15, points: 1, kind: 'truefalse', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono siatkę graniastosłupa prostego oraz podano długości niektórych jego krawędzi.'],
      figure: { src: SIATKA_15, alt: 'Siatka graniastosłupa prostego: trzy prostokąty o wysokości 7 i dwa trójkąty prostokątne. Przyprostokątna trójkąta 3, przeciwprostokątna 5.', width: 240 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole największej ściany bocznej tego graniastosłupa jest równe $35$.', answer: 'P' },
        { text: 'Pole podstawy tego graniastosłupa jest równe $12$.', answer: 'F' },
      ],
      explanation: [
        'Podstawa to trójkąt prostokątny o przyprostokątnej $3$ i przeciwprostokątnej $5$. Druga przyprostokątna: $\\sqrt{25 - 9} = 4$.',
        'Największa ściana boczna leży przy boku $5$: $5 \\cdot 7 = 35$.',
        'Pole podstawy: $\\frac{3 \\cdot 4}{2} = 6$, a nie $12$.',
      ],
    },
    {
      id: 'cke-2021-czerwiec-16', skill: 'Proporcjonalność: objętość i masa', number: 16, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['W jednej szklance o pojemności $250$ mililitrów mieści się maksymalnie $150$ gramów mąki. Babcia Kasi przechowuje mąkę w dwulitrowym pojemniku.'],
      instruction: 'Czy w takim pojemniku zmieści się $1{,}5$ kilograma mąki? Odpowiedź uzasadnij. Zapisz obliczenia.',
      hint: 'Policz, ile szklanek mieści pojemnik ($2$ l $= 2000$ ml), i ile szklanek potrzeba na $1500$ g mąki.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne obliczenia i uzasadnienie, że mąka nie zmieści się w pojemniku.' },
        { points: 1, description: 'Poprawny sposób obliczenia masy mąki, która wypełni pojemnik 2 l (1200 g). LUB poprawny sposób obliczenia objętości 1,5 kg mąki (2,5 l). LUB poprawny sposób obliczenia, ile szklanek mieści pojemnik (8) i ile szklanek zajmie 1,5 kg mąki (10). LUB poprawne zapisanie stosunków objętości i masy do porównania.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Masa mąki w pojemniku', steps: [
          '$250$ ml – $150$ g, więc $1000$ ml – $600$ g i $2000$ ml – $1200$ g.',
          'Pojemnik mieści tylko $1{,}2$ kg mąki, a mamy $1{,}5$ kg.',
          'Odpowiedź: mąka się nie zmieści.',
        ] },
        { label: 'Liczba szklanek', steps: [
          'Pojemnik: $2000 : 250 = 8$ szklanek. Mąka: $1500 : 150 = 10$ szklanek.',
          '$8 < 10$, więc mąka się nie zmieści.',
        ] },
      ],
      finalAnswer: 'Nie zmieści się: pojemnik mieści 1,2 kg mąki',
      explanation: [],
    },
    {
      id: 'cke-2021-czerwiec-17', skill: 'Układanie równania z treści zadania', number: 17, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W zespole tańca nowoczesnego liczba dziewcząt jest dwa razy większa od liczby chłopców. Gdy na próbie nieobecnych było $2$ chłopców i $1$ dziewczyna, to liczba obecnych chłopców stanowiła $\\frac{2}{5}$ liczby obecnych dziewcząt.'],
      instruction: 'Z ilu osób składa się zespół? Zapisz obliczenia.',
      hint: 'Oznacz liczbę chłopców przez $x$. Dziewcząt jest $2x$. Na próbie było $x - 2$ chłopców i $2x - 1$ dziewcząt.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia liczby osób w zespole, prawidłowe obliczenia i wynik 24.' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby osób w zespole (np. poprawne równanie x − 2 = 2/5 · (2x − 1) z błędem rachunkowym). LUB sprawdzenie co najmniej dwóch przypadków z zachowaniem warunków zadania.' },
        { points: 1, description: 'Zapisanie wyrażeń z jedną zmienną opisujących liczbę dziewcząt i liczbę chłopców na próbie (np. x − 2 i 2x − 1). LUB sprawdzenie jednego przypadku z zachowaniem warunków zadania.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba chłopców, $2x$ – liczba dziewcząt.',
          'Na próbie: $x - 2 = \\frac{2}{5}(2x - 1)$.',
          '$5x - 10 = 4x - 2$, więc $x = 8$.',
          'Chłopców $8$, dziewcząt $16$. Zespół liczy $24$ osoby.',
        ] },
        { label: 'Sprawdzanie przypadków', steps: [
          '$3$ chł. i $6$ dz.: na próbie $1$ i $5$, $\\frac{1}{5} \\ne \\frac{2}{5}$.',
          '$8$ chł. i $16$ dz.: na próbie $6$ i $15$, $\\frac{6}{15} = \\frac{2}{5}$. Pasuje.',
          'Zespół: $8 + 16 = 24$ osoby.',
        ] },
      ],
      finalAnswer: '24 osoby',
      explanation: [],
    },
    {
      id: 'cke-2021-czerwiec-18', skill: 'Prędkość z drogi i czasu', number: 18, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Pan Piotr odczytał na nawigacji samochodowej, że na pokonanie trasy długości $38$ km potrzebuje $40$ minut.'],
      instruction: 'Jaką prędkość jazdy wyrażoną w $\\frac{\\text{km}}{\\text{h}}$ przyjęła nawigacja samochodowa w celu wyznaczenia czasu potrzebnego na pokonanie tej trasy? Zapisz obliczenia.',
      hint: '$40$ minut to $\\frac{2}{3}$ godziny. Możesz też policzyć, ile km przejedzie w $20$ minut, a potem w $60$ minut.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia prędkości, prawidłowe obliczenia i wynik 57 km/h.' },
        { points: 1, description: 'Poprawny sposób obliczenia prędkości (np. 38 : 2/3 albo proporcja 38 km – 40 min, x km – 60 min) z błędem rachunkowym.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Proporcja', steps: [
          '$38$ km w $40$ min, więc $19$ km w $20$ min.',
          'W $60$ min: $3 \\cdot 19 = 57$ km. Prędkość: $57 \\frac{\\text{km}}{\\text{h}}$.',
        ] },
        { label: 'Wzór', steps: [
          '$40$ min $= \\frac{2}{3}$ h.',
          '$v = \\frac{s}{t} = 38 : \\frac{2}{3} = 38 \\cdot \\frac{3}{2} = 57 \\frac{\\text{km}}{\\text{h}}$.',
        ] },
      ],
      finalAnswer: '57 km/h',
      explanation: [],
    },
    {
      id: 'cke-2021-czerwiec-19', skill: 'Pole równoległoboku z Pitagorasem', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Równoległobok $ABCD$ zbudowano z czterech przystających trójkątów prostokątnych (patrz rysunek). Boki równoległoboku mają długości $|AB| = 24$ cm i $|AD| = 13$ cm.'],
      figure: { src: ROWNOLEGLOBOK_19, alt: 'Równoległobok ABCD. Punkty A, E, B na dolnym boku, D, F, C na górnym. Odcinki DE i FB są pionowe, odcinek EF ukośny. Cztery przystające trójkąty prostokątne: AED, EFD, EBF, BCF.', width: 360 },
      instruction: 'Oblicz pole równoległoboku $ABCD$. Zapisz obliczenia.',
      hint: 'Trójkąty są przystające, więc $|AE| = |EB| = 12$ cm. Wysokość $DE$ policz z twierdzenia Pitagorasa w trójkącie $AED$.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola równoległoboku, prawidłowe obliczenia i wynik 120 cm².' },
        { points: 2, description: 'Poprawny sposób obliczenia pola równoległoboku (wysokość wyznaczona poprawnym sposobem i wzór na pole), z błędem rachunkowym.' },
        { points: 1, description: 'Poprawny sposób obliczenia wysokości równoległoboku (np. |AE| = 12 cm i Pitagoras: |DE|² + 12² = 13²).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Wysokość z Pitagorasa', steps: [
          'Trójkąty $AED$ i $EBF$ są przystające, więc $|AE| = |EB| = 24 : 2 = 12$ cm.',
          'W trójkącie $AED$: $|DE|^2 + 12^2 = 13^2$, czyli $|DE|^2 = 169 - 144 = 25$ i $|DE| = 5$ cm.',
          'Pole: $|AB| \\cdot |DE| = 24 \\cdot 5 = 120$ cm$^2$.',
        ] },
        { label: 'Cztery trójkąty', steps: [
          'Jak wyżej: $|AE| = 12$ cm, $|DE| = 5$ cm.',
          'Pole jednego trójkąta: $\\frac{12 \\cdot 5}{2} = 30$ cm$^2$. Cztery trójkąty: $4 \\cdot 30 = 120$ cm$^2$.',
        ] },
      ],
      finalAnswer: '120 cm²',
      explanation: [],
    },
  ],
};

export default sheet;
