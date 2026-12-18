// Egzamin ósmoklasisty z matematyki, czerwiec 2026 (CKE, termin dodatkowy, arkusz OMAP-100-2606).
// Treść zadań i kryteria oceniania przepisane z materiałów CKE. Rysunki narysowane na nowo.
// Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';

const INK = '#1D1B19';
const GRID = '#E4DFD8';
const FONT = 'font-family="DM Sans, sans-serif"';

const FINALISTS = (() => {
  const vals = [10, 8, 0, 4, 12, 5];
  const x0 = 50, y0 = 170, h = 150;
  const Y = (v: number) => y0 - (v / 15) * h;
  let g = '';
  for (let v = 0; v <= 15; v++) g += `<line x1="${x0}" x2="${x0 + 300}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>`;
  for (const v of [0, 5, 10, 15]) g += `<text x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11">${v}</text>`;
  vals.forEach((v, i) => {
    const cx = x0 + 25 + i * 50;
    if (v) g += `<rect x="${cx - 9}" y="${Y(v)}" width="18" height="${y0 - Y(v)}" fill="#E0362C"/>`;
    g += `<text x="${cx}" y="${y0 + 15}" text-anchor="middle" font-size="11">${2018 + i}</text>`;
  });
  g += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${Y(15)}" stroke="${INK}"/><line x1="${x0}" x2="${x0 + 300}" y1="${y0}" y2="${y0}" stroke="${INK}"/>`;
  g += `<text x="14" y="${Y(7.5)}" font-size="11" transform="rotate(-90 14 ${Y(7.5)})" text-anchor="middle">liczba finalistów</text>`;
  g += `<text x="${x0 + 150}" y="${y0 + 32}" text-anchor="middle" font-size="12">Rok</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 210" ${FONT} fill="${INK}">${g}</svg>`;
})();

const PARALLELOGRAM = (() => {
  // A(0,0) B(10,0) D(3,6; 4,8) C(13,6; 4,8). Skala 18 px.
  const s = 18, ox = 20, oy = 110;
  const P = (x: number, y: number) => `${(ox + x * s).toFixed(1)},${(oy - y * s).toFixed(1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 130" ${FONT} fill="${INK}" font-size="14">
<polygon points="${P(0, 0)} ${P(10, 0)} ${P(13.6, 4.8)} ${P(3.6, 4.8)}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<line x1="${ox + 3.6 * s}" y1="${oy - 4.8 * s}" x2="${ox + 10 * s}" y2="${oy}" stroke="${INK}" stroke-width="1.5"/>
<path d="M${ox + 3.6 * s - 7},${oy - 4.8 * s + 9} L${ox + 3.6 * s + 2},${oy - 4.8 * s + 15} L${ox + 3.6 * s + 8},${oy - 4.8 * s + 7}" fill="none" stroke="${INK}"/>
<text x="${ox - 4}" y="${oy + 16}" font-style="italic">A</text><text x="${ox + 10 * s - 4}" y="${oy + 16}" font-style="italic">B</text>
<text x="${ox + 13.6 * s + 4}" y="${oy - 4.8 * s}" font-style="italic">C</text><text x="${ox + 3.6 * s - 4}" y="${oy - 4.8 * s - 6}" font-style="italic">D</text>
<text x="${ox + 1.2 * s}" y="${oy - 2.8 * s}">6</text><text x="${ox + 7.2 * s}" y="${oy - 2.8 * s}">8</text></svg>`;
})();

const STICKS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 130" ${FONT} fill="${INK}" font-size="14" font-style="italic">
<g stroke="#F2B33D" stroke-width="6" stroke-linecap="round"><line x1="20" y1="65" x2="100" y2="20"/><line x1="20" y1="65" x2="100" y2="110"/><line x1="100" y1="20" x2="180" y2="20"/><line x1="100" y1="20" x2="100" y2="110"/><line x1="100" y1="110" x2="180" y2="110"/><line x1="180" y1="20" x2="180" y2="110"/><line x1="180" y1="20" x2="260" y2="65"/><line x1="180" y1="110" x2="260" y2="65"/></g>
<text x="2" y="70">A</text><text x="92" y="12">F</text><text x="176" y="12">E</text><text x="268" y="70">D</text><text x="92" y="128">B</text><text x="176" y="128">C</text></svg>`;

const NET = (() => {
  const d = 30, x0 = 40, y0 = 40;
  const dia = (cx: number, cy: number) => `<polygon points="${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
  let g = '';
  for (let i = 0; i < 3; i++) g += dia(x0 + i * 2 * d, y0 + d) + dia(x0 + d + i * 2 * d, y0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 110" ${FONT}>${g}</svg>`;
})();

const PARALLEL = (() => {
  // C(0,5) nad D(0,0). A = (5·tg40°, 0), B = (5 / tg26°, 0). Skala 26 px.
  const s = 26, ox = 30, oy = 160, h = 5;
  const ax = h * Math.tan((40 * Math.PI) / 180), bx = h / Math.tan((26 * Math.PI) / 180);
  const X = (x: number) => (ox + x * s).toFixed(1), Y = (y: number) => (oy - y * s).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 190" ${FONT} fill="${INK}" font-size="14">
<line x1="${X(-1)}" x2="${X(12.6)}" y1="${Y(h)}" y2="${Y(h)}" stroke="${INK}" stroke-width="1.5"/><line x1="${X(-1)}" x2="${X(12.6)}" y1="${Y(0)}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>
<line x1="${X(0)}" x2="${X(0)}" y1="${Y(h)}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>
<polyline points="${X(0)},${Number(Y(0)) - 10} ${Number(X(0)) + 10},${Number(Y(0)) - 10} ${Number(X(0)) + 10},${Y(0)}" fill="none" stroke="${INK}"/>
<polygon points="${X(0)},${Y(h)} ${X(ax)},${Y(0)} ${X(bx)},${Y(0)}" fill="#F2B33D33" stroke="${INK}" stroke-width="1.8"/>
<text x="${Number(X(0)) + 6}" y="${Number(Y(h)) + 34}" font-size="12">40°</text><text x="${Number(X(0)) + 48}" y="${Number(Y(h)) + 15}" font-size="12">26°</text>
<g font-style="italic"><text x="${X(-1)}" y="${Number(Y(h)) - 6}">k</text><text x="${X(-1)}" y="${Number(Y(0)) - 6}">l</text>
<text x="${Number(X(0)) - 4}" y="${Number(Y(h)) - 8}">C</text><text x="${X(11.6)}" y="${Number(Y(h)) - 8}">E</text>
<text x="${Number(X(0)) - 4}" y="${Number(Y(0)) + 18}">D</text><text x="${Number(X(ax)) - 4}" y="${Number(Y(0)) + 18}">A</text><text x="${Number(X(bx)) - 4}" y="${Number(Y(0)) + 18}">B</text></g>
<circle cx="${X(11.6)}" cy="${Y(h)}" r="3"/></svg>`;
})();

const TRAPEZ = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 262 170" ${FONT} fill="${INK}" font-size="14">
<polygon points="20,140 212,140 212,12 148,12" fill="#F4F1EC" stroke="${INK}" stroke-width="1.8"/>
<polyline points="202,140 202,130 212,130" fill="none" stroke="${INK}"/><polyline points="202,12 202,22 212,22" fill="none" stroke="${INK}"/>
<path d="M44,140 A24,24 0 0 0 37,123" fill="none" stroke="${INK}"/><text x="48" y="134" font-size="12">45°</text>
<text x="218" y="80" font-size="12">8 cm</text>
<g font-style="italic"><text x="6" y="158">A</text><text x="210" y="158">B</text><text x="210" y="8">C</text><text x="138" y="8">D</text></g></svg>`;

const sheet: Sheet = {
  id: 'cke-2026-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2026 (termin dodatkowy)',
  date: '2026-06-09',
  source: 'Arkusz CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2026-cze-01', skill: 'Średnia z danych na diagramie', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Na stronie internetowej szkoły zamieszczono diagram słupkowy przedstawiający liczbę finalistów konkursów przedmiotowych z sześciu kolejnych lat.'],
      figure: { src: FINALISTS, alt: 'Diagram słupkowy liczby finalistów: 2018 – 10, 2019 – 8, 2020 – 0, 2021 – 4, 2022 – 12, 2023 – 5.', width: 400 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Średnia roczna liczba finalistów w okresie tych sześciu lat była równa',
      options: [{ label: 'A', text: '$6{,}5$' }, { label: 'B', text: '$7$' }, { label: 'C', text: '$7{,}8$' }, { label: 'D', text: '$8$' }],
      answer: 'A',
      explanation: [
        'Odczyt: $10$, $8$, $0$, $4$, $12$, $5$. Suma: $39$.',
        'Średnia: $39 : 6 = 6{,}5$.',
        'Pułapka C: rok $2020$ z zerem też się liczy. Pominięcie go daje $39 : 5 = 7{,}8$.',
      ],
    },
    {
      id: 'cke-2026-cze-02', skill: 'Podział w danym stosunku', number: 2, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Kwotę $1800$ złotych przeznaczoną na nagrody w pewnym konkursie podzielono na trzy części w stosunku $6 : 3 : 1$, odpowiednio: za I, za II i za III miejsce.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość nagrody za III miejsce jest równa ___.', options: [{ label: 'A', text: '$180$ złotych' }, { label: 'B', text: '$200$ złotych' }], answer: 'A' },
        { text: 'Wartość nagrody za I miejsce jest ___ razy większa od wartości nagrody za II miejsce.', options: [{ label: 'C', text: '$3$' }, { label: 'D', text: '$2$' }], answer: 'D' },
      ],
      explanation: [
        'Części jest $6 + 3 + 1 = 10$. Jedna część: $1800 : 10 = 180$ zł. III miejsce to jedna część.',
        'I miejsce: $6$ części, II miejsce: $3$ części. $6 : 3 = 2$.',
      ],
    },
    {
      id: 'cke-2026-cze-03', skill: 'Równanie z nawiasami', number: 3, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Rozwiązaniem równania $3(x + 2) = 6 - (x - 1)$ jest liczba',
      options: [{ label: 'A', text: '$-\\frac{3}{2}$' }, { label: 'B', text: '$-1$' }, { label: 'C', text: '$\\frac{1}{4}$' }, { label: 'D', text: '$\\frac{1}{2}$' }],
      answer: 'C',
      explanation: [
        'Lewa strona: $3x + 6$. Prawa: $6 - x + 1 = 7 - x$.',
        '$3x + 6 = 7 - x$, więc $4x = 1$ i $x = \\frac{1}{4}$.',
      ],
    },
    {
      id: 'cke-2026-cze-04', skill: 'Porównywanie potęg', number: 4, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['W tabeli zapisano cztery wyrażenia arytmetyczne:'],
      table: { head: ['', 'Wyrażenie'], rows: [['I', '$2^{24} : 2$'], ['II', '$4^{12} \\cdot 4$'], ['III', '$2^{25} : 8$'], ['IV', '$(4 \\cdot 8)^4$']] },
      instruction: 'Które z tych wyrażeń ma największą wartość? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'I' }, { label: 'B', text: 'II' }, { label: 'C', text: 'III' }, { label: 'D', text: 'IV' }],
      answer: 'B',
      explanation: [
        'Sprowadzamy wszystko do potęg dwójki: $4 = 2^2$, $8 = 2^3$, $32 = 2^5$.',
        'I: $2^{23}$. II: $4^{13} = 2^{26}$. III: $2^{25} : 2^3 = 2^{22}$. IV: $32^4 = 2^{20}$.',
        'Największy wykładnik ma II.',
      ],
    },
    {
      id: 'cke-2026-cze-05', skill: 'Systematyczne wypisywanie możliwości', number: 5, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['W pewnej liczbie czterocyfrowej suma cyfr jest równa $3$.'],
      instruction: 'Ile jest liczb czterocyfrowych spełniających ten warunek? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$6$' }, { label: 'C', text: '$9$' }, { label: 'D', text: '$10$' }],
      answer: 'D',
      explanation: [
        'Pierwsza cyfra nie może być zerem. Wypisujemy po kolei według pierwszej cyfry.',
        'Pierwsza $3$: $3000$. Pierwsza $2$: $2100$, $2010$, $2001$. Pierwsza $1$: $1200$, $1020$, $1002$, $1110$, $1101$, $1011$.',
        'Razem $1 + 3 + 6 = 10$.',
      ],
    },
    {
      id: 'cke-2026-cze-06', skill: 'Pierwiastki kwadratowe i sześcienne', number: 6, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane jest wyrażenie arytmetyczne $$\\frac{\\sqrt{100} - \\sqrt{36}}{\\sqrt[3]{-8}}$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość podanego wyrażenia jest równa',
      options: [{ label: 'A', text: '$4$' }, { label: 'B', text: '$2$' }, { label: 'C', text: '$-2$' }, { label: 'D', text: '$-4$' }],
      answer: 'C',
      explanation: [
        'Licznik: $10 - 6 = 4$. Mianownik: $\\sqrt[3]{-8} = -2$, bo $(-2)^3 = -8$.',
        '$4 : (-2) = -2$.',
      ],
    },
    {
      id: 'cke-2026-cze-07', skill: 'Zapis liczb wyrażeniem i podzielność', number: 7, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'liczby'],
      intro: ['Trzy kolejne liczby naturalne można zapisać w postaci: $n$, $(n + 1)$, $(n + 2)$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Suma każdych trzech kolejnych liczb naturalnych jest liczbą podzielną przez',
      options: [{ label: 'A', text: '$2$' }, { label: 'B', text: '$3$' }, { label: 'C', text: '$5$' }, { label: 'D', text: '$6$' }],
      answer: 'B',
      explanation: [
        '$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$. To zawsze wielokrotność $3$.',
        'Przykład przeciw A i D: $1 + 2 + 3 = 6$, ale $2 + 3 + 4 = 9$ nie dzieli się przez $2$.',
      ],
    },
    {
      id: 'cke-2026-cze-08', skill: 'Prawdopodobieństwo w kalendarzu', number: 8, points: 1, kind: 'pair', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Poniżej przedstawiono kalendarz na kwiecień w pewnym roku.', 'Wybieramy losowo jeden dzień tego miesiąca.'],
      table: {
        head: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'],
        rows: [['1', '2', '3', '4', '5', '6', '7'], ['8', '9', '10', '11', '12', '13', '14'], ['15', '16', '17', '18', '19', '20', '21'], ['22', '23', '24', '25', '26', '27', '28'], ['29', '30', '', '', '', '', '']],
      },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Prawdopodobieństwo, że wybrany dzień tego miesiąca to wtorek, jest równe ___.', options: [{ label: 'A', text: '$\\frac{1}{5}$' }, { label: 'B', text: '$\\frac{1}{6}$' }], answer: 'B' },
        { text: 'Prawdopodobieństwo, że numer wybranego dnia tego miesiąca będzie liczbą podzielną przez ___, jest równe $\\frac{2}{15}$.', options: [{ label: 'C', text: '$4$' }, { label: 'D', text: '$7$' }], answer: 'D' },
      ],
      explanation: [
        'Kwiecień ma $30$ dni. Wtorki: $2, 9, 16, 23, 30$, czyli $5$. $\\frac{5}{30} = \\frac{1}{6}$.',
        '$\\frac{2}{15} = \\frac{4}{30}$, więc szukamy $4$ dni. Podzielnych przez $7$ jest $4$ ($7, 14, 21, 28$), a przez $4$ jest $7$ dni.',
      ],
    },
    {
      id: 'cke-2026-cze-09', skill: 'Działania na ułamkach zwykłych i dziesiętnych', number: 9, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są cztery wyrażenia arytmetyczne: $$\\text{I. } 1 - 2\\tfrac{2}{3} \\cdot 3 \\qquad \\text{II. } 3{,}4 - 2\\tfrac{1}{4} \\qquad \\text{III. } 3\\tfrac{3}{4} - 4{,}25 \\qquad \\text{IV. } 6 : 1{,}2$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczbami całkowitymi są wartości wyrażeń',
      options: [{ label: 'A', text: 'I oraz II' }, { label: 'B', text: 'II oraz III' }, { label: 'C', text: 'I oraz IV' }, { label: 'D', text: 'III oraz IV' }],
      answer: 'C',
      explanation: [
        'I: $2\\frac{2}{3} \\cdot 3 = \\frac{8}{3} \\cdot 3 = 8$, więc $1 - 8 = -7$.',
        'II: $3{,}4 - 2{,}25 = 1{,}15$. III: $3{,}75 - 4{,}25 = -0{,}5$. IV: $6 : 1{,}2 = 5$.',
        'Całkowite: I i IV.',
      ],
    },
    {
      id: 'cke-2026-cze-10', skill: 'Prędkość i zamiana minut na godziny', number: 10, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Ala wyruszyła na wycieczkę rowerową o godzinie $11:40$. Przejechała trasę o długości $28$ km i dotarła do celu tego samego dnia o godzinie $13:00$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Prędkość, z jaką Ala na rowerze pokonała trasę wycieczki, była równa',
      options: [{ label: 'A', text: '$10{,}5\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'B', text: '$12\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'C', text: '$16{,}8\\ \\frac{\\text{km}}{\\text{h}}$' }, { label: 'D', text: '$21\\ \\frac{\\text{km}}{\\text{h}}$' }],
      answer: 'D',
      explanation: [
        'Od $11:40$ do $13:00$ mija $1$ h $20$ min, czyli $\\frac{4}{3}$ h.',
        '$v = 28 : \\frac{4}{3} = 28 \\cdot \\frac{3}{4} = 21$ km/h.',
        'Pułapka C: $1$ h $20$ min to nie $1{,}2$ h.',
      ],
    },
    {
      id: 'cke-2026-cze-11', skill: 'Punkty i odcinki w układzie współrzędnych', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W prostokątnym układzie współrzędnych $(x, y)$ dane są odcinki $AB$ oraz $CD$. Końcami tych odcinków są – odpowiednio – punkty: $A = (0, 0)$, $B = (0, 4)$ oraz $C = (-2, 0)$, $D = (6, 0)$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Odcinek $AB$ ma taką samą długość jak odcinek $CD$.', answer: 'F' },
        { text: 'Odcinek $AB$ jest prostopadły do odcinka $CD$.', answer: 'P' },
      ],
      explanation: [
        '$AB$ leży na osi $y$ i ma długość $4$. $CD$ leży na osi $x$ i ma długość $6 - (-2) = 8$.',
        'Osie układu są prostopadłe, więc odcinki też.',
      ],
    },
    {
      id: 'cke-2026-cze-12', skill: 'Twierdzenie Pitagorasa w równoległoboku', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Bok $AD$ równoległoboku $ABCD$ ma długość $6$, a przekątna $BD$ prostopadła do tego boku ma długość $8$ (zobacz rysunek).'],
      figure: { src: PARALLELOGRAM, alt: 'Równoległobok ABCD. Bok AD ma 6, przekątna BD ma 8 i jest prostopadła do AD.', width: 300 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Obwód równoległoboku $ABCD$ jest równy',
      options: [{ label: 'A', text: '$32$' }, { label: 'B', text: '$48$' }, { label: 'C', text: '$24$' }, { label: 'D', text: '$22$' }],
      answer: 'A',
      explanation: [
        'Trójkąt $ABD$ ma kąt prosty przy $D$. $|AB| = \\sqrt{6^2 + 8^2} = 10$.',
        'Obwód: $2 \\cdot (6 + 10) = 32$.',
      ],
    },
    {
      id: 'cke-2026-cze-13', skill: 'Osie symetrii figury', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Z ośmiu jednakowych patyczków zbudowano figurę $S$ (zobacz rysunek). Ta figura ma dwie osie symetrii w płaszczyźnie rysunku.'],
      figure: { src: STICKS, alt: 'Figura S z ośmiu patyczków: kwadrat FECB w środku, trójkąt AFB po lewej i trójkąt EDC po prawej.', width: 320 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Po usunięciu z figury $S$ patyczków $AF$ i $AB$, bez przesuwania pozostałych patyczków, otrzymamy figurę, która ma jedną oś symetrii.', answer: 'P' },
        { text: 'Po usunięciu z figury $S$ patyczka $FE$, bez przesuwania pozostałych patyczków, otrzymamy figurę, która nie ma osi symetrii.', answer: 'F' },
      ],
      explanation: [
        'Figura $S$ ma oś poziomą (przez $A$ i $D$) i oś pionową (przez środki $FE$ i $BC$).',
        'Bez $AF$ i $AB$ zostaje kwadrat z trójkątem po prawej. Oś pionowa znika, pozioma zostaje: jedna oś.',
        'Bez $FE$ znika oś pozioma, ale pionowa zostaje, bo lewa i prawa strona dalej są lustrzane.',
      ],
    },
    {
      id: 'cke-2026-cze-14', skill: 'Siatka sześcianu i pole powierzchni', number: 14, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono siatkę pewnego sześcianu. Obwód tej siatki jest równy $70$ cm.'],
      figure: { src: NET, alt: 'Siatka sześcianu z sześciu kwadratów ułożonych schodkowo, obróconych o 45 stopni.', width: 260 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni całkowitej tego sześcianu jest równe',
      options: [{ label: 'A', text: '$100$ cm$^2$' }, { label: 'B', text: '$120$ cm$^2$' }, { label: 'C', text: '$125$ cm$^2$' }, { label: 'D', text: '$150$ cm$^2$' }],
      answer: 'D',
      explanation: [
        'Liczymy krawędzie na obwodzie siatki: $6$ kwadratów ma $24$ boki, z czego $5$ par jest sklejonych w środku. Na obwodzie zostaje $24 - 10 = 14$ odcinków.',
        'Krawędź sześcianu: $70 : 14 = 5$ cm.',
        'Pole: $6 \\cdot 5^2 = 150$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2026-cze-15', skill: 'Ułamek jako część całości', number: 15, points: 2, kind: 'open', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Na klombie rośnie $150$ tulipanów. Każdy z nich ma kwiat w jednym z trzech kolorów: w czerwonym, w żółtym albo w białym. Wśród tych kwiatów $\\frac{1}{5}$ ma kolor czerwony i $\\frac{1}{3}$ ma kolor żółty.'],
      instruction: 'Oblicz, jaką część liczby wszystkich tulipanów stanowi liczba białych tulipanów na tym klombie. Zapisz obliczenia.',
      hint: 'Wszystkie tulipany to całość, czyli $1$. Odejmij od niej części czerwone i żółte.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia, jaką część wszystkich tulipanów stanowią białe, prawidłowe obliczenia i wynik 7/15 (lub poprawne rozwinięcie tego ułamka).' },
        { points: 1, description: 'Poprawny sposób obliczenia części białych, np. 1 − 1/5 − 1/3. LUB poprawny sposób obliczenia liczby białych tulipanów, np. 150 − 150 · 1/5 − 150 · 1/3. LUB poprawne równanie, np. 1/5 + 1/3 + x = 1 albo 150 · 1/5 + 150 · 1/3 + x = 150.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Na ułamkach', steps: ['$1 - \\frac{1}{5} - \\frac{1}{3} = \\frac{15}{15} - \\frac{3}{15} - \\frac{5}{15} = \\frac{7}{15}$.'] },
        { label: 'Na liczbach', steps: ['Czerwonych: $150 \\cdot \\frac{1}{5} = 30$, żółtych: $150 \\cdot \\frac{1}{3} = 50$.', 'Białych: $150 - 30 - 50 = 70$.', '$\\frac{70}{150} = \\frac{7}{15}$.'] },
      ],
      finalAnswer: '7/15',
      explanation: [],
    },
    {
      id: 'cke-2026-cze-16', skill: 'Układanie równania z treści zadania', number: 16, points: 3, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Gra polega na rzucaniu piłką do kosza. Jeśli rzut jest celny, to liczba dotychczas zdobytych punktów jest zwiększana o $5$ punktów. Jeśli rzut jest nietrafiony, to liczba dotychczas zdobytych punktów jest zmniejszana o $4$ punkty. Janek rozpoczął grę z wynikiem $0$ punktów.', 'Liczba celnych rzutów Janka jest trzy razy większa niż liczba rzutów, w których Janek nie trafił piłką do kosza. W rezultacie Janek zgromadził $132$ punkty.'],
      instruction: 'Oblicz, ile razy Janek trafił piłką do kosza. Zapisz obliczenia.',
      hint: 'Łatwiej oznaczyć literą liczbę nietrafionych rzutów, bo celnych jest wtedy trzy razy tyle.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia liczby celnych rzutów, prawidłowe obliczenia i wynik 36. LUB metoda prób i błędów: sprawdzenie wszystkich warunków dla co najmniej dwóch różnych liczb rzutów, wśród których jest prawidłowa liczba celnych, i wskazanie wyniku 36.' },
        { points: 2, description: 'Poprawne równanie prowadzące do liczby celnych rzutów, np. 5x − 4 · x/3 = 132 (x – celne). LUB do liczby nietrafionych, np. 5 · 3x − 4x = 132 (x – nietrafione). LUB wyrażenie na punkty za czwórkę rzutów (3 celne i 1 nietrafiony) oraz wyrażenie na liczbę takich czwórek, np. 3 · 5 − 4 = 11 i 132 : 11. LUB metoda prób i błędów dla co najmniej dwóch zestawów z prawidłową liczbą celnych, ale bez wskazania wyniku.' },
        { points: 1, description: 'Poprawne wyrażenia tej samej zmiennej na punkty zdobyte w rzutach celnych i stracone w nietrafionych, np. 5 · 3x oraz 4x. LUB wyrażenie na punkty za 3 celne i 1 nietrafiony, np. 3 · 5 − 4. LUB metoda prób i błędów dla co najmniej dwóch zestawów bez prawidłowej liczby celnych.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: sprawdzenie warunków tylko dla jednego zestawu (36 celnych i 12 nietrafionych) bez błędów rachunkowych daje 1 punkt.' },
      ],
      solutions: [
        { label: 'Równanie', steps: ['$x$ – liczba nietrafionych rzutów, $3x$ – liczba celnych.', '$5 \\cdot 3x - 4x = 132$, czyli $11x = 132$ i $x = 12$.', 'Celnych: $3 \\cdot 12 = 36$.'] },
        { label: 'Czwórki rzutów', steps: ['Na każdy nietrafiony rzut przypadają $3$ celne. Taka czwórka daje $3 \\cdot 5 - 4 = 11$ pkt.', 'Czwórek było $132 : 11 = 12$, a celnych rzutów $3 \\cdot 12 = 36$.'] },
      ],
      finalAnswer: '36 razy',
      explanation: [],
    },
    {
      id: 'cke-2026-cze-17', skill: 'Obniżka o procent i cena za litr', number: 17, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['W sklepie ogłoszono dwie promocje przy zakupie szamponu „Pięć ziół”:', 'Butelka $500$ ml: drugi taki sam produkt o $40\\%$ taniej. Butelka $250$ ml: czwarty taki sam produkt za $1$ zł.', 'Ola i Ania kupiły szampony „Pięć ziół” w cenie promocyjnej. Ola kupiła dwie butelki o pojemności $500$ ml i zapłaciła $24$ zł. Ania kupiła cztery butelki o pojemności $250$ ml i zapłaciła $23{,}50$ zł.'],
      instruction: 'Czy w tym sklepie koszt zakupu bez promocji jednego litra szamponu „Pięć ziół” w butelkach o pojemności $500$ ml oraz koszt zakupu bez promocji jednego litra tego szamponu w butelkach o pojemności $250$ ml jest taki sam? Zapisz obliczenia.',
      hint: 'Najpierw wylicz zwykłą cenę jednej butelki każdego rodzaju. Druga butelka $500$ ml kosztuje $60\\%$ ceny.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia ceny litra bez promocji w butelkach 500 ml i 250 ml, prawidłowe obliczenia i wniosek, że koszt jest taki sam (30 zł).' },
        { points: 2, description: 'Poprawny sposób obliczenia ceny litra bez promocji w butelkach 500 ml. LUB w butelkach 250 ml. LUB poprawny sposób obliczenia ceny bez promocji jednej butelki 500 ml oraz jednej butelki 250 ml.' },
        { points: 1, description: 'Poprawny sposób obliczenia ceny bez promocji butelki 500 ml. LUB butelki 250 ml.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Butelka $500$ ml, cena $x$: $x + 0{,}6x = 24$, więc $1{,}6x = 24$ i $x = 15$ zł. Litr: $2 \\cdot 15 = 30$ zł.',
          'Butelka $250$ ml, cena $y$: $3y + 1 = 23{,}50$, więc $3y = 22{,}50$ i $y = 7{,}50$ zł. Litr: $4 \\cdot 7{,}50 = 30$ zł.',
          'Odpowiedź: tak, w obu przypadkach litr kosztuje $30$ zł.',
        ] },
      ],
      finalAnswer: 'Tak, 30 zł za litr w obu przypadkach',
      explanation: [],
    },
    {
      id: 'cke-2026-cze-18', skill: 'Kąty przy prostych równoległych', number: 18, points: 2, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Proste $k$ i $l$ są równoległe. Na prostej $l$ zaznaczono punkty $D$, $A$, $B$, a na prostej $k$ zaznaczono punkty $C$ i $E$. Odcinek $CD$ jest prostopadły do prostych $k$ i $l$. Kąt $ACD$ ma miarę $40°$ i kąt $ECB$ ma miarę $26°$ (zobacz rysunek).'],
      figure: { src: PARALLEL, alt: 'Dwie proste równoległe k i l. Odcinek CD prostopadły do obu. Z punktu C poprowadzono odcinki do A i B na prostej l. Kąt ACD ma 40°, kąt ECB ma 26°.', width: 380 },
      instruction: 'Czy trójkąt $ABC$ jest równoramienny? Odpowiedź uzasadnij.',
      hint: 'Kąt przy $C$ między $CD$ a prostą $k$ jest prosty. Przy prostych równoległych szukaj kątów naprzemianległych.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia miar kątów BCA i ABC, prawidłowe wyniki (24° oraz 26°) i wniosek, że trójkąt ABC nie jest równoramienny.' },
        { points: 1, description: 'Poprawny sposób obliczenia miar dowolnych dwóch kątów trójkąta ABC. LUB podanie (np. na rysunku) miar dowolnych dwóch kątów trójkąta ABC. LUB zapis, że trójkąt ABC jest równoramienny, jeśli kąt BCA = kąt ABC, a nie jest, jeśli te kąty są różne.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Kąt $DCE$ jest prosty, więc $\\angle BCA = 90° - 40° - 26° = 24°$.',
          'Kąty $ECB$ i $CBA$ są naprzemianległe, więc $\\angle ABC = 26°$.',
          '$\\angle CAB = 180° - 24° - 26° = 130°$.',
          'Wszystkie trzy kąty są różne ($24°$, $26°$, $130°$), więc trójkąt $ABC$ nie jest równoramienny.',
        ] },
      ],
      finalAnswer: 'Nie: kąty mają 24°, 26° i 130°',
      explanation: [],
    },
    {
      id: 'cke-2026-cze-19', skill: 'Pole trapezu prostokątnego', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Dany jest trapez prostokątny $ABCD$, którego długość boku $BC$ jest równa $8$ cm, a kąt $DAB$ ma miarę $45°$ (zobacz rysunek). Długość boku $AB$ jest trzy razy większa od długości boku $CD$.'],
      figure: { src: TRAPEZ, alt: 'Trapez prostokątny ABCD z kątami prostymi przy B i C. Bok BC ma 8 cm, kąt przy A ma 45°.', width: 260 },
      instruction: 'Oblicz pole trapezu $ABCD$. Zapisz obliczenia.',
      hint: 'Poprowadź wysokość z $D$ na $AB$. Powstanie trójkąt prostokątny z kątem $45°$. Co wiesz o jego przyprostokątnych?',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia pola trapezu, prawidłowe obliczenia i wynik 64 cm².' },
        { points: 2, description: 'Poprawny sposób obliczenia długości podstaw AB i CD. LUB poprawny sposób obliczenia pola trójkąta AED (E – spodek wysokości z D) oraz długości CD albo AB. LUB ustalenie |AE| = |ED| = 8 cm i zapis wzoru na pole trapezu z poprawną zależnością między podstawami, np. P = (3x + x)/2 · 8, P = 8 · 8/2 + 8x albo P = 3x · 8 − 8 · 8/2.' },
        { points: 1, description: 'Ustalenie długości przyprostokątnych trójkąta o przeciwprostokątnej AD, np. |AE| = |ED| = 8 cm. LUB wzór na pole trapezu z uwzględnieniem |BC| = 8, np. P = (|AB| + |CD|)/2 · 8. LUB zapis pola jako sumy pola trójkąta AED i prostokąta o bokach CB i CD, z |BC| = 8. LUB zapis pola jako różnicy odpowiednich pól z |BC| = 8.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Wysokość $DE$ z $D$ na $AB$ ma $8$ cm (tyle co $BC$). Trójkąt $AED$ ma kąty $45°$ i $90°$, więc jest równoramienny: $|AE| = |DE| = 8$ cm.',
          '$|CD| = x$, $|AB| = 3x$, a także $|AB| = 8 + x$. Stąd $3x = 8 + x$, czyli $x = 4$.',
          'Podstawy: $4$ cm i $12$ cm. Pole: $\\frac{(4 + 12) \\cdot 8}{2} = 64$ cm$^2$.',
        ] },
      ],
      finalAnswer: '64 cm²',
      explanation: [],
    },
    {
      id: 'cke-2026-cze-20', skill: 'Objętość graniastosłupa i twierdzenie Pitagorasa', number: 20, points: 3, kind: 'open', dzialy: ['bryly', 'potegi-pierwiastki'],
      intro: ['W graniastosłupie prostym o podstawie trójkąta prostokątnego najkrótsza krawędź podstawy ma długość $5$ cm. Ściana boczna tego graniastosłupa o największej powierzchni jest kwadratem o polu $169$ cm$^2$.'],
      instruction: 'Oblicz objętość tego graniastosłupa. Zapisz obliczenia.',
      hint: 'Największa ściana boczna leży przy najdłuższym boku podstawy, czyli przy przeciwprostokątnej.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia objętości graniastosłupa, prawidłowe obliczenia i wynik 390 cm³.' },
        { points: 2, description: 'Poprawny sposób obliczenia krawędzi największej ściany bocznej oraz dłuższej przyprostokątnej z twierdzenia Pitagorasa, np. a = √169 oraz 5² + x² = 13². LUB podanie (np. na rysunku) krawędzi tej ściany (wysokości) 13 cm oraz dłuższej przyprostokątnej 12 cm bez obliczeń.' },
        { points: 1, description: 'Poprawny sposób obliczenia krawędzi największej ściany bocznej (wysokości graniastosłupa). LUB podanie, że ta krawędź (wysokość) ma 13 cm, bez obliczeń. LUB zależność z twierdzenia Pitagorasa z najkrótszą krawędzią, np. 5² + x² = a².' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: brak jednostki lub zła jednostka w wyniku to błąd rachunkowy. Jeśli uczeń źle wskaże największą ścianę, ale konsekwentnie doprowadzi rozwiązanie do końca bez błędów rachunkowych, otrzymuje 1 punkt.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Kwadrat o polu $169$ cm$^2$ ma bok $13$ cm. To przeciwprostokątna podstawy i zarazem wysokość graniastosłupa: $H = 13$ cm.',
          'Druga przyprostokątna: $5^2 + x^2 = 13^2$, więc $x^2 = 144$ i $x = 12$ cm.',
          'Pole podstawy: $\\frac{5 \\cdot 12}{2} = 30$ cm$^2$. Objętość: $30 \\cdot 13 = 390$ cm$^3$.',
        ] },
      ],
      finalAnswer: '390 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
