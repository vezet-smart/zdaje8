// Szablony fali C (B-53): twierdzenie Pitagorasa. Treści własne, typy zadań jak w arkuszach CKE.
// Każde zadanie wymaga policzenia brakującego odcinka. Bez równoległoboku z przekątną prostopadłą do boku i bez trójkąta równobocznego: to schematy z arkuszy próbnych.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { zPrzestrzeni } from './przestrzen';
import { cieciwa, prostokat, romb, rownoramienny, trapez } from './rysunkiC';
import type { Szablon } from './typy';
import { jedn, op, pary, trojkiPit, typB, wolne, zla } from './wielkosci';

const D = 'figury-plaskie' as const;
const cm = jedn('cm'), cm2 = jedn('cm²'), m2 = jedn('m²');
const T = trojkiPit(51);
/** Każda z przyprostokątnych raz jako znana: [znana, szukana, przeciwprostokątna]. */
const OBIE = T.flatMap(([a, b, c]): [number, number, number][] => [[a, b, c], [b, a, c]]);
/** Rachunek na brakującą przyprostokątną. */
const bok = (c: number, a: number, b: number) => `$\\sqrt{${c}^{2} - ${a}^{2}} = \\sqrt{${c * c - a * a}} = ${b}$`;
const wPionie = (a: number, b: number) => b / a <= 2.4 && a / b <= 3.6;

const bokFigury = zPrzestrzeni({ id: 'pitagoras-bok-figury', dzial: D, skill: 'Pitagoras: brakujący bok figury', rodzina: 'pitagoras-szukany-bok', trudnosc: 2, dla: ['cke-2025-czerwiec#12', 'cke-2023-maj#12'] }, {
  obwod: typB({
    dane: () => OBIE.filter(([p, q, c]) => wPionie(p, q) && p > 3 && wolne(p, c)),
    zadanie: ([p, q, c]) => ({
      intro: ['Na rysunku przedstawiono prostokąt. Podano długość jednego z jego boków i długość przekątnej w centymetrach.'],
      figure: prostokat(p, q, c), stem: 'Obwód tego prostokąta jest równy',
      dobra: op(2 * (p + q), cm(2 * (p + q))),
      zle: [
        ...zla(2 * (p + c), cm, `$${c}$ to długość przekątnej, a nie drugiego boku.`),
        ...zla(p + q, cm, 'To suma dwóch boków. Prostokąt ma ich cztery.'),
        ...zla(2 * c, cm, 'Od przekątnej odjęto bok. W twierdzeniu Pitagorasa odejmuje się kwadraty długości.'),
        ...zla(p * q, cm, 'To pole prostokąta, a pytanie dotyczy obwodu.'),
      ],
      podpowiedz: 'Przekątna dzieli prostokąt na dwa trójkąty prostokątne. Policz najpierw drugi bok.',
      explanation: [`Drugi bok: ${bok(c, p, q)} cm.`, `Obwód: $2 \\cdot (${p} + ${q}) = ${2 * (p + q)}$ cm.`],
    }),
  }),
  pole: typB({
    dane: () => OBIE.filter(([p, q, c]) => wPionie(p, q) && p > 4 && p * q <= 700 && wolne(p, c)),
    zadanie: ([p, q, c], los) => {
      const [co, tego] = zListy(los, [['Ogrodnik wytyczył prostokątną rabatę', 'tej rabaty'], ['Plac zabaw ma kształt prostokąta', 'tego placu'], ['Na osiedlu zaplanowano prostokątny trawnik', 'tego trawnika']] as const);
      return {
        intro: [`${co}. Na planie podano długość jednego z boków i długość przekątnej w metrach.`],
        figure: prostokat(p, q, c), stem: `Pole ${tego} jest równe`,
        dobra: op(p * q, m2(p * q)),
        zle: [
          ...zla(p * c, m2, `$${c}$ to długość przekątnej, a nie drugiego boku.`),
          ...zla(p * (c - p), m2, 'Od przekątnej odjęto bok. W twierdzeniu Pitagorasa odejmuje się kwadraty długości.'),
          ...zla((p * q) / 2, m2, 'To pole jednego z dwóch trójkątów, na które przekątna dzieli prostokąt.'),
          ...zla(2 * (p + q), m2, 'To obwód prostokąta, a pytanie dotyczy pola.'),
        ],
        podpowiedz: 'Przekątna dzieli prostokąt na dwa trójkąty prostokątne. Policz najpierw drugi bok.',
        explanation: [`Drugi bok: ${bok(c, p, q)} m.`, `Pole: $${p} \\cdot ${q} = ${p * q}$ m².`],
      };
    },
  }),
  trapez: typB({
    dane: () => pary(OBIE.filter(([x, h]) => x <= 24 && h <= 30 && h >= 4), [2, 3, 4, 5, 6, 8, 10]).filter(([[x, h, c], g]) => (g + x) / h <= 2.4 && h / (g + x) <= 2 && g + x !== c && !(g === 1 && h === 6)).map(([[x, h, c], g]) => [g, x, h, c]).filter((_, i) => i % 3 === 0),
    zadanie: ([g, x, h, c]) => ({
      intro: ['Na rysunku przedstawiono trapez prostokątny. Długości trzech boków podano w centymetrach.'],
      figure: trapez(g, g + x, h), stem: 'Czwarty bok tego trapezu ma długość',
      dobra: op(c, cm(c)),
      zle: [
        ...zla(x + h, cm, 'Dodano długości przyprostokątnych. W twierdzeniu Pitagorasa dodaje się ich kwadraty.'),
        ...zla(Math.abs(h - x), cm, 'Odjęto długości przyprostokątnych, a trzeba dodać ich kwadraty i spierwiastkować.'),
        ...zla(g + x + h, cm, 'Dodano całą dłuższą podstawę i wysokość. Przyprostokątną jest tylko różnica podstaw.'),
        ...zla(h, cm, 'Ukośny bok jest dłuższy od boku prostopadłego do podstaw.'),
      ],
      podpowiedz: 'Poprowadź wysokość z końca krótszej podstawy. Powstanie trójkąt prostokątny.',
      explanation: [`Różnica podstaw: $${g + x} - ${g} = ${x}$ cm.`, `Szukany bok: $\\sqrt{${x}^{2} + ${h}^{2}} = \\sqrt{${c * c}} = ${c}$ cm.`],
    }),
  }),
});

const rownoramiennyS = zPrzestrzeni({ id: 'pitagoras-rownoramienny', dzial: D, skill: 'Pitagoras w trójkącie równoramiennym', rodzina: 'pitagoras-rownoramienny', trudnosc: 2, dla: ['cke-2020-marzec#14'] }, {
  wysokosc: typB({
    dane: () => OBIE.filter(([a, h, c]) => (2 * a) / h <= 3.4 && h / a <= 3 && c > 5),
    zadanie: ([a, h, c]) => ({
      intro: ['Na rysunku przedstawiono trójkąt równoramienny. Długości boków podano w centymetrach.'],
      figure: rownoramienny(2 * a, c, true), stem: 'Zaznaczona wysokość tego trójkąta ma długość',
      dobra: op(h, cm(h)),
      zle: [
        ...zla(c - a, cm, 'Odjęto długości, a w twierdzeniu Pitagorasa odejmuje się ich kwadraty.'),
        ...zla(Math.abs(c - 2 * a), cm, 'Odjęto długości podstawy i ramienia. Potrzebny jest trójkąt prostokątny z połową podstawy.'),
        ...zla(c, cm, 'To długość ramienia. Wysokość jest od niego krótsza.'),
        ...zla(a, cm, 'To połowa podstawy, a nie wysokość.'),
      ],
      podpowiedz: 'Wysokość dzieli podstawę trójkąta równoramiennego na dwie równe części.',
      explanation: [`Połowa podstawy: $${2 * a} : 2 = ${a}$ cm.`, `Wysokość: ${bok(c, a, h)} cm.`],
    }),
  }),
  pole: typB({
    dane: () => OBIE.filter(([a, h, c]) => (2 * a) / h <= 3.4 && h / a <= 3 && a * h <= 700 && c > 5),
    zadanie: ([a, h, c], los) => {
      const [co, tego] = zListy(los, [['Proporczyk', 'tego proporczyka'], ['Chusta', 'tej chusty'], ['Naszywka', 'tej naszywki']] as const);
      return {
        intro: [`${co} ma kształt trójkąta równoramiennego. Długości boków podano na rysunku w centymetrach.`],
        figure: rownoramienny(2 * a, c, false), stem: `Pole ${tego} jest równe`,
        dobra: op(a * h, cm2(a * h)),
        zle: [
          ...zla(2 * a * h, cm2, 'To pole prostokąta. Pole trójkąta jest dwa razy mniejsze.'),
          ...zla(a * c, cm2, 'Ramię potraktowano jak wysokość. Wysokość trzeba policzyć z twierdzenia Pitagorasa.'),
          ...zla(a * (c - a), cm2, 'Wysokość to nie różnica ramienia i połowy podstawy. Odejmuje się kwadraty długości.'),
          ...zla(2 * (a + c), cm2, 'To obwód trójkąta, a pytanie dotyczy pola.'),
        ],
        podpowiedz: 'Poprowadź wysokość na podstawę. Dzieli ona podstawę na dwie równe części.',
        explanation: [`Połowa podstawy: $${2 * a} : 2 = ${a}$ cm.`, `Wysokość: ${bok(c, a, h)} cm.`, `Pole: $\\frac{1}{2} \\cdot ${2 * a} \\cdot ${h} = ${a * h}$ cm².`],
      };
    },
  }),
  cieciwa: typB({
    dane: () => OBIE.filter(([a, h, c]) => wolne(2 * a, c) && a / c > 0.45 && h / c > 0.2),
    zadanie: ([a, h, c]) => ({
      intro: [`W okręgu o środku $S$ poprowadzono cięciwę $AB$ o długości $${2 * a}$ cm. Długość promienia podano na rysunku w centymetrach.`],
      figure: cieciwa(c, 2 * a), stem: 'Odległość punktu $S$ od cięciwy $AB$ jest równa',
      dobra: op(h, cm(h)),
      zle: [
        ...zla(c - a, cm, 'Odjęto długości, a w twierdzeniu Pitagorasa odejmuje się ich kwadraty.'),
        ...zla(Math.abs(2 * a - c), cm, 'Odjęto długości cięciwy i promienia. Potrzebny jest trójkąt prostokątny z połową cięciwy.'),
        ...zla(a, cm, 'To połowa cięciwy, a nie odległość środka od cięciwy.'),
        ...zla(c, cm, 'To długość promienia. Odległość od cięciwy jest od niego mniejsza.'),
      ],
      podpowiedz: 'Trójkąt $ASB$ jest równoramienny, bo dwa jego boki to promienie. Poprowadź w nim wysokość z punktu $S$.',
      explanation: [`Połowa cięciwy: $${2 * a} : 2 = ${a}$ cm.`, `Odległość: ${bok(c, a, h)} cm.`],
    }),
  }),
});

const rombS = zPrzestrzeni({ id: 'pitagoras-romb', dzial: D, skill: 'Pitagoras w rombie', rodzina: 'pitagoras-w-rombie', trudnosc: 2, dla: ['cke-2021-marzec#14'] }, {
  pole: typB({
    dane: () => T.filter(([a, b, c]) => b / a <= 3.5 && 2 * a * b <= 1000 && wolne(c, 2 * b)),
    zadanie: ([a, b, c]) => ({
      intro: ['Na rysunku przedstawiono romb. Podano długość boku i długość dłuższej przekątnej w centymetrach.'],
      figure: romb(2 * b, 2 * a, { bok: c, d1: 2 * b }), stem: 'Pole tego rombu jest równe',
      dobra: op(2 * a * b, cm2(2 * a * b)),
      zle: [
        ...zla(4 * a * b, cm2, 'To iloczyn przekątnych. Pole rombu to jego połowa.'),
        ...zla(a * b, cm2, 'Z twierdzenia Pitagorasa wychodzi połowa krótszej przekątnej, a we wzorze jest cała.'),
        ...zla(b * c, cm2, 'Bok potraktowano jak drugą przekątną.'),
        ...zla(4 * c, cm2, 'To obwód rombu, a pytanie dotyczy pola.'),
      ],
      podpowiedz: 'Przekątne rombu są prostopadłe i dzielą się na połowy.',
      explanation: [`Połowa dłuższej przekątnej: $${2 * b} : 2 = ${b}$ cm.`, `Połowa krótszej: ${bok(c, b, a)} cm, więc cała ma $${2 * a}$ cm.`, `Pole: $\\frac{1}{2} \\cdot ${2 * b} \\cdot ${2 * a} = ${2 * a * b}$ cm².`],
    }),
  }),
  przekatna: typB({
    dane: () => OBIE.filter(([a, b, c]) => Math.max(a, b) / Math.min(a, b) <= 3.5 && c > 5 && wolne(c, 2 * a)),
    zadanie: ([a, b, c]) => {
      const dluzsza = b > a; // szukana 2b
      return {
        intro: [`Na rysunku przedstawiono romb. Podano długość boku i długość ${dluzsza ? 'krótszej' : 'dłuższej'} przekątnej w centymetrach.`],
        figure: dluzsza ? romb(2 * b, 2 * a, { bok: c, d2: 2 * a }) : romb(2 * a, 2 * b, { bok: c, d1: 2 * a }), stem: `${dluzsza ? 'Dłuższa' : 'Krótsza'} przekątna tego rombu ma długość`,
        dobra: op(2 * b, cm(2 * b)),
        zle: [
          ...zla(b, cm, 'To połowa szukanej przekątnej.'),
          ...zla(2 * (c - a), cm, 'Odjęto długości, a w twierdzeniu Pitagorasa odejmuje się ich kwadraty.'),
          ...zla(Math.abs(c - 2 * a), cm, 'Odjęto bok i całą przekątną. Potrzebny jest trójkąt prostokątny z połówkami przekątnych.'),
          ...zla(c, cm, 'To długość boku, a nie przekątnej.'),
        ],
        podpowiedz: 'Bok i połowy przekątnych tworzą trójkąt prostokątny.',
        explanation: [`Połowa podanej przekątnej: $${2 * a} : 2 = ${a}$ cm.`, `Połowa szukanej: ${bok(c, a, b)} cm.`, `Cała: $2 \\cdot ${b} = ${2 * b}$ cm.`],
      };
    },
  }),
  obwod: typB({
    dane: () => T.filter(([a, b]) => b / a <= 3.5 && wolne(2 * a, 2 * b)),
    zadanie: ([a, b, c], los) => {
      const [co, tego] = zListy(los, [['Latawiec', 'tego latawca'], ['Znak na drodze rowerowej', 'tego znaku'], ['Ramka', 'tej ramki']] as const);
      return {
        intro: [`${co} ma kształt rombu. Długości jego przekątnych podano na rysunku w centymetrach.`],
        figure: romb(2 * b, 2 * a, { d1: 2 * b, d2: 2 * a }), stem: `Obwód ${tego} jest równy`,
        dobra: op(4 * c, cm(4 * c)),
        zle: [
          ...zla(8 * c, cm, 'Do twierdzenia Pitagorasa wstawiono całe przekątne. Trójkąt prostokątny tworzą ich połowy.'),
          ...zla(4 * (a + b), cm, 'Dodano przekątne, jakby były bokami.'),
          ...zla(c, cm, 'To długość jednego boku, a romb ma cztery.'),
          ...zla(2 * a * b, cm, 'To pole rombu, a pytanie dotyczy obwodu.'),
        ],
        podpowiedz: 'Bok i połowy przekątnych tworzą trójkąt prostokątny.',
        explanation: [`Połowy przekątnych: $${2 * b} : 2 = ${b}$ cm i $${2 * a} : 2 = ${a}$ cm.`, `Bok: $\\sqrt{${b}^{2} + ${a}^{2}} = \\sqrt{${c * c}} = ${c}$ cm.`, `Obwód: $4 \\cdot ${c} = ${4 * c}$ cm.`],
      };
    },
  }),
});

export const PITAGORAS: Szablon[] = [bokFigury, rownoramiennyS, rombS];
