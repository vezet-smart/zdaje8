// Test diagnostyczny ósmoklasisty z matematyki, marzec 2021 (CKE, OMAP-100-2103).
// 19 zadań, 25 punktów, 100 minut. Na arkuszu jest tylko miesiąc („marzec 2021 r.”), dzień przyjęty umownie.
// Treść z arkusza CKE, kryteria z „Zasad oceniania rozwiązań zadań” CKE.
// Rysunki narysowane na nowo. Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';
import { INK, GREEN, SOFT, txt, seg, poly, rightAngle } from '../rysunki.js';

type P = [number, number];

// Zad. 1: diagram kołowy z artykułu w gazetce.
const KOLO_1 = (() => {
  const cx = 110, cy = 110, r = 85;
  const parts: [string, number, string][] = [['w liceum ogólnokształcącym', 56, '#e9e4dc'], ['w technikum', 24, '#a9a49b'], ['w branżowej szkole I stopnia', 16, '#4a4743'], ['jeszcze nie wiem', 4, '#ffffff']];
  const lab = ['56%', '24%', '16%', ''];
  let a = -90, g = '';
  parts.forEach(([, pct, fill], i) => {
    const a2 = a + pct * 3.6;
    const Pt = (t: number, rr = r): P => [cx + rr * Math.cos((t * Math.PI) / 180), cy + rr * Math.sin((t * Math.PI) / 180)];
    const [x1, y1] = Pt(a), [x2, y2] = Pt(a2);
    g += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${pct > 50 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" stroke="${INK}" stroke-width="1.2"/>`;
    if (lab[i]) { const [lx, ly] = Pt((a + a2) / 2, r + 18); g += txt(lx, ly + 4, lab[i], 'font-size="12" text-anchor="middle"'); }
    a = a2;
  });
  parts.forEach(([n, , fill], i) => { g += `<rect x="230" y="${60 + i * 26}" width="12" height="12" fill="${fill}" stroke="${INK}"/>` + txt(248, 71 + i * 26, n, 'font-size="12"'); });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 0 444 225" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 11: dwa równoległoboki i trójkąt w zeszycie w linie (odstęp linii = 1 jednostka wysokości).
const LINIE_11 = (() => {
  const L = 50, y0 = 120, y1 = 70, y2 = 20, b = 70; // podstawa 70 px
  let g = '';
  for (const y of [y0, y1, y2]) g += `<line x1="10" y1="${y}" x2="460" y2="${y}" stroke="${INK}" stroke-width="1"/>`;
  g += poly([[L, y0], [L + b, y0], [L + b + 25, y1], [L + 25, y1]], SOFT) + txt(L + 48, y0 - 18, 'P', 'font-style="italic" font-size="14"');
  const R0 = 175;
  g += poly([[R0, y0], [R0 + b, y0], [R0 + b + 50, y2], [R0 + 50, y2]], SOFT) + txt(R0 + 58, y1 + 4, 'R', 'font-style="italic" font-size="14"');
  const S0 = 335;
  g += poly([[S0, y0], [S0 + b, y0], [S0 + 65, y2]], SOFT) + txt(S0 + 48, y1 + 22, 'S', 'font-style="italic" font-size="14"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 135" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 13: prostokąt ABCD podzielony odcinkiem EF.
const PROST_13 = (() => {
  const k = 13, w = 11 * k, h = 7 * k, x0 = 30, y0 = 16;
  const A: P = [x0, y0 + h], B: P = [x0 + w, y0 + h], C: P = [x0 + w, y0], D: P = [x0, y0], E: P = [x0, y0 + 2 * k], F: P = [x0 + w, y0 + 2 * k];
  let g = poly([A, B, C, D], '#fff') + poly([E, F, C, D], GREEN) + seg(E, F);
  g += txt(16, A[1] + 14, 'A', 'font-style="italic"') + txt(B[0] + 4, B[1] + 14, 'B', 'font-style="italic"') + txt(C[0] + 4, C[1] + 2, 'C', 'font-style="italic"') + txt(14, D[1] + 2, 'D', 'font-style="italic"') + txt(14, E[1] + 6, 'E', 'font-style="italic"') + txt(F[0] + 4, F[1] + 6, 'F', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x0 + w + 26} ${y0 + h + 22}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 17: plan dwóch dróg do szkoły (800 m i 600 m pod kątem prostym, skrót po przekątnej).
const DROGI_17 = (() => {
  const k = 0.22, D: P = [100, 30], R: P = [70 + 800 * k, 30], S: P = [70 + 800 * k, 30 + 600 * k];
  let g = seg(D, R, 'stroke-width="2.6"') + seg(R, S, 'stroke-width="2.6"') + seg(D, S, 'stroke-width="2.4" stroke-dasharray="9 6"');
  g += rightAngle(R, D, S, 10);
  g += `<rect x="${D[0] - 22}" y="${D[1] - 8}" width="18" height="12" fill="#fff" stroke="${INK}"/><polygon points="${D[0] - 24},${D[1] - 8} ${D[0] - 13},${D[1] - 16} ${D[0] - 2},${D[1] - 8}" fill="#fff" stroke="${INK}"/>`;
  g += `<rect x="${S[0] - 6}" y="${S[1]}" width="12" height="18" fill="#fff" stroke="${INK}"/><polygon points="${S[0] + 6},${S[1]} ${S[0] + 14},${S[1] + 9} ${S[0] + 6},${S[1] + 18}" fill="#fff" stroke="${INK}"/>`;
  g += txt(D[0] - 30, D[1] + 2, 'dom Uli', 'font-size="12" text-anchor="end"') + txt(S[0] - 14, S[1] + 36, 'szkoła', 'font-size="12"');
  g += txt((D[0] + R[0]) / 2, D[1] - 8, '800 m', 'font-size="12" text-anchor="middle"') + txt(R[0] + 8, (R[1] + S[1]) / 2 + 4, '600 m', 'font-size="12"');
  g += seg([20, 210], [56, 210], 'stroke-width="2.6"') + txt(64, 214, 'droga A', 'font-size="12" font-style="italic"');
  g += seg([140, 210], [176, 210], 'stroke-width="2.4" stroke-dasharray="9 6"') + txt(184, 214, 'droga B', 'font-size="12" font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 225" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

// Zad. 19: kwadrat ABCD (bok 20) z kwadratami K1 (bok 7) i K2 (bok 13) oraz figurą F.
const KWADRATY_19 = (() => {
  const k = 8, x0 = 24, y0 = 16, s = 20 * k;
  const X = (v: number) => x0 + v * k, Y = (v: number) => y0 + (20 - v) * k;
  let g = `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="${GREEN}" stroke="${INK}" stroke-width="1.8"/>`;
  g += `<rect x="${X(7)}" y="${Y(13)}" width="${13 * k}" height="${13 * k}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
  g += `<rect x="${X(13)}" y="${Y(20)}" width="${7 * k}" height="${7 * k}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
  g += txt(X(16.5), Y(16.2), 'K₁', 'font-style="italic" font-size="14" text-anchor="middle"') + txt(X(13.5), Y(6), 'K₂', 'font-style="italic" font-size="14" text-anchor="middle"') + txt(X(3.5), Y(11), 'F', 'font-style="italic" font-size="15"');
  g += txt(x0 - 14, y0 + s + 14, 'A', 'font-style="italic"') + txt(x0 + s + 4, y0 + s + 14, 'B', 'font-style="italic"') + txt(x0 + s + 4, y0 + 2, 'C', 'font-style="italic"') + txt(x0 - 14, y0 + 2, 'D', 'font-style="italic"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x0 + s + 24} ${y0 + s + 22}" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const sheet: Sheet = {
  id: 'cke-2021-marzec',
  name: 'Test diagnostyczny, marzec 2021',
  date: '2021-03-15',
  source: 'Arkusz CKE',
  durationMin: 100,
  maxPoints: 25,
  tasks: [
    {
      id: 'cke-2021-marzec-01', skill: 'Diagram kołowy: co wynika z danych', number: 1, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo', 'procenty-proporcje'], tagi: ['wykres', 'tekstowe'],
      intro: [
        'W szkole Adama w gazetce szkolnej ukazał się artykuł, dotyczący wyboru przez ósmoklasistów szkoły ponadpodstawowej.',
        '„I co dalej, ósmoklasisto? W naszej szkole w marcu przeprowadzono ankietę dla uczniów klas ósmych. Ankieta dotyczyła wyboru szkoły ponadpodstawowej. Uczniowie wskazywali jedną z czterech proponowanych odpowiedzi. Sześciu spośród uczniów, którzy oddali ankietę, nie zdecydowało się jeszcze na typ szkoły ponadpodstawowej. Na diagramie przedstawiono wyniki tej ankiety.”',
        'Poniżej zapisano trzy prawdziwe informacje.',
        'I. Ankietę oddało łącznie $150$ uczniów.',
        'II. W ankiecie wzięli udział wszyscy uczniowie klas ósmych.',
        'III. Łącznie mniej niż połowa uczniów biorących udział w ankiecie zamierza kontynuować naukę w technikum lub w branżowej szkole.',
      ],
      figure: { src: KOLO_1, alt: 'Diagram kołowy „W jakiej szkole zamierzasz kontynuować naukę po ukończeniu szkoły podstawowej?”: liceum ogólnokształcące 56%, technikum 24%, branżowa szkoła I stopnia 16%, jeszcze nie wiem (bez podanego procentu).', width: 420 },
      instruction: 'Które z informacji – I, II, III – wynikają z analizy danych zamieszczonych w treści artykułu? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: 'Tylko I i II.' }, { label: 'B', text: 'Tylko I i III.' }, { label: 'C', text: 'Tylko II i III.' }, { label: 'D', text: 'Wszystkie – I, II i III.' }],
      answer: 'B',
      explanation: [
        '„Jeszcze nie wiem”: $100\\% - 56\\% - 24\\% - 16\\% = 4\\%$, a to $6$ uczniów. Wszystkich: $6 : 0{,}04 = 150$ (I wynika).',
        'Technikum i branżowa: $24\\% + 16\\% = 40\\%$, mniej niż połowa (III wynika).',
        'Z artykułu nie wiadomo, ilu jest wszystkich ósmoklasistów, więc II nie wynika z danych.',
      ],
    },
    {
      id: 'cke-2021-marzec-02', skill: 'Podzielność iloczynu przez 4 i 9', number: 2, points: 1, kind: 'truefalse', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Piłki tenisowe zapakowano do $186$ jednakowych pudełek. Do każdego z tych pudełek włożono po $6$ piłek.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Liczba wszystkich spakowanych piłek jest podzielna przez $4$.', answer: 'P' },
        { text: 'Wszystkie te piłki można byłoby spakować do większych pudełek – po $9$ piłek w każdym.', answer: 'P' },
      ],
      explanation: [
        'Piłek jest $186 \\cdot 6 = 1116$. Dwie ostatnie cyfry $16$ dzielą się przez $4$, więc $1116$ też.',
        'Suma cyfr $1 + 1 + 1 + 6 = 9$, więc $1116$ dzieli się przez $9$: $1116 : 9 = 124$ pudełka.',
      ],
    },
    {
      id: 'cke-2021-marzec-03', skill: 'Porównywanie ułamków zwykłych', number: 3, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: [],
      instruction: 'Która z poniższych nierówności jest prawdziwa? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$\\frac{25}{9} < \\frac{23}{9}$' }, { label: 'B', text: '$\\frac{5}{4} + \\frac{5}{2} > 4$' }, { label: 'C', text: '$\\frac{13}{17} \\cdot 3 > \\frac{39}{17}$' }, { label: 'D', text: '$\\frac{11}{12} > \\frac{11}{13}$' }],
      answer: 'D',
      explanation: [
        'Ułamki o tym samym liczniku: większy jest ten z mniejszym mianownikiem. $\\frac{11}{12} > \\frac{11}{13}$.',
        'Pozostałe: $\\frac{25}{9} > \\frac{23}{9}$, $\\frac{5}{4} + \\frac{5}{2} = \\frac{15}{4} = 3{,}75$, a $\\frac{13}{17} \\cdot 3$ to dokładnie $\\frac{39}{17}$.',
      ],
    },
    {
      id: 'cke-2021-marzec-04', skill: 'Działania na ułamkach zwykłych i dziesiętnych', number: 4, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Dane są trzy wyrażenia: $$\\text{I. } 6 \\cdot 1\\tfrac{2}{3} \\qquad \\text{II. } 6 : 1{,}2 \\qquad \\text{III. } 7{,}25 - 2\\tfrac{1}{4}$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczbami całkowitymi są wartości wyrażeń',
      options: [{ label: 'A', text: 'I, II i III.' }, { label: 'B', text: 'Tylko I i II.' }, { label: 'C', text: 'Tylko II i III.' }, { label: 'D', text: 'Tylko I i III.' }],
      answer: 'A',
      explanation: [
        'I: $6 \\cdot \\frac{5}{3} = 10$. II: $6 : 1{,}2 = 60 : 12 = 5$. III: $7{,}25 - 2{,}25 = 5$.',
        'Wszystkie trzy wyniki są całkowite.',
      ],
    },
    {
      id: 'cke-2021-marzec-05', skill: 'Obliczenia zegarowe', number: 5, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Asia wzięła udział w zajęciach teatralnych. Zajęcia składały się z $2$ części. Każda część trwała tyle samo minut. Pomiędzy pierwszą a drugą częścią była $10$-minutowa przerwa. Zajęcia rozpoczęły się o godzinie 17:45, a zakończyły o godzinie 19:05.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Druga część zajęć rozpoczęła się o godzinie',
      options: [{ label: 'A', text: '18:20' }, { label: 'B', text: '18:25' }, { label: 'C', text: '18:30' }, { label: 'D', text: '18:35' }],
      answer: 'C',
      explanation: [
        'Od 17:45 do 19:05 mija $80$ minut. Bez przerwy: $70$ minut, czyli po $35$ minut na część.',
        'Pierwsza część kończy się o 18:20, przerwa do 18:30. Wtedy zaczyna się druga część.',
      ],
    },
    {
      id: 'cke-2021-marzec-06', skill: 'Obniżka o procent i o kwotę', number: 6, points: 1, kind: 'truefalse', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Cenę laptopa obniżono najpierw o $15\\%$, a później o $150$ zł. Po obu obniżkach laptop kosztuje $2400$ zł.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Przed tymi dwoma obniżkami laptop kosztował $3000$ zł.', answer: 'P' },
        { text: 'Po obu obniżkach cena laptopa stanowi $85\\%$ ceny początkowej.', answer: 'F' },
      ],
      explanation: [
        'Cofamy się: przed drugą obniżką $2400 + 150 = 2550$ zł. To $85\\%$ ceny początkowej, więc cena: $2550 : 0{,}85 = 3000$ zł.',
        'Po obu obniżkach: $\\frac{2400}{3000} = 0{,}8 = 80\\%$, a nie $85\\%$.',
      ],
    },
    {
      id: 'cke-2021-marzec-07', skill: 'Iloraz potęg o różnych podstawach', number: 7, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $\\frac{6^8}{2^4}$ jest równa',
      options: [{ label: 'A', text: '$3^2$' }, { label: 'B', text: '$3^4$' }, { label: 'C', text: '$2^2 \\cdot 3^8$' }, { label: 'D', text: '$2^4 \\cdot 3^8$' }],
      answer: 'D',
      explanation: [
        '$6^8 = (2 \\cdot 3)^8 = 2^8 \\cdot 3^8$.',
        '$\\frac{2^8 \\cdot 3^8}{2^4} = 2^{8-4} \\cdot 3^8 = 2^4 \\cdot 3^8$.',
      ],
    },
    {
      id: 'cke-2021-marzec-08', skill: 'Pierwiastek z liczby mieszanej', number: 8, points: 1, kind: 'pair', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Wartość wyrażenia $\\sqrt{1 + \\frac{25}{144}}$ jest równa ___.', options: [{ label: 'A', text: '$1\\frac{5}{12}$' }, { label: 'B', text: '$1\\frac{1}{12}$' }], answer: 'B' },
        { text: 'Wartość wyrażenia $\\sqrt[3]{3 + \\frac{3}{8}}$ jest równa ___.', options: [{ label: 'C', text: '$1\\frac{1}{2}$' }, { label: 'D', text: '$1\\frac{1}{8}$' }], answer: 'C' },
      ],
      explanation: [
        '$1 + \\frac{25}{144} = \\frac{169}{144}$, a $\\sqrt{\\frac{169}{144}} = \\frac{13}{12} = 1\\frac{1}{12}$.',
        '$3 + \\frac{3}{8} = \\frac{27}{8}$, a $\\sqrt[3]{\\frac{27}{8}} = \\frac{3}{2} = 1\\frac{1}{2}$.',
      ],
    },
    {
      id: 'cke-2021-marzec-09', skill: 'Prawdopodobieństwo po dołożeniu losów', number: 9, points: 1, kind: 'pair', dzialy: ['dane-prawdopodobienstwo'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['Na festyn przygotowano loterię, w której było $120$ losów, w tym $80$ wygrywających. Przed rozpoczęciem festynu dołożono jeszcze $20$ losów wygrywających i $20$ przegrywających.'],
      instruction: 'Czy prawdopodobieństwo wyciągnięcia losu wygrywającego w tej loterii zmieniło się po dołożeniu losów? Wybierz odpowiedź A albo B i jej uzasadnienie spośród 1., 2. albo 3.',
      pairs: [
        { text: 'Odpowiedź: ___', options: [{ label: 'A', text: 'Tak,' }, { label: 'B', text: 'Nie,' }], answer: 'A' },
        { text: 'ponieważ ___', options: [{ label: '1', text: 'różnica liczby losów wygrywających i przegrywających po dołożeniu losów jest taka sama jak na początku.' }, { label: '2', text: 'dołożono tyle samo losów wygrywających co przegrywających.' }, { label: '3', text: 'zmienił się stosunek liczby losów wygrywających do liczby wszystkich losów.' }], answer: '3' },
      ],
      explanation: [
        'Przed: $\\frac{80}{120} = \\frac{2}{3}$. Po: $\\frac{100}{160} = \\frac{5}{8}$.',
        '$\\frac{2}{3} \\ne \\frac{5}{8}$, bo zmienił się stosunek losów wygrywających do wszystkich.',
      ],
    },
    {
      id: 'cke-2021-marzec-10', skill: 'Wartość wyrażenia z wzoru', number: 10, points: 1, kind: 'truefalse', dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Zależność między liczbą przekątnych ($k$) a liczbą boków ($n$) wielokąta wypukłego określa wzór $k = \\frac{n(n-3)}{2}$.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Liczba przekątnych w dwunastokącie wypukłym jest trzy razy większa od liczby przekątnych w czworokącie wypukłym.', answer: 'F' },
        { text: 'Liczba przekątnych w ośmiokącie wypukłym jest o $11$ większa od liczby przekątnych w sześciokącie wypukłym.', answer: 'P' },
      ],
      explanation: [
        'Dwunastokąt: $\\frac{12 \\cdot 9}{2} = 54$. Czworokąt: $\\frac{4 \\cdot 1}{2} = 2$. To $27$ razy więcej, a nie $3$.',
        'Ośmiokąt: $\\frac{8 \\cdot 5}{2} = 20$. Sześciokąt: $\\frac{6 \\cdot 3}{2} = 9$. Różnica: $11$.',
      ],
    },
    {
      id: 'cke-2021-marzec-11', skill: 'Pola figur o tej samej podstawie i wysokościach', number: 11, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['W zeszycie w linie narysowano dwa równoległoboki i trójkąt w sposób pokazany na rysunku. Odległości między sąsiednimi liniami są jednakowe. Podstawy wszystkich tych figur mają taką samą długość. Pole równoległoboku $P$ jest równe $4$.'],
      figure: { src: LINIE_11, alt: 'Trzy poziome linie w równych odstępach. Równoległobok P między dolną a środkową linią. Równoległobok R i trójkąt S sięgają od dolnej do górnej linii. Wszystkie podstawy leżą na dolnej linii i mają tę samą długość.', width: 460 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole równoległoboku $R$ jest równe $8$.', answer: 'P' },
        { text: 'Pole trójkąta $S$ jest równe $4$.', answer: 'P' },
      ],
      explanation: [
        '$R$ ma tę samą podstawę co $P$ i dwa razy większą wysokość (dwa odstępy linii), więc pole $2 \\cdot 4 = 8$.',
        '$S$ ma tę samą podstawę i wysokość co $R$, ale pole trójkąta to połowa: $8 : 2 = 4$.',
      ],
    },
    {
      id: 'cke-2021-marzec-12', skill: 'Kąty trójkąta w stosunku', number: 12, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'procenty-proporcje'],
      intro: ['W trójkącie stosunek miar kątów jest równy $2 : 3 : 7$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Trójkąt o podanych własnościach jest',
      options: [{ label: 'A', text: 'rozwartokątny.' }, { label: 'B', text: 'prostokątny.' }, { label: 'C', text: 'ostrokątny.' }, { label: 'D', text: 'równoramienny.' }],
      answer: 'A',
      explanation: [
        'Razem $2 + 3 + 7 = 12$ części, a suma kątów to $180°$. Jedna część: $15°$.',
        'Kąty: $30°$, $45°$, $105°$. Kąt $105°$ jest rozwarty.',
      ],
    },
    {
      id: 'cke-2021-marzec-13', skill: 'Pole prostokąta jako ułamek całości', number: 13, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Prostokąt $ABCD$ podzielono odcinkiem $EF$ na dwa prostokąty. Odcinek $EF$ ma długość $11$ cm, a odcinek $ED$ ma długość $2$ cm. Pole prostokąta $EFCD$ stanowi $\\frac{2}{7}$ pola prostokąta $ABCD$.'],
      figure: { src: PROST_13, alt: 'Prostokąt ABCD. Odcinek EF równoległy do AB dzieli go na wąski prostokąt EFCD u góry i prostokąt ABFE u dołu.', width: 220 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Pole prostokąta $ABCD$ jest równe $77$ cm$^2$.', answer: 'P' },
        { text: 'Odcinek $AE$ ma długość $7$ cm.', answer: 'F' },
      ],
      explanation: [
        'Pole $EFCD$: $11 \\cdot 2 = 22$ cm$^2$. To $\\frac{2}{7}$ całości, więc $\\frac{1}{7}$ to $11$, a całość $77$ cm$^2$.',
        '$|AD| = 77 : 11 = 7$ cm. $|AE| = 7 - 2 = 5$ cm, a nie $7$.',
      ],
    },
    {
      id: 'cke-2021-marzec-14', skill: 'Pole rombu z Pitagorasem', number: 14, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Bok rombu ma długość $17$ cm, a jedna z jego przekątnych ma długość $30$ cm.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole tego rombu jest równe',
      options: [{ label: 'A', text: '$120$ cm$^2$' }, { label: 'B', text: '$240$ cm$^2$' }, { label: 'C', text: '$255$ cm$^2$' }, { label: 'D', text: '$480$ cm$^2$' }],
      answer: 'B',
      explanation: [
        'Przekątne rombu przecinają się w połowie pod kątem prostym. Połowa przekątnej: $15$ cm, bok $17$ cm.',
        'Połowa drugiej przekątnej: $\\sqrt{17^2 - 15^2} = \\sqrt{64} = 8$, więc przekątna $16$ cm.',
        'Pole: $\\frac{30 \\cdot 16}{2} = 240$ cm$^2$.',
      ],
    },
    {
      id: 'cke-2021-marzec-15', skill: 'Prostopadłościan z sześcianów: pole powierzchni', number: 15, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Dwa sześciany – jeden o krawędzi $2$ i drugi o krawędzi $3$ – pocięto na sześciany o krawędzi $1$. Z otrzymanych sześcianów zbudowano prostopadłościan. Żadna ściana tego prostopadłościanu nie jest kwadratem.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni zbudowanego prostopadłościanu jest równe',
      options: [{ label: 'A', text: '$35$' }, { label: 'B', text: '$47$' }, { label: 'C', text: '$94$' }, { label: 'D', text: '$142$' }],
      answer: 'C',
      explanation: [
        'Małych sześcianów jest $2^3 + 3^3 = 8 + 27 = 35$.',
        '$35 = 1 \\cdot 5 \\cdot 7$. Wymiary $1 \\times 1 \\times 35$ dałyby ściany kwadratowe, więc prostopadłościan ma wymiary $1 \\times 5 \\times 7$.',
        'Pole: $2 \\cdot (1 \\cdot 5 + 1 \\cdot 7 + 5 \\cdot 7) = 2 \\cdot 47 = 94$.',
      ],
    },
    {
      id: 'cke-2021-marzec-16', skill: 'Podział na części i ułamek całości', number: 16, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania', 'liczby'], tagi: ['tekstowe', 'uzasadnienie'],
      intro: ['Pewną kwotę rozdzielono na trzy nagrody pieniężne. Marcin dostał $2$ razy więcej pieniędzy niż Jędrek, a Kamil $2$ razy mniej niż Jędrek.'],
      instruction: 'Uzasadnij, że Kamil otrzymał $\\frac{1}{7}$ tej kwoty.',
      hint: 'Przyjmij, że Kamil dostał jedną część. Ile części dostał Jędrek, a ile Marcin?',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: uzasadnienie, że Kamil otrzymał 1/7 całej kwoty.' },
        { points: 1, description: 'Zapisanie, że Kamil ma jedną część, Jędrek 2 części, a Marcin 4 części. LUB zapisanie zależności między kwotami wszystkich chłopców (np. x, 2x, 4x).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Rozwiązanie tylko dla konkretnych liczb (np. 100 zł, 200 zł, 400 zł): 0 punktów.' },
      ],
      solutions: [
        { label: 'Z niewiadomą', steps: [
          'Kamil: $x$ zł, Jędrek: $2x$ zł, Marcin: $4x$ zł.',
          'Cała kwota: $x + 2x + 4x = 7x$ zł.',
          'Kamil otrzymał $\\frac{x}{7x} = \\frac{1}{7}$ kwoty.',
        ] },
        { label: 'Części', steps: [
          'Kamil dostał najmniej: jedną część. Jędrek dwa razy więcej: $2$ części. Marcin dwa razy więcej niż Jędrek: $4$ części.',
          'Kwota to $1 + 2 + 4 = 7$ równych części, a Kamil ma jedną, czyli $\\frac{1}{7}$.',
        ] },
      ],
      finalAnswer: 'Kamil: x, Jędrek: 2x, Marcin: 4x, razem 7x, więc Kamil ma 1/7',
      explanation: [],
    },
    {
      id: 'cke-2021-marzec-17', skill: 'Pitagoras, droga i czas', number: 17, points: 3, kind: 'open', dzialy: ['procenty-proporcje', 'figury-plaskie'], tagi: ['tekstowe', 'wykres'],
      intro: ['Na rysunku pokazano plan dwóch dróg, którymi Ula chodzi do szkoły.'],
      figure: { src: DROGI_17, alt: 'Plan: z domu Uli droga A prowadzi 800 m w prawo, potem pod kątem prostym 600 m w dół do szkoły. Droga B (przerywana) prowadzi prosto z domu do szkoły.', width: 300 },
      instruction: 'Przyjmij, że Ula porusza się ze stałą prędkością $4 \\frac{\\text{km}}{\\text{h}}$. Oblicz, o ile minut krócej Ula idzie do szkoły drogą $B$ niż drogą $A$. Zapisz obliczenia.',
      hint: 'Droga $B$ to przeciwprostokątna trójkąta o przyprostokątnych $800$ m i $600$ m. Przy $4$ km/h jeden kilometr Ula pokonuje w $15$ minut.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie, o ile minut krócej Ula idzie drogą B niż drogą A (o 6 minut).' },
        { points: 2, description: 'Poprawny sposób obliczenia czasu przejścia drogą A i czasu przejścia drogą B. LUB poprawny sposób obliczenia, o ile krócej Ula idzie drogą B niż drogą A (np. różnica dróg 400 m i jej czas).' },
        { points: 1, description: 'Poprawny sposób obliczenia czasu przejścia drogą A. LUB poprawny sposób obliczenia długości drogi B (Pitagoras: 800² + 600² = x²).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Czas każdej drogi', steps: [
          'Droga $A$: $800 + 600 = 1400$ m $= 1{,}4$ km.',
          'Droga $B$: $x^2 = 800^2 + 600^2 = 640\\,000 + 360\\,000 = 1\\,000\\,000$, więc $x = 1000$ m $= 1$ km.',
          '$4$ km w $60$ min, czyli $1$ km w $15$ min. Droga $A$: $1{,}4 \\cdot 15 = 21$ min. Droga $B$: $15$ min.',
          '$21 - 15 = 6$ min. Drogą $B$ Ula idzie o $6$ minut krócej.',
        ] },
        { label: 'Różnica dróg', steps: [
          'Jak wyżej: drogi $1400$ m i $1000$ m, różnica $400$ m $= 0{,}4$ km.',
          '$0{,}4$ km przy $4$ km/h to $0{,}1$ h $= 6$ min.',
        ] },
      ],
      finalAnswer: 'o 6 minut',
      explanation: [],
    },
    {
      id: 'cke-2021-marzec-18', skill: 'Układanie równania z treści zadania', number: 18, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['W kwiaciarni było trzy razy więcej czerwonych róż niż białych. Pan Nowak kupił $40$ czerwonych róż i wtedy w kwiaciarni zostało dwa razy więcej białych róż niż czerwonych.'],
      instruction: 'Ile białych róż było w kwiaciarni? Zapisz obliczenia.',
      hint: 'Białych: $x$, czerwonych: $3x$. Po zakupie czerwonych zostało $3x - 40$, a białych jest dwa razy więcej niż tych czerwonych.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: obliczenie liczby białych róż (16).' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby białych róż (np. równanie 2(3x − 40) = x) z błędem rachunkowym albo bez dokończenia.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba białych róż, $3x$ – liczba czerwonych.',
          'Po zakupie: $2 \\cdot (3x - 40) = x$.',
          '$6x - 80 = x$, więc $5x = 80$ i $x = 16$.',
          'Sprawdzenie: czerwonych $48$, po zakupie $8$, a białych $16 = 2 \\cdot 8$. W kwiaciarni było $16$ białych róż.',
        ] },
      ],
      finalAnswer: '16 białych róż',
      explanation: [],
    },
    {
      id: 'cke-2021-marzec-19', skill: 'Obwód figury złożonej z kwadratów', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie'],
      intro: ['Na rysunku przedstawiono kwadrat $ABCD$ o polu $400$ cm$^2$. Figurę tę podzielono na kwadrat $K_1$ o polu $49$ cm$^2$ i kwadrat $K_2$ oraz figurę $F$ (patrz rysunek).'],
      figure: { src: KWADRATY_19, alt: 'Kwadrat ABCD. W prawym górnym rogu mały kwadrat K1 przy wierzchołku C. Pod nim, w prawym dolnym rogu przy wierzchołku B, większy kwadrat K2. Reszta kwadratu po lewej to figura F w kształcie litery L.', width: 220 },
      instruction: 'Oblicz obwód figury $F$. Zapisz obliczenia.',
      hint: 'Boki kwadratów wyznaczysz z pól: $\\sqrt{400}$ i $\\sqrt{49}$. Bok $K_2$ to bok $ABCD$ minus bok $K_1$. Potem obejdź figurę $F$ dookoła.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie obwodu figury F poprawnym sposobem (66 cm).' },
        { points: 2, description: 'Poprawny sposób obliczenia długości boków figury F.' },
        { points: 1, description: 'Poprawny sposób obliczenia długości boków kwadratów ABCD oraz K1 (20 cm i 7 cm).' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Jednostek się nie ocenia.' },
      ],
      solutions: [
        { label: 'Boki po kolei', steps: [
          'Bok $ABCD$: $\\sqrt{400} = 20$ cm. Bok $K_1$: $\\sqrt{49} = 7$ cm. Bok $K_2$: $20 - 7 = 13$ cm.',
          'Boki figury $F$: $20$ (bok $AD$), $20 - 7 = 13$ (część $DC$), $7$ (bok $K_1$), $13 - 7 = 6$ (część górnego boku $K_2$), $13$ (bok $K_2$), $20 - 13 = 7$ (część $AB$).',
          'Obwód: $20 + 13 + 7 + 6 + 13 + 7 = 66$ cm.',
        ] },
      ],
      finalAnswer: '66 cm',
      explanation: [],
    },
  ],
};

export default sheet;
