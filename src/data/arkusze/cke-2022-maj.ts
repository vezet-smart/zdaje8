// Egzamin ósmoklasisty z matematyki, 25 maja 2022 (CKE, termin główny, wersja X).
// 19 zadań, 25 punktów, 100 minut. Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, SOFT, GREEN, txt, seg, poly, rightAngle, angleArc, numberLine } from '../rysunki.js';

// Zad. 1: diagram kołowy.
const PIE_1 = (() => {
  const cx = 175, cy = 112, r = 66;
  const slices: [string, number, string][] = [['żadne z wymienionych', 5, '#b9d3e8'], ['filmy biograficzne', 10, '#b5b0a8'], ['filmy przyrodnicze', 15, '#e86aa8'], ['filmy komediowe', 30, '#f2b33d'], ['filmy fantasy', 40, '#6fa64f']];
  let a = -90, g = '';
  for (const [, pct, fill] of slices) {
    const a2 = a + pct * 3.6, P = (d: number, rr = r) => [cx + rr * Math.cos((d * Math.PI) / 180), cy + rr * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(1));
    const [x1, y1] = P(a), [x2, y2] = P(a2);
    g += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2},${y2} Z" fill="${fill}" stroke="#fff" stroke-width="1.5"/>`;
    a = a2;
  }
  const labels: [number, number, string, string, string][] = [
    [175, 14, 'middle', '5%', 'żadne z wymienionych'], [262, 40, 'start', '10%', 'filmy biograficzne'], [262, 110, 'start', '15%', 'filmy przyrodnicze'],
    [240, 196, 'start', '30%', 'filmy komediowe'], [88, 80, 'end', '40%', 'filmy fantasy'],
  ];
  for (const [x, y, an, p, l] of labels) g += txt(x, y, p, `text-anchor="${an}" font-size="12" font-weight="700"`) + txt(x, y + 13, l, `text-anchor="${an}" font-size="11"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 370 226" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 9: oś liczbowa, odcinek PS podzielony na 8 części.
const AXIS_9 = numberLine({ from: 0, to: 8, unit: 36, allTicks: true, points: [[0, 'P'], [5, 'R'], [8, 'S']], ticks: [[0, '−3'], [5, '7'], [8, '?']] });

// Zad. 13: trójkąt ABC z punktem D na boku BC.
const TRI_13 = (() => {
  const A: [number, number] = [30, 200], B: [number, number] = [170, 200], C: [number, number] = [65, 14], D: [number, number] = [96, 80];
  let g = poly([A, B, C], '#fff') + seg(A, D) + angleArc(C, A, B, 24, '35°', 36) + angleArc(D, A, C, 18, '130°', 32);
  g += txt(16, 214, 'A', 'font-style="italic"') + txt(174, 214, 'B', 'font-style="italic"') + txt(60, 10, 'C', 'font-style="italic"') + txt(102, 80, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 200 226" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 15: trapez KLMN z trzech trójkątów prostokątnych 3 × 4.
const TRAP_15 = (() => {
  const k = 22, o = 30, P = (x: number, y: number): [number, number] => [o + x * k, o + (4 - y) * k];
  const K = P(0, 0), L = P(3, 0), M = P(6, 4), N = P(0, 4), Q = P(3, 4);
  let g = poly([K, L, M, N], SOFT) + seg(K, Q) + seg(L, Q);
  g += rightAngle(N, K, Q, 9) + rightAngle(L, K, Q, 9) + rightAngle(Q, L, M, 9);
  g += txt(K[0] - 14, K[1] + 14, 'K', 'font-style="italic"') + txt(L[0] + 2, L[1] + 16, 'L', 'font-style="italic"') + txt(M[0] + 4, M[1] - 4, 'M', 'font-style="italic"') + txt(N[0] - 14, N[1] - 4, 'N', 'font-style="italic"');
  g += txt((N[0] + Q[0]) / 2, N[1] - 6, '3 cm', 'text-anchor="middle" font-size="12"') + txt(K[0] - 6, (K[1] + N[1]) / 2 + 4, '4 cm', 'text-anchor="end" font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 0 210 150" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 18: romb ABCD z przekątną AC.
const RHOMB_18 = (() => {
  const A: [number, number] = [20, 100], B: [number, number] = [120, 100], C: [number, number] = [200, 20], D: [number, number] = [100, 20];
  const g = poly([A, B, C, D], '#fff') + seg(A, C) + txt(110, 56, '24 cm', 'text-anchor="middle" font-size="12" transform="rotate(-24 110 56)"') + txt(8, 114, 'A', 'font-style="italic"') + txt(122, 116, 'B', 'font-style="italic"') + txt(204, 18, 'C', 'font-style="italic"') + txt(92, 14, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 124" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: siatka graniastosłupa prawidłowego czworokątnego.
const NET_19 = (() => {
  const a = 32, H = 50, o = 20, top = 20; // a = 16 cm, H = 25 cm (2 px = 1 cm)
  const R = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${GREEN}" stroke="${INK}" stroke-width="1.3"/>`;
  let g = R(o, top, a, a);
  for (let i = 0; i < 4; i++) g += R(o + i * a, top + a, a, H);
  g += R(o + 3 * a, top + a + H, a, a);
  g += seg([o, top + a + H + 10], [o + 3 * a, top + a + H + 10], 'stroke-width="1"') + txt(o + 1.5 * a, top + a + H + 24, '48 cm', 'text-anchor="middle" font-size="12"');
  g += seg([o + 4 * a + 10, top + a], [o + 4 * a + 10, top + 2 * a + H], 'stroke-width="1"') + txt(o + 4 * a + 16, top + a + (a + H) / 2 + 4, '41 cm', 'font-size="12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 180" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2022-maj',
  name: 'Egzamin ósmoklasisty, maj 2022',
  date: '2022-05-25',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2022-maj-01', skill: 'Diagram kołowy i procent z liczby', number: 1, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: [
        'Wśród uczniów klas ósmych przeprowadzono ankietę. Jedno z pytań tej ankiety brzmiało: Jakie filmy oglądasz najchętniej? Zaznacz tylko jedną odpowiedź. Do wyboru były: biograficzne, fantasy, komediowe, przyrodnicze, żadne z wymienionych.',
        'Każdy z uczniów wypełniających ankietę zaznaczył tylko jedną odpowiedź. Czworo spośród ankietowanych zaznaczyło odpowiedź żadne z wymienionych. Procentowy rozkład udzielonych odpowiedzi uczniów przedstawiono na poniższym diagramie.',
      ],
      figure: { src: PIE_1, alt: 'Diagram kołowy: żadne z wymienionych 5%, filmy biograficzne 10%, filmy przyrodnicze 15%, filmy komediowe 30%, filmy fantasy 40%.', width: 380 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'W ankiecie wzięło udział $80$ uczniów.', answer: 'P' },
        { text: 'Filmy fantasy wybrało o $20$ uczniów więcej niż uczniów, którzy wybrali filmy przyrodnicze.', answer: 'P' },
      ],
      explanation: [
        '$4$ uczniów to $5\\%$, więc $1\\%$ to $0{,}8$ ucznia, a $100\\%$ to $80$ uczniów.',
        'Fantasy: $40\\%$ z $80$ to $32$. Przyrodnicze: $15\\%$ z $80$ to $12$. Różnica: $20$.',
      ],
    },
    {
      id: 'cke-2022-maj-02', skill: 'Kolejność działań z potęgami i ułamkami', number: 2, points: 1, kind: 'choice', dzialy: ['liczby', 'potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $\\frac{4^2}{5} - 3^2$ jest równa',
      options: [{ label: 'A', text: '$-\\frac{29}{5}$' }, { label: 'B', text: '$-\\frac{22}{5}$' }, { label: 'C', text: '$\\frac{7}{5}$' }, { label: 'D', text: '$\\frac{61}{5}$' }],
      answer: 'A',
      explanation: [
        '$\\frac{4^2}{5} = \\frac{16}{5}$, a $3^2 = 9 = \\frac{45}{5}$.',
        '$\\frac{16}{5} - \\frac{45}{5} = -\\frac{29}{5}$.',
      ],
    },
    {
      id: 'cke-2022-maj-03', skill: 'Cyfry i wartość liczby', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Spośród wszystkich liczb trzycyfrowych o sumie cyfr równej $6$ wybrano liczbę największą i liczbę najmniejszą.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Suma wybranych liczb jest równa',
      options: [{ label: 'A', text: '$714$' }, { label: 'B', text: '$705$' }, { label: 'C', text: '$606$' }, { label: 'D', text: '$327$' }],
      answer: 'B',
      explanation: [
        'Największa: jak największa cyfra setek, czyli $600$.',
        'Najmniejsza: cyfra setek $1$ (nie może być $0$), potem jak najmniejsza cyfra dziesiątek: $105$.',
        '$600 + 105 = 705$.',
      ],
    },
    {
      id: 'cke-2022-maj-04', skill: 'Cecha podzielności przez 3', number: 4, points: 1, kind: 'pair', dzialy: ['liczby'], tagi: ['uzasadnienie'],
      intro: ['Liczba $k$ jest sumą liczb $323$ i $160$.'],
      instruction: 'Czy liczba $k$ jest podzielna przez $3$? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'A' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'cyfrą jedności liczby $k$ jest $3$.' }, { label: '2', text: 'żadna z liczb $323$ i $160$ nie dzieli się przez $3$.' }, { label: '3', text: 'suma cyfr $3$, $4$ i $8$ jest liczbą podzielną przez $3$.' }], answer: '3' },
      ],
      explanation: [
        '$k = 323 + 160 = 483$.',
        'Suma cyfr: $4 + 8 + 3 = 15$, dzieli się przez $3$, więc $483$ też.',
      ],
    },
    {
      id: 'cke-2022-maj-05', skill: 'Działania na potęgach dziesiątki', number: 5, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są trzy liczby: $$x = \\frac{10^{30} \\cdot 10^{70}}{10} \\qquad y = (10^3)^{15} \\cdot 10^{60} \\qquad z = 10^{50} \\cdot \\frac{10^{80}}{10^{20}}$$'],
      instruction: 'Która z tych liczb jest mniejsza od liczby $10^{100}$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko $x$.' }, { label: 'B', text: 'Tylko $y$.' }, { label: 'C', text: 'Tylko $z$.' }, { label: 'D', text: 'Każda z liczb $x$, $y$, $z$.' }],
      answer: 'A',
      explanation: [
        '$x = 10^{100} : 10^1 = 10^{99}$, mniej niż $10^{100}$.',
        '$y = 10^{45} \\cdot 10^{60} = 10^{105}$. $z = 10^{50} \\cdot 10^{60} = 10^{110}$. Obie są większe.',
      ],
    },
    {
      id: 'cke-2022-maj-06', skill: 'Proporcjonalność prosta', number: 6, points: 1, kind: 'pair', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Na uszycie $90$ jednakowych bluzek w rozmiarze $S$ potrzeba tyle samo materiału, ile na uszycie $60$ jednakowych bluzek w rozmiarze $L$.', 'Przyjmij, że na uszycie większej lub mniejszej liczby bluzek potrzeba proporcjonalnie więcej lub mniej materiału.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Na uszycie $240$ bluzek w rozmiarze $S$ potrzeba tyle samo materiału, ile potrzeba na uszycie ___ bluzek w rozmiarze $L$.', options: [{ label: 'A', text: '$160$' }, { label: 'B', text: '$150$' }], answer: 'A' },
        { text: 'Na uszycie dwóch bluzek w rozmiarze $L$ potrzeba tyle samo materiału, ile potrzeba na uszycie ___ bluzek w rozmiarze $S$.', options: [{ label: 'C', text: 'trzech' }, { label: 'D', text: 'pięciu' }], answer: 'C' },
      ],
      explanation: [
        '$90$ bluzek $S$ to tyle co $60$ bluzek $L$. Po skróceniu przez $30$: $3$ bluzki $S$ to tyle co $2$ bluzki $L$.',
        '$240$ bluzek $S$ to $80$ razy po $3$, czyli $80 \\cdot 2 = 160$ bluzek $L$.',
      ],
    },
    {
      id: 'cke-2022-maj-07', skill: 'Wartość wyrażenia z potęgą', number: 7, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania', 'potegi-pierwiastki'],
      intro: ['Dane jest wyrażenie $\\frac{n^4 - 3}{6}$ oraz liczby: $-3$, $-1$, $0$, $1$, $3$.'],
      instruction: 'Dla której z danych liczb wartość podanego wyrażenia jest najmniejsza? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$-3$' }, { label: 'B', text: '$-1$' }, { label: 'C', text: '$0$' }, { label: 'D', text: '$1$' }, { label: 'E', text: '$3$' }],
      answer: 'C',
      explanation: [
        'Czwarta potęga nigdy nie jest ujemna: $n^4 \\geq 0$. Najmniejsza jest dla $n = 0$.',
        'Dla $n = 0$: $\\frac{0 - 3}{6} = -\\frac{1}{2}$. Dla $\\pm 1$: $\\frac{1 - 3}{6} = -\\frac{1}{3}$, a dla $\\pm 3$: $13$.',
      ],
    },
    {
      id: 'cke-2022-maj-08', skill: 'Szacowanie pierwiastków', number: 8, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczba $\\sqrt{60}$ jest',
      options: [{ label: 'A', text: 'większa od $3$ i mniejsza od $4$.' }, { label: 'B', text: 'większa od $4$ i mniejsza od $5$.' }, { label: 'C', text: 'większa od $7$ i mniejsza od $8$.' }, { label: 'D', text: 'większa od $8$ i mniejsza od $9$.' }],
      answer: 'C',
      explanation: [
        '$7^2 = 49$ i $8^2 = 64$.',
        '$49 < 60 < 64$, więc $7 < \\sqrt{60} < 8$.',
      ],
    },
    {
      id: 'cke-2022-maj-09', skill: 'Oś liczbowa', number: 9, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Na osi liczbowej zaznaczono punkty $P$, $R$ i $S$ oraz podano współrzędne punktów $P$ i $R$. Odcinek $PS$ jest podzielony na $8$ równych części (zobacz rysunek poniżej).'],
      figure: { src: AXIS_9, alt: 'Oś liczbowa z 9 kreskami. P = −3 na pierwszej kresce, R = 7 na szóstej, S na ostatniej, dziewiątej kresce.', width: 360 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Współrzędna punktu $S$ jest równa',
      options: [{ label: 'A', text: '$10$' }, { label: 'B', text: '$11$' }, { label: 'C', text: '$13$' }, { label: 'D', text: '$15$' }],
      answer: 'C',
      explanation: [
        'Od $P = -3$ do $R = 7$ jest $10$ jednostek i $5$ części, więc jedna część to $2$.',
        '$S$ leży $3$ części za $R$: $7 + 3 \\cdot 2 = 13$.',
      ],
    },
    {
      id: 'cke-2022-maj-10', skill: 'Ile razy więcej i o ile więcej', number: 10, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Plik z prezentacją multimedialną Igora ma rozmiar $13$ MB (megabajtów). Plik z prezentacją multimedialną Lidki ma $2{,}5$ razy większy rozmiar (wyrażony w MB) niż plik z prezentacją Igora.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Plik z prezentacją Lidki ma większy rozmiar niż plik z prezentacją Igora o',
      options: [{ label: 'A', text: '$12$ MB' }, { label: 'B', text: '$19{,}5$ MB' }, { label: 'C', text: '$25$ MB' }, { label: 'D', text: '$32{,}5$ MB' }],
      answer: 'B',
      explanation: [
        'Plik Lidki: $2{,}5 \\cdot 13 = 32{,}5$ MB.',
        'Różnica: $32{,}5 - 13 = 19{,}5$ MB.',
        'Pułapka: $32{,}5$ MB to rozmiar pliku Lidki, a pytanie dotyczy tego, o ile jest większy.',
      ],
    },
    {
      id: 'cke-2022-maj-11', skill: 'Układanie równania z treści zadania', number: 11, points: 1, kind: 'choice', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Ogrodnik kupił ziemię ogrodową, którą zaplanował zużyć w maju, czerwcu i lipcu. W maju zużył $\\frac{1}{3}$ masy kupionej ziemi. W czerwcu zużył połowę masy ziemi, która została. Na lipiec pozostało mu jeszcze $60$ kg ziemi.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Jeżeli przez $x$ oznaczymy masę zakupionej ziemi, to sytuację przedstawioną w zadaniu opisuje równanie',
      options: [
        { label: 'A', text: '$\\left(x - \\frac{1}{3}x\\right) + \\frac{1}{2}x = 60$' },
        { label: 'B', text: '$\\left(x - \\frac{1}{3}x\\right) + \\frac{1}{2}\\left(x - \\frac{1}{3}x\\right) = 60$' },
        { label: 'C', text: '$\\left(x - \\frac{1}{3}x\\right) - \\frac{1}{2}x = 60$' },
        { label: 'D', text: '$\\left(x - \\frac{1}{3}x\\right) - \\frac{1}{2}\\left(x - \\frac{1}{3}x\\right) = 60$' },
      ],
      answer: 'D',
      explanation: [
        'Po maju zostało $x - \\frac{1}{3}x$.',
        'W czerwcu zużył połowę tego, co zostało: $\\frac{1}{2}\\left(x - \\frac{1}{3}x\\right)$. Odejmujemy to.',
        'Zostaje $60$ kg: $\\left(x - \\frac{1}{3}x\\right) - \\frac{1}{2}\\left(x - \\frac{1}{3}x\\right) = 60$.',
      ],
    },
    {
      id: 'cke-2022-maj-12', skill: 'Cena jednostkowa', number: 12, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Trzy koleżanki kupiły bilety autobusowe w tym samym automacie. Martyna kupiła $6$ biletów $75$-minutowych i zapłaciła za te bilety $24$ zł. Weronika kupiła $4$ bilety $20$-minutowe i zapłaciła za nie $12$ zł. Ania kupiła $2$ bilety $75$-minutowe i $2$ bilety $20$-minutowe.'],
      instruction: 'Ile Ania zapłaciła za bilety? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$7$ zł' }, { label: 'B', text: '$14$ zł' }, { label: 'C', text: '$19$ zł' }, { label: 'D', text: '$20$ zł' }],
      answer: 'B',
      explanation: [
        'Bilet $75$-minutowy: $24 : 6 = 4$ zł. Bilet $20$-minutowy: $12 : 4 = 3$ zł.',
        'Ania: $2 \\cdot 4 + 2 \\cdot 3 = 14$ zł.',
      ],
    },
    {
      id: 'cke-2022-maj-13', skill: 'Kąty w trójkącie równoramiennym', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Dany jest trójkąt $ABC$, w którym kąt $BCA$ ma miarę $35°$. Punkt $D$ leży na boku $BC$ tego trójkąta. Odcinek $AD$ ma taką samą długość jak odcinek $BD$. Kąt $ADC$ ma miarę $130°$ (zobacz rysunek poniżej).'],
      figure: { src: TRI_13, alt: 'Trójkąt ABC, punkt D na boku BC, odcinek AD. Kąt przy C ma 35°, kąt ADC ma 130°.', width: 200 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Kąt $CAB$ ma miarę',
      options: [{ label: 'A', text: '$95°$' }, { label: 'B', text: '$75°$' }, { label: 'C', text: '$90°$' }, { label: 'D', text: '$80°$' }],
      answer: 'D',
      explanation: [
        'W trójkącie $ADC$: $|\\angle CAD| = 180° - 130° - 35° = 15°$.',
        'Kąt $ADB$ jest przyległy do $ADC$: $180° - 130° = 50°$. Trójkąt $ABD$ jest równoramienny ($|AD| = |BD|$), więc $|\\angle DAB| = \\frac{180° - 50°}{2} = 65°$.',
        '$|\\angle CAB| = 15° + 65° = 80°$.',
      ],
    },
    {
      id: 'cke-2022-maj-14', skill: 'Prawdopodobieństwo i równanie', number: 14, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe'],
      intro: ['W pudełku było wyłącznie $6$ kulek zielonych i $8$ kulek niebieskich. Po dołożeniu do tego pudełka pewnej liczby kulek zielonych prawdopodobieństwo wylosowania kulki niebieskiej jest równe $\\frac{1}{4}$.'],
      instruction: 'Ile kulek zielonych dołożono do pudełka? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$10$' }, { label: 'B', text: '$16$' }, { label: 'C', text: '$18$' }, { label: 'D', text: '$24$' }],
      answer: 'C',
      explanation: [
        'Niebieskich zostaje $8$ i mają stanowić $\\frac{1}{4}$ wszystkich. Wszystkich musi być $32$.',
        'Było $14$ kulek, więc dołożono $32 - 14 = 18$ zielonych.',
      ],
    },
    {
      id: 'cke-2022-maj-15', skill: 'Pole i obwód trapezu', number: 15, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono trapez $KLMN$ zbudowany z trzech jednakowych trójkątów prostokątnych o przyprostokątnych długości $3$ cm i $4$ cm.'],
      figure: { src: TRAP_15, alt: 'Trapez KLMN złożony z trzech jednakowych trójkątów prostokątnych o przyprostokątnych 3 cm i 4 cm. NK = 4 cm, górna krawędź pierwszego trójkąta 3 cm.', width: 220 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole trapezu $KLMN$ jest równe $18$ cm$^2$.', answer: 'P' },
        { text: 'Obwód trapezu $KLMN$ jest równy $18$ cm.', answer: 'P' },
      ],
      explanation: [
        'Każdy trójkąt ma pole $\\frac{3 \\cdot 4}{2} = 6$ cm$^2$, trzy razem: $18$ cm$^2$.',
        'Przeciwprostokątna: $\\sqrt{3^2 + 4^2} = 5$ cm. Obwód: $|KL| = 3$, $|LM| = 5$, $|MN| = 3 + 3 = 6$, $|NK| = 4$. Razem $18$ cm.',
      ],
    },
    {
      id: 'cke-2022-maj-16', skill: 'Procent z całości i równanie', number: 16, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Do wykonania naszyjnika Hania przygotowała $4$ korale srebrne, $8$ korali czerwonych i kilka korali zielonych. Następnie ze wszystkich przygotowanych korali zrobiła naszyjnik. Zielone korale stanowią $20\\%$ wszystkich korali w zrobionym naszyjniku.'],
      instruction: 'Oblicz, ile zielonych korali jest w naszyjniku. Zapisz obliczenia.',
      hint: 'Jeśli zielone to $20\\%$, to srebrne i czerwone razem to $80\\%$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawne równanie albo wyrażenia arytmetyczne, prawidłowe obliczenia i wynik 3. LUB sprawdzenie, że 3 zielone korale to 20% wszystkich, z podaniem wyniku. Uwaga: rysunek z 15 koralami i zapis, że 3 to 20%, bez błędów: 2 punkty.' },
        { points: 1, description: 'Poprawne równanie na liczbę zielonych, np. x = 0,2 · (12 + x), albo na liczbę wszystkich, np. 4 + 8 + (1/5)y = y. LUB ustalenie, że 12 korali to 80% (4/5) wszystkich, i poprawne wyrażenia prowadzące do wyniku. LUB sprawdzenie warunków dla co najmniej dwóch liczb innych niż 3.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Przez 80%', steps: [
          'Srebrne i czerwone: $4 + 8 = 12$ korali. To $80\\%$ wszystkich.',
          '$10\\%$ to $12 : 8 = 1{,}5$, więc $20\\%$ to $3$ korale.',
          'Sprawdzenie: $3$ z $15$ to $20\\%$.',
        ] },
        { label: 'Równanie', steps: [
          '$x = 0{,}2 \\cdot (12 + x)$, czyli $x = 2{,}4 + 0{,}2x$, $0{,}8x = 2{,}4$, $x = 3$.',
        ] },
      ],
      finalAnswer: '3 zielone korale',
      explanation: [],
    },
    {
      id: 'cke-2022-maj-17', skill: 'Prędkość, droga i czas', number: 17, points: 2, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Kierowca przejechał ze stałą prędkością trasę o długości $22{,}5$ km od godziny $7{:}50$ do godziny $8{:}05$.'],
      instruction: 'Oblicz prędkość, z jaką kierowca przejechał tę trasę. Wynik wyraź w $\\frac{\\text{km}}{\\text{h}}$. Zapisz obliczenia.',
      hint: 'Policz najpierw, ile trwała jazda, i zapisz to jako część godziny.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia prędkości, prawidłowe obliczenia i wynik 90 km/h.' },
        { points: 1, description: 'Czas przejazdu 15 min zapisany jako część godziny (¼ h). LUB poprawny związek prędkości z drogą i czasem, np. v = 22,5 km : 15 min. LUB poprawna proporcja, np. s / 22,5 km = 60 min / 15 min.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: błąd w zamianie jednostek albo w ustaleniu czasu to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Przez godzinę', steps: [
          'Od $7{:}50$ do $8{:}05$ mija $15$ min $= \\frac{1}{4}$ h.',
          'W godzinę kierowca przejechałby $4 \\cdot 22{,}5 = 90$ km, więc $v = 90$ km/h.',
        ] },
      ],
      finalAnswer: '90 km/h',
      explanation: [],
    },
    {
      id: 'cke-2022-maj-18', skill: 'Romb i twierdzenie Pitagorasa', number: 18, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Dany jest romb $ABCD$. Obwód tego rombu jest równy $52$ cm, a przekątna $AC$ ma długość $24$ cm (zobacz rysunek poniżej).'],
      figure: { src: RHOMB_18, alt: 'Romb ABCD z przekątną AC długości 24 cm.', width: 240 },
      instruction: 'Oblicz długość przekątnej $BD$ rombu $ABCD$. Zapisz obliczenia.',
      hint: 'Przekątne rombu przecinają się pod kątem prostym i dzielą się na połowy. Bok rombu i połówki przekątnych tworzą trójkąt prostokątny.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik 10 cm.' },
        { points: 2, description: 'Poprawny Pitagoras na połowę BD z bokiem 13 i połową AC 12, np. |EB|² + 12² = 13². LUB ustalenie (np. na rysunku) połowy AC (12 cm), boku (13 cm) i połowy BD (5 cm).' },
        { points: 1, description: 'Bok rombu 13 cm (obliczony albo zapisany) i zapis Pitagorasa na połowę BD. LUB połowa AC (12 cm) i zapis Pitagorasa na połowę BD. LUB połowa AC (12 cm) i bok rombu (13 cm).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: pomiar linijką z poprawną proporcją dający BD ≈ 10 cm: 2 punkty. Wierne odwzorowanie rysunku w skali 1:1 i pomiar: zgodnie z zasadami CKE.' },
      ],
      solutions: [
        { label: 'Pitagoras', steps: [
          'Bok rombu: $52 : 4 = 13$ cm. Połowa $AC$: $12$ cm.',
          'Przekątne są prostopadłe i dzielą się na połowy, więc w trójkącie prostokątnym: $\\left(\\frac{|BD|}{2}\\right)^2 = 13^2 - 12^2 = 169 - 144 = 25$.',
          'Połowa $BD$ to $5$ cm, cała $BD = 10$ cm.',
        ] },
      ],
      finalAnswer: '10 cm',
      explanation: [],
    },
    {
      id: 'cke-2022-maj-19', skill: 'Siatka i objętość graniastosłupa', number: 19, points: 3, kind: 'open', dzialy: ['bryly'],
      intro: ['Na rysunku przedstawiono siatkę graniastosłupa prawidłowego czworokątnego oraz zapisano niektóre wymiary tej siatki.'],
      figure: { src: NET_19, alt: 'Siatka graniastosłupa: cztery prostokąty ścian bocznych w rzędzie, kwadrat podstawy nad pierwszym i kwadrat pod czwartym. Szerokość trzech ścian bocznych: 48 cm. Wysokość od górnej krawędzi ścian bocznych do dolnej krawędzi dolnego kwadratu: 41 cm.', width: 220 },
      instruction: 'Oblicz objętość tego graniastosłupa. Zapisz obliczenia.',
      hint: 'Odcinek $48$ cm to trzy krawędzie podstawy. Odcinek $41$ cm to wysokość graniastosłupa plus jedna krawędź podstawy.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób, prawidłowe obliczenia i wynik z jednostką: 6400 cm³.' },
        { points: 2, description: 'Sposób obliczenia krawędzi podstawy (a = 48 : 3) i wysokości (H = 41 − a) oraz wzór V = a² · H. LUB a = 16 cm i H = 25 cm (np. na siatce) i podstawienie do wzoru, np. V = 16² · 25.' },
        { points: 1, description: 'Sposób obliczenia krawędzi podstawy (48 : 3) albo zapisanie a = 16 cm. LUB sposób obliczenia wysokości (H = 41 − a) albo zapisanie H = 25 cm.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: brak lub zła jednostka objętości w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Wymiary z siatki', steps: [
          'Trzy ściany boczne obok siebie mają szerokość $48$ cm, więc krawędź podstawy $a = 48 : 3 = 16$ cm.',
          'Odcinek $41$ cm to ściana boczna i kwadrat podstawy: $H = 41 - 16 = 25$ cm.',
          '$V = 16^2 \\cdot 25 = 256 \\cdot 25 = 6400$ cm$^3$.',
        ] },
      ],
      finalAnswer: '6400 cm³',
      explanation: [],
    },
  ],
};

export default sheet;
