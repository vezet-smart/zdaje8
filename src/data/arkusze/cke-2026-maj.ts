// Egzamin ósmoklasisty z matematyki, 12 maja 2026 (CKE, termin główny, wersja X).
// Treść zadań i kryteria oceniania przepisane z materiałów CKE. Rysunki narysowane na nowo.
// Wyjaśnienia i wskazówki napisane od zera.
import type { Sheet } from '../types.js';

const INK = '#1D1B19';

function pie(slices: { label: string; pct: number; fill: string; show?: boolean }[]): string {
  const cx = 180, cy = 110, r = 80;
  let a = -90;
  let out = '';
  for (const s of slices) {
    const a2 = a + (s.pct / 100) * 360;
    const p = (deg: number, rr = r) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy + rr * Math.sin((deg * Math.PI) / 180)];
    const [x1, y1] = p(a);
    const [x2, y2] = p(a2);
    const large = a2 - a > 180 ? 1 : 0;
    out += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${s.fill}" stroke="#fff" stroke-width="2"/>`;
    const mid = (a + a2) / 2;
    const [lx, ly] = p(mid, r + 22);
    const anchor = Math.cos((mid * Math.PI) / 180) > 0.2 ? 'start' : Math.cos((mid * Math.PI) / 180) < -0.2 ? 'end' : 'middle';
    out += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="13" fill="${INK}">${s.label}</text>`;
    if (s.show !== false)
      out += `<text x="${lx.toFixed(1)}" y="${(ly + 15).toFixed(1)}" text-anchor="${anchor}" font-size="13" font-weight="700" fill="${INK}">${s.pct}%</text>`;
    a = a2;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230" font-family="DM Sans, sans-serif">${out}</svg>`;
}

function mapGrid(): string {
  // 1 kratka = 1 km = 24 px. S w (0,0), W w (-4,3), M w (5,0).
  const u = 24, ox = 6 * u, oy = 5 * u;
  const X = (k: number) => ox + k * u;
  const Y = (k: number) => oy - k * u;
  let g = '';
  for (let i = -5; i <= 7; i++) g += `<line x1="${X(i)}" y1="${Y(4.5)}" x2="${X(i)}" y2="${Y(-2.5)}" stroke="#d9d4cc"/>`;
  for (let j = -2; j <= 4; j++) g += `<line x1="${X(-5.5)}" y1="${Y(j)}" x2="${X(7.5)}" y2="${Y(j)}" stroke="#d9d4cc"/>`;
  g += `<line x1="${X(-6)}" y1="${Y(0)}" x2="${X(8)}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<line x1="${X(0)}" y1="${Y(5)}" x2="${X(0)}" y2="${Y(-3)}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<polygon points="${X(-4)},${Y(3)} ${X(0)},${Y(0)} ${X(5)},${Y(0)}" fill="none" stroke="#E0362C" stroke-width="2"/>`;
  for (const [x, y, n, dx, dy] of [[-4, 3, 'W', -14, -6], [0, 0, 'S', -14, 16], [5, 0, 'M', 4, 16]] as const)
    g += `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="${INK}"/><text x="${X(x) + dx}" y="${Y(y) + dy}" font-size="15" font-style="italic" font-weight="700" fill="${INK}">${n}</text>`;
  g += `<text x="${X(0) + 6}" y="${Y(4.6)}" font-size="12" fill="${INK}">północ</text>`;
  g += `<text x="${X(0) + 6}" y="${Y(-2.8)}" font-size="12" fill="${INK}">południe</text>`;
  g += `<text x="${X(-5.6)}" y="${Y(0) - 6}" font-size="12" fill="${INK}">zachód</text>`;
  g += `<text x="${X(7.6)}" y="${Y(0) - 6}" font-size="12" text-anchor="end" fill="${INK}">wschód</text>`;
  g += `<text x="${X(6)}" y="${Y(4) - 4}" font-size="11" fill="${INK}">1 km</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 336 200" font-family="DM Sans, sans-serif">${g}</svg>`;
}

const HOUSE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" font-family="DM Sans, sans-serif" font-style="italic" font-size="15" fill="${INK}">
<polygon points="50,100 100,20 150,100" fill="#F2B33D33" stroke="${INK}" stroke-width="2"/>
<rect x="50" y="100" width="100" height="100" fill="none" stroke="${INK}" stroke-width="2"/>
<line x1="50" y1="100" x2="150" y2="100" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>
<text x="95" y="14">E</text><text x="32" y="105">A</text><text x="156" y="105">D</text><text x="32" y="205">B</text><text x="156" y="205">C</text></svg>`;

const TOWER = (() => {
  const s = 50, d = 18; // krawędź i przesunięcie perspektywy
  let g = '';
  for (let i = 0; i < 3; i++) {
    const y = 20 + i * s;
    g += `<rect x="40" y="${y + d}" width="${s}" height="${s}" fill="#F4F1EC" stroke="${INK}" stroke-width="1.5"/>`;
    g += `<polygon points="90,${y + d} ${90 + d},${y} ${90 + d},${y + s} 90,${y + d + s}" fill="#e6e0d6" stroke="${INK}" stroke-width="1.5"/>`;
  }
  g += `<polygon points="40,${20 + d} ${40 + d},20 ${90 + d},20 90,${20 + d}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<text x="58" y="${20 + d + 3 * s + 18}" font-size="13" fill="${INK}">5</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 210" font-family="DM Sans, sans-serif">${g}</svg>`;
})();

const CUBE_PYR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" font-family="DM Sans, sans-serif" font-style="italic" font-size="14" fill="${INK}">
<g fill="none" stroke="${INK}" stroke-width="1.5">
<polygon points="30,170 150,170 150,50 30,50"/>
<polygon points="30,50 80,20 200,20 150,50"/>
<polygon points="150,170 200,140 200,20 150,50"/>
<line x1="30" y1="170" x2="80" y2="140" stroke-dasharray="4 3"/><line x1="80" y1="140" x2="200" y2="140" stroke-dasharray="4 3"/><line x1="80" y1="140" x2="80" y2="20" stroke-dasharray="4 3"/>
</g>
<polygon points="30,170 200,140 80,140" fill="#E0362C22"/>
<polygon points="30,170 200,140 80,80" fill="#E0362C33" stroke="#E0362C" stroke-width="1.5"/>
<line x1="80" y1="140" x2="80" y2="80" stroke="#E0362C" stroke-width="1.5" stroke-dasharray="4 3"/>
<circle cx="80" cy="80" r="3" fill="#E0362C"/>
<text x="16" y="185">A</text><text x="152" y="186">B</text><text x="204" y="150">C</text><text x="62" y="136">D</text>
<text x="16" y="48">E</text><text x="154" y="46">F</text><text x="204" y="18">G</text><text x="66" y="16">H</text><text x="64" y="78">S</text></svg>`;

const RECT_PARA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 130" font-family="DM Sans, sans-serif" font-size="14" fill="${INK}">
<rect x="20" y="20" width="162" height="54" fill="#F4F1EC" stroke="${INK}" stroke-width="2"/>
<text x="6" y="16" font-style="italic">D</text><text x="186" y="16" font-style="italic">C</text><text x="6" y="88" font-style="italic">A</text><text x="186" y="88" font-style="italic">B</text>
<text x="96" y="90">9</text><text x="188" y="52">3</text><text x="70" y="118">Rysunek 1.</text>
<polygon points="260,74 368,74 422,20 314,20" fill="#F4F1EC" stroke="${INK}" stroke-width="2"/>
<text x="246" y="88" font-style="italic">K</text><text x="366" y="90" font-style="italic">L</text><text x="424" y="16" font-style="italic">M</text><text x="306" y="16" font-style="italic">N</text>
<text x="312" y="118">Rysunek 2.</text></svg>`;

const sheet: Sheet = {
  id: 'cke-2026-maj',
  name: 'Egzamin ósmoklasisty, maj 2026',
  date: '2026-05-12',
  source: 'Arkusz CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2026-maj-01', skill: 'Odczyt diagramu kołowego i procent z liczby', number: 1, points: 1, kind: 'choice', dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'], tagi: ['wykres'],
      intro: ['Test z matematyki składa się z $40$ zadań. Na diagramie przedstawiono procentowy podział liczby zadań w teście na zadania z pięciu działów: algebry, planimetrii, stereometrii, arytmetyki, statystyki.'],
      figure: {
        src: pie([
          { label: 'statystyka', pct: 20, fill: '#E0362C' },
          { label: 'algebra', pct: 25, fill: '#F2B33D' },
          { label: 'planimetria', pct: 15, fill: '#7a736a' },
          { label: 'stereometria', pct: 5, fill: '#1D1B19' },
          { label: 'arytmetyka', pct: 35, fill: '#d9d4cc', show: false },
        ]),
        alt: 'Diagram kołowy: statystyka 20%, algebra 25%, planimetria 15%, stereometria 5%, arytmetyka bez podanej wartości.',
        width: 380,
      },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczba zadań z arytmetyki w tym teście jest równa',
      options: [{ label: 'A', text: '$14$' }, { label: 'B', text: '$18$' }, { label: 'C', text: '$26$' }, { label: 'D', text: '$35$' }],
      answer: 'A',
      explanation: [
        'Cały diagram to $100\\%$. Arytmetyka to reszta: $100\\% - 20\\% - 25\\% - 15\\% - 5\\% = 35\\%$.',
        '$35\\%$ z $40$ zadań: $0{,}35 \\cdot 40 = 14$.',
        'Pułapka: odpowiedź D to sam procent, a pytanie dotyczy liczby zadań.',
      ],
    },
    {
      id: 'cke-2026-maj-02', skill: 'NWD i NWW', number: 2, points: 1, kind: 'choice', dzialy: ['liczby'],
      intro: ['Ola otwiera swoją szafkę za pomocą czterocyfrowego kodu $YXXY$, gdzie $X$ jest największym wspólnym dzielnikiem liczb $18$ i $27$, a $Y$ jest najmniejszą wspólną wielokrotnością liczb $2$ i $4$.'],
      instruction: 'Jaki jest kod do otwarcia szafki Oli? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$4334$' }, { label: 'B', text: '$4994$' }, { label: 'C', text: '$8338$' }, { label: 'D', text: '$8998$' }],
      answer: 'B',
      explanation: [
        'Dzielniki $18$: $1, 2, 3, 6, 9, 18$. Dzielniki $27$: $1, 3, 9, 27$. Największy wspólny to $X = 9$.',
        'Wielokrotności $2$: $2, 4, 6, \\ldots$ Wielokrotności $4$: $4, 8, \\ldots$ Najmniejsza wspólna to $Y = 4$.',
        'Kod $YXXY$ to $4994$.',
      ],
    },
    {
      id: 'cke-2026-maj-03', skill: 'Pierwiastek z wyniku działania', number: 3, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: ['Dane są cztery liczby: $$w = \\sqrt{100 - 64} - 2 \\qquad x = 12 - \\sqrt{64 + 36}$$ $$y = \\sqrt{25 - 16} - 3 \\qquad z = 7 - \\sqrt{9 + 16}$$'],
      instruction: 'Która z tych liczb jest równa $0$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$w$' }, { label: 'B', text: '$x$' }, { label: 'C', text: '$y$' }, { label: 'D', text: '$z$' }],
      answer: 'C',
      explanation: [
        'Najpierw działanie pod pierwiastkiem, potem pierwiastek.',
        '$w = \\sqrt{36} - 2 = 4$, $x = 12 - \\sqrt{100} = 2$, $y = \\sqrt{9} - 3 = 0$, $z = 7 - \\sqrt{25} = 2$.',
        'Pułapka: $\\sqrt{25 - 16}$ to nie $5 - 4$. Pierwiastek z różnicy nie jest różnicą pierwiastków.',
      ],
    },
    {
      id: 'cke-2026-maj-04', skill: 'Mnożenie potęg o tej samej podstawie', number: 4, points: 1, kind: 'choice', dzialy: ['potegi-pierwiastki'],
      intro: [],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość wyrażenia $2^5 \\cdot 3 \\cdot 3^4 \\cdot 2^3$ jest równa wartości wyrażenia',
      options: [{ label: 'A', text: '$2^8 \\cdot 3^5$' }, { label: 'B', text: '$4^8 \\cdot 9^5$' }, { label: 'C', text: '$2^{15} \\cdot 3^4$' }, { label: 'D', text: '$4^{15} \\cdot 9^4$' }],
      answer: 'A',
      explanation: [
        'Grupujemy potęgi o tej samej podstawie: $2^5 \\cdot 2^3 = 2^{5+3} = 2^8$.',
        'Samo $3$ to $3^1$, więc $3 \\cdot 3^4 = 3^5$.',
        'Przy mnożeniu potęg wykładniki się dodaje, a nie mnoży (stąd pułapka $2^{15}$).',
      ],
    },
    {
      id: 'cke-2026-maj-05', skill: 'Obniżka o procent zapisana wyrażeniem', number: 5, points: 1, kind: 'choice', dzialy: ['procenty-proporcje', 'wyrazenia-rownania'],
      intro: ['W pewnej hodowli rasowy kocur kosztuje $x$ złotych, a rasowa kotka kosztuje $y$ złotych. Janek kupił z tej hodowli rasowego kocura ze zniżką $40\\%$ oraz rasową kotkę ze zniżką $20\\%$.'],
      instruction: 'Które wyrażenie poprawnie opisuje, ile złotych zapłacił Janek za te koty? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$0{,}4x + 0{,}2y$' }, { label: 'B', text: '$0{,}2x + 0{,}4y$' }, { label: 'C', text: '$0{,}8x + 0{,}6y$' }, { label: 'D', text: '$0{,}6x + 0{,}8y$' }],
      answer: 'D',
      explanation: [
        'Zniżka $40\\%$ oznacza, że płacimy $100\\% - 40\\% = 60\\%$ ceny, czyli $0{,}6x$.',
        'Zniżka $20\\%$ oznacza zapłatę $80\\%$ ceny, czyli $0{,}8y$.',
        'Razem $0{,}6x + 0{,}8y$. Odpowiedź A opisuje, ile Janek zaoszczędził, a nie ile zapłacił.',
      ],
    },
    {
      id: 'cke-2026-maj-06', skill: 'Parzystość sumy liczb', number: 6, points: 1, kind: 'pair', dzialy: ['liczby'],
      intro: ['W pudełku było jedenaście kul ponumerowanych kolejnymi liczbami naturalnymi od $1$ do $11$. Z tego pudełka wylosowano pięć kul. Suma liczb na dowolnych dwóch kulach, które pozostały w pudełku, jest parzysta.'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Po losowaniu w pudełku zostały wyłącznie kule ponumerowane liczbami ___.', options: [{ label: 'A', text: 'nieparzystymi' }, { label: 'B', text: 'parzystymi' }], answer: 'A' },
        { text: 'Suma liczb na pięciu wylosowanych kulach jest równa ___.', options: [{ label: 'C', text: '$30$' }, { label: 'D', text: '$36$' }], answer: 'C' },
      ],
      explanation: [
        'Suma dwóch liczb jest parzysta, gdy obie są parzyste albo obie nieparzyste. Skoro działa to dla dowolnej pary, w pudełku zostały kule jednego rodzaju.',
        'W pudełku zostało $11 - 5 = 6$ kul. Liczb nieparzystych od $1$ do $11$ jest sześć ($1, 3, 5, 7, 9, 11$), a parzystych tylko pięć. Zostały więc nieparzyste.',
        'Wylosowano wszystkie parzyste: $2 + 4 + 6 + 8 + 10 = 30$.',
      ],
    },
    {
      id: 'cke-2026-maj-07', skill: 'Zadanie tekstowe: podział i różnica', number: 7, points: 1, kind: 'choice', dzialy: ['liczby'], tagi: ['tekstowe'],
      intro: ['Do $10$ pustych koszy włożono jabłka i pomarańcze, łącznie $400$ sztuk tych owoców. W każdym koszu łączna liczba owoców jest taka sama oraz w każdym koszu liczba jabłek jest o $6$ większa od liczby pomarańczy.'],
      instruction: 'Ile sztuk jabłek jest łącznie w tych 10 koszach? Wybierz właściwą odpowiedź spośród podanych.',
      options: [{ label: 'A', text: '$210$' }, { label: 'B', text: '$230$' }, { label: 'C', text: '$240$' }, { label: 'D', text: '$260$' }],
      answer: 'B',
      explanation: [
        'W jednym koszu jest $400 : 10 = 40$ owoców.',
        'Jeśli pomarańczy jest $p$, to jabłek $p + 6$, razem $2p + 6 = 40$, więc $p = 17$, a jabłek $23$.',
        'W $10$ koszach: $10 \\cdot 23 = 230$ jabłek.',
      ],
    },
    {
      id: 'cke-2026-maj-08', skill: 'Podstawianie do wzoru i mnożenie nawiasu', number: 8, points: 1, kind: 'pair', dzialy: ['wyrazenia-rownania'],
      intro: ['Sumę $S = 1 + 2 + 3 + \\ldots + n$ kolejnych liczb naturalnych od $1$ do $n$ można obliczyć ze wzoru $$S = \\frac{1}{2}n(n + 1)$$'],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        { text: 'Suma stu kolejnych liczb naturalnych od $1$ do $100$ jest równa ___.', options: [{ label: 'A', text: '$5001$' }, { label: 'B', text: '$5050$' }], answer: 'B' },
        { text: 'Wzór na sumę $S$ po poprawnym przekształceniu ma postać ___.', options: [{ label: 'C', text: '$S = \\frac{1}{2}n^2 + 1$' }, { label: 'D', text: '$S = \\frac{1}{2}n^2 + \\frac{1}{2}n$' }], answer: 'D' },
      ],
      explanation: [
        'Podstawiamy $n = 100$: $\\frac{1}{2} \\cdot 100 \\cdot 101 = 50 \\cdot 101 = 5050$.',
        'Wymnażamy nawias: $\\frac{1}{2}n(n + 1) = \\frac{1}{2}n \\cdot n + \\frac{1}{2}n \\cdot 1 = \\frac{1}{2}n^2 + \\frac{1}{2}n$.',
        'Pułapka w C: liczbę sprzed nawiasu trzeba pomnożyć przez każdy składnik w nawiasie, także przez $1$.',
      ],
    },
    {
      id: 'cke-2026-maj-09', skill: 'Średnia arytmetyczna i suma', number: 9, points: 1, kind: 'choice', dzialy: ['dane-prawdopodobienstwo'],
      intro: ['Średnia arytmetyczna dwóch liczb $x$ i $y$ jest równa $4$, a średnia arytmetyczna trzech liczb $x$, $y$, $z$ jest równa $5$.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Liczba $z$ jest równa',
      options: [{ label: 'A', text: '$4$' }, { label: 'B', text: '$5$' }, { label: 'C', text: '$6$' }, { label: 'D', text: '$7$' }],
      answer: 'D',
      explanation: [
        'Ze średniej wyliczamy sumę: $x + y = 2 \\cdot 4 = 8$ oraz $x + y + z = 3 \\cdot 5 = 15$.',
        'Różnica sum to $z$: $15 - 8 = 7$.',
      ],
    },
    {
      id: 'cke-2026-maj-10', skill: 'Wysokość i pole trójkąta równobocznego', number: 10, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Dany jest trójkąt równoboczny o boku długości $2$ cm.'],
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Wysokość tego trójkąta jest równa $\\sqrt{3}$ cm.', answer: 'P' },
        { text: 'Pole tego trójkąta jest równe $\\sqrt{3}$ cm$^2$.', answer: 'P' },
      ],
      explanation: [
        'Wysokość dzieli trójkąt równoboczny na dwa trójkąty prostokątne o przyprostokątnej $1$ i przeciwprostokątnej $2$.',
        'Z twierdzenia Pitagorasa: $h^2 = 2^2 - 1^2 = 3$, więc $h = \\sqrt{3}$ cm.',
        'Pole: $\\frac{1}{2} \\cdot 2 \\cdot \\sqrt{3} = \\sqrt{3}$ cm$^2$. Oba zdania są prawdziwe.',
      ],
    },
    {
      id: 'cke-2026-maj-11', skill: 'Suma kątów czworokąta', number: 11, points: 1, kind: 'choice', dzialy: ['figury-plaskie', 'wyrazenia-rownania'],
      intro: ['Kąty wewnętrzne czworokąta oznaczono: $\\alpha$, $\\beta$, $\\gamma$ oraz $\\delta$. Miara kąta $\\beta$ jest o $70°$ większa od miary kąta $\\alpha$, miara kąta $\\gamma$ jest dwukrotnie większa od miary kąta $\\alpha$. Kąt $\\delta$ jest kątem prostym.'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Miara kąta $\\beta$ jest równa',
      options: [{ label: 'A', text: '$50°$' }, { label: 'B', text: '$85°$' }, { label: 'C', text: '$120°$' }, { label: 'D', text: '$155°$' }],
      answer: 'C',
      explanation: [
        'Suma kątów czworokąta to $360°$: $\\alpha + (\\alpha + 70°) + 2\\alpha + 90° = 360°$.',
        '$4\\alpha + 160° = 360°$, więc $\\alpha = 50°$.',
        '$\\beta = 50° + 70° = 120°$. Pułapka A: $50°$ to $\\alpha$, a nie $\\beta$.',
      ],
    },
    {
      id: 'cke-2026-maj-12', skill: 'Odległość punktów z twierdzenia Pitagorasa', number: 12, points: 1, kind: 'truefalse', dzialy: ['figury-plaskie'],
      intro: ['Na kartce w kratkę Jurek wykonał rysunek. Na tym rysunku punkty $M$, $W$, $S$ oznaczają położenia odpowiednio: muzeum, wieży widokowej oraz schroniska. Wieża widokowa znajduje się $3$ km na północ i $4$ km na zachód od schroniska. Muzeum znajduje się $5$ km na wschód od schroniska.'],
      figure: { src: mapGrid(), alt: 'Siatka kwadratowa, bok kratki 1 km. Schronisko S na skrzyżowaniu osi, wieża W 4 kratki na zachód i 3 na północ, muzeum M 5 kratek na wschód.', width: 360 },
      instruction: 'Oceń prawdziwość podanych zdań. Wybierz P, jeśli zdanie jest prawdziwe, albo F – jeśli jest fałszywe.',
      statements: [
        { text: 'Odległość w linii prostej schroniska od muzeum jest równa odległości w linii prostej schroniska od wieży widokowej.', answer: 'P' },
        { text: 'Odległość w linii prostej muzeum od wieży widokowej jest mniejsza niż $10$ km.', answer: 'P' },
      ],
      explanation: [
        '$|SM| = 5$ km. Odcinek $SW$ to przeciwprostokątna trójkąta o przyprostokątnych $4$ i $3$: $\\sqrt{16 + 9} = 5$ km. Pierwsze zdanie jest prawdziwe.',
        'Od $W$ do $M$ jest $4 + 5 = 9$ km w poziomie i $3$ km w pionie: $|WM| = \\sqrt{81 + 9} = \\sqrt{90}$.',
        '$\\sqrt{90} < \\sqrt{100} = 10$, więc drugie zdanie też jest prawdziwe.',
      ],
    },
    {
      id: 'cke-2026-maj-13', skill: 'Pole trójkąta i pole kwadratu', number: 13, points: 1, kind: 'choice', dzialy: ['figury-plaskie'],
      intro: ['Przekątna $AD$ dzieli pięciokąt $ABCDE$ na trójkąt $ADE$ i na kwadrat $ABCD$ (zobacz rysunek). Pole trójkąta $ADE$ jest równe $28$, a wysokość poprowadzona z wierzchołka $E$ na bok $AD$ jest równa $7$.'],
      figure: { src: HOUSE, alt: 'Pięciokąt w kształcie domku: kwadrat ABCD z trójkątem ADE na górze, odcinek AD przerywany.', width: 200 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole kwadratu $ABCD$ jest równe',
      options: [{ label: 'A', text: '$16$' }, { label: 'B', text: '$32$' }, { label: 'C', text: '$49$' }, { label: 'D', text: '$64$' }],
      answer: 'D',
      explanation: [
        'Pole trójkąta: $\\frac{1}{2} \\cdot |AD| \\cdot 7 = 28$, więc $|AD| = 8$.',
        '$AD$ to bok kwadratu, więc pole kwadratu to $8^2 = 64$.',
        'Pułapka C: $7$ to wysokość trójkąta, a nie bok kwadratu.',
      ],
    },
    {
      id: 'cke-2026-maj-14', skill: 'Pole powierzchni prostopadłościanu', number: 14, points: 1, kind: 'choice', dzialy: ['bryly'],
      intro: ['Trzy jednakowe sześciany o krawędzi długości $5$ ustawiono jeden na drugim i otrzymano prostopadłościan (zobacz rysunek).'],
      figure: { src: TOWER, alt: 'Wieża z trzech sześcianów ustawionych jeden na drugim.', width: 140 },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Pole powierzchni całkowitej otrzymanego prostopadłościanu jest równe',
      options: [{ label: 'A', text: '$350$' }, { label: 'B', text: '$375$' }, { label: 'C', text: '$400$' }, { label: 'D', text: '$450$' }],
      answer: 'A',
      explanation: [
        'Prostopadłościan ma wymiary $5 \\times 5 \\times 15$.',
        'Dwie podstawy: $2 \\cdot 25 = 50$. Cztery ściany boczne: $4 \\cdot 5 \\cdot 15 = 300$. Razem $350$.',
        'Pułapka D: $3$ sześciany po $6 \\cdot 25 = 150$ dają $450$, ale ściany, którymi sześciany się stykają, nie należą do powierzchni.',
      ],
    },
    {
      id: 'cke-2026-maj-15', skill: 'Układanie równania z treści zadania', number: 15, points: 2, kind: 'open', dzialy: ['wyrazenia-rownania'], tagi: ['tekstowe'],
      intro: ['Do wykonania origami Ela przygotowała łącznie $160$ kartek. Każda z tych kartek była w jednym z czterech kolorów: białym, niebieskim, zielonym lub czerwonym. Kartek białych było $37$. Kartek niebieskich było $1{,}5$ raza więcej niż czerwonych, a kartek zielonych było o $10$ mniej niż czerwonych.'],
      instruction: 'Oblicz, ile kartek niebieskich przygotowała Ela. Zapisz obliczenia.',
      hint: 'Oznacz literą liczbę kartek czerwonych. Pozostałe kolory da się wtedy zapisać za pomocą tej litery.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia liczby kartek niebieskich, prawidłowe obliczenia i wynik 57. Albo metoda prób i błędów: sprawdzenie wszystkich warunków zadania dla co najmniej dwóch różnych zestawów liczb kartek (czerwone, niebieskie, zielone, białe), wśród których jest prawidłowa liczba niebieskich, i wskazanie wyniku 57.' },
        { points: 1, description: 'Poprawne równanie z jedną niewiadomą prowadzące do liczby kartek czerwonych, niebieskich albo zielonych, np. x + 1,5x + (x − 10) + 37 = 160 (x – czerwone), n + n : 1,5 + (n : 1,5 − 10) + 37 = 160 (n – niebieskie), z + (z + 10) + 1,5(z + 10) + 37 = 160 (z – zielone). LUB poprawne wyrażenie arytmetyczne dające liczbę czerwonych, np. (160 − 37 + 10) : 3,5. LUB metoda prób i błędów dla co najmniej dwóch zestawów, wśród których nie ma prawidłowej liczby niebieskich, albo jest, ale bez wskazania wyniku.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: sprawdzenie wszystkich warunków tylko dla jednego zestawu (czerwone 38, niebieskie 57, zielone 28, białe 37) bez błędów rachunkowych daje 1 punkt.' },
      ],
      solutions: [
        { label: 'Równanie', steps: [
          '$x$ – liczba kartek czerwonych. Niebieskich: $1{,}5x$, zielonych: $x - 10$, białych: $37$.',
          '$x + 1{,}5x + (x - 10) + 37 = 160$',
          '$3{,}5x + 27 = 160$, więc $3{,}5x = 133$ i $x = 38$.',
          'Niebieskich: $1{,}5 \\cdot 38 = 57$.',
          'Sprawdzenie: $38 + 57 + 28 + 37 = 160$.',
        ] },
        { label: 'Bez równania', steps: [
          'Gdyby zielonych było tyle co czerwonych, wszystkich kartek byłoby $160 + 10 = 170$, a kolorowych (bez białych) $170 - 37 = 133$.',
          'Te $133$ kartki to $1 + 1{,}5 + 1 = 3{,}5$ porcji kartek czerwonych: $133 : 3{,}5 = 38$.',
          'Niebieskich: $1{,}5 \\cdot 38 = 57$.',
        ] },
      ],
      finalAnswer: '57 kartek niebieskich',
      explanation: [],
    },
    {
      id: 'cke-2026-maj-16', skill: 'Prędkość, droga i czas', number: 16, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe'],
      intro: ['Z Polanki do Dębiny prowadzi jedna droga przez Jodłowo i ma długość $123$ km. Droga z Polanki do Jodłowa ma długość $48$ km i samochód przejechał ją w czasie $40$ minut. Drogę z Jodłowa do Dębiny ten samochód pokonał z taką samą prędkością, jak drogę z Polanki do Jodłowa.'],
      instruction: 'Uzasadnij, że przejazd tego samochodu z Jodłowa do Dębiny trwał dłużej niż godzinę. Zapisz obliczenia.',
      hint: 'Policz najpierw, ile kilometrów samochód przejeżdża w godzinę, a potem jaki odcinek zostaje od Jodłowa do Dębiny.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: obliczenie prędkości na odcinku Polanka–Jodłowo (72 km/h) i wniosek, że 75 km z tą prędkością trwało dłużej niż 1 godzinę. LUB obliczenie drogi przebytej w 1 godzinę (72 km) i ten sam wniosek. LUB obliczenie czasu przejazdu Jodłowo–Dębina (62,5 min) z wnioskiem, np. 62,5 min > 1 h.' },
        { points: 2, description: 'Poprawny sposób obliczenia prędkości (np. v = 48 km / 40 min albo v = 48 km : 2/3 h) oraz poprawny sposób obliczenia drogi z Jodłowa do Dębiny (123 km − 48 km). LUB proporcja na drogę w 1 godzinę (minutę, sekundę) oraz 123 km − 48 km. LUB poprawna proporcja na czas przejazdu 75 km (np. 75 km / 48 km = t / 40 min). LUB proporcja na czas przejazdu całej trasy 123 km oraz odjęcie 40 min.' },
        { points: 1, description: 'Tylko jeden poprawny etap: sposób obliczenia prędkości (v = 48 km / 40 min) LUB sposób obliczenia drogi z Jodłowa do Dębiny (123 km − 48 km) LUB proporcja na drogę w 1 godzinę (minutę, sekundę) LUB proporcja na czas przejazdu całej trasy 123 km.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: błąd w zamianie jednostek lub zła jednostka w wyniku to błąd rachunkowy.' },
      ],
      solutions: [
        { label: 'Przez prędkość', steps: [
          '$40$ min $= \\frac{2}{3}$ h. Prędkość: $v = 48 : \\frac{2}{3} = 72$ km/h.',
          'Odcinek Jodłowo–Dębina: $123 - 48 = 75$ km.',
          'W godzinę samochód przejeżdża $72$ km, a do pokonania jest $75$ km $> 72$ km, więc przejazd trwał dłużej niż godzinę.',
        ] },
        { label: 'Przez czas', steps: [
          '$48$ km w $40$ min, czyli $1$ km w $\\frac{40}{48} = \\frac{5}{6}$ min.',
          '$75$ km zajmuje $75 \\cdot \\frac{5}{6} = 62{,}5$ min.',
          '$62{,}5$ min $> 60$ min $= 1$ h.',
        ] },
      ],
      finalAnswer: 'Prędkość 72 km/h, odcinek 75 km, czas 62,5 min > 1 h',
      explanation: [],
    },
    {
      id: 'cke-2026-maj-17', skill: 'Procent z danych w tabeli', number: 17, points: 3, kind: 'open', dzialy: ['procenty-proporcje'], tagi: ['tekstowe', 'wykres'],
      intro: [
        'Podczas Dnia Sportu w pewnej szkole rozegrano trzy turnieje sportowe. Każde dziecko, które było uczestnikiem tego Dnia Sportu, wzięło udział w dokładnie jednym turnieju sportowym. W tabeli podano informacje dotyczące liczby dzieci biorących udział w poszczególnych turniejach. Łączna liczba dziewcząt była o $8$ większa od łącznej liczby chłopców uczestniczących w tym Dniu Sportu.',
      ],
      table: {
        head: ['', 'Turniej piłki nożnej', 'Turniej tańca', 'Turniej tenisa stołowego'],
        rows: [['Liczba dziewcząt', '$15$', '$65$', '?'], ['Liczba chłopców', '$46$', '$16$', '$34$']],
      },
      instruction: 'Oblicz, ile procent liczby wszystkich uczestników Dnia Sportu stanowi liczba dzieci, które brały udział w turnieju tenisa stołowego. Zapisz obliczenia.',
      hint: 'Zacznij od chłopców: tylko ich liczbę znasz w całości. Z niej wyliczysz dziewczęta.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia, ile procent wszystkich uczestników stanowią dzieci z turnieju tenisa stołowego, prawidłowe obliczenia i wynik 29%.' },
        { points: 2, description: 'Poprawny sposób obliczenia liczby wszystkich uczestników Dnia Sportu oraz poprawny sposób obliczenia liczby dzieci w turnieju tenisa stołowego.' },
        { points: 1, description: 'Poprawny sposób obliczenia liczby wszystkich dziewcząt LUB liczby wszystkich uczestników LUB liczby dziewcząt w turnieju tenisa stołowego.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Chłopcy: $46 + 16 + 34 = 96$. Dziewczęta: $96 + 8 = 104$.',
          'Wszyscy uczestnicy: $96 + 104 = 200$.',
          'Dziewczęta w tenisie: $104 - 15 - 65 = 24$. Razem w tenisie: $24 + 34 = 58$.',
          '$\\frac{58}{200} = \\frac{29}{100} = 29\\%$.',
        ] },
      ],
      finalAnswer: '29%',
      explanation: [],
    },
    {
      id: 'cke-2026-maj-18', skill: 'Objętość ostrosłupa w sześcianie', number: 18, points: 2, kind: 'open', dzialy: ['bryly'],
      intro: ['Dany jest sześcian $ABCDEFGH$ o krawędzi długości $a$. Punkt $S$ jest środkiem krawędzi $DH$ tego sześcianu. Punkty $A$, $C$, $D$, $S$ są wierzchołkami ostrosłupa trójkątnego (zobacz rysunek).'],
      figure: { src: CUBE_PYR, alt: 'Sześcian ABCDEFGH z zaznaczonym ostrosłupem ACDS; S to środek krawędzi DH.', width: 240 },
      instruction: 'Oblicz, ile razy objętość ostrosłupa $ACDS$ jest mniejsza od objętości sześcianu $ABCDEFGH$. Zapisz obliczenia.',
      hint: 'Podstawą ostrosłupa jest trójkąt $ACD$, czyli połowa ściany sześcianu. Wysokością jest odcinek $DS$.',
      grading: [
        { points: 2, description: 'Pełne rozwiązanie: poprawny sposób obliczenia objętości ostrosłupa, prawidłowe obliczenia i ustalenie, że objętość ostrosłupa jest 12 razy mniejsza od objętości sześcianu.' },
        { points: 1, description: 'Poprawne wyrażenie jednej zmiennej opisujące objętość ostrosłupa ACDS, np. V = 1/3 · 1/2 · a · a · 1/2 · a. LUB wzór na objętość sześcianu i wzór na objętość ostrosłupa z zależnością między polami podstaw i wysokościami, np. Vs = P(ABCD) · |DH| oraz Vo = 1/3 · 1/2 · P(ABCD) · 1/2 · |DH|.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwaga: jeśli uczeń liczy wyłącznie na konkretnych liczbach (np. przyjmuje a = 2), otrzymuje 0 punktów.' },
      ],
      solutions: [
        { label: 'Na literach', steps: [
          'Objętość sześcianu: $V_s = a^3$.',
          'Podstawa ostrosłupa: trójkąt $ACD$, połowa kwadratu $ABCD$: $P = \\frac{1}{2}a^2$. Wysokość: $|DS| = \\frac{1}{2}a$.',
          '$V_o = \\frac{1}{3} \\cdot \\frac{1}{2}a^2 \\cdot \\frac{1}{2}a = \\frac{1}{12}a^3$.',
          '$V_s : V_o = a^3 : \\frac{1}{12}a^3 = 12$. Objętość ostrosłupa jest $12$ razy mniejsza.',
        ] },
      ],
      finalAnswer: '12 razy',
      explanation: [],
    },
    {
      id: 'cke-2026-maj-19', skill: 'Pole trapezu i zaokrąglanie w górę', number: 19, points: 3, kind: 'open', dzialy: ['figury-plaskie'], tagi: ['tekstowe'],
      intro: ['Ogródek pani Anny ma kształt trapezu, którego podstawy mają długości $18$ m i $12$ m, a wysokość jest równa $9$ m. Pani Anna chce zmienić swój ogródek w łąkę kwietną. Jedno opakowanie z nasionami wybrane przez panią Annę wystarcza na obsianie $25$ m$^2$ powierzchni i kosztuje $23{,}80$ zł.'],
      instruction: 'Oblicz, ile złotych musi zapłacić pani Anna za najmniejszą liczbę opakowań z nasionami potrzebnych na obsianie całej powierzchni tego ogródka. Zapisz obliczenia.',
      hint: 'Pole trapezu to połowa sumy podstaw razy wysokość. Opakowań nie da się kupić w kawałkach.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia kosztu najmniejszej liczby opakowań, prawidłowe obliczenia i wynik 142,80 zł.' },
        { points: 2, description: 'Poprawny sposób obliczenia najmniejszej liczby opakowań potrzebnych na obsianie całego ogródka.' },
        { points: 1, description: 'Poprawny sposób obliczenia pola powierzchni ogródka.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: nie ocenia się stosowania jednostek; błąd w zamianie jednostek to błąd rachunkowy. Jeśli uczeń źle oblicza pole i otrzymuje wynik, który nie jest wielokrotnością 25, a dalej poprawnie liczy najmniejszą liczbę opakowań i doprowadza rozwiązanie do końca bez błędów rachunkowych, otrzymuje 1 punkt. Jeśli błędne pole jest wielokrotnością 25, otrzymuje 0 punktów.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Pole ogródka: $\\frac{18 + 12}{2} \\cdot 9 = 15 \\cdot 9 = 135$ m$^2$.',
          'Liczba opakowań: $135 : 25 = 5{,}4$. Pięć opakowań to za mało ($125$ m$^2$), więc potrzeba $6$.',
          'Koszt: $6 \\cdot 23{,}80 = 142{,}80$ zł.',
        ] },
      ],
      finalAnswer: '142,80 zł',
      explanation: [],
    },
    {
      id: 'cke-2026-maj-20', skill: 'Twierdzenie Pitagorasa i obwód figury', number: 20, points: 3, kind: 'open', dzialy: ['figury-plaskie', 'potegi-pierwiastki'],
      intro: ['Z kartonu wycięto prostokąt $ABCD$ o wymiarach $3$ i $9$ (zobacz rysunek 1.). Następnie ten prostokąt rozcięto na dwie figury: trapez prostokątny oraz trójkąt prostokątny równoramienny. Z tych figur złożono równoległobok $KLMN$, który nie jest prostokątem (zobacz rysunek 2.).'],
      figure: { src: RECT_PARA, alt: 'Rysunek 1: prostokąt ABCD o bokach 9 i 3. Rysunek 2: równoległobok KLMN złożony z tych samych części.', width: 460 },
      instruction: 'Oblicz obwód równoległoboku $KLMN$. Zapisz obliczenia.',
      hint: 'Trójkąt prostokątny równoramienny wycięty z paska o szerokości $3$ ma obie przyprostokątne równe $3$. Ukośny bok równoległoboku to jego przeciwprostokątna.',
      grading: [
        { points: 3, description: 'Pełne rozwiązanie: poprawny sposób obliczenia obwodu równoległoboku KLMN, prawidłowe obliczenia i wynik 18 + 2√18 lub 18 + 6√2.' },
        { points: 2, description: 'Poprawny sposób obliczenia obwodu równoległoboku KLMN.' },
        { points: 1, description: 'Poprawny sposób obliczenia długości przeciwprostokątnej trójkąta prostokątnego równoramiennego o przyprostokątnej 3 z twierdzenia Pitagorasa, np. c² = 3² + 3². LUB podanie tej długości (3√2) bez obliczeń, np. na rysunku.' },
        { points: 0, description: 'Rozwiązanie błędne albo brak rozwiązania. Uwagi: nie akceptuje się rozwiązań opartych na pomiarze linijką. Jeśli uczeń rozwiązuje bez błędów rachunkowych, ale używa przybliżeń pierwiastków, otrzymuje 2 punkty.' },
      ],
      solutions: [
        { label: 'Krok po kroku', steps: [
          'Trójkąt odcięty z prostokąta o wysokości $3$ ma przyprostokątne $3$ i $3$.',
          'Przeciwprostokątna: $c^2 = 3^2 + 3^2 = 18$, więc $c = \\sqrt{18} = 3\\sqrt{2}$.',
          'Po przełożeniu trójkąta na drugą stronę dolny i górny bok równoległoboku mają długość $9$ (tyle co prostokąt), a boki ukośne po $3\\sqrt{2}$.',
          'Obwód: $2 \\cdot 9 + 2 \\cdot 3\\sqrt{2} = 18 + 6\\sqrt{2}$.',
        ] },
      ],
      finalAnswer: '18 + 6√2',
      explanation: [],
    },
  ],
};

export default sheet;
