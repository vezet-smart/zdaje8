// Egzamin ósmoklasisty z matematyki, 11 czerwca 2024 (CKE, termin dodatkowy).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, txt, grid, numberLine, barChartV } from '../rysunki.js';

// Zad. 1: kartka w kratkę z czterema temperaturami.
const TEMPS_1 = (() => {
  let g = grid(0, 0, 12, 5, 24);
  g += txt(176, 30, '−5°C', 'font-size="17" fill="#2b4fa0"') + txt(22, 54, '−8°C', 'font-size="17" fill="#2b4fa0"');
  g += txt(176, 78, '−3°C', 'font-size="17" fill="#2b4fa0"') + txt(46, 102, '−2°C', 'font-size="17" fill="#2b4fa0"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 292 124" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 5: oś liczbowa w kratkę: k = −5, m = −1, 1, 3, t = 5, p = 7.
const AXIS_5 = numberLine({ from: -10, to: 9, unit: 22, points: [[-5, 'k'], [-1, 'm'], [5, 't'], [7, 'p']], ticks: [[1, '1'], [3, '3']], grid: true });

// Zad. 11: trapez EFGH w układzie współrzędnych.
const TRAP_11 = (() => {
  const u = 22, ox = 3 * u, oy = 5 * u;
  const X = (k: number) => ox + k * u, Y = (k: number) => oy - k * u;
  let g = grid(0, 0, 9, 6, u);
  g += `<line x1="0" y1="${Y(0)}" x2="${X(6) + 8}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/><line x1="${X(0)}" y1="${Y(-1)}" x2="${X(0)}" y2="${Y(5) - 8}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<polygon points="${X(2)},${Y(0)} ${X(4)},${Y(1)} ${X(1)},${Y(4)} ${X(0)},${Y(2)}" fill="${SOFT}" fill-opacity="0.6" stroke="${INK}" stroke-width="1.8"/>`;
  g += txt(X(0) - 12, Y(0) + 15, '0', 'font-size="12"') + txt(X(1) - 3, Y(0) + 15, '1', 'font-size="12"') + txt(X(0) - 12, Y(1) + 4, '1', 'font-size="12"');
  g += txt(X(6) + 2, Y(0) + 16, 'x', 'font-style="italic" font-size="14"') + txt(X(0) - 14, Y(5) + 2, 'y', 'font-style="italic" font-size="14"');
  g += txt(X(2) + 3, Y(0) + 16, 'E', 'font-style="italic"') + txt(X(4) + 5, Y(1) + 4, 'F', 'font-style="italic"') + txt(X(1) - 3, Y(4) - 6, 'G', 'font-style="italic"') + txt(X(0) - 16, Y(2) + 4, 'H', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 210 142" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: kwadrat podzielony na 6 jednakowych pasków.
const SQ_13 = (() => {
  let g = `<rect x="10" y="10" width="144" height="144" fill="${SOFT}" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 1; i < 6; i++) g += `<line x1="${10 + i * 24}" y1="10" x2="${10 + i * 24}" y2="154" stroke="${INK}" stroke-width="1.5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 164 164">${g}</svg>`;
})();

// Zad. 16: diagram słupkowy.
const BARS_16 = barChartV({ labels: ['0', '10', '20', '30', '40'], values: [1, 2, 4, 3, 1], max: 5, yLabel: 'liczba zawodników', xLabel: 'łączna liczba punktów zdobytych przez zawodnika' });

// Zad. 18: trawnik 9 m × 9 m, kwietnik i cztery ścieżki.
const LAWN_18 = (() => {
  const k = 18, o = 10; // 1 m = 18 px
  const R = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${o + x * k}" y="${o + y * k}" width="${w * k}" height="${h * k}" fill="${f}" stroke="${INK}" stroke-width="1"/>`;
  let g = R(0, 0, 9, 9, '#fff');
  g += R(2.5, 1.5, 4, 6, '#cfe3c0');
  g += R(0, 1.5, 2.5, 0.35, '#9a958d') + R(6.5, 7.15, 2.5, 0.35, '#9a958d');
  g += R(6.15, 0, 0.35, 1.5, '#9a958d') + R(2.5, 7.5, 0.35, 1.5, '#9a958d');
  g += txt(o + 4.5 * k, o + 4.6 * k, 'kwietnik', 'text-anchor="middle" font-size="12"');
  g += txt(o + 4.5 * k, o + 9 * k + 16, 'trawnik', 'text-anchor="middle" font-size="12"');
  g += `<rect x="${o + 9 * k + 24}" y="${o + 3.8 * k}" width="40" height="7" fill="#9a958d" stroke="${INK}" stroke-width="1"/>` + txt(o + 9 * k + 44, o + 3.8 * k + 24, 'ścieżka', 'text-anchor="middle" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: dwa graniastosłupy z pogrubionymi krawędziami.
const PRISMS_19 = (() => {
  const box = (ox: number, bold: string[], title: string) => {
    const P: Record<string, [number, number]> = { A: [0, 140], B: [44, 140], C: [70, 120], D: [26, 120], E: [0, 30], F: [44, 30], G: [70, 10], H: [26, 10] };
    const edges: [string, string, boolean][] = [['A', 'B', false], ['B', 'C', false], ['C', 'D', true], ['D', 'A', true], ['E', 'F', false], ['F', 'G', false], ['G', 'H', false], ['H', 'E', false], ['A', 'E', false], ['B', 'F', false], ['C', 'G', false], ['D', 'H', true]];
    let g = `<polygon points="${['A', 'B', 'C', 'D'].map((k) => `${ox + P[k][0]},${P[k][1]}`).join(' ')}" fill="#cfe3c0"/><polygon points="${['E', 'F', 'G', 'H'].map((k) => `${ox + P[k][0]},${P[k][1]}`).join(' ')}" fill="#cfe3c0"/>`;
    for (const [a, b, hidden] of edges) {
      const isBold = bold.includes(a + b) || bold.includes(b + a);
      g += `<line x1="${ox + P[a][0]}" y1="${P[a][1]}" x2="${ox + P[b][0]}" y2="${P[b][1]}" stroke="${isBold ? '#3d6b2a' : INK}" stroke-width="${isBold ? 4 : 1.2}" ${hidden && !isBold ? 'stroke-dasharray="4 3"' : ''}/>`;
    }
    return g + txt(ox + 35, 164, title, 'text-anchor="middle" font-size="12"');
  };
  const g = box(20, ['AE', 'BF', 'CG', 'EF', 'FG'], 'Rysunek 1.') + box(150, ['AE', 'BF', 'CG', 'AB', 'BC', 'FG'], 'Rysunek 2.');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 172" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2024-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2024 (termin dodatkowy)',
  date: '2024-06-11',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2024-czerwiec-01', skill: 'Porównywanie liczb ujemnych', number: 1, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Adam zapisał, w przypadkowej kolejności, podane w programie radiowym wartości temperatury odnotowane pewnego zimowego dnia o godzinie $20{:}30$ w Zakopanem, w Wiśle, w Karpaczu i w Szklarskiej Porębie (zobacz rysunek).'],
      figure: { src: TEMPS_1, alt: 'Kartka w kratkę z zapisanymi temperaturami: −5°C, −8°C, −3°C, −2°C.', width: 300 },
      instruction: 'Temperatura w Karpaczu była o $6\\,°$C wyższa niż w Szklarskiej Porębie, a w Wiśle była niższa niż w Zakopanem. Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Temperaturę $-5\\,°$C zanotowano w',
      options: [{ label: 'A', text: 'Szklarskiej Porębie.' }, { label: 'B', text: 'Zakopanem.' }, { label: 'C', text: 'Karpaczu.' }, { label: 'D', text: 'Wiśle.' }],
      answer: 'D',
      explanation: [
        'Szukamy dwóch temperatur różniących się o $6°$: to $-8°$C i $-2°$C, bo $-2 - (-8) = 6$. Karpacz: $-2°$C, Szklarska Poręba: $-8°$C.',
        'Zostają $-5°$C i $-3°$C. W Wiśle było zimniej niż w Zakopanem, więc Wisła: $-5°$C, Zakopane: $-3°$C.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-02', skill: 'Dodawanie liczb ujemnych', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są cztery liczby: I. $-9{,}25$ II. $-1{,}25$ III. $1{,}25$ IV. $9{,}25$'],
      instruction: 'Do której z liczb I–IV należy dodać liczbę $(-4)$, aby otrzymać liczbę $(-5{,}25)$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I' }, { label: 'B', text: 'II' }, { label: 'C', text: 'III' }, { label: 'D', text: 'IV' }],
      answer: 'B',
      explanation: [
        'Szukamy $x$, dla którego $x + (-4) = -5{,}25$.',
        '$x = -5{,}25 + 4 = -1{,}25$, czyli liczba II.',
        'Sprawdzenie: $-1{,}25 - 4 = -5{,}25$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-03', skill: 'Potęgi ułamków i liczb ujemnych', number: 3, points: 1, kind: 'truefalse', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: '$\\left(\\frac{1}{5}\\right)^8 > \\left(\\frac{1}{5}\\right)^6$', answer: 'F' },
        { text: '$2^2 \\cdot \\left(\\frac{1}{2}\\right)^2 = (-2)^3 \\cdot \\left(-\\frac{1}{2}\\right)^3$', answer: 'P' },
      ],
      explanation: [
        'Ułamek mniejszy od $1$ maleje przy każdym kolejnym mnożeniu przez siebie. Dlatego $\\left(\\frac{1}{5}\\right)^8 < \\left(\\frac{1}{5}\\right)^6$.',
        'Lewa strona: $4 \\cdot \\frac{1}{4} = 1$. Prawa: $(-8) \\cdot \\left(-\\frac{1}{8}\\right) = 1$. Obie są równe $1$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-04', skill: 'Zapisywanie zależności wyrażeniem', number: 4, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W pudełku są kulki czerwone, zielone i niebieskie. Kulek czerwonych jest trzy razy więcej niż zielonych i o dwie mniej niż niebieskich.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W pudełku najmniej jest kulek ___.', options: [{ label: 'A', text: 'niebieskich' }, { label: 'B', text: 'zielonych' }], answer: 'B' },
        { text: 'Jeśli liczbę kulek zielonych oznaczymy przez $x$, to liczbę wszystkich kulek w pudełku opisuje wyrażenie ___.', options: [{ label: 'C', text: '$7x - 2$' }, { label: 'D', text: '$7x + 2$' }], answer: 'D' },
      ],
      explanation: [
        'Zielone: $x$. Czerwonych jest $3$ razy więcej: $3x$. Niebieskich jest o $2$ więcej niż czerwonych: $3x + 2$.',
        'Najmniej jest zielonych. Razem: $x + 3x + 3x + 2 = 7x + 2$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-05', skill: 'Oś liczbowa i liczby ujemne', number: 5, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Na osi liczbowej zaznaczono sześć liczb całkowitych. Cztery z tych liczb oznaczono literami: $k$, $m$, $t$, $p$.'],
      figure: { src: AXIS_5, alt: 'Oś liczbowa na kratkach. Zaznaczone są liczby 1 i 3 (co 2 kratki) oraz punkty k, m, t, p: k 6 kratek na lewo od 1, m 2 kratki na lewo od 1, t 2 kratki na prawo od 3, p 4 kratki na prawo od 3.', width: 460 },
      instruction: 'Które z poniższych wyrażeń ma wartość równą $1$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$k + p$' }, { label: 'B', text: '$k + m + t$' }, { label: 'C', text: '$k + t$' }, { label: 'D', text: '$k + m + p$' }],
      answer: 'D',
      explanation: [
        'Od $1$ do $3$ są $2$ kratki, więc jedna kratka to $1$.',
        'Odczytujemy: $k = -5$, $m = -1$, $t = 5$, $p = 7$.',
        '$k + m + p = -5 - 1 + 7 = 1$. Pozostałe sumy: $k + p = 2$, $k + m + t = -1$, $k + t = 0$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-06', skill: 'Cecha podzielności przez 3', number: 6, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: [],
      instruction: 'Czy liczba $27\\,733$ jest podzielna przez $3$? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'B' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'cyfrą jedności tej liczby jest $3$.' }, { label: '2', text: 'suma cyfr tej liczby nie jest podzielna przez $3$.' }, { label: '3', text: 'dwie ostatnie cyfry tej liczby tworzą liczbę podzielną przez $3$.' }], answer: '2' },
      ],
      explanation: [
        'Liczba dzieli się przez $3$ wtedy, gdy suma jej cyfr dzieli się przez $3$.',
        '$2 + 7 + 7 + 3 + 3 = 22$, a $22$ nie dzieli się przez $3$. Odpowiedź: nie, uzasadnienie 2.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-07', skill: 'Suma kątów w trójkącie', number: 7, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Kąty $\\alpha$, $\\beta$, $\\gamma$ pewnego trójkąta spełniają dwa warunki: $\\alpha + \\beta = 130°$ i $\\alpha + \\gamma = 120°$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Kąt $\\alpha$ ma miarę $70°$.', answer: 'P' },
        { text: 'Różnica miar między kątem największym a kątem najmniejszym w tym trójkącie jest równa $20°$.', answer: 'P' },
      ],
      explanation: [
        'Z sumy kątów: $\\gamma = 180° - 130° = 50°$ oraz $\\beta = 180° - 120° = 60°$.',
        'Wtedy $\\alpha = 130° - 60° = 70°$.',
        'Największy kąt $70°$, najmniejszy $50°$, różnica $20°$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-08', skill: 'Procent z liczby i jaki to procent', number: 8, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W pewnym opakowaniu są płatki owsiane z rodzynkami. Masa zawartości tego opakowania jest równa $320$ g, przy czym $15\\%$ tej masy stanowią rodzynki. Ola zmieszała całą zawartość tego opakowania z $80$ g orzechów.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'W mieszance przygotowanej przez Olę masa orzechów jest większa o ___ od masy rodzynek.', options: [{ label: 'A', text: '$32$ g' }, { label: 'B', text: '$48$ g' }], answer: 'A' },
        { text: 'Mieszanka przygotowana przez Olę zawiera ___ orzechów.', options: [{ label: 'C', text: '$20\\%$' }, { label: 'D', text: '$25\\%$' }], answer: 'C' },
      ],
      explanation: [
        'Rodzynki: $15\\%$ z $320$ g to $0{,}15 \\cdot 320 = 48$ g. Orzechów jest o $80 - 48 = 32$ g więcej.',
        'Cała mieszanka waży $320 + 80 = 400$ g. Orzechy: $\\frac{80}{400} = 20\\%$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-09', skill: 'Średnia arytmetyczna', number: 9, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['Antek jest zawodnikiem szkolnej drużyny koszykówki. Od początku sezonu jego drużyna zagrała w sześciu meczach. Antek w tych sześciu meczach zdobył łącznie $84$ punkty.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Średnia liczby punktów zdobytych przez Antka w jednym meczu jest równa $14$.', answer: 'P' },
        { text: 'Średnia liczby punktów zdobytych przez Antka w jednym meczu będzie równa $15$, jeśli w siódmym meczu zdobędzie on $21$ punktów.', answer: 'P' },
      ],
      explanation: [
        '$84 : 6 = 14$.',
        'Po siedmiu meczach: $(84 + 21) : 7 = 105 : 7 = 15$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-10', skill: 'Pierwiastki z ułamków', number: 10, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Liczba $\\sqrt{6\\frac{1}{4}}$ jest równa ___.', options: [{ label: 'A', text: '$2\\frac{1}{2}$' }, { label: 'B', text: '$3\\frac{1}{2}$' }], answer: 'A' },
        { text: 'Liczba $\\sqrt[3]{0{,}064}$ jest równa ___.', options: [{ label: 'C', text: '$0{,}4$' }, { label: 'D', text: '$0{,}8$' }], answer: 'C' },
      ],
      explanation: [
        '$6\\frac{1}{4} = \\frac{25}{4}$, więc $\\sqrt{\\frac{25}{4}} = \\frac{5}{2} = 2\\frac{1}{2}$.',
        '$0{,}4^3 = 0{,}4 \\cdot 0{,}4 \\cdot 0{,}4 = 0{,}064$, więc $\\sqrt[3]{0{,}064} = 0{,}4$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-11', skill: 'Odczyt współrzędnych punktów', number: 11, points: 1, kind: 'choice', dzialy: ['figury-plaskie'], tagi: ['wykres'],
      intro: ['W układzie współrzędnych $(x, y)$ narysowano trapez $EFGH$. Wszystkie współrzędne wierzchołków $E$, $F$, $G$ i $H$ są liczbami całkowitymi.'],
      figure: { src: TRAP_11, alt: 'Układ współrzędnych na kratkach z trapezem EFGH: E na osi x, F po prawej, G u góry, H na osi y.', width: 260 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Punkty o współrzędnych $(1, 4)$ i $(2, 0)$ to wierzchołki',
      options: [{ label: 'A', text: '$G$ i $H$' }, { label: 'B', text: '$G$ i $E$' }, { label: 'C', text: '$F$ i $H$' }, { label: 'D', text: '$F$ i $E$' }],
      answer: 'B',
      explanation: [
        'Pierwsza współrzędna mówi, ile kratek w prawo, druga, ile w górę.',
        '$(1, 4)$: $1$ w prawo i $4$ w górę, to punkt $G$. $(2, 0)$: $2$ w prawo, na osi $x$, to punkt $E$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-12', skill: 'Skala i zamiana jednostek', number: 12, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Na planie miasta wykonanym w skali $1 : 5000$ odległość w linii prostej między punktem oznaczającym wejście do papugarni a punktem oznaczającym wejście do muzeum zabawek jest równa $8{,}4$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'W terenie odległość między wejściami do tych obiektów jest w linii prostej równa',
      options: [{ label: 'A', text: '$4{,}2$ m' }, { label: 'B', text: '$42$ m' }, { label: 'C', text: '$420$ m' }, { label: 'D', text: '$4200$ m' }],
      answer: 'C',
      explanation: [
        '$1$ cm na planie to $5000$ cm w terenie, czyli $50$ m.',
        '$8{,}4 \\cdot 50 = 420$ m.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-13', skill: 'Obwód prostokąta i kwadratu', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Na rysunku przedstawiono kwadrat podzielony na $6$ jednakowych prostokątów. Obwód każdego z tych prostokątów jest równy $28$.'],
      figure: { src: SQ_13, alt: 'Kwadrat podzielony pionowymi liniami na 6 jednakowych wąskich prostokątów.', width: 170 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód kwadratu jest równy',
      options: [{ label: 'A', text: '$48$' }, { label: 'B', text: '$84$' }, { label: 'C', text: '$96$' }, { label: 'D', text: '$144$' }],
      answer: 'A',
      explanation: [
        'Niech szerokość paska to $a$. Wtedy bok kwadratu to $6a$, a pasek ma wymiary $a \\times 6a$.',
        'Obwód paska: $2 \\cdot (a + 6a) = 14a = 28$, więc $a = 2$.',
        'Bok kwadratu: $12$, obwód kwadratu: $4 \\cdot 12 = 48$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-14', skill: 'Ułamek z liczby', number: 14, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Działka ma powierzchnię $200$ arów. Warzywa zajmują $130$ arów, jabłonie rosną na $\\frac{1}{5}$ pozostałej części działki, a resztę działki zajmują śliwy.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Śliwy zajmują powierzchnię',
      options: [{ label: 'A', text: '$14$ arów.' }, { label: 'B', text: '$30$ arów.' }, { label: 'C', text: '$56$ arów.' }, { label: 'D', text: '$70$ arów.' }],
      answer: 'C',
      explanation: [
        'Po warzywach zostaje $200 - 130 = 70$ arów.',
        'Jabłonie: $\\frac{1}{5}$ z $70$ to $14$ arów. Śliwy: $70 - 14 = 56$ arów.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-15', skill: 'Krawędzie brył i równanie', number: 15, points: 1, kind: 'choice', dzialy: ['bryly', 'wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W pudełku są klocki w kształcie ostrosłupów trójkątnych i sześcianów. Klocków w kształcie ostrosłupów trójkątnych jest trzy razy więcej niż klocków sześciennych. Wszystkie klocki mają łącznie $720$ krawędzi.'],
      instruction: 'Ile klocków w kształcie sześcianu jest w tym pudełku? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$24$' }, { label: 'B', text: '$30$' }, { label: 'C', text: '$39$' }, { label: 'D', text: '$40$' }],
      answer: 'A',
      explanation: [
        'Sześcian ma $12$ krawędzi, ostrosłup trójkątny ma $6$ krawędzi.',
        '$x$ sześcianów i $3x$ ostrosłupów: $12x + 6 \\cdot 3x = 30x = 720$, więc $x = 24$.',
      ],
    },
    {
      id: 'cke-2024-czerwiec-16', skill: 'Prawdopodobieństwo z diagramu', number: 16, points: 2, kind: 'open', dzialy: ['dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: ['Na diagramie przedstawiono rozkład liczby punktów zdobytych przez zawodników biorących udział w grze Kulki.'],
      figure: { src: BARS_16, alt: 'Diagram słupkowy: 0 punktów – 1 zawodnik, 10 punktów – 2, 20 punktów – 4, 30 punktów – 3, 40 punktów – 1.', width: 420 },
      instruction: 'Oblicz prawdopodobieństwo, że losowo wybrany zawodnik zdobył w tej grze więcej niż $20$ punktów. Zapisz obliczenia.',
      hint: 'Policz wszystkich zawodników i tych, którzy mieli więcej niż $20$ punktów. Uwaga: $20$ punktów to nie „więcej niż $20$”.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 4/11. Samo zapisanie wyniku 4/11 też daje 2 punkty.' },
        { points: 1, description: 'Poprawny sposób obliczenia albo zapisanie liczby wszystkich zawodników (11). LUB poprawny sposób obliczenia albo zapisanie liczby zawodników z wynikiem powyżej 20 punktów (4).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Zliczanie', steps: [
          'Wszystkich zawodników: $1 + 2 + 4 + 3 + 1 = 11$.',
          'Więcej niż $20$ punktów (czyli $30$ albo $40$): $3 + 1 = 4$.',
          'Prawdopodobieństwo: $\\frac{4}{11}$.',
        ] },
      ],
      finalAnswer: '4/11',
      explanation: [],
    },
    {
      id: 'cke-2024-czerwiec-17', skill: 'Układanie równania z treści zadania', number: 17, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Jednakowe kubki sprzedawane są w dwóch rodzajach opakowań – małych i dużych. W małym opakowaniu jest dwa razy mniej kubków niż w dużym. W dwóch dużych opakowaniach i sześciu małych znajduje się łącznie $140$ kubków.'],
      instruction: 'Oblicz, ile kubków jest w sześciu dużych opakowaniach. Zapisz obliczenia.',
      hint: 'Oznacz literą liczbę kubków w małym opakowaniu. Duże ma dwa razy więcej.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 168. LUB metoda prób i błędów: sprawdzenie warunków dla co najmniej dwóch par liczb, w tym 14 i 28, albo tylko dla 14 i 28, oraz obliczenie 168.' },
        { points: 2, description: 'Poprawne równanie z jedną niewiadomą na liczbę kubków w dużym albo małym opakowaniu, np. 2d + 3d = 140 albo 4m + 6m = 140. LUB próby i błędy dla co najmniej dwóch par, w tym 14 i 28, bez obliczenia 168.' },
        { points: 1, description: 'Dwie poprawne zależności, np. d = 2m oraz 2d + 6m = 140. LUB próby i błędy dla co najmniej dwóch par innych niż 14 i 28. LUB sprawdzenie warunków tylko dla 14 i 28 bez wskazania liczby kubków w dużym opakowaniu.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$m$ – kubki w małym opakowaniu, $2m$ – w dużym.',
          '$2 \\cdot 2m + 6m = 140$, czyli $10m = 140$ i $m = 14$. Duże opakowanie: $28$ kubków.',
          'Sześć dużych opakowań: $6 \\cdot 28 = 168$ kubków.',
        ] },
        { label: 'Bez równania', steps: [
          'Jedno duże opakowanie to tyle, co dwa małe. Dwa duże i sześć małych to tyle, co $10$ małych.',
          '$140 : 10 = 14$ kubków w małym, $28$ w dużym, a w sześciu dużych $168$.',
        ] },
      ],
      finalAnswer: '168 kubków',
      explanation: [],
    },
    {
      id: 'cke-2024-czerwiec-18', skill: 'Wymiary i pole prostokąta', number: 18, points: 2, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['tekstowe'],
      intro: ['Na trawniku w kształcie kwadratu o boku długości $9$ metrów wytyczono kwietnik w kształcie prostokąta tak, że jego boki są równoległe do boków trawnika. Do kwietnika prowadzą cztery ścieżki. Dwie krótsze ścieżki mają po $1{,}5$ m długości każda, a dwie dłuższe mają po $2{,}5$ m długości każda (zobacz rysunek).'],
      figure: { src: LAWN_18, alt: 'Kwadratowy trawnik z prostokątnym kwietnikiem. Dwie poziome ścieżki (dłuższe) prowadzą od lewego i prawego brzegu trawnika, dwie pionowe (krótsze) od górnego i dolnego.', width: 300 },
      instruction: 'Oblicz pole powierzchni wytyczonego kwietnika. Zapisz obliczenia.',
      hint: 'Ścieżki wypełniają odstęp między brzegiem trawnika a kwietnikiem. Odejmij je od boku trawnika.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 24 m².' },
        { points: 1, description: 'Poprawny sposób obliczenia boków kwietnika, np. 9 − 2 · 2,5 oraz 9 − 2 · 1,5. LUB zapis, że pole kwietnika to pole trawnika 9 × 9 minus pola czterech pozostałych prostokątów.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Boki kwietnika', steps: [
          'W poziomie od boku trawnika odejmujemy dwie dłuższe ścieżki: $9 - 2 \\cdot 2{,}5 = 4$ m.',
          'W pionie odejmujemy dwie krótsze ścieżki: $9 - 2 \\cdot 1{,}5 = 6$ m.',
          'Pole: $4 \\cdot 6 = 24$ m$^2$.',
        ] },
      ],
      finalAnswer: '24 m²',
      explanation: [],
    },
    {
      id: 'cke-2024-czerwiec-19', skill: 'Krawędzie i objętość graniastosłupa', number: 19, points: 3, kind: 'open', dzialy: ['bryly', 'wyrazenia-rownania'],
      intro: ['Dany jest graniastosłup prawidłowy czworokątny, w którym zielone ściany są kwadratami. Suma długości jego krawędzi zaznaczonych pogrubioną linią na rysunku 1. jest równa $27$ cm. Suma długości jego krawędzi zaznaczonych pogrubioną linią na rysunku 2. jest równa $30$ cm.'],
      figure: { src: PRISMS_19, alt: 'Dwa jednakowe graniastosłupy o kwadratowych podstawach. Na rysunku 1 pogrubione są 3 krawędzie boczne i 2 krawędzie podstawy, na rysunku 2 – 3 krawędzie boczne i 3 krawędzie podstawy.', width: 280 },
      instruction: 'Oblicz objętość tego graniastosłupa. Zapisz obliczenia.',
      hint: 'Porównaj rysunki: na drugim jest o jedną krawędź podstawy więcej. Różnica sum to właśnie ta krawędź.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 63 cm³.' },
        { points: 2, description: 'Poprawny sposób obliczenia krawędzi podstawy i krawędzi bocznej oraz sposób obliczenia objętości, np. a = 30 − 27, b = (27 − 2 · (30 − 27)) : 3, V = a² · b. LUB krawędzie 3 cm i 7 cm ustalone (np. na rysunku) i poprawny wzór z podstawieniem, np. V = 3² · 7.' },
        { points: 1, description: 'Poprawne zależności, np. 2a + 3b = 27 oraz 3a + 3b = 30. LUB 30 − 27 oraz 27 − (30 − 27) · 2. LUB a = 30 − 27 oraz Pp = a². LUB ustalenie krawędzi 3 cm i 7 cm.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: dwie złe długości bez obliczeń: 0 punktów. Jedna zła długość bez obliczeń, ale dalej konsekwentnie: 2 punkty bez błędów rachunkowych, 1 z błędami. Brak lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Różnica sum', steps: [
          'Na rysunku 2 jest jedna krawędź podstawy więcej niż na rysunku 1. Krawędź podstawy: $a = 30 - 27 = 3$ cm.',
          'Na rysunku 1: $2a + 3b = 27$, czyli $6 + 3b = 27$, więc $3b = 21$ i $b = 7$ cm.',
          'Objętość: $V = a^2 \\cdot b = 9 \\cdot 7 = 63$ cm$^3$.',
        ] },
      ],
      finalAnswer: '63 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
