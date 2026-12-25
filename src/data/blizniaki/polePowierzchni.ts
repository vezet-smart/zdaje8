// Szablony fali C (B-53): pole powierzchni brył. Treści własne, typy zadań jak w arkuszach CKE.
// Bez brył sklejonych z pudełek, bez pola z obwodu siatki i bez samego pola bocznego graniastosłupa o podstawie trójkąta prostokątnego: to schematy z arkuszy próbnych.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { zakres, zPrzestrzeni } from './przestrzen';
import { graniastoslupP, ostroslup, prostopadloscian, siatkaGran } from './rysunkiC';
import type { Szablon } from './typy';
import { coKtory, jedn, li, op, pary, trojki, trojkiPit, typB, wolne, zla } from './wielkosci';

const D = 'bryly' as const;
const cm = jedn('cm'), cm2 = jedn('cm²'), dm2 = jedn('dm²'), m2 = jedn('m²');
const zgrabna = (...x: number[]) => Math.max(...x) / Math.min(...x) <= 3.5;

const prost = zPrzestrzeni({ id: 'pole-prostopadloscianu', dzial: D, skill: 'Pole powierzchni prostopadłościanu', rodzina: 'pole-powierzchni-prostopadloscianu', trudnosc: 2, dla: ['cke-2025-maj#15'] }, {
  cale: typB({
    dane: () => coKtory(3, trojki(zakres(3, 12), zakres(3, 12), zakres(3, 12)).filter(([a, b, c]) => a > b && b !== c && a !== c && zgrabna(a, b, c) && wolne(a, b, c))),
    zadanie: ([a, b, c]) => {
      const p = a * b + a * c + b * c;
      return {
        intro: ['Na rysunku przedstawiono prostopadłościan. Długości krawędzi podano w centymetrach.'],
        figure: prostopadloscian(a, b, c), stem: 'Pole powierzchni całkowitej tego prostopadłościanu jest równe',
        dobra: op(2 * p, cm2(2 * p)),
        zle: [
          ...zla(p, cm2, 'To pole trzech różnych ścian. Każda występuje dwa razy.'),
          ...zla(a * b * c, cm2, 'To objętość, a pytanie dotyczy pola powierzchni.'),
          ...zla(2 * (a * c + b * c), cm2, 'To pole ścian bocznych. Brakuje dwóch podstaw.'),
          ...zla(4 * (a + b + c), cm2, 'To suma długości krawędzi, a nie pole.'),
        ],
        podpowiedz: 'Prostopadłościan ma trzy pary jednakowych ścian.',
        explanation: [`Pola trzech różnych ścian: $${a} \\cdot ${b} = ${a * b}$, $${a} \\cdot ${c} = ${a * c}$ i $${b} \\cdot ${c} = ${b * c}$ cm².`, `Całe pole: $2 \\cdot (${a * b} + ${a * c} + ${b * c}) = ${2 * p}$ cm².`],
      };
    },
  }),
  bezPokrywy: typB({
    dane: () => coKtory(4, trojki(zakres(4, 14), zakres(3, 10), zakres(3, 9)).filter(([a, b, h]) => a > b && zgrabna(a, b, h) && wolne(a, b, h))),
    zadanie: ([a, b, h], los) => {
      const [co, tego] = zListy(los, [['Kartonowe pudełko', 'to pudełko'], ['Kartonowa skrzynka', 'ta skrzynka']] as const), P = a * b + 2 * (a * h + b * h);
      return {
        intro: [`${co} ma kształt prostopadłościanu bez górnej ściany. Wymiary podano na rysunku w decymetrach.`],
        figure: prostopadloscian(a, b, h), stem: `Pole powierzchni kartonu, z którego składa się ${tego}, jest równe`,
        dobra: op(P, dm2(P)),
        zle: [
          ...zla(P + a * b, dm2, 'Policzono też górną ścianę, a jej nie ma.'),
          ...zla(P - a * b, dm2, 'Pominięto dno.'),
          ...zla(a * b + a * h + b * h, dm2, 'Policzono po jednej ścianie bocznej z każdego rodzaju, a są po dwie.'),
          ...zla(a * b * h, dm2, 'To objętość, a pytanie dotyczy pola powierzchni.'),
        ],
        podpowiedz: 'Wypisz wszystkie ściany, które są: dno i cztery boczne.',
        explanation: [`Dno: $${a} \\cdot ${b} = ${a * b}$ dm².`, `Ściany boczne: $2 \\cdot ${a} \\cdot ${h} + 2 \\cdot ${b} \\cdot ${h} = ${2 * (a * h + b * h)}$ dm².`, `Razem: $${a * b} + ${2 * (a * h + b * h)} = ${P}$ dm².`],
      };
    },
  }),
  szescian: typB({
    dane: () => zakres(3, 12).map((a) => [a]),
    zadanie: ([a]) => {
      const P = 6 * a * a;
      return {
        intro: [`Pole powierzchni całkowitej sześcianu jest równe $${P}$ cm².`], stem: 'Krawędź tego sześcianu ma długość',
        dobra: op(a, cm(a)),
        zle: [
          ...zla(a * a, cm, 'To pole jednej ściany. Trzeba jeszcze wyciągnąć pierwiastek.'),
          ...zla(P / 4, cm, 'Podzielono przez cztery, a sześcian ma sześć ścian.', 1),
          ...zla(P / 12, cm, 'Podzielono przez liczbę krawędzi, a pole składa się ze ścian.', 1),
          ...zla(2 * a, cm, 'Długość wyszła dwa razy za duża. Sprawdź pole jednej ściany.'),
        ],
        podpowiedz: 'Sześcian ma sześć jednakowych ścian, a każda jest kwadratem.',
        explanation: [`Pole jednej ściany: $${P} : 6 = ${a * a}$ cm².`, `Krawędź: $\\sqrt{${a * a}} = ${a}$ cm.`],
      };
    },
  }),
});

/** Podstawy: znane trójki, żeby trzeci bok nie był przeszkodą. */
const PODST = trojkiPit(20).filter(([a, b]) => b / a <= 2.5);
const granDane = () => pary(PODST, [4, 5, 6, 7, 8, 9, 10, 12, 15]).filter(([[a, b, c], H]) => !(a === 9 && b === 12 && H === 10) && H !== a && H !== b && H !== c && !(a === 3 && H === 7));

const gran = zPrzestrzeni({ id: 'pole-graniastoslupa', dzial: D, skill: 'Pole powierzchni graniastosłupa', rodzina: 'pole-powierzchni-graniastoslupa', trudnosc: 3, dla: [] }, { // oba zadania CKE z tej rodziny wymagają Pitagorasa, a tu boki są podane, więc wracają bez zmian
  cale: typB({
    dane: granDane,
    zadanie: ([[a, b, c], H]) => {
      const P = (a + b + c) * H + a * b;
      return {
        intro: ['Podstawą graniastosłupa prostego jest trójkąt prostokątny. Długości podano na rysunku w centymetrach.'],
        figure: graniastoslupP(b, a, H, c), stem: 'Pole powierzchni całkowitej tego graniastosłupa jest równe',
        dobra: op(P, cm2(P)),
        zle: [
          ...zla(P - (a * b) / 2, cm2, 'Policzono jedną podstawę, a graniastosłup ma dwie.'),
          ...zla(P - c * H, cm2, 'Pominięto ścianę boczną przy najdłuższym boku podstawy.'),
          ...zla(P + a * b, cm2, 'Pominięto połowę we wzorze na pole trójkąta.'),
          ...zla((a * b * H) / 2, cm2, 'To objętość, a pytanie dotyczy pola powierzchni.'),
        ],
        podpowiedz: 'Powierzchnia całkowita to dwie podstawy i trzy ściany boczne. Każda ściana boczna jest prostokątem.',
        explanation: [`Dwie podstawy: $2 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${b} = ${a * b}$ cm².`, `Ściany boczne: $(${a} + ${b} + ${c}) \\cdot ${H} = ${(a + b + c) * H}$ cm².`, `Razem: $${a * b} + ${(a + b + c) * H} = ${P}$ cm².`],
      };
    },
  }),
  siatka: typB({
    dane: () => granDane().filter(([[a, b, c], H]) => H / (a + b + c) >= 0.2 && a * Math.min(270 / (a + b + c), 240 / (H + 2 * a)) >= 40),
    zadanie: ([[a, b, c], H]) => {
      const P = (a + b + c) * H + a * b;
      return {
        intro: ['Na rysunku przedstawiono siatkę graniastosłupa prostego. Długości podano w centymetrach.'],
        figure: siatkaGran(b, a, H, true), stem: 'Pole powierzchni całkowitej tego graniastosłupa jest równe',
        dobra: op(P, cm2(P)),
        zle: [
          ...zla(P - a * b, cm2, 'Pominięto obie podstawy, czyli dwa trójkąty.'),
          ...zla(P - (a * b) / 2, cm2, 'Policzono jeden trójkąt, a siatka ma dwa.'),
          ...zla(P + a * b, cm2, 'Pominięto połowę we wzorze na pole trójkąta.'),
          ...zla(3 * b * H + a * b, cm2, 'Prostokąty mają różne szerokości, a policzono trzy jednakowe.'),
        ],
        podpowiedz: 'Siatka składa się z trzech prostokątów i dwóch trójkątów. Szerokości prostokątów to boki podstawy.',
        explanation: [`Prostokąty: $(${a} + ${b} + ${c}) \\cdot ${H} = ${(a + b + c) * H}$ cm².`, `Dwa trójkąty: $2 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${b} = ${a * b}$ cm².`, `Razem: $${(a + b + c) * H} + ${a * b} = ${P}$ cm².`],
      };
    },
  }),
  roznica: typB({
    dane: () => granDane().filter((_, i) => i % 2 === 0),
    zadanie: ([[a, b, c], H]) => ({
      intro: ['Podstawą graniastosłupa prostego jest trójkąt prostokątny. Długości podano na rysunku w centymetrach.'],
      figure: graniastoslupP(b, a, H), stem: 'Pole powierzchni całkowitej tego graniastosłupa jest większe od pola jego powierzchni bocznej o',
      dobra: op(a * b, cm2(a * b)),
      zle: [
        ...zla((a * b) / 2, cm2, 'To jedna podstawa, a graniastosłup ma dwie.'),
        ...zla(2 * a * b, cm2, 'Pominięto połowę we wzorze na pole trójkąta.'),
        ...zla((a + b + c) * H, cm2, 'To pole powierzchni bocznej, a pytanie dotyczy różnicy.'),
        ...zla((a * b * H) / 2, cm2, 'To objętość graniastosłupa.'),
      ],
      podpowiedz: 'Czego brakuje powierzchni bocznej, żeby była całą powierzchnią?',
      explanation: ['Pole całkowite to pole boczne i dwie podstawy, więc różnica to pole dwóch podstaw.', `Dwie podstawy: $2 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${b} = ${a * b}$ cm².`],
    }),
  }),
});

const ostro = zPrzestrzeni({ id: 'pole-ostroslupa', dzial: D, skill: 'Pole powierzchni ostrosłupa', rodzina: 'sciany-ostroslupa', trudnosc: 2, dla: [] }, {
  cale: typB({
    dane: () => coKtory(2, pary(zakres(3, 12), zakres(4, 15)).filter(([a, h]) => h > a / 2 && a !== h && wolne(a, h))),
    zadanie: ([a, h]) => {
      const P = a * a + 2 * a * h;
      return {
        intro: ['Na rysunku przedstawiono ostrosłup prawidłowy czworokątny. Długość krawędzi podstawy i wysokość ściany bocznej podano w centymetrach.'],
        figure: ostroslup(a, { hs: h }), stem: 'Pole powierzchni całkowitej tego ostrosłupa jest równe',
        dobra: op(P, cm2(P)),
        zle: [
          ...zla(a * a + 4 * a * h, cm2, 'Pominięto połowę we wzorze na pole trójkąta.'),
          ...zla(2 * a * h, cm2, 'To pole ścian bocznych. Brakuje podstawy.'),
          ...zla(a * a + (a * h) / 2, cm2, 'Policzono jedną ścianę boczną, a są cztery.', 1),
          ...zla(4 * a + 2 * a * h, cm2, 'Zamiast pola podstawy dodano jej obwód.'),
        ],
        podpowiedz: 'Podstawa jest kwadratem, a ściany boczne to cztery jednakowe trójkąty.',
        explanation: [`Podstawa: $${a}^{2} = ${a * a}$ cm².`, `Ściany boczne: $4 \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${h} = ${2 * a * h}$ cm².`, `Razem: $${a * a} + ${2 * a * h} = ${P}$ cm².`],
      };
    },
  }),
  boczne: typB({
    dane: () => coKtory(2, pary(zakres(3, 12), zakres(3, 14)).filter(([a, h]) => h > a / 2 && a !== h && wolne(a, h))),
    zadanie: ([a, h], los) => {
      const P = 2 * a * h, gdzie = zListy(los, ['Dach altany', 'Dach wieży', 'Namiot festynowy']);
      return {
        intro: [`${gdzie} ma kształt powierzchni bocznej ostrosłupa prawidłowego czworokątnego. Wymiary podano na rysunku w metrach.`],
        figure: ostroslup(a, { hs: h }), stem: `Pole powierzchni tego ${gdzie.startsWith('Dach') ? 'dachu' : 'namiotu'} jest równe`,
        dobra: op(P, m2(P)),
        zle: [
          ...zla((a * h) / 2, m2, 'To jedna ściana, a jest ich cztery.', 1),
          ...zla(2 * P, m2, 'Pominięto połowę we wzorze na pole trójkąta.'),
          ...zla(P + a * a, m2, 'Doliczono podstawę, a powierzchnia boczna jej nie obejmuje.'),
          ...zla(a * h, m2, 'To pole dwóch ścian, a są cztery.'),
        ],
        podpowiedz: 'Powierzchnia boczna to cztery jednakowe trójkąty.',
        explanation: [`Jedna ściana: $\\frac{1}{2} \\cdot ${a} \\cdot ${h} = ${li((a * h) / 2)}$ m².`, `Cztery ściany: $4 \\cdot ${li((a * h) / 2)} = ${P}$ m².`],
      };
    },
  }),
  wysokoscSciany: typB({
    dane: () => coKtory(2, pary(zakres(3, 14), zakres(5, 16)).filter(([a, h]) => h > a / 2 && a !== h && !(a === 8 && h === 15))),
    zadanie: ([a, h]) => {
      const P = 2 * a * h;
      return {
        intro: [`Na rysunku przedstawiono ostrosłup prawidłowy czworokątny. Długość krawędzi podstawy podano w centymetrach, a literą $h$ oznaczono wysokość ściany bocznej. Pole powierzchni bocznej tego ostrosłupa jest równe $${P}$ cm².`],
        figure: ostroslup(a, { bezHs: true }), stem: 'Wysokość $h$ jest równa',
        dobra: op(h, cm(h)),
        zle: [
          ...zla(h / 2, cm, 'Pominięto połowę we wzorze na pole trójkąta.', 1),
          ...zla(P / 4, cm, 'To pole jednej ściany w cm², a nie jej wysokość.', 1),
          ...zla(2 * h, cm, 'Pole powierzchni bocznej podzielono tylko przez krawędź. Ściany są cztery, a we wzorze na pole trójkąta jest połowa.'),
          ...zla(4 * h, cm, 'Pominięto, że ściany są cztery.'),
        ],
        podpowiedz: 'Policz najpierw pole jednej ściany bocznej.',
        explanation: [`Jedna ściana: $${P} : 4 = ${li(P / 4)}$ cm².`, `Wysokość: $2 \\cdot ${li(P / 4)} : ${a} = ${h}$ cm.`],
      };
    },
  }),
});

export const POLE_POWIERZCHNI: Szablon[] = [prost, gran, ostro];
