// Szablony fali C (B-53): własności figur. Nierówności trójkąta i osi symetrii nie ma w ćwiczeniach w żadnym zadaniu CKE, tylko w arkuszach próbnych,
// dlatego: bez boków dających jeden możliwy trójkąt i bez figur z patyczków.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { potasuj, seeded } from '../../lib/los';
import { odm, zakres, zPrzestrzeni } from './przestrzen';
import { figury, trojkat, trojkaty, type P, type Tr } from './rysunkiC';
import type { Szablon } from './typy';
import { coKtory, jedn, op, pary, RZYM, trojki, typB, wolne, zla } from './wielkosci';

const D = 'figury-plaskie' as const;
const cm = jedn('cm');

type Boki = [number, number, number];
const BOKI = trojki(zakres(2, 9), zakres(3, 12), zakres(4, 18)).filter(([a, b, c]) => a <= b && b <= c && a < c) as Boki[];
const DOBRE = BOKI.filter(([a, b, c]) => a + b > c && a + b <= c + 3), ZLE = BOKI.filter(([a, b, c]) => a + b <= c && a + b >= c - 1 && a > 2);
const nierownosc = zPrzestrzeni({ id: 'nierownosc-trojkata', dzial: D, skill: 'Nierówność trójkąta', rodzina: 'nierownosc-trojkata', trudnosc: 2, dla: [] }, {
  nieDaSie: typB({
    dane: () => coKtory(2, ZLE).map((z, i) => ({ z, d: potasuj(seeded(`listewki${i}`), DOBRE).slice(0, 3), numer: i })),
    zadanie: ({ z, d }) => {
      const t = (x: Boki) => x.map((y) => `$${y}$`).join(', ');
      return {
        intro: ['Uczniowie próbowali zbudować trójkąty z listewek. Długości listewek podano w centymetrach.'], stem: 'Trójkąta nie da się zbudować z listewek o długościach',
        dobra: op(0, t(z)),
        zle: d.map((x, i) => ({ v: i + 1, text: t(x), why: `Dwie krótsze listewki mają razem $${x[0]} + ${x[1]} = ${x[0] + x[1]}$ cm, czyli więcej niż $${x[2]}$ cm. Trójkąt da się zbudować.` })),
        podpowiedz: 'Dodaj dwie krótsze długości i porównaj wynik z najdłuższą.',
        explanation: [`Dwie krótsze listewki: $${z[0]} + ${z[1]} = ${z[0] + z[1]}$ cm, a najdłuższa ma $${z[2]}$ cm.`, 'Suma dwóch krótszych musi być większa od najdłuższej, a tu nie jest.'],
      };
    },
  }),
  najdluzszy: typB({
    dane: () => pary(zakres(4, 12), zakres(5, 16)).filter(([a, b]) => a < b && wolne(a, b)),
    zadanie: ([a, b]) => ({
      intro: [`Dwa boki trójkąta mają długości $${a}$ cm i $${b}$ cm. Długość trzeciego boku w centymetrach jest liczbą całkowitą.`], stem: 'Trzeci bok ma długość co najwyżej',
      dobra: op(a + b - 1, cm(a + b - 1)),
      zle: [
        ...zla(a + b, cm, `Przy $${a + b}$ cm boki ułożyłyby się w jeden odcinek. Trzeci bok musi być krótszy od sumy.`),
        ...zla(b, cm, 'Trzeci bok może być dłuższy od obu podanych.'),
        ...zla(a + b - 2, cm, 'Da się wziąć jeszcze o jeden centymetr więcej.'),
        ...zla(b - a, cm, 'To różnica długości. Ona ogranicza trzeci bok z dołu, a nie z góry.'),
      ],
      podpowiedz: 'Każdy bok trójkąta jest krótszy od sumy dwóch pozostałych.',
      explanation: [`Trzeci bok musi być krótszy niż $${a} + ${b} = ${a + b}$ cm.`, `Największa liczba całkowita mniejsza od $${a + b}$ to $${a + b - 1}$.`],
    }),
  }),
  ileDlugosci: typB({
    dane: () => pary(zakres(3, 9), zakres(4, 14)).filter(([a, b]) => a < b && wolne(a, b)),
    zadanie: ([a, b]) => {
      const n = 2 * a - 1, l = (x: number) => `$${x}$`;
      return {
        intro: [`Dwa boki trójkąta mają długości $${a}$ cm i $${b}$ cm. Długość trzeciego boku w centymetrach jest liczbą całkowitą.`], stem: 'Liczba wszystkich możliwych długości trzeciego boku jest równa',
        dobra: op(n, l(n)),
        zle: [
          ...zla(n + 1, l, `Policzono też $${a + b}$ albo $${b - a}$ cm, a wtedy trójkąt nie powstanie.`),
          ...zla(n + 2, l, `Policzono też $${b - a}$ i $${a + b}$ cm, a wtedy trójkąt nie powstanie.`),
          ...zla(a + b - 1, l, 'Sprawdzono tylko, że trzeci bok jest krótszy od sumy. Musi być też dłuższy od różnicy.'),
          ...zla(n - 1, l, 'Pominięto jedną długość. Wypisz je po kolei.'),
        ],
        podpowiedz: 'Trzeci bok jest dłuższy od różnicy podanych boków i krótszy od ich sumy.',
        explanation: [`Trzeci bok jest dłuższy niż $${b} - ${a} = ${b - a}$ cm i krótszy niż $${a} + ${b} = ${a + b}$ cm.`, `Możliwe długości: od $${b - a + 1}$ do $${a + b - 1}$ cm, czyli $${a + b - 1} - ${b - a} = ${n}$ liczb.`],
      };
    },
  }),
});

/** Figury na kratce 6 na 6: liczba osi symetrii i opis, który jej nie zdradza. */
const FIG: { osi: 0 | 1 | 2 | 4; opis: string; p: P[] }[] = [
  { osi: 4, opis: 'kwadrat', p: [[1, 1], [5, 1], [5, 5], [1, 5]] },
  { osi: 4, opis: 'kwadrat ustawiony na wierzchołku', p: [[3, 0], [6, 3], [3, 6], [0, 3]] },
  { osi: 4, opis: 'krzyż o czterech jednakowych ramionach', p: [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]] },
  { osi: 4, opis: 'kwadrat ze ściętymi jednakowo czterema rogami', p: [[2, 0], [4, 0], [6, 2], [6, 4], [4, 6], [2, 6], [0, 4], [0, 2]] },
  { osi: 4, opis: 'gwiazda o czterech jednakowych ramionach', p: [[3, 0], [4, 2], [6, 3], [4, 4], [3, 6], [2, 4], [0, 3], [2, 2]] },
  { osi: 2, opis: 'prostokąt 6 na 4 kratki', p: [[0, 1], [6, 1], [6, 5], [0, 5]] },
  { osi: 2, opis: 'prostokąt 2 na 6 kratek', p: [[2, 0], [4, 0], [4, 6], [2, 6]] },
  { osi: 2, opis: 'romb o przekątnych 6 i 4 kratki', p: [[0, 3], [3, 1], [6, 3], [3, 5]] },
  { osi: 2, opis: 'litera H', p: [[0, 0], [2, 0], [2, 2], [4, 2], [4, 0], [6, 0], [6, 6], [4, 6], [4, 4], [2, 4], [2, 6], [0, 6]] },
  { osi: 2, opis: 'litera I z szeroką górą i dołem', p: [[1, 0], [5, 0], [5, 1], [4, 1], [4, 5], [5, 5], [5, 6], [1, 6], [1, 5], [2, 5], [2, 1], [1, 1]] },
  { osi: 2, opis: 'sześciokąt wydłużony w poziomie', p: [[1, 1], [5, 1], [6, 3], [5, 5], [1, 5], [0, 3]] },
  { osi: 2, opis: 'krzyż z długimi ramionami poziomymi i krótkimi pionowymi', p: [[2, 1], [4, 1], [4, 2], [6, 2], [6, 4], [4, 4], [4, 5], [2, 5], [2, 4], [0, 4], [0, 2], [2, 2]] },
  { osi: 1, opis: 'trapez równoramienny', p: [[1, 1], [5, 1], [6, 5], [0, 5]] },
  { osi: 1, opis: 'trójkąt równoramienny o podstawie 4 i wysokości 6 kratek', p: [[3, 0], [5, 6], [1, 6]] },
  { osi: 1, opis: 'strzałka skierowana w górę', p: [[3, 0], [6, 3], [4, 3], [4, 6], [2, 6], [2, 3], [0, 3]] },
  { osi: 1, opis: 'latawiec: czworokąt z dwiema parami równych boków sąsiednich', p: [[3, 0], [5, 2], [3, 6], [1, 2]] },
  { osi: 1, opis: 'kwadrat 4 na 4 kratki bez jednej ćwiartki', p: [[1, 1], [5, 1], [5, 5], [3, 5], [3, 3], [1, 3]] },
  { osi: 1, opis: 'litera T', p: [[0, 0], [6, 0], [6, 2], [4, 2], [4, 6], [2, 6], [2, 2], [0, 2]] },
  { osi: 1, opis: 'litera U', p: [[0, 0], [2, 0], [2, 4], [4, 4], [4, 0], [6, 0], [6, 6], [0, 6]] },
  { osi: 1, opis: 'domek: kwadrat z trójkątnym dachem', p: [[3, 0], [5, 2], [5, 6], [1, 6], [1, 2]] },
  { osi: 1, opis: 'schodki o trzech jednakowych stopniach', p: [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [6, 4], [6, 6], [0, 6]] },
  { osi: 1, opis: 'trójkąt prostokątny o przyprostokątnych po 5 kratek', p: [[0, 0], [5, 5], [0, 5]] },
  { osi: 0, opis: 'równoległobok, który nie jest prostokątem ani rombem', p: [[2, 1], [6, 1], [4, 5], [0, 5]] },
  { osi: 0, opis: 'dwa jednakowe prostokąty 4 na 2 kratki, dolny przesunięty w prawo o 2 kratki', p: [[0, 1], [4, 1], [4, 3], [6, 3], [6, 5], [2, 5], [2, 3], [0, 3]] },
  { osi: 0, opis: 'litera L z dłuższym ramieniem pionowym', p: [[1, 0], [3, 0], [3, 4], [5, 4], [5, 6], [1, 6]] },
  { osi: 0, opis: 'trapez prostokątny', p: [[1, 1], [4, 1], [6, 5], [1, 5]] },
  { osi: 0, opis: 'trójkąt prostokątny o przyprostokątnych 6 i 4 kratki', p: [[0, 1], [6, 5], [0, 5]] },
  { osi: 0, opis: 'litera F', p: [[1, 0], [5, 0], [5, 1], [2, 1], [2, 2], [4, 2], [4, 3], [2, 3], [2, 6], [1, 6]] },
  { osi: 0, opis: 'wiatraczek z czterech jednakowych skrzydeł', p: [[1, 0], [4, 0], [4, 1], [6, 1], [6, 4], [5, 4], [5, 6], [2, 6], [2, 5], [0, 5], [0, 2], [1, 2]] },
];
const numery = (f: (o: number) => boolean) => FIG.flatMap((x, i) => (f(x.osi) ? [i] : []));
/** Ile osi, słownie: „nie ma osi symetrii”, „ma jedną oś”. */
const slownie = (n: number) => (n === 0 ? 'nie ma osi symetrii' : `ma $${n}$ ${odm(n, ['oś', 'osie', 'osi'])} symetrii`);
/** Cztery figury: jedna z cechą i trzy bez niej, na miejscu zależnym od numeru wariantu. */
const czworki = (cel: number[], reszta: number[], ile: number, nazwa: string) => zakres(0, ile - 1).map((i) => {
  const d = cel[i % cel.length], z = potasuj(seeded(`${nazwa}${i}`), reszta).slice(0, 3), m = Math.floor(i / 3) % 4;
  return { f: [...z.slice(0, m), d, ...z.slice(m)], m };
});
const OSOBNO = numery((o) => o > 0);
const osie = zPrzestrzeni({ id: 'osie-symetrii', dzial: D, skill: 'Osie symetrii figury', rodzina: 'osie-symetrii', trudnosc: 2, dla: [] }, {
  ileOsi: typB({
    dane: () => OSOBNO.map((i) => [i]),
    zadanie: ([i]) => {
      const n = FIG[i].osi, t = (x: number) => `$${x}$`;
      return {
        intro: ['Na rysunku przedstawiono figurę narysowaną na kratce.'], figure: figury([FIG[i]]), stem: 'Liczba osi symetrii tej figury jest równa',
        dobra: op(n, t(n)),
        zle: [
          ...(n === 4 ? [{ v: 2, text: t(2), why: 'Znaleziono osie pionową i poziomą. Sprawdź jeszcze proste ukośne.' }, { v: 1, text: t(1), why: 'Ta figura ma więcej niż jedną oś. Obróć w myślach kartkę i sprawdź inne proste.' }, { v: 8, text: t(8), why: 'Każdą oś policzono dwa razy.' }] : []),
          ...(n === 2 ? [{ v: 1, text: t(1), why: 'Znaleziono jedną oś. Sprawdź też prostą prostopadłą do niej.' }, { v: 4, text: t(4), why: 'Policzono też proste ukośne. Po złożeniu wzdłuż nich połowy się nie pokryją.' }, { v: 3, text: t(3), why: 'Jedna z tych prostych nie jest osią. Po złożeniu wzdłuż niej połowy się nie pokryją.' }] : []),
          ...(n === 1 ? [{ v: 2, text: t(2), why: 'Jedna z tych prostych nie jest osią. Po złożeniu wzdłuż niej połowy się nie pokryją.' }, { v: 4, text: t(4), why: 'Tyle osi ma kwadrat. Ta figura ma ich mniej.' }, { v: 3, text: t(3), why: 'Nie każda prosta przez środek figury jest osią symetrii.' }] : []),
        ],
        podpowiedz: 'Sprawdź prostą pionową, poziomą i obie ukośne. Czy po złożeniu wzdłuż każdej z nich połowy się pokryją?',
        explanation: [n === 4 ? 'Osiami są prosta pionowa, pozioma i dwie ukośne.' : n === 2 ? 'Osiami są dwie prostopadłe proste przez środek figury. Pozostałe nie dzielą jej na pokrywające się połowy.' : 'Tylko jedna prosta dzieli tę figurę na połowy, które po złożeniu się pokryją.', `Figura ${slownie(n)}.`],
      };
    },
  }),
  dwie: typB({
    dane: () => czworki(numery((o) => o === 2), numery((o) => o !== 2), 36, 'dwie'),
    zadanie: ({ f, m }) => ({
      intro: ['Na rysunku przedstawiono cztery figury narysowane na kratce.'], figure: figury(f.map((i) => FIG[i])), stem: 'Dokładnie dwie osie symetrii ma figura',
      dobra: op(m + 1, RZYM[m]), poKolei: true,
      zle: f.flatMap((i, x) => (x === m ? [] : [{ v: x + 1, text: RZYM[x], why: `Figura ${RZYM[x]} ${slownie(FIG[i].osi)}.` }])),
      podpowiedz: 'Dla każdej figury sprawdź prostą pionową, poziomą i obie ukośne.',
      explanation: [`Figura ${RZYM[m]} ma dwie osie symetrii.`, ...f.flatMap((i, x) => (x === m ? [] : [`Figura ${RZYM[x]} ${slownie(FIG[i].osi)}.`]))],
    }),
  }),
  zadnej: typB({
    dane: () => czworki(numery((o) => o === 0), numery((o) => o > 0), 36, 'zadnej'),
    zadanie: ({ f, m }) => ({
      intro: ['Na rysunku przedstawiono cztery figury narysowane na kratce.'], figure: figury(f.map((i) => FIG[i])), stem: 'Osi symetrii nie ma figura',
      dobra: op(m + 1, RZYM[m]), poKolei: true,
      zle: f.flatMap((i, x) => (x === m ? [] : [{ v: x + 1, text: RZYM[x], why: `Figura ${RZYM[x]} ${slownie(FIG[i].osi)}.` }])),
      podpowiedz: 'Dla każdej figury sprawdź prostą pionową, poziomą i obie ukośne. Obrót to nie to samo co odbicie.',
      explanation: [`Figura ${RZYM[m]} nie ma osi symetrii: przy żadnym złożeniu połowy się nie pokryją.`, ...f.flatMap((i, x) => (x === m ? [] : [`Figura ${RZYM[x]} ${slownie(FIG[i].osi)}.`]))],
    }),
  }),
});

/** Kąty od 50 stopni, żeby dwa podpisy mieściły się obok siebie w małym trójkącie. */
const KATY = [[50, 60, 70], [50, 55, 75], [55, 60, 65], [52, 58, 70], [54, 60, 66], [50, 58, 72], [52, 62, 66]];
const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const GREKA = ['α', 'β', 'γ'];
/** Boki [AB, BC, CA] czytelnego trójkąta: kąty od 35 do 100 stopni. */
const kat = (a: number, b: number, c: number) => (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
const TROJ = trojki(zakres(6, 14), zakres(6, 14), zakres(6, 14)).filter(([x, y, z]) => new Set([x, y, z]).size === 3 && Math.max(x, y, z) / Math.min(x, y, z) <= 1.5 && [kat(y, x, z), kat(z, x, y), kat(x, y, z)].every((k) => k >= 36 && k <= 95)) as Boki[];
/** Drugi trójkąt: wierzchołek i-ty odpowiada wierzchołkowi p[i] trójkąta ABC. */
const drugi = (b: Boki, p: number[], podst: number): Pick<Tr, 'p' | 'katy'> => {
  const k = [kat(b[1], b[0], b[2]), kat(b[2], b[0], b[1]), kat(b[0], b[1], b[2])];
  return { p: trojkat(k[p[0]], k[p[1]], podst, 0), katy: p.map((i) => GREKA[i]) as [string, string, string] };
};
/** Bok między wierzchołkami i, j trójkąta ABC: 0 to AB, 1 to BC, 2 to CA. */
const miedzy = (i: number, j: number) => (i + j === 1 ? 0 : i + j === 3 ? 1 : 2);
const przyst = zPrzestrzeni({ id: 'przystawanie-trojkatow', dzial: D, skill: 'Przystawanie trójkątów', rodzina: 'przystawanie-trojkatow', trudnosc: 2, dla: ['cke-2019-kwiecien#11', 'cke-2019-czerwiec#12'] }, {
  ktory: typB({
    dane: () => coKtory(5, KATY.flatMap((k) => PERM.flatMap((p) => [7, 8, 9, 10, 11].map((s) => ({ k: p.map((i) => k[i]), s }))))).map((x, i) => ({ ...x, m: i % 4, o: i % 6 })),
    zadanie: ({ k: [x, y, w], s, m, o }) => {
      // Dobry: ten sam bok między tymi samymi kątami (w odbiciu). Złe: bok przy innym kącie albo inna długość.
      const zle = PERM[o].map((i) => [[x, w, s], [y, w, s], [x, y, s + 1]][i]), t = [...zle.slice(0, m), [y, x, s], ...zle.slice(m)];
      // Wspólna skala dla czterech trójkątów, dobrana do najwyższego.
      const sn = (g: number) => Math.sin((g * Math.PI) / 180), skala = Math.min(126 / (s + 1), ...t.map(([a, b, d]) => (97 * sn(a + b)) / (sn(a) * sn(b) * d)));
      const opis = ([a, b, d]: number[]) => `bok ${d} między kątami ${a}° i ${b}°`;
      return {
        intro: [`W trójkącie $ABC$ bok $AB$ ma długość $${s}$ cm, kąt przy wierzchołku $A$ ma miarę $${x}°$, a kąt przy wierzchołku $B$ ma miarę $${y}°$. Na rysunku przedstawiono cztery inne trójkąty. Długości podano w centymetrach.`],
        figure: trojkaty(t.map(([a, b, d], i) => ({ p: trojkat(a, b, d * skala, 0), katy: [`${a}°`, `${b}°`, ''], boki: [String(d)], podpis: RZYM[i] })), 2, 137.5, `Cztery trójkąty, w każdym podano jeden bok i kąty na jego końcach. ${t.map((q, i) => `${RZYM[i]}: ${opis(q)}`).join('. ')}.`),
        stem: 'Do trójkąta $ABC$ przystaje trójkąt',
        dobra: op(m + 1, RZYM[m]), poKolei: true,
        zle: t.flatMap((q, i) => (i === m ? [] : [{ v: i + 1, text: RZYM[i], why: q[2] !== s ? `Kąty się zgadzają, ale bok ma $${q[2]}$ cm zamiast $${s}$ cm. Trójkąt jest większy.` : `Na końcach boku długości $${s}$ cm są tu kąty $${q[0]}°$ i $${q[1]}°$, a powinny być $${x}°$ i $${y}°$.` }])),
        podpowiedz: `Szukaj boku długości $${s}$ cm i sprawdź, jakie kąty leżą na jego końcach.`,
        explanation: ['Dwa trójkąty są przystające, gdy mają równy bok i równe kąty na jego końcach (cecha kąt–bok–kąt).', `W trójkącie ${RZYM[m]} bok $${s}$ cm leży między kątami $${x}°$ i $${y}°$, tak jak w trójkącie $ABC$.`],
      };
    },
  }),
  ktoryBok: typB({
    dane: () => coKtory(25, TROJ).flatMap((b, i) => [0, 1, 2].map((q) => ({ b, p: PERM[1 + ((i + q) % 5)], q }))),
    zadanie: ({ b, p, q }) => {
      const N = ['AB', 'BC', 'AC'], M = 'KLM', bok = (i: number, j: number) => [M[i], M[j]].sort().join(''), konce = [[0, 1], [1, 2], [0, 2]][q], d = konce.map((x) => p.indexOf(x));
      const k = [kat(b[1], b[0], b[2]), kat(b[2], b[0], b[1])], j = 100 / Math.max(...b);
      return {
        intro: ['Trójkąty $ABC$ i $KLM$ przedstawione na rysunku są przystające. Równe kąty oznaczono tymi samymi literami.'],
        figure: trojkaty([{ p: trojkat(k[0], k[1], j * b[0], 0), katy: GREKA as [string, string, string], wierz: ['A', 'B', 'C'] }, { ...drugi(b, p, j * b[miedzy(p[0], p[1])]), wierz: ['K', 'L', 'M'] }], 2, 190, `Trójkąt ABC: kąt α przy A, kąt β przy B, kąt γ przy C. Trójkąt KLM: kąt ${GREKA[p[0]]} przy K, kąt ${GREKA[p[1]]} przy L, kąt ${GREKA[p[2]]} przy M.`),
        stem: `Bokowi $${N[q]}$ odpowiada bok`,
        dobra: op(0, `$${bok(d[0], d[1])}$`),
        zle: [
          ...[[0, 1], [1, 2], [0, 2]].filter(([i, j]) => bok(i, j) !== bok(d[0], d[1])).map(([i, j], x) => ({ v: x + 1, text: `$${bok(i, j)}$`, why: `Na końcach boku $${bok(i, j)}$ leżą kąty ${GREKA[p[i]]} i ${GREKA[p[j]]}, a na końcach $${N[q]}$ ${GREKA[konce[0]]} i ${GREKA[konce[1]]}.` })),
          { v: 3, text: `$${N[(q + 1) % 3]}$`, why: 'To bok tego samego trójkąta, a szukamy boku w trójkącie $KLM$.' },
        ],
        podpowiedz: `Jakie kąty leżą na końcach boku $${N[q]}$? Znajdź je w drugim trójkącie.`,
        explanation: [`Na końcach boku $${N[q]}$ leżą kąty ${GREKA[konce[0]]} i ${GREKA[konce[1]]}.`, `W trójkącie $KLM$ te kąty leżą przy wierzchołkach $${M[d[0]]}$ i $${M[d[1]]}$, więc szukany bok to $${bok(d[0], d[1])}$.`],
      };
    },
  }),
  ileMa: typB({
    dane: () => coKtory(20, TROJ).flatMap((b, i) => [0, 1, 2].map((q) => ({ b, p: PERM[1 + ((i + 2 * q) % 5)], q }))),
    zadanie: ({ b, p, q }) => {
      const M = 'PQR', [i, j] = [[0, 1], [1, 2], [0, 2]][q], nr = miedzy(p[i], p[j]), N = ['AB', 'BC', 'AC'], bok = `${M[i]}${M[j]}`, inne = [0, 1, 2].filter((x) => x !== nr);
      const k = [kat(b[1], b[0], b[2]), kat(b[2], b[0], b[1])], skala = 100 / Math.max(...b), s1 = skala * b[0], s2 = skala * b[miedzy(p[0], p[1])];
      return {
        intro: ['Trójkąty $ABC$ i $PQR$ przedstawione na rysunku są przystające. Równe kąty oznaczono tymi samymi literami. Długości podano w centymetrach.'],
        figure: trojkaty([{ p: trojkat(k[0], k[1], s1, 0), katy: GREKA as [string, string, string], wierz: ['A', 'B', 'C'], boki: b.map(String) as [string, string, string] }, { ...drugi(b, p, s2), wierz: ['P', 'Q', 'R'] }], 2, 190, `Trójkąt ABC: AB ma ${b[0]}, BC ma ${b[1]}, AC ma ${b[2]}; kąt α przy A, kąt β przy B, kąt γ przy C. Trójkąt PQR: kąt ${GREKA[p[0]]} przy P, kąt ${GREKA[p[1]]} przy Q, kąt ${GREKA[p[2]]} przy R.`),
        stem: `Bok $${bok}$ ma długość`,
        dobra: op(b[nr], cm(b[nr])),
        zle: [
          ...inne.map((x) => ({ v: b[x], text: cm(b[x]), why: `To długość boku $${N[x]}$. Na końcach boku $${bok}$ leżą inne kąty.` })),
          { v: b[inne[0]] + b[inne[1]], text: cm(b[inne[0]] + b[inne[1]]), why: 'To suma dwóch boków. Bok trójkąta jest od niej krótszy.' },
          { v: b[0] + b[1] + b[2], text: cm(b[0] + b[1] + b[2]), why: 'To obwód trójkąta, a pytanie dotyczy jednego boku.' },
        ],
        podpowiedz: `Jakie kąty leżą na końcach boku $${bok}$? Znajdź je w trójkącie $ABC$.`,
        explanation: [`Na końcach boku $${bok}$ leżą kąty ${GREKA[p[i]]} i ${GREKA[p[j]]}.`, `W trójkącie $ABC$ między tymi kątami leży bok $${N[nr]}$, więc $${bok}$ ma $${b[nr]}$ cm.`],
      };
    },
  }),
});

export const WLASNOSCI: Szablon[] = [nierownosc, osie, przyst];
