// Szablony fali C (B-53): siatki, krawędzie i budowa brył. Treści własne, typy zadań jak w arkuszach CKE.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { potasuj, seeded } from '../../lib/los';
import { odm, zakres, zPrzestrzeni } from './przestrzen';
import { fragment, graniastoslupN, ostroslup, siatkaSz, type Pole } from './rysunkiC';
import type { Szablon } from './typy';
import { coKtory, jedn, op, pary, trojki, typB, wolne, zla } from './wielkosci';

const D = 'bryly' as const;
const cm = jedn('cm');
const ile = (f: readonly [string, string, string]) => (x: number) => `$${x}$ ${odm(x, f)}`;
const krawedzi = ile(['krawędź', 'krawędzie', 'krawędzi']), scian = ile(['ścianę', 'ściany', 'ścian']);
const KATY: Record<number, string> = { 2: '', 3: 'trójkąt', 4: 'czworokąt', 5: 'pięciokąt', 6: 'sześciokąt', 7: 'siedmiokąt', 8: 'ośmiokąt', 9: 'dziewięciokąt', 10: 'dziesięciokąt', 11: 'jedenastokąt', 12: 'dwunastokąt', 13: 'trzynastokąt', 14: 'czternastokąt' };

/** g: graniastosłup, o: ostrosłup. */
const G = 'graniastosłup', O = 'ostrosłup';
const krawedzieS = zPrzestrzeni({ id: 'krawedzie-i-sciany', dzial: D, skill: 'Krawędzie, ściany i wierzchołki brył', rodzina: 'krawedzie-i-wierzcholki', trudnosc: 1, dla: ['cke-2023-maj#9'] }, {
  krawedzie: typB({
    dane: () => pary([G, O], zakres(3, 15)).filter(([b, n]) => ![16, 30, 32].includes(b === G ? 2 * n : n + 1)), // liczby z zadania CKE
    zadanie: ([b, n]) => {
      const g = b === G, w = g ? 2 * n : n + 1, k = g ? 3 * n : 2 * n;
      return {
        intro: [`Pewien ${b} ma $${w}$ ${odm(w, ['wierzchołek', 'wierzchołki', 'wierzchołków'])}.`], stem: `Ten ${b} ma`,
        dobra: op(k, krawedzi(k)),
        zle: [
          ...zla(g ? 2 * n : n, krawedzi, g ? 'Policzono krawędzie obu podstaw bez krawędzi bocznych.' : 'Policzono tylko krawędzie podstawy albo tylko boczne.'),
          ...zla(2 * w, krawedzi, 'Na każdy wierzchołek policzono po dwie krawędzie, a tak nie jest.'),
          ...zla(g ? 2 * (w - 1) : (3 * w) / 2, krawedzi, `Tyle krawędzi miałby ${g ? O : G} o tej liczbie wierzchołków.`),
          ...zla(w, krawedzi, 'To liczba wierzchołków, a nie krawędzi.'),
        ],
        podpowiedz: 'Ustal najpierw, jaki wielokąt jest w podstawie.',
        explanation: g ? [`Wierzchołki leżą w dwóch podstawach: $${w} : 2 = ${n}$, więc podstawa ma $${n}$ ${odm(n, ['bok', 'boki', 'boków'])}.`, `Krawędzie: $2 \\cdot ${n} + ${n} = ${k}$.`] : [`Jeden wierzchołek jest na górze: $${w} - 1 = ${n}$, więc podstawa ma $${n}$ ${odm(n, ['bok', 'boki', 'boków'])}.`, `Krawędzie: $${n} + ${n} = ${k}$.`],
      };
    },
  }),
  sciany: typB({
    dane: () => pary([G, O], zakres(3, 14)).filter(([b, n]) => ![16, 30].includes(b === G ? 3 * n : 2 * n)),
    zadanie: ([b, n]) => {
      const g = b === G, k = g ? 3 * n : 2 * n, s = g ? n + 2 : n + 1;
      return {
        intro: [`Pewien ${b} ma $${k}$ ${odm(k, ['krawędź', 'krawędzie', 'krawędzi'])}.`], stem: `Ten ${b} ma`,
        dobra: op(s, scian(s)),
        zle: [
          ...zla(n, scian, `Policzono tylko ściany boczne, bez ${g ? 'dwóch podstaw' : 'podstawy'}.`),
          ...zla(g ? n + 1 : n + 2, scian, g ? 'Graniastosłup ma dwie podstawy, a policzono jedną.' : 'Ostrosłup ma jedną podstawę, a policzono dwie.'),
          ...zla(k, scian, 'To liczba krawędzi, a nie ścian.'),
          ...zla(g ? 2 * n : 2 * n - 1, scian, 'Źle ustalono, ile boków ma podstawa.'),
        ],
        podpowiedz: g ? 'W graniastosłupie krawędzi jest trzy razy więcej niż boków podstawy.' : 'W ostrosłupie krawędzi jest dwa razy więcej niż boków podstawy.',
        explanation: [`Podstawa ma $${k} : ${g ? 3 : 2} = ${n}$ ${odm(n, ['bok', 'boki', 'boków'])}, więc tyle jest ścian bocznych.`, `Ściany: $${n} + ${g ? 2 : 1} = ${s}$.`],
      };
    },
  }),
  podstawa: typB({
    dane: () => pary([G, O], zakres(4, 12)),
    zadanie: ([b, n]) => {
      const g = b === G, s = g ? n + 2 : n + 1, t = (x: number) => KATY[x];
      return {
        intro: [`Pewien ${b} ma $${s}$ ${odm(s, ['ścianę', 'ściany', 'ścian'])}.`], stem: `Podstawą tego ${b}a jest`,
        dobra: op(n, t(n)),
        zle: [
          ...zla(s, t, 'To liczba wszystkich ścian. Nie wszystkie są boczne.'),
          ...zla(g ? n + 1 : n - 1, t, g ? 'Odjęto jedną podstawę, a graniastosłup ma dwie.' : 'Odjęto dwie podstawy, a ostrosłup ma jedną.'),
          ...zla(g ? n - 1 : n + 2, t, 'Źle ustalono, ile jest ścian bocznych.'),
        ],
        podpowiedz: 'Każdy bok podstawy to jedna ściana boczna. Ile ścian to podstawy?',
        explanation: [`Ściany boczne: $${s} - ${g ? 2 : 1} = ${n}$, więc podstawa ma $${n}$ ${odm(n, ['bok', 'boki', 'boków'])}.`],
      };
    },
  }),
});

const suma = zPrzestrzeni({ id: 'suma-krawedzi', dzial: D, skill: 'Suma długości krawędzi', rodzina: 'suma-krawedzi', trudnosc: 2, dla: ['cke-2021-czerwiec#14', 'cke-2019-czerwiec#14', 'cke-2019-kwiecien#15'] }, {
  suma: typB({
    dane: () => pary(zakres(4, 14), zakres(5, 18)).filter(([a, b]) => b > a * 0.75 && a !== b && b < 2.5 * a && wolne(a, b)),
    zadanie: ([a, b]) => ({
      intro: ['Na rysunku przedstawiono ostrosłup prawidłowy czworokątny. Długości krawędzi podano w centymetrach.'],
      figure: ostroslup(a, { kr: b }), stem: 'Suma długości wszystkich krawędzi tego ostrosłupa jest równa',
      dobra: op(4 * (a + b), cm(4 * (a + b))),
      zle: [
        ...zla(a + b, cm, 'Dodano po jednej krawędzi każdego rodzaju, a jest ich po cztery.'),
        ...zla(4 * a + b, cm, 'Policzono jedną krawędź boczną, a są cztery.'),
        ...zla(4 * b, cm, 'To tylko krawędzie boczne. Brakuje krawędzi podstawy.'),
        ...zla(8 * a + 4 * b, cm, 'Policzono dwie podstawy, a ostrosłup ma jedną.'),
      ],
      podpowiedz: 'Policz, ile jest krawędzi podstawy, a ile bocznych.',
      explanation: [`Krawędzie podstawy: $4 \\cdot ${a} = ${4 * a}$ cm.`, `Krawędzie boczne: $4 \\cdot ${b} = ${4 * b}$ cm.`, `Razem: $${4 * a} + ${4 * b} = ${4 * (a + b)}$ cm.`],
    }),
  }),
  krawedz: typB({
    dane: () => pary(zakres(3, 12), zakres(4, 16)).filter(([a, h]) => a !== h && h <= 3 * a),
    zadanie: ([a, h]) => {
      const S = 6 * a + 3 * h;
      return {
        intro: [`Na rysunku przedstawiono graniastosłup prawidłowy trójkątny. Długość krawędzi podstawy podano w centymetrach. Suma długości wszystkich krawędzi tego graniastosłupa jest równa $${S}$ cm.`],
        figure: graniastoslupN(3, 0, 'prawidłowy trójkątny', a), stem: 'Krawędź boczna tego graniastosłupa ma długość',
        dobra: op(h, cm(h)),
        zle: [
          ...zla(h + a, cm, 'Odjęto krawędzie jednej podstawy, a graniastosłup ma dwie.'),
          ...zla(3 * h, cm, 'To suma trzech krawędzi bocznych. Trzeba ją jeszcze podzielić.'),
          ...zla(S / 9, cm, 'Podzielono przez liczbę krawędzi, jakby wszystkie były równe.'),
          ...zla(S - 6 * a - h, cm, 'Od sumy trzeba odjąć krawędzie podstaw, a resztę podzielić przez trzy.'),
        ],
        podpowiedz: 'Graniastosłup trójkątny ma sześć krawędzi podstaw i trzy boczne.',
        explanation: [`Krawędzie podstaw: $6 \\cdot ${a} = ${6 * a}$ cm.`, `Trzy krawędzie boczne: $${S} - ${6 * a} = ${3 * h}$ cm, więc jedna ma $${3 * h} : 3 = ${h}$ cm.`],
      };
    },
  }),
  siatka: typB({
    dane: () => coKtory(3, trojki(zakres(5, 14), zakres(3, 10), zakres(2, 8)).filter(([a, b, c]) => b > c && a > b && a / c <= 4 && wolne(a, b, c) && (b + c) / a <= 1.3)),
    zadanie: ([a, b, c]) => ({
      intro: ['Na rysunku przedstawiono fragment siatki prostopadłościanu. Długości podano w centymetrach.'],
      figure: fragment(a, b, c), stem: 'Suma długości wszystkich krawędzi tego prostopadłościanu jest równa',
      dobra: op(4 * (a + b + c), cm(4 * (a + b + c))),
      zle: [
        ...zla(a + b + c, cm, 'Dodano po jednej krawędzi, a każda długość występuje cztery razy.'),
        ...zla(2 * (a + b + c), cm, 'Każda długość występuje cztery razy, a nie dwa.'),
        ...zla(a * b * c, cm, 'To objętość, a nie suma długości krawędzi.'),
        ...zla(2 * (a + b) + 2 * (a + c), cm, 'Dodano obwody dwóch narysowanych prostokątów, a bryła ma więcej krawędzi.'),
      ],
      podpowiedz: 'Z dwóch prostokątów odczytasz wszystkie trzy wymiary bryły.',
      explanation: [`Wymiary bryły: $${a}$ cm, $${b}$ cm i $${c}$ cm. Każda długość występuje cztery razy.`, `Suma: $4 \\cdot (${a} + ${b} + ${c}) = ${4 * (a + b + c)}$ cm.`],
    }),
  }),
});

// ---------- składanie sześcianu ----------
type Strona = 'g' | 'd' | 'l' | 'p';
type Sciana = { n: number[]; r: number[]; d: number[] };
const razy = (a: number[], s: number) => a.map((x) => x * s || 0);
const suma3 = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);
/** Składa siatkę: kierunek każdej ściany w przestrzeni. `undefined`, gdy dwie ściany się nakładają. */
function zloz(p: Pole[]): Sciana[] | undefined {
  const w = new Map<number, Sciana>([[0, { n: [0, 0, 1], r: [1, 0, 0], d: [0, -1, 0] }]]);
  for (const i of w.keys()) p.forEach(([x, y], k) => {
    const { n, r, d } = w.get(i)!, dx = x - p[i][0], dy = y - p[i][1];
    if (w.has(k) || Math.abs(dx) + Math.abs(dy) !== 1) return;
    w.set(k, dx === 1 ? { n: r, r: razy(n, -1), d } : dx === -1 ? { n: razy(r, -1), r: n, d } : dy === 1 ? { n: d, r, d: razy(n, -1) } : { n: razy(d, -1), r, d: n });
  });
  const s = p.map((_, i) => w.get(i));
  return s.every((x) => x) && new Set(s.map((x) => x!.n.join())).size === 6 ? (s as Sciana[]) : undefined;
}
/** Wszystkie siatki sześcianu, także obrócone i odbite, najwyżej 5 kolumn i 4 wiersze. Bez schodków 2–2–2: ta siatka jest w arkuszu próbnym. */
const SIATKI_SZ = (() => {
  const kl = (p: Pole[]) => { const a = Math.min(...p.map((q) => q[0])), b = Math.min(...p.map((q) => q[1])); return p.map(([x, y]): Pole => [x - a, y - b]).sort((q, s) => q[1] - s[1] || q[0] - s[0]); };
  let zbior = new Map<string, Pole[]>([['0,0', [[0, 0]]]]);
  for (let n = 1; n < 6; n++) {
    const nast = new Map<string, Pole[]>();
    for (const p of zbior.values()) for (const [x, y] of p) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (p.some((q) => q[0] === x + dx && q[1] === y + dy)) continue;
      const q = kl([...p, [x + dx, y + dy]]);
      nast.set(q.join(';'), q);
    }
    zbior = nast;
  }
  const schodki = (p: Pole[]) => [0, 1, 2, 3].every((k) => p.filter((q) => q[0] === k).length <= 2) && new Set(p.map((q) => q[1])).size === 3 && new Set(p.map((q) => q[0])).size === 4 && [0, 1, 2].every((k) => p.filter((q) => q[1] === k).length === 2);
  return [...zbior.values()].filter((p) => Math.max(...p.map((q) => q[0])) < 5 && Math.max(...p.map((q) => q[1])) < 4 && !schodki(p) && zloz(p)).sort((a, b) => (a.join() < b.join() ? -1 : 1));
})();
const naprzeciw = (p: Pole[], i: number) => { const s = zloz(p)!; return s.findIndex((x) => x.n.join() === razy(s[i].n, -1).join()); };
const STRONY: [Strona, number, number][] = [['g', 0, -1], ['d', 0, 1], ['l', -1, 0], ['p', 1, 0]];
/** Boki na brzegu siatki: pole, strona i miejsce w przestrzeni po złożeniu. */
const brzegi = (p: Pole[]) => { const s = zloz(p)!; return p.flatMap(([x, y], i) => STRONY.filter(([, dx, dy]) => !p.some((q) => q[0] === x + dx && q[1] === y + dy)).map(([b, dx, dy]) => ({ i, b, gdzie: suma3(s[i].n, dx ? razy(s[i].r, dx) : razy(s[i].d, dy)).join(), kon: [[x + (dx === 1 ? 1 : 0), y + (dy === 1 ? 1 : 0)], [x + (dx === -1 ? 0 : 1), y + (dy === -1 ? 0 : 1)]].map(String) }))); };
/** Bok k, jego para i trzy inne boki, w stałej kolejności od lewej do prawej. */
const bokiDane = () => coKtory(5, SIATKI_SZ.flatMap((p, nr) => {
  const b = brzegi(p);
  return b.flatMap((k, i) => {
    const j = b.findIndex((x, y) => y !== i && x.gdzie === k.gdzie);
    if (i > j || k.kon.some((q) => b[j].kon.includes(q))) return []; // boki stykające się już na siatce byłyby oczywiste
    const inne = potasuj(seeded(`boki${nr}/${i}`), b.map((_, y) => y).filter((y) => y !== i && y !== j)).slice(0, 3);
    const czworka = [j, ...inne].sort((x, y) => p[b[x].i][0] - p[b[y].i][0] || p[b[x].i][1] - p[b[y].i][1] || x - y);
    // Podpisy przy sąsiednich bokach w narożniku nachodziłyby na siebie.
    const srod = (x: number): Pole => { const [px, py] = p[b[x].i], s = b[x].b; return [px + (s === 'l' ? -0.22 : s === 'p' ? 1.22 : 0.5), py + (s === 'g' ? -0.18 : s === 'd' ? 1.24 : 0.5)]; };
    const ps = [i, ...czworka].map(srod);
    if (ps.some((u, x) => ps.slice(x + 1).some((v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.45))) return [];
    return [{ p, k: [k.i, k.b] as [number, Strona], b: czworka.map((x): [number, Strona] => [b[x].i, b[x].b]), dobra: czworka.indexOf(j) }];
  });
}));

const skladanie = zPrzestrzeni({ id: 'skladanie-szescianu', dzial: D, skill: 'Składanie sześcianu z siatki', rodzina: 'skladanie-siatki', trudnosc: 3, dla: ['cke-2020-czerwiec#9'] }, {
  naprzeciw: typB({
    dane: () => coKtory(3, SIATKI_SZ.flatMap((p) => zakres(0, 5).map((i) => ({ p, i })))),
    zadanie: ({ p, i }) => {
      const Z = 'ABCDEF', o = naprzeciw(p, i), t = (x: number) => `$${Z[x]}$`, styka = (x: number) => Math.abs(p[x][0] - p[i][0]) + Math.abs(p[x][1] - p[i][1]) === 1;
      return {
        intro: ['Na rysunku przedstawiono siatkę sześcianu. Ściany oznaczono literami.'], figure: siatkaSz(p, [...Z]), stem: `Po złożeniu sześcianu naprzeciwko ściany ${t(i)} znajdzie się ściana`,
        dobra: op(o + 1, t(o)),
        zle: zakres(0, 5).filter((x) => x !== i && x !== o).map((x) => ({ v: x + 1, text: t(x), why: styka(x) ? `Ściana ${t(x)} ma z ${t(i)} wspólny bok już na siatce, więc po złożeniu będą obok siebie.` : `Po złożeniu ściana ${t(x)} zetknie się bokiem ze ścianą ${t(i)}, więc nie leży naprzeciwko.` })),
        podpowiedz: 'W jednym rzędzie lub kolumnie naprzeciw siebie są ściany oddzielone dokładnie jedną ścianą. Od niej zacznij.',
        explanation: [`Wybierz ścianę ${t(i)} jako spód i zaginaj pozostałe po kolei.`, `Cztery ściany stykają się z nią bokiem: ${zakres(0, 5).filter((x) => x !== i && x !== o).map(t).join(', ')}. Zostaje ściana ${t(o)}.`],
      };
    },
  }),
  boki: typB({
    dane: bokiDane,
    zadanie: ({ p, k, b, dobra }) => ({
      intro: ['Na rysunku przedstawiono siatkę sześcianu. Jeden bok oznaczono literą $k$, a cztery inne boki numerami.'],
      figure: siatkaSz(p, [], [[...k, 'k'], ...b.map(([i, s], x): [number, Strona, string] => [i, s, String(x + 1)])]), stem: 'Po złożeniu sześcianu bok $k$ pokryje się z bokiem oznaczonym numerem',
      dobra: op(dobra + 1, `$${dobra + 1}$`),
      zle: zakres(0, 3).filter((x) => x !== dobra).map((x) => ({ v: x + 1, text: `$${x + 1}$`, why: `Bok numer $${x + 1}$ pokryje się z innym bokiem siatki. Zegnij ściany po kolei, zaczynając od tej z bokiem $k$.` })),
      podpowiedz: 'Wybierz jedną ścianę jako spód i w myślach zaginaj pozostałe. Śledź tylko ścianę z bokiem $k$.',
      explanation: ['Po złożeniu każdy bok na brzegu siatki łączy się dokładnie z jednym innym.', `Bok $k$ trafia w to samo miejsce co bok numer $${dobra + 1}$.`],
    }),
  }),
  liczby: typB({
    dane: () => coKtory(4, SIATKI_SZ.flatMap((p, nr) => zakres(0, 5).map((i) => ({ p, i, l: potasuj(seeded(`liczby${nr}/${i}`), zakres(1, 12)).slice(0, 6) })))),
    zadanie: ({ p, i, l }) => {
      const o = naprzeciw(p, i), t = (x: number) => `$${x}$`;
      return {
        intro: ['Na rysunku przedstawiono siatkę sześciennej kostki. Na każdej ścianie zapisano jedną liczbę.'], figure: siatkaSz(p, l.map(String)),
        stem: `Suma liczby $${l[i]}$ i liczby zapisanej na ścianie leżącej naprzeciwko niej na złożonej kostce jest równa`,
        dobra: op(l[i] + l[o], t(l[i] + l[o])),
        zle: zakres(0, 5).filter((x) => x !== i && x !== o).map((x) => ({ v: l[i] + l[x], text: t(l[i] + l[x]), why: `Dodano $${l[x]}$. Po złożeniu ta ściana będzie obok ściany z liczbą $${l[i]}$, a nie naprzeciwko.` })),
        podpowiedz: 'Znajdź najpierw ścianę leżącą naprzeciwko. Nie styka się bokiem z daną ścianą.',
        explanation: [`Naprzeciwko ściany z liczbą $${l[i]}$ jest ściana z liczbą $${l[o]}$.`, `Suma: $${l[i]} + ${l[o]} = ${l[i] + l[o]}$.`],
      };
    },
  }),
});

export const SIATKI: Szablon[] = [krawedzieS, suma, skladanie];
