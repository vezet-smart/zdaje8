// Egzamin ósmoklasisty z matematyki, 14 czerwca 2022 (CKE, termin dodatkowy).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, txt, seg, poly, rightAngle, barChartV } from '../rysunki.js';

const BARS_1 = barChartV({ labels: ['jesień', 'zima', 'wiosna', 'lato'], values: [4, 7, 5, 12], max: 14, step: 2, yLabel: 'liczba osób', xLabel: 'pora roku' });

// Zad. 5: oś czasu podzielona na 20 odstępów: 9 – przejazd, 5 – czekanie, 6 – przejazd.
const TIME_5 = (() => {
  const x0 = 20, u = 17, y = 40;
  let g = seg([x0 - 10, y], [x0 + 20 * u + 20, y]) + `<polygon points="${x0 + 20 * u + 26},${y} ${x0 + 20 * u + 16},${y - 5} ${x0 + 20 * u + 16},${y + 5}" fill="${INK}"/>`;
  for (let i = 0; i <= 20; i++) g += seg([x0 + i * u, y - 5], [x0 + i * u, y + 5], 'stroke-width="1.2"');
  for (const i of [0, 9, 14, 20]) g += `<circle cx="${x0 + i * u}" cy="${y}" r="3" fill="${INK}"/>`;
  const brace = (a: number, b: number, lines: string[]) => {
    const xa = x0 + a * u, xb = x0 + b * u, xm = (xa + xb) / 2;
    let s = `<path d="M ${xa} ${y + 10} Q ${xa} ${y + 18} ${xa + 8} ${y + 18} L ${xm - 6} ${y + 18} L ${xm} ${y + 24} L ${xm + 6} ${y + 18} L ${xb - 8} ${y + 18} Q ${xb} ${y + 18} ${xb} ${y + 10}" fill="none" stroke="${INK}"/>`;
    lines.forEach((l, k) => { s += txt(xm, y + 38 + k * 13, l, 'text-anchor="middle" font-size="11"'); });
    return s;
  };
  g += brace(0, 9, ['Czas przejazdu', 'z Gdańska do Iławy']) + brace(9, 14, ['Czas', 'oczekiwania', 'w Iławie']) + brace(14, 20, ['Czas przejazdu', 'z Iławy do', 'Grudziądza']);
  g += txt(x0, y - 12, '14:50', 'text-anchor="middle" font-size="12"') + txt(x0 + 20 * u + 30, y + 16, 'czas', 'font-size="11"');
  g += txt(x0, 12, 'Wyjazd z Gdańska', 'font-size="11"') + txt(x0 + 20 * u, 12, 'Przyjazd do Grudziądza', 'text-anchor="end" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 120" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 12: prostokąt 8 × 3 i trójkąty równoramienne T1 (3; 5; 5), T2 (8; 6; 6).
const FACES_12 = (() => {
  const k = 11;
  let g = poly([[30, 110], [30 + 8 * k, 110], [30 + 8 * k, 110 - 3 * k], [30, 110 - 3 * k]], '#fff') + txt(26, 110 - 1.5 * k + 4, '3 cm', 'text-anchor="end" font-size="11"') + txt(30 + 4 * k, 126, '8 cm', 'text-anchor="middle" font-size="11"');
  const hx = 160, h1 = Math.sqrt(25 - 2.25) * k;
  g += poly([[hx, 110], [hx + 3 * k, 110], [hx + 1.5 * k, 110 - h1]], '#fff') + txt(hx + 1.5 * k, 104 - h1, 'T₁', 'text-anchor="middle" font-style="italic"');
  g += txt(hx - 2, 110 - h1 / 2, '5 cm', 'text-anchor="end" font-size="11"') + txt(hx + 3 * k + 2, 110 - h1 / 2, '5 cm', 'font-size="11"') + txt(hx + 1.5 * k, 126, '3 cm', 'text-anchor="middle" font-size="11"');
  const tx = 250, h2 = Math.sqrt(36 - 16) * k;
  g += poly([[tx, 110], [tx + 8 * k, 110], [tx + 4 * k, 110 - h2]], '#fff') + txt(tx + 4 * k, 104 - h2, 'T₂', 'text-anchor="middle" font-style="italic"');
  g += txt(tx + 2 * k - 6, 110 - h2 / 2, '6 cm', 'text-anchor="end" font-size="11"') + txt(tx + 6 * k + 6, 110 - h2 / 2, '6 cm', 'font-size="11"') + txt(tx + 4 * k, 126, '8 cm', 'text-anchor="middle" font-size="11"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 30 360 104" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 14: prostokąt z opisanymi bokami.
const RECT_14 = (() => {
  let g = poly([[60, 20], [200, 20], [200, 80], [60, 80]], '#fff');
  g += txt(130, 14, '27 − 2x', 'text-anchor="middle" font-style="italic" font-size="13"') + txt(130, 96, 'x', 'text-anchor="middle" font-style="italic" font-size="13"');
  g += txt(54, 54, 'y', 'text-anchor="end" font-style="italic" font-size="13"') + txt(206, 54, '2y − 3', 'font-style="italic" font-size="13"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 104" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: prostokątna łąka podzielona na trapezy A i B.
const MEADOW_18 = (() => {
  const k = 2, o = 20; // 1 m = 2 px
  const P = (x: number, y: number): [number, number] => [o + x * k, o + y * k];
  let g = poly([P(0, 0), P(10, 0), P(40, 80), P(0, 80)], '#d9ead0') + poly([P(10, 0), P(100, 0), P(100, 80), P(40, 80)], '#eef5e8');
  g += txt(o + 5 * k, o - 6, '10 m', 'text-anchor="middle" font-size="11"') + txt(o + 55 * k, o - 6, '90 m', 'text-anchor="middle" font-size="11"');
  g += txt(o + 20 * k, o + 80 * k + 16, '40 m', 'text-anchor="middle" font-size="11"') + txt(o + 70 * k, o + 80 * k + 16, '60 m', 'text-anchor="middle" font-size="11"');
  g += txt(o + 100 * k + 6, o + 40 * k + 4, '80 m', 'font-size="11"');
  g += txt(o + 14 * k, o + 42 * k, 'A', 'text-anchor="middle" font-style="italic"') + txt(o + 62 * k, o + 42 * k, 'B', 'text-anchor="middle" font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 200" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: graniastosłup prosty o podstawie trójkąta prostokątnego.
const PRISM_19 = (() => {
  const A: [number, number] = [30, 140], B: [number, number] = [150, 140], C: [number, number] = [90, 110];
  const h = 90, up = (p: [number, number]): [number, number] => [p[0], p[1] - h];
  let g = poly([up(A), up(B), up(C)], SOFT);
  g += seg(A, B) + seg(A, up(A)) + seg(B, up(B)) + seg(A, C, 'stroke-dasharray="4 3" stroke-width="1.1"') + seg(C, B, 'stroke-dasharray="4 3" stroke-width="1.1"') + seg(C, up(C), 'stroke-dasharray="4 3" stroke-width="1.1"');
  g += rightAngle(C, A, B, 8);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 160 140">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2022-czerwiec',
  name: 'Egzamin ósmoklasisty, czerwiec 2022 (termin dodatkowy)',
  date: '2022-06-14',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2022-czerwiec-01', skill: 'Odczyt diagramu i procent', number: 1, points: 1, kind: 'truefalse', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres'],
      intro: ['Wśród pewnej grupy osób przeprowadzono ankietę. Jedno z pytań brzmiało: Jaka jest twoja ulubiona pora roku? Każdy ankietowany wskazał tylko jedną porę roku. Rozkład udzielonych odpowiedzi na to pytanie przedstawiono na diagramie.'],
      figure: { src: BARS_1, alt: 'Diagram słupkowy, liczba osób: jesień 4, zima 7, wiosna 5, lato 12.', width: 380 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Zima jest ulubioną porą roku dla mniej niż $24\\%$ liczby osób ankietowanych.', answer: 'F' },
        { text: 'Lato jest ulubioną porą roku dla $\\frac{3}{7}$ liczby osób ankietowanych.', answer: 'P' },
      ],
      explanation: [
        'Wszystkich osób: $4 + 7 + 5 + 12 = 28$.',
        'Zima: $\\frac{7}{28} = \\frac{1}{4} = 25\\%$, czyli więcej niż $24\\%$.',
        'Lato: $\\frac{12}{28} = \\frac{3}{7}$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-02', skill: 'Zależności wiekowe', number: 2, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Córka obecnie jest $4$ razy młodsza od swojej mamy. Razem mają $60$ lat.'],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Mama obecnie ma ___ lat.', options: [{ label: 'A', text: '$48$' }, { label: 'B', text: '$45$' }], answer: 'A' },
        { text: 'Córka za $8$ lat będzie miała ___.', options: [{ label: 'C', text: '$23$ lata' }, { label: 'D', text: '$20$ lat' }], answer: 'D' },
      ],
      explanation: [
        'Córka $c$, mama $4c$. Razem $5c = 60$, więc $c = 12$, a mama ma $48$ lat.',
        'Córka za $8$ lat: $12 + 8 = 20$ lat.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-03', skill: 'Działania na ułamkach ujemnych', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Liczby: $x$, $\\left(-\\frac{5}{6}\\right)$, $y$, są uporządkowane rosnąco.', 'Liczba $y$ jest o $0{,}5$ większa od $\\left(-\\frac{5}{6}\\right)$, a liczba $\\left(-\\frac{5}{6}\\right)$ jest o $0{,}5$ większa od liczby $x$.'],
      instruction: 'Jakie wartości mają liczby $x$ i $y$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$x = -\\frac{4}{3}$ i $y = -\\frac{1}{3}$' }, { label: 'B', text: '$x = -\\frac{7}{6}$ i $y = -\\frac{1}{6}$' }, { label: 'C', text: '$x = -\\frac{4}{3}$ i $y = -\\frac{1}{2}$' }, { label: 'D', text: '$x = -\\frac{7}{6}$ i $y = -\\frac{1}{3}$' }],
      answer: 'A',
      explanation: [
        '$0{,}5 = \\frac{3}{6}$.',
        '$y = -\\frac{5}{6} + \\frac{3}{6} = -\\frac{2}{6} = -\\frac{1}{3}$.',
        '$x = -\\frac{5}{6} - \\frac{3}{6} = -\\frac{8}{6} = -\\frac{4}{3}$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-04', skill: 'Równanie z nawiasami', number: 4, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Rozwiązaniem równania $-2(x - 1) - 3(2 - x) = 0$ jest liczba',
      options: [{ label: 'A', text: '$-4$' }, { label: 'B', text: '$-1{,}6$' }, { label: 'C', text: '$0{,}8$' }, { label: 'D', text: '$4$' }, { label: 'E', text: '$8$' }],
      answer: 'D',
      explanation: [
        'Wymnażamy nawiasy, pilnując znaków: $-2x + 2 - 6 + 3x = 0$.',
        'Porządkujemy: $x - 4 = 0$, więc $x = 4$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-05', skill: 'Oś czasu i obliczenia zegarowe', number: 5, points: 1, kind: 'truefalse', dzialy: ['liczby'], tagi: ['tekstowe', 'wykres'],
      intro: [
        'O godzinie $14{:}50$ Maciek wyruszył w podróż pociągiem z Gdańska do Grudziądza. Najpierw dojechał do Iławy, gdzie po $50$-minutowym oczekiwaniu wsiadł do pociągu, którym dojechał do Grudziądza.',
        'Na rysunku pokazano, jak w czasie przebiegała podróż Maćka. Na osi czas przejazdu z Gdańska do Grudziądza podzielono na $20$ jednakowych odstępów.',
      ],
      figure: { src: TIME_5, alt: 'Oś czasu podzielona na 20 jednakowych odstępów. Przejazd z Gdańska do Iławy zajmuje 9 odstępów, oczekiwanie w Iławie 5 odstępów, przejazd z Iławy do Grudziądza 6 odstępów.', width: 440 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Przejazd z Iławy do Grudziądza trwał jedną godzinę.', answer: 'P' },
        { text: 'Maciek przyjechał do Grudziądza o godzinie $18{:}10$.', answer: 'P' },
      ],
      explanation: [
        'Oczekiwanie ($50$ min) to $5$ odstępów, więc jeden odstęp to $10$ min.',
        'Przejazd z Iławy do Grudziądza to $6$ odstępów: $60$ min.',
        'Cała podróż: $20 \\cdot 10 = 200$ min $= 3$ h $20$ min. $14{:}50 + 3{:}20 = 18{:}10$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-06', skill: 'Szacowanie pierwiastków', number: 6, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są trzy liczby: $$g = \\sqrt{120} \\qquad h = 8 + \\sqrt{17} \\qquad k = 9 + \\sqrt{3}$$'],
      instruction: 'Które spośród tych liczb są mniejsze od liczby $11$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko $g$.' }, { label: 'B', text: 'Tylko $h$ i $k$.' }, { label: 'C', text: 'Tylko $g$ i $k$.' }, { label: 'D', text: 'Tylko $g$ i $h$.' }],
      answer: 'C',
      explanation: [
        '$11 = \\sqrt{121}$, a $120 < 121$, więc $g < 11$.',
        '$\\sqrt{17} > \\sqrt{16} = 4$, więc $h > 12$.',
        '$\\sqrt{3} < \\sqrt{4} = 2$, więc $k < 11$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-07', skill: 'Dzielenie z resztą', number: 7, points: 1, kind: 'truefalse', dzialy: ['liczby'],
      intro: ['Liczbę $404$ można zapisać w postaci $(21 \\cdot 19 + 5)$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Resztą z dzielenia liczby $404$ przez $19$ jest $5$.', answer: 'P' },
        { text: 'Jeśli liczbę $404$ zmniejszymy o $5$, to otrzymamy liczbę podzielną przez $21$.', answer: 'P' },
      ],
      explanation: [
        '$404 = 21 \\cdot 19 + 5$, a $5 < 19$, więc przy dzieleniu przez $19$ reszta to $5$.',
        '$404 - 5 = 21 \\cdot 19$, czyli liczba podzielna przez $21$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-08', skill: 'Podzielność i suma cyfr', number: 8, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Na tablicy zapisano wszystkie różne liczby dwucyfrowe, które jednocześnie spełniają trzy warunki: są mniejsze od $40$, są podzielne przez $3$, suma cyfr każdej z nich jest większa od $7$.'],
      instruction: 'Ile liczb zapisano na tablicy? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$4$' }, { label: 'C', text: '$5$' }, { label: 'D', text: '$6$' }],
      answer: 'B',
      explanation: [
        'Liczby dwucyfrowe podzielne przez $3$ i mniejsze od $40$: $12, 15, 18, 21, 24, 27, 30, 33, 36, 39$.',
        'Sumy cyfr większe od $7$ mają: $18$ ($9$), $27$ ($9$), $36$ ($9$), $39$ ($12$). To $4$ liczby.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-09', skill: 'Cena przed obniżką', number: 9, points: 1, kind: 'choice', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Biuro podróży w ramach oferty promocyjnej obniżyło cenę wycieczki o $20\\%$. Pani Anna skorzystała z promocji i za wycieczkę zapłaciła $1500$ zł.'],
      instruction: 'Jaka była cena wycieczki przed obniżką? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$1800$ zł' }, { label: 'B', text: '$1875$ zł' }, { label: 'C', text: '$2000$ zł' }, { label: 'D', text: '$2175$ zł' }],
      answer: 'B',
      explanation: [
        'Po obniżce o $20\\%$ płacimy $80\\%$ ceny: $0{,}8 \\cdot x = 1500$.',
        '$x = 1500 : 0{,}8 = 1875$ zł.',
        'Pułapka: dodanie $20\\%$ do $1500$ zł daje $1800$ zł, ale procent obniżki liczy się od ceny pierwotnej.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-10', skill: 'Działania na potęgach', number: 10, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczba $3^5 \\cdot 9^6$ jest równa',
      options: [{ label: 'A', text: '$27^{30}$' }, { label: 'B', text: '$27^{11}$' }, { label: 'C', text: '$3^{17}$' }, { label: 'D', text: '$3^{13}$' }],
      answer: 'C',
      explanation: [
        '$9^6 = (3^2)^6 = 3^{12}$.',
        '$3^5 \\cdot 3^{12} = 3^{17}$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-11', skill: 'Przekształcanie wzoru', number: 11, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'bryly'],
      intro: ['Dany jest wzór na pole powierzchni całkowitej graniastosłupa: $$P_c = 2P_p + P_b$$ gdzie: $P_c$ – pole powierzchni całkowitej, $P_p$ – pole podstawy, $P_b$ – pole powierzchni bocznej.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole podstawy $P_p$ wyznaczone poprawnie z powyższego wzoru opisano równaniem',
      options: [{ label: 'A', text: '$P_p = \\dfrac{P_c - P_b}{2}$' }, { label: 'B', text: '$P_p = \\dfrac{P_c}{2} - P_b$' }, { label: 'C', text: '$P_p = P_c - \\dfrac{P_b}{2}$' }, { label: 'D', text: '$P_p = P_c - P_b$' }],
      answer: 'A',
      explanation: [
        'Odejmujemy $P_b$ od obu stron: $P_c - P_b = 2P_p$.',
        'Dzielimy obie strony przez $2$: $P_p = \\frac{P_c - P_b}{2}$. Dzielimy całą różnicę, nie jeden jej wyraz.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-12', skill: 'Siatka ostrosłupa', number: 12, points: 1, kind: 'pair', dzialy: ['bryly'], tagi: ['uzasadnienie'],
      intro: ['Na rysunku przedstawiono prostokąt i dwa trójkąty równoramienne $T_1$ i $T_2$ oraz podano długości ich boków.'],
      figure: { src: FACES_12, alt: 'Prostokąt 8 cm na 3 cm. Trójkąt równoramienny T1 o podstawie 3 cm i ramionach 5 cm. Trójkąt równoramienny T2 o podstawie 8 cm i ramionach 6 cm.', width: 380 },
      instruction: 'Czy te trzy wielokąty mogą być ścianami jednego ostrosłupa? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'B' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'długości boków prostokąta są równe długościom podstaw trójkątów $T_1$ i $T_2$.' }, { label: '2', text: 'trójkąty $T_1$ i $T_2$ mają podstawy różnej długości.' }, { label: '3', text: 'ramiona trójkąta $T_1$ mają inną długość niż ramiona trójkąta $T_2$.' }], answer: '3' },
      ],
      explanation: [
        'W ostrosłupie o podstawie prostokąta sąsiednie ściany boczne mają wspólną krawędź boczną, biegnącą od wierzchołka podstawy do wierzchołka ostrosłupa.',
        'Ściana $T_1$ (przy boku $3$ cm) i ściana $T_2$ (przy boku $8$ cm) muszą mieć wspólną krawędź. Ale ramiona $T_1$ mają $5$ cm, a ramiona $T_2$ mają $6$ cm.',
        'Dlatego nie, z uzasadnieniem 3. Różne podstawy trójkątów są w porządku, bo prostokąt ma różne boki.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-13', skill: 'Romb i trójkąt równoboczny', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['W pewnym rombie jeden z kątów wewnętrznych ma miarę $120°$. Obwód tego rombu jest równy $24$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Dłuższa przekątna tego rombu ma długość',
      options: [{ label: 'A', text: '$3\\sqrt{3}$ cm' }, { label: 'B', text: '$6$ cm' }, { label: 'C', text: '$6\\sqrt{3}$ cm' }, { label: 'D', text: '$12$ cm' }],
      answer: 'C',
      explanation: [
        'Bok rombu: $24 : 4 = 6$ cm. Kąty rombu: $120°$ i $60°$.',
        'Krótsza przekątna dzieli romb na dwa trójkąty równoboczne o boku $6$ cm.',
        'Dłuższa przekątna to dwie wysokości takiego trójkąta: $2 \\cdot \\frac{6\\sqrt{3}}{2} = 6\\sqrt{3}$ cm.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-14', skill: 'Równania z rysunku', number: 14, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Na rysunku przedstawiono prostokąt. Długość dłuższego boku oznaczono symbolem $x$ oraz opisano za pomocą wyrażenia algebraicznego $27 - 2x$. Długość krótszego boku oznaczono symbolem $y$ oraz opisano za pomocą wyrażenia algebraicznego $2y - 3$.'],
      figure: { src: RECT_14, alt: 'Prostokąt: górny bok 27 − 2x, dolny bok x, lewy bok y, prawy bok 2y − 3.', width: 280 },
      instruction: 'Które równanie nie opisuje poprawnej zależności między wartościami $x$ i $y$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$x - y = 6$' }, { label: 'B', text: '$x + y = 12$' }, { label: 'C', text: '$x \\cdot y = 27$' }, { label: 'D', text: '$y : x = 3$' }],
      answer: 'D',
      explanation: [
        'Przeciwległe boki są równe: $x = 27 - 2x$, więc $x = 9$; $y = 2y - 3$, więc $y = 3$.',
        'Sprawdzamy: $9 - 3 = 6$, $9 + 3 = 12$, $9 \\cdot 3 = 27$ to prawda. $y : x = 3 : 9 = \\frac{1}{3}$, a nie $3$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-15', skill: 'Wartość wyrażenia i przekształcanie', number: 15, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'],
      intro: [],
      instruction: 'Uzupełnij poniższe zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $2 - 2a^2$ dla $a = -3$ jest równa ___.', options: [{ label: 'A', text: '$-16$' }, { label: 'B', text: '$20$' }], answer: 'A' },
        { text: 'Wyrażenie $\\frac{1}{2}(2 - 2a^2)$ można przekształcić do postaci ___.', options: [{ label: 'C', text: '$1 - 2a^2$' }, { label: 'D', text: '$1 - a^2$' }], answer: 'D' },
      ],
      explanation: [
        '$a^2 = (-3)^2 = 9$, więc $2 - 2 \\cdot 9 = 2 - 18 = -16$.',
        'Mnożymy każdy wyraz w nawiasie przez $\\frac{1}{2}$: $1 - a^2$.',
      ],
    },
    {
      id: 'cke-2022-czerwiec-16', skill: 'Układanie równania z treści zadania', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W kasie są banknoty $20$-złotowe i $50$-złotowe. Liczba banknotów $20$-złotowych jest taka sama jak liczba banknotów $50$-złotowych. Łączna wartość wszystkich banknotów $50$-złotowych jest o $6$ tysięcy złotych większa od łącznej wartości wszystkich banknotów $20$-złotowych.'],
      instruction: 'Oblicz, ile banknotów $20$-złotowych jest w kasie. Zapisz obliczenia.',
      hint: 'Połącz banknoty w pary: jeden $50$-złotowy i jeden $20$-złotowy. O ile każda para zwiększa różnicę?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne równanie (np. 20x + 6000 = 50x) albo zauważenie, że 6000 zł to wielokrotność 30 zł (np. 30x = 6000), prawidłowe obliczenia i wynik 200. LUB sprawdzenie, że dla 200 banknotów różnica to 6000 zł, z podaniem wyniku.' },
        { points: 1, description: 'Poprawne równanie, np. 20x + 6000 = 50x. LUB wyrażenia wartości banknotów (20x, 50x). LUB wyrażenie różnicy (50x − 20x albo 30x). LUB zapis 30x = 6000 albo proporcja (1 para to 30 zł, x par to 6000 zł). LUB próby i błędy dla co najmniej dwóch liczb bez 200.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba banknotów każdego rodzaju.',
          '$50x - 20x = 6000$, czyli $30x = 6000$ i $x = 200$.',
          'Sprawdzenie: $200 \\cdot 50 = 10\\,000$ zł, $200 \\cdot 20 = 4000$ zł, różnica $6000$ zł.',
        ] },
      ],
      finalAnswer: '200 banknotów',
      explanation: [],
    },
    {
      id: 'cke-2022-czerwiec-17', skill: 'Kolejne wielokrotności i dzielenie', number: 17, points: 2, kind: 'open', dzialy: ['liczby', 'wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Janek miał łącznie $84$ piłeczki, z których każda była w jednym z trzech kolorów: czerwonym, zielonym lub niebieskim. Liczby piłeczek czerwonych, zielonych i niebieskich są – odpowiednio – kolejnymi liczbami podzielnymi przez $7$. Janek rozdzielił wszystkie piłeczki na siedem identycznych zestawów, przy czym w każdym z nich znalazły się piłeczki w trzech kolorach.'],
      instruction: 'Oblicz, ile piłeczek czerwonych, ile – zielonych, a ile – niebieskich było w jednym zestawie. Zapisz obliczenia.',
      hint: 'Kolejne liczby podzielne przez $7$ różnią się o $7$, np. $c$, $c + 7$, $c + 14$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik: 3 czerwone, 4 zielone, 5 niebieskich. LUB sprawdzenie warunków dla 21, 28, 35 i prawidłowy wynik.' },
        { points: 1, description: 'Poprawny sposób obliczenia 21, 28, 35 (np. wypisanie kolejnych wielokrotności 7 i sprawdzenie sumy). LUB poprawne równanie, np. c + (c + 7) + (c + 14) = 84. LUB zapisanie 21 + 28 + 35 = 84. LUB obliczenie liczby piłeczek w zestawie (84 : 7 = 12).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$c + (c + 7) + (c + 14) = 84$, czyli $3c + 21 = 84$ i $c = 21$.',
          'Czerwonych $21$, zielonych $28$, niebieskich $35$.',
          'W jednym z $7$ zestawów: $21 : 7 = 3$, $28 : 7 = 4$, $35 : 7 = 5$.',
        ] },
        { label: 'Od razu na zestawy', steps: [
          'W zestawie jest $84 : 7 = 12$ piłeczek. Liczby w zestawie to kolejne liczby naturalne (bo całe liczby to kolejne wielokrotności $7$).',
          '$3 + 4 + 5 = 12$: $3$ czerwone, $4$ zielone, $5$ niebieskich.',
        ] },
      ],
      finalAnswer: '3 czerwone, 4 zielone, 5 niebieskich',
      explanation: [],
    },
    {
      id: 'cke-2022-czerwiec-18', skill: 'Pole trapezu i proporcja', number: 18, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Prostokątna łąka jest podzielona na dwie części $A$ i $B$, tak jak pokazano na rysunku. Każda z tych części ma kształt trapezu.', 'Kosiarka w ciągu każdej godziny swojej pracy kosi trawę z powierzchni o takim samym polu. Trawę z części $A$ kosiarka skosiła w ciągu trzech godzin.'],
      figure: { src: MEADOW_18, alt: 'Prostokątna łąka o wysokości 80 m podzielona ukośnym odcinkiem na trapezy A i B. Górny bok: 10 m (A) i 90 m (B). Dolny bok: 40 m (A) i 60 m (B).', width: 300 },
      instruction: 'Oblicz, ile godzin kosiarka będzie kosiła trawę w części $B$. Zapisz obliczenia.',
      hint: 'Porównaj pola obu trapezów. Ile razy $B$ jest większe od $A$, tyle razy dłużej trwa koszenie.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 9 godzin.' },
        { points: 2, description: 'Poprawny sposób obliczenia, ile razy pole B jest większe od pola A (np. 6000 : 2000). LUB stosunek pól ½(90 + 60) · 80 do ½(10 + 40) · 80. LUB proporcja 3 h – 2000 m², x – 6000 m². LUB podział łąki na 4 równe części z zapisem PB = 3PA.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola części A albo B (np. ½(10 + 40) · 80 = 2000). LUB poprawny podział łąki na rysunku na cztery równe części.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Pola trapezów', steps: [
          '$P_A = \\frac{(10 + 40) \\cdot 80}{2} = 2000$ m$^2$.',
          '$P_B = \\frac{(90 + 60) \\cdot 80}{2} = 6000$ m$^2$.',
          '$6000 : 2000 = 3$, więc koszenie $B$ trwa $3 \\cdot 3 = 9$ godzin.',
        ] },
        { label: 'Bez liczenia pól', steps: [
          'Oba trapezy mają tę samą wysokość, więc ich pola są w takim stosunku jak sumy podstaw: $(90 + 60) : (10 + 40) = 150 : 50 = 3$.',
          'Część $B$ kosi się $3$ razy dłużej: $9$ godzin.',
        ] },
      ],
      finalAnswer: '9 godzin',
      explanation: [],
    },
    {
      id: 'cke-2022-czerwiec-19', skill: 'Pitagoras i krawędzie graniastosłupa', number: 19, points: 3, kind: 'open', dzialy: ['bryly', 'figury-plaskie'],
      intro: ['Na rysunku przedstawiono graniastosłup prosty, którego podstawą jest trójkąt prostokątny. Długość jednej z przyprostokątnych jest równa $8$ cm, a długość przeciwprostokątnej jest równa $10$ cm. Najmniejsza ściana boczna tego graniastosłupa ma pole równe $54$ cm$^2$.'],
      figure: { src: PRISM_19, alt: 'Graniastosłup prosty o podstawie trójkąta prostokątnego.', width: 180 },
      instruction: 'Oblicz sumę długości wszystkich krawędzi tego graniastosłupa. Zapisz obliczenia.',
      hint: 'Najmniejsza ściana boczna leży przy najkrótszym boku podstawy. Ten bok policzysz z twierdzenia Pitagorasa.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 75 cm.' },
        { points: 2, description: 'Pitagoras dla drugiej przyprostokątnej (a² + 8² = 10²), sposób obliczenia wysokości z pola 54 oraz wzór na sumę krawędzi, np. 2 · (a + 8 + 10) + 3 · H. LUB a = 6 i H = 9 (np. na rysunku) oraz sposób obliczenia sumy, np. 2 · (6 + 8 + 10) + 3 · 9.' },
        { points: 1, description: 'Pitagoras dla drugiej przyprostokątnej, np. a² + 8² = 10². LUB zapisanie 6 cm bez obliczeń. LUB sposób obliczenia wysokości z pola: 54 = a · H.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: błędne jednostki to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Druga przyprostokątna: $a^2 = 10^2 - 8^2 = 36$, więc $a = 6$ cm.',
          'Najmniejsza ściana boczna leży przy boku $6$ cm: $6 \\cdot H = 54$, więc $H = 9$ cm.',
          'Krawędzie: dwie podstawy po $6 + 8 + 10 = 24$ cm i trzy krawędzie boczne po $9$ cm. Razem $2 \\cdot 24 + 3 \\cdot 9 = 48 + 27 = 75$ cm.',
        ] },
      ],
      finalAnswer: '75 cm',
      explanation: [],
    },
  ],
};

export default sheet;
