// Szablony fali C (B-53): diagramy słupkowe i kołowe. Liczby są tylko na diagramie, a rozstrzyga ich odczyt i wniosek.
// Bez pytań o procent z liczby i „jaki procent”: w ślepej próbie okazało się, że takie zadania sprawdzają procenty, a nie diagram.
// Bez porównań „ile razy” oraz bez brakującego procentu, z którego liczy się liczbę: to schematy z arkuszy próbnych.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { calk, potasuj, seeded } from '../../lib/los';
import { odm, zakres, zPrzestrzeni } from './przestrzen';
import { kolowy, slupki } from './rysunkiC';
import type { Szablon, ZlaOpcja } from './typy';
import { op, typB, wolne, zla } from './wielkosci';

const D = 'dane-prawdopodobienstwo' as const;
const DNI = ['pn.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
const OD = ['poniedziałku', 'wtorku', 'środy', 'czwartku', 'piątku', 'soboty'], DO = ['poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
const ile = (f: readonly [string, string, string]) => (x: number) => `$${x}$ ${odm(x, f)}`;
const plus = (x: number[]) => x.join(' + ');
const suma = (x: number[]) => x.reduce((a, b) => a + b, 0);
/** Różne wartości od a do b co `krok`, stałe dla numeru wariantu. */
const wartosci = (ziarno: string, n: number, a: number, b: number, krok: number) => potasuj(seeded(ziarno), zakres(a / krok, b / krok).map((x) => x * krok)).slice(0, n);

const DZIENNE = [
  { os: 'Liczba książek', intro: 'Na diagramie przedstawiono, ile książek wypożyczono w szkolnej bibliotece w kolejnych dniach tygodnia.', stem: 'wypożyczono łącznie', f: ['książkę', 'książki', 'książek'] },
  { os: 'Liczba biletów', intro: 'Na diagramie przedstawiono, ile biletów sprzedano w małym kinie w kolejnych dniach tygodnia.', stem: 'sprzedano łącznie', f: ['bilet', 'bilety', 'biletów'] },
  { os: 'Liczba obiadów', intro: 'Na diagramie przedstawiono, ile obiadów wydano w stołówce w kolejnych dniach tygodnia.', stem: 'wydano łącznie', f: ['obiad', 'obiady', 'obiadów'] },
] as const;
const KIERMASZ = [
  { intro: 'Na szkolny kiermasz przygotowano kanapki trzech rodzajów. Na diagramie przedstawiono, ile ich przygotowano, a ile sprzedano.', os: 'Liczba kanapek', nazwy: ['z serem', 'z szynką', 'z jajkiem'], f: ['kanapka', 'kanapki', 'kanapek'] },
  { intro: 'Na szkolny kiermasz upieczono ciastka trzech rodzajów. Na diagramie przedstawiono, ile ich przygotowano, a ile sprzedano.', os: 'Liczba ciastek', nazwy: ['owsiane', 'maślane', 'kakaowe'], f: ['ciastko', 'ciastka', 'ciastek'] },
] as const;

const odczyt = zPrzestrzeni({ id: 'slupkowy-odczyt', dzial: D, skill: 'Odczyt diagramu słupkowego', rodzina: 'diagram-slupkowy', trudnosc: 1, dla: ['cke-2023-czerwiec#1'] }, {
  suma: typB({
    dane: () => zakres(1, 60).map((i) => ({ v: wartosci(`suma${i}`, 5, 10, 50, 5), od: i % 3, k: i % 3 })),
    zadanie: ({ v, od, k }) => {
      const c = DZIENNE[k], t = ile(c.f), w = v.slice(od, od + 3), dobra = suma(w);
      const obok = od ? suma(v.slice(od - 1, od + 2)) : suma(v.slice(1, 4));
      return {
        intro: [c.intro], figure: slupki({ os: c.os, nazwy: DNI.slice(0, 5), serie: [{ nazwa: '', v }], krok: 5, opis: 10, max: 50 }),
        stem: `Od ${OD[od]} do ${OD[od + 2]} ${c.stem}`,
        dobra: op(dobra, t(dobra)),
        zle: [
          ...zla(w[0] + w[2], t, `Pominięto dzień w środku. Od ${OD[od]} do ${OD[od + 2]} są trzy dni.`),
          ...zla(obok, t, 'Dodano trzy dni, ale zaczęto od złego słupka.'),
          ...zla(suma(v), t, 'Dodano wszystkie słupki, a pytanie dotyczy trzech dni.'),
          ...zla(w[0] + w[1], t, 'Dodano dwa dni, a ostatni też się liczy.'),
        ],
        podpowiedz: 'Wypisz dni, o które chodzi, i odczytaj wysokość każdego słupka. Linie są co $5$.',
        explanation: [`Odczytujemy trzy słupki: $${w[0]}$, $${w[1]}$ i $${w[2]}$.`, `Razem: $${plus(w)} = ${dobra}$.`],
      };
    },
  }),
  roznica: typB({
    dane: () => zakres(1, 60).map((i) => ({ v: wartosci(`roznica${i}`, 4, 20, 100, 10), a: i % 4, b: (i + 1 + (i % 3)) % 4 })).filter(({ a, b }) => a !== b),
    zadanie: ({ v, a, b }) => {
      const kg = (x: number) => `$${x}$ kg`, KL = ['8a', '8b', '8c', '8d'], [w, n] = v[a] > v[b] ? [a, b] : [b, a], [c, d] = zakres(0, 3).filter((x) => x !== a && x !== b);
      return {
        intro: ['Na diagramie przedstawiono, ile kilogramów makulatury zebrały klasy ósme.'], figure: slupki({ os: 'Masa makulatury (kg)', nazwy: KL, serie: [{ nazwa: '', v }], krok: 10, opis: 20, max: 100 }),
        stem: `Klasa ${KL[w]} zebrała więcej makulatury niż klasa ${KL[n]} o`,
        dobra: op(v[w] - v[n], kg(v[w] - v[n])),
        zle: [
          ...zla(v[w] + v[n], kg, 'To łączna masa. Pytanie „o ile więcej” wymaga odejmowania.'),
          ...zla(Math.abs(v[w] - v[c]), kg, `Porównano klasę ${KL[w]} z klasą ${KL[c]}.`),
          ...zla(Math.abs(v[w] - v[d]), kg, `Porównano klasę ${KL[w]} z klasą ${KL[d]}.`),
          ...zla(v[w], kg, `Tyle zebrała klasa ${KL[w]}. Trzeba jeszcze odjąć wynik klasy ${KL[n]}.`),
        ],
        podpowiedz: 'Odczytaj dwa słupki, o które chodzi. Podpisana jest co druga linia, więc między podpisami jest jeszcze jedna.',
        explanation: [`Klasa ${KL[w]} zebrała $${v[w]}$ kg, a klasa ${KL[n]} $${v[n]}$ kg.`, `Różnica: $${v[w]} - ${v[n]} = ${v[w] - v[n]}$ kg.`],
      };
    },
  }),
  dwieSerie: typB({
    dane: () => zakres(1, 60).map((i) => { const r = seeded(`serie${i}`), p = wartosci(`p${i}`, 3, 30, 60, 5); return { p, s: p.map((x) => x - 5 * calk(r, 1, 5)), k: i % 2 }; }),
    zadanie: ({ p, s, k }) => {
      const c = KIERMASZ[k], t = ile(c.f), z = p.map((x, i) => x - s[i]), dobra = suma(z);
      return {
        intro: [c.intro], figure: slupki({ os: c.os, nazwy: [...c.nazwy], serie: [{ nazwa: 'przygotowane', v: p }, { nazwa: 'sprzedane', v: s }], krok: 5, opis: 10, max: 65 }),
        stem: 'Po kiermaszu zostało łącznie',
        dobra: op(dobra, t(dobra)),
        zle: [
          ...zla(suma(s), t, 'Tyle sprzedano. Zostało to, co przygotowano, ale nie sprzedano.'),
          ...zla(z[0] + z[1], t, 'Pominięto trzeci rodzaj.'),
          ...zla(Math.max(...z), t, 'To tylko jeden rodzaj, a pytanie dotyczy wszystkich.'),
          ...zla(suma(p), t, 'Tyle przygotowano. Trzeba jeszcze odjąć sprzedane.'),
        ],
        podpowiedz: 'Dla każdego rodzaju odejmij sprzedane od przygotowanych.',
        explanation: [`Zostało: ${p.map((x, i) => `$${x} - ${s[i]} = ${z[i]}$`).join(', ')}.`, `Razem: $${plus(z)} = ${dobra}$.`],
      };
    },
  }),
});

const FESTIWAL = [
  { os: 'Liczba widzów', intro: 'Na diagramie przedstawiono liczbę widzów na przedstawieniach szkolnego teatru w kolejnych dniach festiwalu.', stem: 'Liczba widzów wzrosła najbardziej z' },
  { os: 'Liczba gości', intro: 'Na diagramie przedstawiono liczbę gości schroniska w kolejnych dniach tygodnia.', stem: 'Liczba gości wzrosła najbardziej z' },
] as const;
const IMIONA = ['Ola', 'Jan', 'Ewa', 'Igor'];
/** Zdania o słupkach albo wycinkach: prawdziwe i fałszywe, każde z wyjaśnieniem. */
type Zdanie = { t: string; ok: boolean; why: string };
const zdania = (z: Zdanie[], ktore: number): { dobra: Zdanie; zle: ZlaOpcja[] } | undefined => {
  const p = z.filter((x) => x.ok), f = z.filter((x) => !x.ok);
  return p.length && f.length >= 3 ? { dobra: p[ktore % p.length], zle: f.map((x, i) => ({ v: i + 1, text: x.t, why: x.why })) } : undefined;
};
const zdaniaOsob = (v: number[]): Zdanie[] => {
  const [o, j, e, i] = v, max = Math.max(...v), lepszy = IMIONA[v.indexOf(max)], ks = ile(['książkę', 'książki', 'książek']);
  const por = (a: number, b: number): Zdanie => ({ t: `${IMIONA[a]} przeczytał${a % 2 ? '' : 'a'} mniej książek niż ${IMIONA[b]}.`, ok: v[a] < v[b], why: `${IMIONA[a]} ma na diagramie $${v[a]}$, a ${IMIONA[b]} $${v[b]}$.` });
  return [
    { t: 'Ewa i Ola przeczytały razem więcej książek niż Jan.', ok: e + o > j, why: `Ewa i Ola mają razem $${e} + ${o} = ${e + o}$, a Jan $${j}$.` },
    { t: 'Jan i Igor przeczytali razem mniej książek niż Ewa i Ola.', ok: j + i < e + o, why: `Jan i Igor mają razem $${j} + ${i} = ${j + i}$, a Ewa i Ola $${e} + ${o} = ${e + o}$.` },
    { t: 'Igor przeczytał najwięcej książek.', ok: i === max, why: `Najwyższy słupek ma ${lepszy}.` },
    { t: `Jan przeczytał o ${ks(Math.abs(j - i) + 2)} więcej niż Igor.`, ok: false, why: `Jan ma $${j}$, a Igor $${i}$. Różnica jest inna.` },
    por(0, 2), por(1, 3),
  ];
};

const wnioski = zPrzestrzeni({ id: 'slupkowy-wnioski', dzial: D, skill: 'Diagram słupkowy: co wynika z danych', rodzina: 'diagram-slupkowy', trudnosc: 2, dla: [] }, {
  wzrost: typB({
    dane: () => zakres(1, 90).map((i) => ({ v: wartosci(`wzrost${i}`, 6, 6, 32, 2), k: i % 2 })).filter(({ v }) => { const d = v.slice(1).map((x, i) => x - v[i]), m = Math.max(...d); return m >= 4 && d.filter((x) => x === m).length === 1 && d.filter((x) => x > 0).length >= 2; }),
    zadanie: ({ v, k }) => {
      const d = v.slice(1).map((x, i) => x - v[i]), m = Math.max(...d), g = d.indexOf(m), nazwa = (i: number) => `${OD[i]} na ${DO[i + 1]}`, szczyt = v.indexOf(Math.max(...v));
      return {
        intro: [FESTIWAL[k].intro], figure: slupki({ os: FESTIWAL[k].os, nazwy: DNI, serie: [{ nazwa: '', v }], krok: 2, opis: 4, max: 32 }), stem: FESTIWAL[k].stem,
        dobra: op(g + 1, nazwa(g)),
        zle: d.flatMap((x, i) => (i === g ? [] : [{ v: i + 1, text: nazwa(i), why: x < 0 ? `Tu liczba spadła: z $${v[i]}$ na $${v[i + 1]}$.` : i + 1 === szczyt ? `To dzień z najwyższym słupkiem, ale wzrost z $${v[i]}$ na $${v[i + 1]}$ nie jest największy.` : `Wzrost z $${v[i]}$ na $${v[i + 1]}$ jest mniejszy niż największy.` }])),
        podpowiedz: 'Porównuj sąsiednie słupki i notuj, o ile rośnie wartość.',
        explanation: [`Kolejne wartości: ${v.map((x) => `$${x}$`).join(', ')}.`, `Największy wzrost: $${v[g + 1]} - ${v[g]} = ${m}$, z ${nazwa(g)}.`],
      };
    },
  }),
  ileDni: typB({
    dane: () => zakres(1, 60).map((i) => { const r = seeded(`dni${i}`), v = zakres(1, 7).map(() => calk(r, 5, 14)), prog = calk(r, 8, 11); return { v: v.includes(prog) ? v : v.map((x, j) => (j === i % 7 ? prog : x)), prog }; }).filter(({ v, prog }) => { const n = v.filter((x) => x > prog).length; return n >= 2 && n <= 5; }),
    zadanie: ({ v, prog }) => {
      const n = v.filter((x) => x > prog).length, rowne = v.filter((x) => x === prog).length, l = (x: number) => `$${x}$`, NAZWY = [...DNI, 'nd.'];
      return {
        intro: ['Kasia codziennie zapisywała, ile tysięcy kroków zrobiła. Wyniki z jednego tygodnia przedstawiono na diagramie.'],
        figure: slupki({ os: 'Liczba kroków (w tysiącach)', nazwy: NAZWY, serie: [{ nazwa: '', v }], krok: 1, opis: 2, max: 15 }),
        stem: `Liczba dni, w których Kasia zrobiła więcej niż $${prog}$ ${odm(prog, ['tysiąc', 'tysiące', 'tysięcy'])} kroków, jest równa`,
        dobra: op(n, l(n)),
        zle: [
          ...zla(n + rowne, l, `Policzono też dzień, w którym było dokładnie $${prog}$. „Więcej niż” go nie obejmuje.`),
          ...zla(7 - n, l, 'To liczba pozostałych dni tygodnia.'),
          ...zla(n - 1, l, 'Pominięto jeden dzień. Sprawdź wszystkie słupki po kolei.'),
          ...zla(n + rowne + 1, l, 'Policzono o jeden dzień z niższym wynikiem za dużo.'),
        ],
        podpowiedz: `Znajdź na osi poziom $${prog}$ i sprawdź, które słupki sięgają wyżej.`,
        explanation: [`Powyżej $${prog}$ są: ${v.flatMap((x, i) => (x > prog ? [`${NAZWY[i]} $${x}$`] : [])).join(', ')}.`, `To $${n}$ dni.`],
      };
    },
  }),
  zdanie: typB({
    dane: () => zakres(1, 80).map((i) => ({ v: wartosci(`zdanie${i}`, 4, 4, 15, 1), k: i })).filter(({ v, k }) => wolne(...v) && zdania(zdaniaOsob(v), k)),
    zadanie: ({ v, k }) => {
      const z = zdania(zdaniaOsob(v), k)!;
      return {
        intro: ['Czworo uczniów policzyło książki przeczytane w tym roku. Wyniki przedstawiono na diagramie.'], figure: slupki({ os: 'Liczba książek', nazwy: IMIONA, serie: [{ nazwa: '', v }], krok: 1, opis: 2, max: 16 }),
        stem: 'Z diagramu wynika, że prawdziwe jest zdanie:',
        dobra: op(0, z.dobra.t), zle: z.zle,
        podpowiedz: 'Odczytaj wszystkie cztery słupki, a potem sprawdź zdania po kolei.',
        explanation: [`Odczytujemy: ${IMIONA.map((x, i) => `${x} $${v[i]}$`).join(', ')}.`, z.dobra.why],
      };
    },
  }),
});

/** Udziały w procentach: n różnych liczb o sumie 100. */
const udzialy = (ziarno: string, n: number, krok: number, min: number) => {
  const r = seeded(ziarno);
  for (;;) {
    const v = zakres(1, n - 1).map(() => krok * calk(r, Math.ceil(min / krok), Math.floor(48 / krok))), o = 100 - suma(v);
    if (o >= min && o <= 48 && new Set([...v, o]).size === n) return [...v, o].sort((a, b) => b - a);
  }
};
const GLOSY = [
  { intro: 'Uczniowie wybierali rodzaj wycieczki. Każdy oddał jeden głos. Wyniki głosowania przedstawiono na diagramie.', n: ['piesza', 'rowerowa', 'kajakowa', 'górska', 'konna'], stem: 'Dokładnie połowę wszystkich głosów zdobyły łącznie wycieczki' },
  { intro: 'Uczniowie wybierali kolor klasowych koszulek. Każdy oddał jeden głos. Wyniki głosowania przedstawiono na diagramie.', n: ['czarny', 'zielony', 'biały', 'niebieski', 'żółty'], stem: 'Dokładnie połowę wszystkich głosów zdobyły łącznie kolory' },
] as const;
const SAD = [
  { intro: 'Na diagramie przedstawiono, jakie drzewa rosną w sadzie.', n: ['jabłonie', 'grusze', 'śliwy', 'wiśnie'], stem: (a: string, b: string) => `Drzewa inne niż ${a} i ${b} stanowią w tym sadzie`, co: 'wszystkich drzew' },
  { intro: 'Na diagramie przedstawiono, jakie kwiaty posadzono w parku.', n: ['tulipany', 'bratki', 'stokrotki', 'róże'], stem: (a: string, b: string) => `Kwiaty inne niż ${a} i ${b} stanowią w tym parku`, co: 'wszystkich kwiatów' },
] as const;
const GMINA = ['las', 'pola', 'łąki', 'jeziora'];
const zdaniaGminy = ([l, p, k, j]: number[]): Zdanie[] => [
  { t: 'Las zajmuje większą powierzchnię niż pola i jeziora razem.', ok: l > p + j, why: `Las to $${l}\\%$, a pola i jeziora razem $${p}\\% + ${j}\\% = ${p + j}\\%$.` },
  { t: 'Las zajmuje ponad połowę powierzchni gminy.', ok: l > 50, why: `Las to $${l}\\%$, czyli mniej niż połowa.` },
  { t: 'Łąki i jeziora zajmują razem większą powierzchnię niż pola.', ok: k + j > p, why: `Łąki i jeziora to razem $${k}\\% + ${j}\\% = ${k + j}\\%$, a pola $${p}\\%$.` },
  { t: 'Pola zajmują większą powierzchnię niż las.', ok: false, why: `Pola to $${p}\\%$, a las $${l}\\%$.` },
  { t: 'Las i jeziora zajmują razem ponad połowę powierzchni gminy.', ok: l + j > 50, why: `Las i jeziora to razem $${l}\\% + ${j}\\% = ${l + j}\\%$.` },
];

const kolowyS = zPrzestrzeni({ id: 'kolowy-wnioski', dzial: D, skill: 'Diagram kołowy: co wynika z danych', rodzina: 'diagram-kolowy', trudnosc: 2, dla: ['cke-2017-grudzien#1'] }, {
  polowa: typB({
    // Pięć wycinków, żeby tylko jedna para dawała połowę: przy czterech dają ją zawsze dwie pary.
    dane: () => zakres(1, 400).map((i) => ({ v: udzialy(`polowa${i}`, 5, 1, 8), k: i % 2 })).filter(({ v }) => v.flatMap((a, i) => v.slice(i + 1).map((b) => a + b)).filter((x) => x === 50).length === 1),
    zadanie: ({ v, k }, los) => {
      const c = GLOSY[k], p = zakres(0, 4).flatMap((a) => zakres(a + 1, 4).map((b) => [a, b])), nazwa = ([a, b]: number[]) => `${c.n[a]} i ${c.n[b]}`, g = p.findIndex(([a, b]) => v[a] + v[b] === 50);
      const blisko = p.map((x, i) => ({ x, i, s: v[x[0]] + v[x[1]] })).filter((x) => x.i !== g).sort((a, b) => Math.abs(a.s - 50) - Math.abs(b.s - 50)).slice(0, 5);
      return {
        intro: [c.intro], figure: kolowy(v.map((x, i) => [c.n[i], x])), stem: c.stem,
        dobra: op(g + 1, nazwa(p[g])),
        zle: potasuj(los, blisko).map(({ x, i, s }) => ({ v: i + 1, text: nazwa(x), why: `Razem to $${v[x[0]]}\\% + ${v[x[1]]}\\% = ${s}\\%$, czyli ${s > 50 ? 'więcej' : 'mniej'} niż połowa.` })),
        podpowiedz: 'Połowa to $50\\%$. Dodawaj udziały parami.',
        explanation: [`Połowa wszystkich głosów to $50\\%$.`, `Razem ${nazwa(p[g])}: $${v[p[g][0]]}\\% + ${v[p[g][1]]}\\% = 50\\%$.`],
      };
    },
  }),
  suma: typB({
    dane: () => zakres(1, 80).map((i) => ({ v: udzialy(`suma${i}`, 4, 2, 10), a: i % 3, b: (i % 3) + 1, k: i % 2 })),
    zadanie: ({ v, a, b, k }) => {
      const c = SAD[k], inne = zakres(0, 3).filter((x) => x !== a && x !== b), dobra = suma(inne.map((x) => v[x])), t = (x: number) => `$${x}\\%$ ${c.co}`;
      return {
        intro: [c.intro], figure: kolowy(v.map((x, i) => [c.n[i], x])), stem: c.stem(c.n[a], c.n[b]),
        dobra: op(dobra, t(dobra)),
        zle: [
          ...zla(100 - dobra, t, `Tyle stanowią razem ${c.n[a]} i ${c.n[b]}, a pytanie dotyczy pozostałych.`),
          ...zla(v[inne[0]], t, `To tylko ${c.n[inne[0]]}. Są jeszcze ${c.n[inne[1]]}.`),
          ...zla(v[inne[1]], t, `To tylko ${c.n[inne[1]]}. Są jeszcze ${c.n[inne[0]]}.`),
          ...zla(100 - v[a], t, `Pominięto, że odpadają też ${c.n[b]}.`),
        ],
        podpowiedz: 'Znajdź na diagramie wycinki, które zostają.',
        explanation: [`Zostają ${c.n[inne[0]]} i ${c.n[inne[1]]}.`, `Razem: $${v[inne[0]]}\\% + ${v[inne[1]]}\\% = ${dobra}\\%$.`],
      };
    },
  }),
  zdanie: typB({
    dane: () => zakres(1, 80).map((i) => ({ v: udzialy(`gmina${i}`, 4, 1, 6), k: i })).filter(({ v, k }) => v[0] + v[3] !== 50 && v[1] !== v[2] + v[3] && v[0] !== v[1] + v[3] && zdania(zdaniaGminy(v), k)),
    zadanie: ({ v, k }) => {
      const z = zdania(zdaniaGminy(v), k)!;
      return {
        intro: ['Na diagramie przedstawiono, jaką część powierzchni pewnej gminy zajmują las, pola, łąki i jeziora.'], figure: kolowy(v.map((x, i) => [GMINA[i], x])),
        stem: 'Z diagramu wynika, że prawdziwe jest zdanie:',
        dobra: op(0, z.dobra.t), zle: z.zle,
        podpowiedz: 'Sprawdzaj zdania po kolei. Połowa powierzchni to $50\\%$.',
        explanation: [`Udziały: ${GMINA.map((x, i) => `${x} $${v[i]}\\%$`).join(', ')}.`, z.dobra.why],
      };
    },
  }),
});

export const DIAGRAMY: Szablon[] = [odczyt, wnioski, kolowyS];
