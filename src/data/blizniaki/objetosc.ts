// Szablony fali C (B-53): objętość brył. Treści własne, typy zadań jak w arkuszach CKE. W jednym zadaniu jest jedna jednostka, bez litrów.
// Bez podstaw: trójkąt prostokątny z podanymi przyprostokątnymi i trapez, bez pola z objętości i bez ostrosłupa w sześcianie: to schematy z arkuszy próbnych.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { odm, zPrzestrzeni } from './przestrzen';
import { dwieBryly, graniastoslupN, graniastoslupT, ostroslup, prostopadloscian } from './rysunkiC';
import type { Szablon } from './typy';
import { coKtory, jedn, ladna, li, op, pary, trojki, typB, wolne, zla } from './wielkosci';

const D = 'bryly' as const;
const cm = jedn('cm'), cm2 = jedn('cm²'), cm3 = jedn('cm³'), dm = jedn('dm');
/** Wymiary, które da się czytelnie narysować. */
const zgrabna = (...x: number[]) => Math.max(...x) / Math.min(...x) <= 4;

const prost = zPrzestrzeni({ id: 'objetosc-prostopadloscianu', dzial: D, skill: 'Objętość prostopadłościanu', rodzina: 'objetosc-prostopadloscianu', trudnosc: 2, dla: ['cke-2021-maj#14'] }, {
  czesc: typB({
    dane: () => coKtory(3, pary(trojki([1.2, 1.5, 1.6, 2, 2.4, 2.5, 3], [1, 1.2, 1.5, 1.6, 2], [0.4, 0.5, 0.6, 0.8]), [[1, 4], [3, 4], [2, 3], [2, 5], [3, 5]] as const).filter(([[a, b, h], [l, m]]) => a >= b && ladna(a * b * h, 2) && ladna((a * b * h * l) / m, 2))),
    zadanie: ([[a, b, h], [l, m]], los) => {
      const [co, wtej, material, czego] = zListy(los, [['Piaskownica', 'W piaskownicy', 'Piasek', 'piasku'], ['Skrzynia na warzywa', 'W skrzyni', 'Ziemia', 'ziemi']] as const), V = a * b * h, t = (x: number) => `$${li(x)}$ m³ ${czego}`;
      return {
        intro: [`${co} ma kształt prostopadłościanu. Jej wymiary podano na rysunku. ${material} wypełnia $\\frac{${l}}{${m}}$ jej pojemności.`],
        figure: prostopadloscian(a, b, h, ' m'), stem: `${wtej} jest`,
        dobra: op((V * l) / m, t((V * l) / m)),
        zle: [
          ...zla((V * (m - l)) / m, t, 'To część pusta, a nie wypełniona.', 2),
          ...zla(V, t, 'To cała pojemność. Trzeba jeszcze policzyć jej część.', 2),
          ...zla((a * b * l) / m, t, 'Pominięto wysokość. To część pola podłogi, a nie objętości.', 2),
          ...zla((V * l) / m / 10, t, 'Przecinek jest o jedno miejsce za daleko w lewo.', 2),
        ],
        podpowiedz: 'Policz najpierw całą pojemność, a potem jej część.',
        explanation: [`Pojemność: $${li(a)} \\cdot ${li(b)} \\cdot ${li(h)} = ${li(V)}$ m³.`, `Wypełniona część: $\\frac{${l}}{${m}} \\cdot ${li(V)} = ${li((V * l) / m)}$ m³.`],
      };
    },
  }),
  szesciany: typB({
    dane: () => coKtory(2, pary([2, 3, 4, 5], trojki([2, 3, 4, 5, 6], [2, 3, 4, 5], [2, 3, 4])).filter(([e, [x, y, z]]) => x >= y && y >= z && zgrabna(x, y, z) && x * y * z >= 12 && x * e <= 24)),
    zadanie: ([e, [x, y, z]]) => {
      const [a, b, h] = [x * e, y * e, z * e], n = x * y * z, t = (v: number) => `$${v}$ ${odm(v, ['kostka', 'kostki', 'kostek'])}`;
      return {
        intro: [`Pudełko ma kształt prostopadłościanu. Jego wewnętrzne wymiary podano na rysunku w centymetrach. Pudełko wypełniono całkowicie sześciennymi kostkami o krawędzi $${e}$ cm.`],
        figure: prostopadloscian(a, b, h), stem: 'W pudełku zmieściło się',
        dobra: op(n, t(n)),
        zle: [
          ...zla((a * b * h) / e, t, `Objętość podzielono przez $${e}$. Jedna kostka ma objętość $${e}^{3} = ${e ** 3}$ cm³.`),
          ...zla((a * b * h) / (e * e), t, `Objętość podzielono przez pole ściany kostki. Jedna kostka ma objętość $${e}^{3} = ${e ** 3}$ cm³.`),
          ...zla(x * y, t, 'To tylko jedna warstwa kostek.'),
          ...zla(x + y + z, t, 'Dodano liczby kostek wzdłuż krawędzi, a trzeba je pomnożyć.'),
        ],
        podpowiedz: 'Sprawdź, ile kostek zmieści się wzdłuż każdej krawędzi pudełka.',
        explanation: [`Liczba kostek wzdłuż krawędzi: $${a} : ${e} = ${x}$, $${b} : ${e} = ${y}$ i $${h} : ${e} = ${z}$.`, `Razem: $${x} \\cdot ${y} \\cdot ${z} = ${n}$.`],
      };
    },
  }),
  woda: typB({
    dane: () => coKtory(2, pary(trojki([40, 50, 60, 80], [20, 25, 30, 40], [30, 40, 50]), [12, 15, 16, 18, 20, 24, 25, 30, 32, 36]).filter(([[a, b, h], w]) => a > b && w < h - 3 && a * b * w <= 90000)),
    zadanie: ([[a, b, h], w]) => {
      const V = a * b * w;
      return {
        intro: [`Akwarium ma kształt prostopadłościanu. Jego wewnętrzne wymiary podano na rysunku w centymetrach. Do pustego akwarium stojącego na poziomym stole wlano $${li(V)}$ cm³ wody.`],
        figure: prostopadloscian(a, b, h), stem: 'Woda w akwarium sięga na wysokość',
        dobra: op(w, cm(w)),
        zle: [
          ...zla(h - w, cm, 'To odległość od powierzchni wody do góry akwarium.'),
          ...zla(V / (b * h), cm, 'Podzielono przez pole ściany bocznej, a woda stoi na dnie.'),
          ...zla(V / (a * h), cm, 'Podzielono przez pole ściany bocznej, a woda stoi na dnie.'),
          ...zla(h, cm, 'To wysokość akwarium. Woda nie sięga do samej góry.'),
        ],
        podpowiedz: 'Woda też ma kształt prostopadłościanu i to samo dno co akwarium.',
        explanation: [`Pole dna: $${a} \\cdot ${b} = ${li(a * b)}$ cm².`, `Wysokość wody: $${li(V)} : ${li(a * b)} = ${w}$ cm.`],
      };
    },
  }),
});

const gran = zPrzestrzeni({ id: 'objetosc-graniastoslupa', dzial: D, skill: 'Objętość graniastosłupa', rodzina: 'objetosc-graniastoslupa', trudnosc: 2, dla: [] }, {
  objetosc: typB({
    dane: () => coKtory(3, trojki([5, 6, 8, 9, 10, 12, 14, 15], [3, 4, 5, 6, 7, 8], [5, 7, 8, 9, 10, 11, 12, 15]).filter(([a, h, H]) => ladna((a * h) / 2) && a / h <= 2.6 && h / a <= 1.1 && a !== H && wolne(a, h, H))),
    zadanie: ([a, h, H]) => {
      const p = (a * h) / 2;
      return {
        intro: ['Podstawą graniastosłupa prostego jest trójkąt. Długości podano na rysunku w centymetrach.'],
        figure: graniastoslupT(a, h, H), stem: 'Objętość tego graniastosłupa jest równa',
        dobra: op(p * H, cm3(p * H)),
        zle: [
          ...zla(a * h * H, cm3, 'Pominięto połowę we wzorze na pole trójkąta.'),
          ...zla((p * H) / 3, cm3, 'Jedna trzecia występuje we wzorze na objętość ostrosłupa, a to jest graniastosłup.'),
          ...zla(p + H, cm3, 'Pole podstawy dodano do wysokości, a trzeba je pomnożyć.'),
          ...zla(p, cm3, 'To pole podstawy. Trzeba je jeszcze pomnożyć przez wysokość graniastosłupa.'),
        ],
        podpowiedz: 'Policz najpierw pole podstawy, czyli pole trójkąta.',
        explanation: [`Pole podstawy: $\\frac{1}{2} \\cdot ${a} \\cdot ${h} = ${p}$ cm².`, `Objętość: $${p} \\cdot ${H} = ${p * H}$ cm³.`],
      };
    },
  }),
  wysokosc: typB({
    dane: () => coKtory(3, trojki([10, 12, 14, 15, 16, 18, 20], [6, 8, 10, 12, 14, 15], [16, 18, 20, 22, 24, 25, 30]).filter(([a, h, H]) => ladna((a * h) / 2) && a / h <= 2.4 && h / a <= 1.05 && (a * h * H) / 2 < 10000)),
    zadanie: ([a, h, H]) => {
      const p = (a * h) / 2, V = p * H;
      return {
        intro: [`Namiot ma kształt graniastosłupa prostego, którego podstawą jest trójkąt. Wymiary podstawy podano na rysunku w decymetrach. Objętość namiotu jest równa $${V}$ dm³.`],
        figure: graniastoslupT(a, h, 0, true), stem: 'Wysokość tego graniastosłupa, czyli długość namiotu, jest równa',
        dobra: op(H, dm(H)),
        zle: [
          ...zla(H / 2, dm, 'Pominięto połowę we wzorze na pole trójkąta.', 1),
          ...zla(3 * H, dm, 'Mnożenie przez trzy pasuje do ostrosłupa, a to jest graniastosłup.'),
          ...zla(V / (a + h), dm, 'Objętość podzielono przez sumę wymiarów podstawy, a nie przez jej pole.'),
          ...zla(2 * H, dm, 'Pole trójkąta podzielono na pół dwa razy.'),
        ],
        podpowiedz: 'Objętość graniastosłupa to pole podstawy razy wysokość. Policz pole podstawy.',
        explanation: [`Pole podstawy: $\\frac{1}{2} \\cdot ${a} \\cdot ${h} = ${p}$ dm².`, `Wysokość: $${V} : ${p} = ${H}$ dm.`],
      };
    },
  }),
  polePodstawy: typB({
    dane: () => coKtory(2, trojki([5, 6], [8, 9, 11, 12, 14, 15, 18, 20], [15, 18, 21, 24, 26, 30, 32, 36, 40, 42]).filter(([, H, p]) => H !== p)),
    zadanie: ([n, H, p]) => {
      const V = p * H, [rys, jest] = n === 5 ? ['pięciokątny', 'pięciokąt'] : ['sześciokątny', 'sześciokąt'];
      return {
        intro: [`Podstawą graniastosłupa prostego jest ${jest}. Wysokość tego graniastosłupa podano na rysunku w centymetrach. Jego objętość jest równa $${V}$ cm³.`],
        figure: graniastoslupN(n, H, rys), stem: 'Pole podstawy tego graniastosłupa jest równe',
        dobra: op(p, cm2(p)),
        zle: [
          ...zla(3 * p, cm2, 'Mnożenie przez trzy pasuje do ostrosłupa, a to jest graniastosłup.'),
          ...zla(p / 2, cm2, 'Wynik podzielono jeszcze na dwie podstawy, a pytanie dotyczy jednej.', 1),
          ...zla(V - H, cm2, 'Od objętości odjęto wysokość, a trzeba podzielić.'),
          ...zla(p / 3, cm2, 'Jedna trzecia pasuje do ostrosłupa, a to jest graniastosłup.'),
        ],
        podpowiedz: 'Objętość graniastosłupa to pole podstawy razy wysokość.',
        explanation: [`Pole podstawy: $${V} : ${H} = ${p}$ cm².`],
      };
    },
  }),
});

const ostro = zPrzestrzeni({ id: 'objetosc-ostroslupa', dzial: D, skill: 'Objętość ostrosłupa i wysokość', rodzina: 'objetosc-ostroslupa', trudnosc: 2, dla: [] }, {
  objetosc: typB({
    dane: () => pary([3, 4, 5, 6, 7, 8, 9, 10, 12], [4, 5, 6, 7, 8, 9, 10, 12, 15]).filter(([a, H]) => ladna((a * a * H) / 3) && wolne(a, H)),
    zadanie: ([a, H]) => {
      const V = (a * a * H) / 3;
      return {
        intro: ['Na rysunku przedstawiono ostrosłup prawidłowy czworokątny. Długości podano w centymetrach.'],
        figure: ostroslup(a, { H }), stem: 'Objętość tego ostrosłupa jest równa',
        dobra: op(V, cm3(V)),
        zle: [
          ...zla(3 * V, cm3, 'Pominięto jedną trzecią. To objętość graniastosłupa o tej samej podstawie i wysokości.'),
          ...zla((a * a * H) / 2, cm3, 'We wzorze na objętość ostrosłupa jest jedna trzecia, a nie połowa.', 1),
          ...zla((4 * a * H) / 3, cm3, 'Wzięto obwód podstawy zamiast jej pola.'),
          ...zla(a * a, cm3, 'To pole podstawy, a nie objętość.'),
        ],
        podpowiedz: 'Podstawą jest kwadrat. Objętość ostrosłupa to jedna trzecia pola podstawy razy wysokość.',
        explanation: [`Pole podstawy: $${a}^{2} = ${a * a}$ cm².`, `Objętość: $\\frac{1}{3} \\cdot ${a * a} \\cdot ${H} = ${V}$ cm³.`],
      };
    },
  }),
  wysokosc: typB({
    dane: () => pary([3, 4, 5, 6, 7, 8, 9, 10, 12], [6, 9, 12, 15, 18, 21, 24]).filter(([a, H]) => (a * a * H) / 3 < 2000 && !(a === 5 && H === 12)),
    zadanie: ([a, H], los) => {
      const V = (a * a * H) / 3, [co, tej] = zListy(los, [['Świeca', 'tej świecy'], ['Drewniana ozdoba', 'tej ozdoby'], ['Przycisk do papieru', 'tego przycisku']] as const);
      return {
        intro: [`${co} ma kształt ostrosłupa prawidłowego czworokątnego. Długość krawędzi podstawy podano na rysunku w centymetrach. Objętość ${tej} jest równa $${V}$ cm³.`],
        figure: ostroslup(a, { H: 0 }), stem: `Wysokość ${tej} jest równa`,
        dobra: op(H, cm(H)),
        zle: [
          ...zla(H / 3, cm, 'Pominięto jedną trzecią ze wzoru na objętość ostrosłupa.'),
          ...zla((2 * H) / 3, cm, 'We wzorze na objętość ostrosłupa jest jedna trzecia, a nie połowa.'),
          ...zla((3 * V) / (4 * a), cm, 'Wzięto obwód podstawy zamiast jej pola.', 1),
          ...zla(H / 9, cm, 'Podzielono przez trzy, a trzeba pomnożyć.'),
        ],
        podpowiedz: 'Potrójna objętość ostrosłupa to pole podstawy razy wysokość.',
        explanation: [`Pole podstawy: $${a}^{2} = ${a * a}$ cm².`, `Wysokość: $3 \\cdot ${V} : ${a * a} = ${H}$ cm.`],
      };
    },
  }),
  ileRazy: typB({
    dane: () => pary([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30], [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]).filter(([G, O]) => G >= O && G / O <= 3 && ladna((3 * G) / O) && G !== O),
    zadanie: ([G, O]) => {
      const n = (3 * G) / O, razy = (x: number) => `$${li(x)}$ razy`;
      return {
        intro: ['Dwa naczynia mają kształt graniastosłupa i ostrosłupa. Ich podstawy są jednakowymi kwadratami. Wysokości obu naczyń podano na rysunku w centymetrach.'],
        figure: dwieBryly(G, O), stem: 'Pojemność naczynia w kształcie graniastosłupa jest większa od pojemności naczynia w kształcie ostrosłupa',
        dobra: op(n, razy(n)),
        zle: [
          ...zla(G / O, razy, 'Porównano tylko wysokości. Ostrosłup ma jeszcze jedną trzecią we wzorze.', 1),
          ...zla(3, razy, 'Tak byłoby przy równych wysokościach, a tu są różne.'),
          ...zla((2 * G) / O, razy, 'We wzorze na objętość ostrosłupa jest jedna trzecia, a nie połowa.', 1),
          ...zla(G - O, razy, 'Odjęto wysokości, a pytanie „ile razy” wymaga dzielenia objętości.'),
        ].filter((x) => x.v > 1),
        podpowiedz: 'Zapisz obie objętości z tym samym polem podstawy i podziel je przez siebie.',
        explanation: [`Ostrosłup ma taką objętość jak graniastosłup o tej samej podstawie i wysokości $${O} : 3$ cm.`, `$${G} : \\frac{${O}}{3} = ${n}$, więc pojemność jest większa $${n}$ ${odm(n, ['raz', 'razy', 'razy'])}.`],
      };
    },
  }),
});

export const OBJETOSC: Szablon[] = [prost, gran, ostro];
