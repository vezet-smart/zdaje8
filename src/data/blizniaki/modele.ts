// Układanie równań (B-53, po ślepej walidacji fali A): odpowiedzią jest model sytuacji, a nie liczba.
// Dobra liczba nie mówi, czy uczeń umie ułożyć równanie, dlatego zadania „podaj liczbę” są osobno i nie są dowodem (algebra.ts).
// Uczeń dobiera równanie do historyjki (także wtedy, gdy x to ta druga, mniej wygodna wielkość) albo historyjkę do równania.
// Znaczenie samego x ani jedno wyrażenie nie wystarczą. Nie pytamy też „które równanie nie pasuje”:
// trzy równoważne równania zdradzają odpowiedź bez czytania treści.
import { zListy, type Los } from '../../lib/los';
import { ile, kosztuje, kto, m, MIEJSCA, SPRZET, SZTUKI, TOWAR, WOLNE, ZAKUPY, zle } from './algebra';
import { odm, typ, zakres, zPrzestrzeni } from './przestrzen';
import type { Losowanie, Opcja, Szablon, ZlaOpcja } from './typy';

const D = 'wyrazenia-rownania' as const;
/** Równanie z wartością x, która je spełnia. Dwa różne modele tej samej sytuacji mają różne rozwiązania. */
const row = (tekst: string, x: number): Opcja => ({ text: m(tekst), v: x });

interface Model {
  intro: string;
  /** Co oznacza x, w bierniku: „liczbę biletów normalnych”. */
  x: string;
  dobre: Opcja;
  /** Modele z typowych błędów. */
  bledne: ZlaOpcja[];
  podpowiedz: string;
  explanation: string[];
}
const opisuje = ({ intro, x, dobre, bledne, podpowiedz, explanation }: Model): Losowanie => ({
  intro: [intro], stem: `Jeżeli przez $x$ oznaczymy ${x}, to sytuację opisuje równanie`, dobra: dobre, zle: bledne, podpowiedz, explanation,
});
/** Historyjka do równania. Odpowiedzi różnią się całą zależnością, a nie jednym wyrażeniem. */
const historia = (z: { x: string; rownanie: string; dobra: Opcja; zle: ZlaOpcja[]; podpowiedz: string; explanation: string[] }): Losowanie => ({
  intro: [z.x], stem: `Równanie $${z.rownanie}$ opisuje sytuację, w której`, dobra: z.dobra, zle: z.zle, podpowiedz: z.podpowiedz, explanation: z.explanation,
});
const h = (text: string, v: number): Opcja => ({ text, v });

// ---------- suma części ----------
const daneRazy = () => zakres(2, 6).flatMap((k) => zakres(4, 20).map((x) => [k, x])).filter(([k, x]) => k !== x);
const daneOIle = () => [4, 6, 8, 10, 12, 14, 16].flatMap((d) => zakres(5, 24).map((x) => [d, x])).filter(([d, x]) => x !== d);
function modelRazy([k, x]: number[], los: Los): Model {
  const { r, p: [A, B] } = kto(los);
  const S = (k + 1) * x;
  return {
    intro: `${A} ma $${k}$ razy więcej ${r[2]} niż ${B}. Razem mają ${ile(S, r)}.`,
    x: `liczbę ${r[2]}, które ma ${B}`,
    dobre: row(`x + ${k}x = ${S}`, x),
    bledne: [
      zle(row(`${k}x = ${S}`, S / k), `Zapisano tylko to, co ma ${A}. Razem to także $x$.`),
      zle(row(`x + x + ${k} = ${S}`, (S - k) / 2), `Tak zapisujemy „o $${k}$ więcej”, a w treści jest „$${k}$ razy więcej”.`),
      zle(row(`x + \\frac{x}{${k}} = ${S}`, (S * k) / (k + 1)), `Tu $x$ byłoby większą liczbą, a oznacza to, co ma ${B}, czyli mniejszą.`),
      zle(row(`${k}x - x = ${S}`, S / (k - 1)), `To różnica, a $${S}$ to suma.`),
    ],
    podpowiedz: `Zapisz za pomocą $x$, ile ma ${A}. Co w treści jest równe $${S}$?`,
    explanation: [`${B}: $x$, ${A}: $${k}x$.`, `Razem mają $${S}$, więc $x + ${k}x = ${S}$.`],
  };
}
function modelOIle([d, x]: number[], los: Los): Model {
  const { r, p: [A, B] } = kto(los);
  const S = 2 * x + d;
  return {
    intro: `${A} i ${B} mają razem ${ile(S, r)}. ${A} ma o $${d}$ więcej niż ${B}.`,
    x: `liczbę ${r[2]}, które ma ${B}`,
    dobre: row(`x + x + ${d} = ${S}`, x),
    bledne: [
      zle(row(`x + ${d} = ${S}`, S - d), `Zapisano tylko to, co ma ${A}. Razem to także $x$.`),
      zle(row(`x + x - ${d} = ${S}`, (S + d) / 2), `${A} ma więcej niż ${B}, więc do $x$ dodajemy $${d}$, a nie odejmujemy.`),
      zle(row(`x + ${d}x = ${S}`, S / (d + 1)), `„O $${d}$ więcej” zapisujemy jako $x + ${d}$. Zapis $${d}x$ to „$${d}$ razy więcej”.`),
    ],
    podpowiedz: `Zapisz za pomocą $x$, ile ma ${A}. Co w treści jest równe $${S}$?`,
    explanation: [`${B}: $x$, ${A}: $x + ${d}$.`, `Razem mają $${S}$, więc $x + x + ${d} = ${S}$.`],
  };
}
const modelSuma = zPrzestrzeni({ id: 'model-suma-czesci', dzial: D, skill: 'Zapis treści zadania równaniem', rodzina: 'rownanie-suma-czesci', trudnosc: 2, dla: [] }, {
  razy: typ({ grupa: 'razy', dane: daneRazy, zadanie: (p, los) => opisuje(modelRazy(p, los)) }),
  oIle: typ({ grupa: 'oile', dane: daneOIle, zadanie: (p, los) => opisuje(modelOIle(p, los)) }),
  razyWieksza: typ({
    grupa: 'razy',
    dane: daneRazy,
    zadanie: ([k, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = (k + 1) * x;
      return opisuje({
        intro: `${A} ma $${k}$ razy więcej ${r[2]} niż ${B}. Razem mają ${ile(S, r)}.`,
        x: `liczbę ${r[2]}, które ma ${A}`,
        dobre: row(`x + \\frac{x}{${k}} = ${S}`, k * x),
        bledne: [
          zle(row(`x + ${k}x = ${S}`, x), `Tak byłoby, gdyby $x$ oznaczało mniejszą liczbę. Tu $x$ to ta większa.`),
          zle(row(`x + x - ${k} = ${S}`, (S + k) / 2), `Tak zapisujemy „o $${k}$ mniej”, a tu jest „$${k}$ razy”.`),
          zle(row(`x - \\frac{x}{${k}} = ${S}`, (S * k) / (k - 1)), `To różnica, a $${S}$ to suma.`),
          zle(row(`${k}x = ${S}`, S / k), `$x$ to już większa liczba, więc nie mnożymy jej przez $${k}$. Brakuje też tego, co ma ${B}.`),
        ],
        podpowiedz: `$x$ to większa liczba. Jak z niej otrzymać to, co ma ${B}?`,
        explanation: [`${A}: $x$. ${B} ma $${k}$ razy mniej, czyli $\\frac{x}{${k}}$.`, `Razem mają $${S}$, więc $x + \\frac{x}{${k}} = ${S}$.`],
      });
    },
  }),
  oIleWieksza: typ({
    grupa: 'oile',
    dane: daneOIle,
    zadanie: ([d, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = 2 * x + d;
      return opisuje({
        intro: `${A} i ${B} mają razem ${ile(S, r)}. ${A} ma o $${d}$ więcej niż ${B}.`,
        x: `liczbę ${r[2]}, które ma ${A}`,
        dobre: row(`x + (x - ${d}) = ${S}`, x + d),
        bledne: [
          zle(row(`x + (x + ${d}) = ${S}`, x), `Tak byłoby, gdyby $x$ oznaczało mniejszą liczbę. ${B} ma mniej, więc odejmujemy $${d}$.`),
          zle(row(`x - ${d} = ${S}`, S + d), `Zapisano tylko to, co ma ${B}. Razem to także $x$.`),
          zle(row(`x + \\frac{x}{${d}} = ${S}`, (S * d) / (d + 1)), `„O $${d}$ mniej” zapisujemy jako $x - ${d}$. Dzielenie to „$${d}$ razy mniej”.`),
        ],
        podpowiedz: `$x$ to większa liczba. Ile ma wtedy ${B}?`,
        explanation: [`${A}: $x$, ${B}: $x - ${d}$.`, `Razem mają $${S}$, więc $x + (x - ${d}) = ${S}$.`],
      });
    },
  }),
  trojka: typ({
    dane: () => zakres(2, 4).flatMap((k) => zakres(2, 12).flatMap((d) => zakres(4, 16).map((x) => [k, d, x]))).filter(([k, d]) => k !== d),
    zadanie: ([k, d, x], los) => {
      const { r } = kto(los);
      const S = (k + 2) * x + d;
      return opisuje({
        intro: `Ala, Bartek i Celina mają razem ${ile(S, r)}. Bartek ma o $${d}$ więcej niż Ala, a Celina ma $${k}$ razy więcej niż Ala.`,
        x: `liczbę ${r[2]}, które ma Ala`,
        dobre: row(`x + (x + ${d}) + ${k}x = ${S}`, x),
        bledne: [
          zle(row(`(x + ${d}) + ${k}x = ${S}`, (S - d) / (k + 1)), 'Zabrakło tego, co ma Ala. Razem to trzy osoby.'),
          zle(row(`x + ${d}x + (x + ${k}) = ${S}`, (S - k) / (d + 2)), `Zamieniono „o $${d}$ więcej” z „$${k}$ razy więcej”.`),
          zle(row(`x + (x + ${d}) + ${k}(x + ${d}) = ${S}`, (S - d - k * d) / (k + 2)), 'Celina ma więcej niż Ala, a nie niż Bartek, więc mnożymy samo $x$.'),
          zle(row(`x + (x - ${d}) + ${k}x = ${S}`, (S + d) / (k + 2)), `Bartek ma więcej niż Ala, więc do $x$ dodajemy $${d}$.`),
        ],
        podpowiedz: 'Zapisz trzy liczby, jedną pod drugą, za pomocą $x$. Do czyjej liczby porównano każdą z nich?',
        explanation: [`Ala: $x$, Bartek: $x + ${d}$, Celina: $${k}x$.`, `Razem mają $${S}$, więc $x + (x + ${d}) + ${k}x = ${S}$.`],
      });
    },
  }),
  historyjka: typ({
    grupa: 'razy',
    dane: daneRazy,
    zadanie: ([k, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = (k + 1) * x;
      return historia({
        x: `Przez $x$ oznaczono liczbę ${r[2]}, które ma ${B}.`,
        rownanie: `x + ${k}x = ${S}`,
        dobra: h(`${A} ma $${k}$ razy więcej ${r[2]} niż ${B}, a razem mają $${S}$`, x),
        zle: [
          zle(h(`${A} ma o $${k}$ więcej ${r[2]} niż ${B}, a razem mają $${S}$`, (S - k) / 2), `Do „o $${k}$ więcej” pasuje $x + ${k}$, a w równaniu jest $${k}x$.`),
          zle(h(`${A} ma $${k}$ razy więcej ${r[2]} niż ${B}, czyli $${S}$`, S / k), `Wtedy byłoby $${k}x = ${S}$. W równaniu $${S}$ to suma.`),
          zle(h(`${A} ma $${k}$ razy mniej ${r[2]} niż ${B}, a razem mają $${S}$`, (S * k) / (k + 1)), `Wtedy ${A} ma mniej niż $x$, czyli $\\frac{x}{${k}}$. W równaniu jest $${k}x$.`),
        ],
        podpowiedz: `Co w równaniu oznacza $${k}x$, a co cała lewa strona?`,
        explanation: [`$x$ ma ${B}, a $${k}x$ to $${k}$ razy więcej, czyli tyle ma ${A}.`, `Lewa strona to suma, więc razem mają $${S}$.`],
      });
    },
  }),
});

// ---------- liczba razy cena ----------
const daneBiletow = () => [[20, 12], [25, 15], [18, 10], [30, 20], [24, 16]].flatMap(([p, q]) => [3, 5, 8, 10, 12].flatMap((d) => [4, 6, 7, 9, 11, 15].map((x) => [p, q, d, x])));
function modelBilety([p, q, d, x]: number[], los: Los): Model {
  const [gdzie] = zListy(los, MIEJSCA);
  const T = p * x + q * (x + d);
  return {
    intro: `Kasa ${gdzie} sprzedała bilety normalne po $${p}$ zł i ulgowe po $${q}$ zł, razem za $${T}$ zł. Ulgowych było o $${d}$ więcej niż normalnych.`,
    x: 'liczbę biletów normalnych',
    dobre: row(`${p}x + ${q}(x + ${d}) = ${T}`, x),
    bledne: [
      zle(row(`${p}x + ${q}(x - ${d}) = ${T}`, (T + q * d) / (p + q)), 'Ulgowych jest więcej niż normalnych, więc do $x$ dodajemy.'),
      zle(row(`${p}(x + ${d}) + ${q}x = ${T}`, (T - p * d) / (p + q)), 'Tu więcej byłoby biletów normalnych. W treści więcej jest ulgowych.'),
      zle(row(`${p}x + ${q}x + ${d} = ${T}`, (T - d) / (p + q)), `$${d}$ to liczba biletów, a nie kwota. Trzeba ją pomnożyć przez cenę biletu ulgowego.`),
      zle(row(`${p}x + ${q} \\cdot ${d}x = ${T}`, T / (p + q * d)), `„O $${d}$ więcej” zapisujemy jako $x + ${d}$, a nie $${d}x$.`),
    ],
    podpowiedz: 'Zapisz liczbę biletów ulgowych za pomocą $x$. Potem każdą liczbę biletów pomnóż przez cenę.',
    explanation: [`Normalnych jest $x$, ulgowych $x + ${d}$.`, `Normalne kosztują $${p}x$, ulgowe $${q}(x + ${d})$, a razem $${T}$ zł.`],
  };
}
const modelCena = zPrzestrzeni({ id: 'model-liczba-razy-cena', dzial: D, skill: 'Układanie równania z treści', rodzina: 'rownanie-liczba-razy-cena', trudnosc: 2, dla: ['cke-2020-marzec#10'] }, {
  bilety: typ({ grupa: 'bilety', dane: daneBiletow, zadanie: (p, los) => opisuje(modelBilety(p, los)) }),
  biletyUlgowe: typ({
    grupa: 'bilety',
    dane: daneBiletow,
    zadanie: ([p, q, d, x], los) => {
      const [gdzie] = zListy(los, MIEJSCA);
      const T = p * x + q * (x + d);
      return opisuje({
        intro: `Kasa ${gdzie} sprzedała bilety normalne po $${p}$ zł i ulgowe po $${q}$ zł, razem za $${T}$ zł. Ulgowych było o $${d}$ więcej niż normalnych.`,
        x: 'liczbę biletów ulgowych',
        dobre: row(`${q}x + ${p}(x - ${d}) = ${T}`, x + d),
        bledne: [
          zle(row(`${q}x + ${p}(x + ${d}) = ${T}`, (T - p * d) / (p + q)), '$x$ to bilety ulgowe, a tych jest więcej. Normalnych jest więc mniej niż $x$.'),
          zle(row(`${p}x + ${q}(x - ${d}) = ${T}`, (T + q * d) / (p + q)), 'Zamieniono ceny: $x$ to bilety ulgowe, więc mnożymy je przez cenę ulgową.'),
          zle(row(`${q}x + ${p}x - ${d} = ${T}`, (T + d) / (p + q)), `$${d}$ to liczba biletów, a nie kwota. Trzeba ją pomnożyć przez cenę biletu normalnego.`),
          zle(row(`${q}x + ${p}x = ${T}`, T / (p + q)), 'Tu biletów obu rodzajów byłoby tyle samo.'),
        ],
        podpowiedz: '$x$ to bilety ulgowe, a tych jest więcej. Ile jest wtedy normalnych?',
        explanation: [`Ulgowych jest $x$, normalnych $x - ${d}$.`, `Ulgowe kosztują $${q}x$, normalne $${p}(x - ${d})$, a razem $${T}$ zł.`],
      });
    },
  }),
  historyjka: typ({
    grupa: 'bilety',
    dane: daneBiletow,
    zadanie: ([p, q, d, x]) => {
      const T = p * x + q * (x + d);
      const c = (ulgowe: string, kwota: string) => `ulgowych sprzedano ${ulgowe}, a ${kwota}`;
      const razem = `za wszystkie bilety zapłacono $${T}$ zł`;
      return historia({
        x: `Bilet normalny kosztuje $${p}$ zł, a ulgowy $${q}$ zł. Przez $x$ oznaczono liczbę sprzedanych biletów normalnych.`,
        rownanie: `${p}x + ${q}(x + ${d}) = ${T}`,
        dobra: h(c(`o $${d}$ więcej niż normalnych`, razem), x),
        zle: [
          zle(h(c(`o $${d}$ mniej niż normalnych`, razem), (T + q * d) / (p + q)), `Wtedy ulgowych byłoby $x - ${d}$. W równaniu jest $x + ${d}$.`),
          zle(h(c(`$${d}$ razy więcej niż normalnych`, razem), T / (p + q * d)), `Wtedy ulgowych byłoby $${d}x$. W równaniu jest $x + ${d}$.`),
          zle(h(c(`o $${d}$ więcej niż normalnych`, `wszystkich biletów było $${T}$`), (T - d) / 2), `Wtedy byłoby $x + (x + ${d}) = ${T}$, bez cen. W równaniu liczby biletów są pomnożone przez ceny.`),
          zle(h(c(`o $${d}$ więcej niż normalnych`, `za same ulgowe zapłacono $${T}$ zł`), T / q - d), `Wtedy byłoby $${q}(x + ${d}) = ${T}$. W równaniu jest też koszt normalnych, $${p}x$.`),
        ],
        podpowiedz: `Co oznacza $${p}x$, a co $${q}(x + ${d})$? Co dostajemy po ich dodaniu?`,
        explanation: [`$${p}x$ to koszt biletów normalnych, bo jest ich $x$.`, `$${q}(x + ${d})$ to koszt ulgowych, więc jest ich $x + ${d}$, czyli o $${d}$ więcej. Suma to kwota za wszystkie.`],
      });
    },
  }),
  lacznie: typ({
    dane: () => [[20, 12], [25, 15], [18, 10], [30, 20], [24, 16], [16, 10]].flatMap(([p, q]) => [10, 12, 15, 20, 24, 25].flatMap((N) => zakres(3, N - 3).filter((u) => 2 * u !== N && u % 2 === 0).map((u) => [p, q, N, u]))),
    zadanie: ([p, q, N, u], los) => {
      const [gdzie] = zListy(los, MIEJSCA);
      const T = p * (N - u) + q * u;
      return opisuje({
        intro: `Bilet normalny do ${gdzie} kosztuje $${p}$ zł, a ulgowy $${q}$ zł. Grupa kupiła łącznie ${ile(N, ['bilet', 'bilety', 'biletów'])} i zapłaciła $${T}$ zł.`,
        x: 'liczbę biletów ulgowych',
        dobre: row(`${q}x + ${p}(${N} - x) = ${T}`, u),
        bledne: [
          zle(row(`${p}x + ${q}(${N} - x) = ${T}`, N - u), 'Zamieniono ceny: $x$ to bilety ulgowe, więc mnożymy je przez cenę ulgową.'),
          zle(row(`${q}x + ${p}(${N} + x) = ${T}`, (T - p * N) / (p + q)), `Biletów jest łącznie $${N}$, więc normalnych jest $${N} - x$.`),
          zle(row(`${q}x + ${p}x = ${T}`, T / (p + q)), 'Tu biletów obu rodzajów byłoby tyle samo. Tego nie ma w treści.'),
          zle(row(`${q}x + ${p} \\cdot ${N} = ${T}`, (T - p * N) / q), `Tu normalnych byłoby $${N}$, a to jest liczba wszystkich biletów.`),
        ],
        podpowiedz: 'Ile jest biletów normalnych, skoro ulgowych jest $x$? Pomnóż każdą liczbę biletów przez jej cenę.',
        explanation: [`Ulgowych jest $x$, a normalnych $${N} - x$.`, `Ulgowe kosztują $${q}x$, normalne $${p}(${N} - x)$, a razem $${T}$ zł.`],
      });
    },
  }),
  drozszy: typ({
    dane: () => zakres(2, 5).flatMap((a) => zakres(2, 5).flatMap((b) => zakres(2, 9).flatMap((d) => zakres(2, 9).map((c) => [a, b, d, c])))).filter(([a, b]) => a !== b),
    zadanie: ([a, b, d, c], los) => {
      const z = zListy(los, ZAKUPY);
      const T = a * c + b * (c + d);
      return opisuje({
        intro: `Za ${ile(a, [z[0], z[1], z[2]])} i ${ile(b, [z[3], z[4], z[5]])} zapłacono razem $${T}$ zł. ${z[3]} jest o $${d}$ zł droższy niż ${z[0]}.`,
        x: `cenę jednego ${z[6]} w złotych`,
        dobre: row(`${a}x + ${b}(x + ${d}) = ${T}`, c),
        bledne: [
          zle(row(`${a}x + ${b}x + ${d} = ${T}`, (T - d) / (a + b)), `Droższych rzeczy jest $${b}$ i każda kosztuje o $${d}$ zł więcej.`),
          zle(row(`${a}(x + ${d}) + ${b}x = ${T}`, (T - a * d) / (a + b)), `Droższą cenę przypisano nie tej rzeczy. $x$ to niższa cena.`),
          zle(row(`${a}x + ${b}(x - ${d}) = ${T}`, (T + b * d) / (a + b)), `Druga rzecz jest droższa, więc jej cena to $x + ${d}$.`),
          zle(row(`x + (x + ${d}) = ${T}`, (T - d) / 2), 'To koszt po jednej sztuce każdej rzeczy. Trzeba uwzględnić liczbę sztuk.'),
        ],
        podpowiedz: 'Zapisz obie ceny za pomocą $x$. Potem każdą pomnóż przez liczbę sztuk.',
        explanation: [`Tańsza rzecz kosztuje $x$, droższa $x + ${d}$.`, `Koszt tańszych: $${a}x$, droższych: $${b}(x + ${d})$. Razem $${T}$ zł.`],
      });
    },
  }),
});

// ---------- dwa opisy tej samej wielkości ----------
const daneCennikow = () => zakres(2, 9).flatMap((h) => zakres(3, 9).flatMap((b) => zakres(1, 5).flatMap((r) => [4, 6, 10, 15].map((c) => [c + r * h, b, c, b + r, h])))).filter(([a]) => a <= 45);
function modelCenniki([a, b, c, d, h]: number[], los: Los): Model {
  const s = zListy(los, SPRZET);
  return {
    intro: `Za wypożyczenie ${s} pierwsza wypożyczalnia pobiera $${a}$ zł opłaty stałej i $${b}$ zł za każdą godzinę. Druga pobiera $${c}$ zł opłaty stałej i $${d}$ zł za każdą godzinę. Dla pewnej liczby godzin koszt w obu jest taki sam.`,
    x: 'tę liczbę godzin',
    dobre: row(`${a} + ${b}x = ${c} + ${d}x`, h),
    bledne: [
      zle(row(`${a}x + ${b} = ${c}x + ${d}`, (d - b) / (a - c)), 'Przez liczbę godzin mnożymy cenę za godzinę, a nie opłatę stałą.'),
      zle(row(`${a} + ${d}x = ${c} + ${b}x`, (c - a) / (d - b)), 'Zamieniono ceny za godzinę między wypożyczalniami.'),
      zle(row(`${a} + ${c} = ${b}x + ${d}x`, (a + c) / (b + d)), 'Po jednej stronie ma być cały koszt w pierwszej wypożyczalni, a po drugiej w drugiej.'),
    ],
    podpowiedz: 'Zapisz koszt $x$ godzin w pierwszej wypożyczalni, a potem w drugiej. Co o nich wiemy?',
    explanation: [`Pierwsza: $${a} + ${b}x$, druga: $${c} + ${d}x$.`, `Koszty są równe, więc $${a} + ${b}x = ${c} + ${d}x$.`],
  };
}
const daneKwoty = () => zakres(6, 12).flatMap((n) => zakres(3, n - 2).flatMap((k) => zakres(2, 9).flatMap((c) => zakres(1, (n - k) * c - 1).map((z) => [n, k, c, (n - k) * c - z, z]))))
      .filter(([, , , br, z]) => br !== z && br <= 12 && z <= 12).filter((_, i) => i % 3 === 0);
const modelDwa = zPrzestrzeni({ id: 'model-dwa-opisy', dzial: D, skill: 'Układanie równania z treści zadania', rodzina: 'rownanie-dwa-opisy', trudnosc: 2, dla: [] }, {
  cenniki: typ({ grupa: 'cenniki', dane: daneCennikow, zadanie: (p, los) => opisuje(modelCenniki(p, los)) }),
  brakujeZostaje: typ({
    grupa: 'kwota',
    dane: daneKwoty,
    zadanie: ([n, k, c, br, z], los) => {
      const t = zListy(los, TOWAR);
      return opisuje({
        intro: `Iga ma pewną kwotę. Na $${n}$ ${t[1]} zabraknie jej $${br}$ zł. Gdy kupi $${k}$ ${odm(k, ['', `takie same ${t[0]}`, `takich samych ${t[1]}`])}, zostanie jej $${z}$ zł.`,
        x: `cenę jednego ${t[2]} w złotych`,
        dobre: row(`${n}x - ${br} = ${k}x + ${z}`, c),
        bledne: [
          zle(row(`${n}x + ${br} = ${k}x - ${z}`, -c), `Oba znaki są odwrotne. Skoro brakuje $${br}$ zł, Iga ma mniej niż $${n}x$.`),
          zle(row(`${n}x - ${br} = ${k}x - ${z}`, (br - z) / (n - k)), `Po zakupie $${k}$ sztuk zostaje $${z}$ zł, więc Iga ma więcej niż $${k}x$.`),
          zle(row(`${n}x + ${br} = ${k}x + ${z}`, (z - br) / (n - k)), `Skoro brakuje $${br}$ zł, Iga ma mniej niż $${n}x$.`),
          zle(row(`${n}x + ${k}x = ${br} + ${z}`, (br + z) / (n + k)), 'Nie dodajemy obu zakupów. Tę samą kwotę Igi zapisujemy na dwa sposoby.'),
        ],
        podpowiedz: 'Zapisz kwotę Igi na dwa sposoby. Czy ma ona więcej, czy mniej, niż kosztują zakupy?',
        explanation: [`Do $${n}x$ brakuje $${br}$ zł, więc Iga ma $${n}x - ${br}$.`, `Po wydaniu $${k}x$ zostaje $${z}$ zł, więc Iga ma $${k}x + ${z}$. To ta sama kwota.`],
      });
    },
  }),
  historyjka: typ({
    grupa: 'kwota',
    dane: daneKwoty,
    zadanie: ([n, k, c, br, z], los) => {
      const t = zListy(los, TOWAR);
      const brakuje = (ile_: number, zl: number) => `na ${ile(ile_, SZTUKI)} brakuje jej $${zl}$ zł`;
      const zostaje = (ile_: number, zl: number) => `po kupieniu $${ile_}$ sztuk zostaje jej $${zl}$ zł`;
      return historia({
        x: `Iga chce kupić ${t[0]}. Przez $x$ oznaczono cenę jednej sztuki w złotych.`,
        rownanie: `${n}x - ${br} = ${k}x + ${z}`,
        dobra: h(`${brakuje(n, br)}, a ${zostaje(k, z)}`, c),
        zle: [
          zle(h(`${zostaje(n, br)}, a ${brakuje(k, z)}`, -c), `Gdy po zakupie zostaje $${br}$ zł, Iga ma $${n}x + ${br}$. W równaniu jest $${n}x - ${br}$.`),
          zle(h(`${brakuje(n, br)} i ${brakuje(k, z)}`, (br - z) / (n - k)), `Gdy brakuje $${z}$ zł, Iga ma $${k}x - ${z}$. W równaniu jest $${k}x + ${z}$.`),
          zle(h(`${zostaje(n, br)}, a ${zostaje(k, z)}`, (z - br) / (n - k)), `Gdy po zakupie zostaje $${br}$ zł, Iga ma $${n}x + ${br}$. W równaniu jest $${n}x - ${br}$.`),
        ],
        podpowiedz: 'Każda strona równania to ta sama kwota Igi. Czy to więcej, czy mniej, niż kosztują zakupy?',
        explanation: [`$${n}x - ${br}$: Iga ma o $${br}$ zł mniej, niż ${kosztuje(n)}, więc tyle jej brakuje.`, `$${k}x + ${z}$: Iga ma o $${z}$ zł więcej, niż ${kosztuje(k)}, więc tyle jej zostaje.`],
      });
    },
  }),
  rzedy: typ({
    dane: () => zakres(8, 16).flatMap((a) => [2, 3, 4].flatMap((r) => zakres(4, 15).flatMap((n) => zakres(1, r * n - 1).map((br) => [a, a + r, br, r * n - br, n]))))
      .filter(([a, b, br, wol]) => br < a && wol < b && br !== wol).filter((_, i) => i % 4 === 0),
    zadanie: ([a, b, br, wol, n]) => opisuje({
      intro: `W sali ustawiono krzesła w jednakowych rzędach. Gdy w każdym rzędzie jest $${a}$ krzeseł, dla $${br}$ ${odm(br, ['osoby', 'osób', 'osób'])} brakuje miejsc. Gdy w każdym z tych rzędów jest $${b}$ krzeseł, zostaje $${wol}$ ${odm(wol, ['wolne miejsce', 'wolne miejsca', 'wolnych miejsc'])}.`,
      x: 'liczbę rzędów',
      dobre: row(`${a}x + ${br} = ${b}x - ${wol}`, n),
      bledne: [
        zle(row(`${a}x - ${br} = ${b}x + ${wol}`, -n), `Oba znaki są odwrotne. Skoro dla $${br}$ ${odm(br, ['osoby', 'osób', 'osób'])} brakuje miejsc, osób jest więcej niż $${a}x$.`),
        zle(row(`${a}x + ${br} = ${b}x + ${wol}`, (br - wol) / (b - a)), 'Wolne miejsca oznaczają, że osób jest mniej niż krzeseł, więc trzeba je odjąć.'),
        zle(row(`${a}(x + ${br}) = ${b}(x - ${wol})`, (a * br + b * wol) / (b - a)), 'Dodajemy i odejmujemy osoby, a nie rzędy, więc nawias jest niepotrzebny.'),
        zle(row(`${a}x + ${b}x = ${br} + ${wol}`, (br + wol) / (a + b)), 'Nie dodajemy obu ustawień. Tę samą liczbę osób zapisujemy na dwa sposoby.'),
      ],
      podpowiedz: 'Zapisz liczbę osób na dwa sposoby. Czy osób jest więcej, czy mniej niż krzeseł?',
      explanation: [`Krzeseł jest $${a}x$, a dla $${br}$ ${odm(br, ['osoby', 'osób', 'osób'])} brakuje miejsc, więc osób jest $${a}x + ${br}$.`, `Przy $${b}x$ krzesłach $${wol}$ ${odm(wol, WOLNE)}, więc osób jest $${b}x - ${wol}$. To ta sama liczba.`],
    }),
  }),
});

export const MODELE: Szablon[] = [modelSuma, modelCena, modelDwa];
