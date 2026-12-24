// Szablony do tematu „Koło i okrąg” (B-28; podstawa, klasy VII–VIII, dział XIV). W arkuszach do ćwiczeń CKE nie ma o nich ani jednego zadania.
// Wynik i złe odpowiedzi liczy kod. tests/blizniaki.test.ts przelicza każde zadanie drugi raz z samej treści.
import { zListy } from '../../lib/los';
import { INK, SOFT, seg, txt } from '../rysunki';
import type { Opcja, Szablon } from './typy';

const D = 'figury-plaskie' as const;
/** Liczba po polsku: przecinek dziesiętny. */
const dz = (x: number) => String(Number(x.toFixed(4))).replace('.', '{,}');
/** Wielokrotność liczby pi: 1 → „\pi”, 4,5 → „4{,}5\pi”. */
const pi = (x: number) => (x === 1 ? '\\pi' : `${dz(x)}\\pi`);
/** Odpowiedź postaci a + bπ. „²” to znak, a nie wzór: inaczej na wąskim ekranie dwójka spada do nowego wiersza. */
const opcja = (jedn: string) => (a: number, b = 0): Opcja => ({
  text: `$${a && b ? `${dz(a)} ${b < 0 ? '-' : '+'} ${pi(Math.abs(b))}` : b ? pi(b) : dz(a)}$ ${jedn}`,
  v: a + b * Math.PI,
});
const [cm, cm2, m, m2] = ['cm', 'cm²', 'm', 'm²'].map(opcja);
const svg = (w: number, h: number, g: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="DM Sans, sans-serif">${g}</svg>`;

/** Prostokąt a × b z półkolem dobudowanym do górnego boku a. */
function rysPolkole(a: number, b: number) {
  const k = 130 / Math.max(a, b);
  const w = a * k, h = b * k, x = 40, y = 14 + w / 2;
  return {
    src: svg(w + 90, y + h + 32,
      `<path d="M ${x} ${y} L ${x} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y} A ${w / 2} ${w / 2} 0 0 0 ${x} ${y} Z" fill="${SOFT}" stroke="${INK}" stroke-width="1.8"/>` +
      seg([x, y], [x + w, y], 'stroke-dasharray="5 4"') +
      txt(x + w / 2, y + h + 22, String(a), 'text-anchor="middle"') + txt(x + w + 10, y + h / 2 + 5, String(b))),
    alt: `Prostokąt o bokach ${a} i ${b}. Do górnego boku o długości ${a} dobudowano półkole, którego średnicą jest ten bok.`,
    width: 230,
  };
}

/** Kwadrat o boku a z wyciętym kołem, które dotyka wszystkich boków. */
function rysKwadrat(a: number) {
  return {
    src: svg(190, 180,
      `<rect x="25" y="10" width="140" height="140" fill="${SOFT}" stroke="${INK}" stroke-width="1.8"/>` +
      `<circle cx="95" cy="80" r="70" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + txt(95, 172, String(a), 'text-anchor="middle"')),
    alt: `Zamalowany kwadrat o boku ${a}, z którego wycięto koło dotykające wszystkich boków kwadratu.`,
    width: 200,
  };
}

/** Pierścień między okręgami o wspólnym środku. */
function rysPierscien(R: number, r: number) {
  const k = 75 / R;
  return {
    src: svg(180, 170,
      `<circle cx="90" cy="85" r="75" fill="${SOFT}" stroke="${INK}" stroke-width="1.8"/><circle cx="90" cy="85" r="${r * k}" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="90" cy="85" r="2.5" fill="${INK}"/>`),
    alt: `Dwa okręgi o wspólnym środku i promieniach ${R} i ${r}. Zamalowany jest obszar między nimi.`,
    width: 190,
  };
}

/** Bieżnia: prostokąt b × a z półkolami na obu krótszych bokach a. */
function rysBieznia(b: number, a: number) {
  const k = 130 / Math.max(a, b);
  const w = b * k, h = a * k, r = h / 2, x = 20 + r, y = 12;
  return {
    src: svg(w + h + 40, h + 44,
      `<path d="M ${x} ${y} L ${x + w} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + h} L ${x} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y} Z" fill="${SOFT}" stroke="${INK}" stroke-width="1.8"/>` +
      seg([x, y], [x, y + h], 'stroke-dasharray="5 4"') + seg([x + w, y], [x + w, y + h], 'stroke-dasharray="5 4"') +
      txt(x + w / 2, y + h + 22, String(b), 'text-anchor="middle"') + txt(x + 8, y + h / 2 + 5, String(a))),
    alt: `Figura z prostokąta o bokach ${b} i ${a} oraz dwóch półkoli dobudowanych do boków o długości ${a}.`,
    width: 300,
  };
}

export const KOLO: Szablon[] = [
  {
    id: 'dlugosc-okregu', dzial: D, skill: 'Długość okręgu',
    rodzina: 'dlugosc-okregu', trudnosc: 1,
    dla: [],
    losuj: (los) => {
      const r = zListy(los, [3, 5, 6, 7, 8, 9, 10, 11, 12, 15]);
      const d = 2 * r;
      if (los() < 0.5) {
        return {
          intro: [`Promień okręgu jest równy $${r}$ cm.`],
          stem: 'Długość tego okręgu jest równa',
          dobra: cm(0, d),
          zle: [
            { ...cm(0, r), why: `We wzorze $2\\pi r$ zabrakło dwójki. Okrąg ma długość $2 \\cdot \\pi \\cdot ${r}$.` },
            { ...cm(0, r * r), why: `$\\pi r^2$ to wzór na pole koła. Długość okręgu to $2\\pi r$.` },
            { ...cm(0, 4 * r), why: `Do wzoru $2\\pi r$ wstawiamy promień $${r}$ cm, a nie średnicę $${d}$ cm.` },
          ],
          podpowiedz: 'Długość okręgu to $2\\pi r$. Sprawdź, czy w treści jest promień, czy średnica.',
          explanation: ['Długość okręgu: $L = 2\\pi r$.', `Podstawiamy $r = ${r}$: $L = 2 \\cdot \\pi \\cdot ${r} = ${pi(d)}$ cm.`],
        };
      }
      return {
        intro: [`Średnica okręgu jest równa $${d}$ cm.`],
        stem: 'Długość tego okręgu jest równa',
        dobra: cm(0, d),
        zle: [
          { ...cm(0, 2 * d), why: `$${d}$ cm to średnica, czyli już $2r$. Nie mnożymy jej jeszcze raz przez $2$.` },
          { ...cm(0, r * r), why: '$\\pi r^2$ to wzór na pole koła. Długość okręgu to $\\pi d$.' },
          { ...cm(0, r), why: `Promień to $${r}$ cm, ale we wzorze $2\\pi r$ jest jeszcze dwójka.` },
        ],
        podpowiedz: 'Długość okręgu to $2\\pi r$. Średnica to dwa promienie, więc można też liczyć $\\pi d$.',
        explanation: ['Długość okręgu: $L = 2\\pi r = \\pi d$.', `Podstawiamy $d = ${d}$: $L = ${pi(d)}$ cm.`],
      };
    },
  },
  {
    id: 'pole-kola', dzial: D, skill: 'Pole koła',
    rodzina: 'pole-kola', trudnosc: 1,
    dla: [],
    losuj: (los) => {
      const r = zListy(los, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      const d = 2 * r, P = r * r;
      if (los() < 0.5) {
        return {
          intro: [`Promień koła jest równy $${r}$ cm.`],
          stem: 'Pole tego koła jest równe',
          dobra: cm2(0, P),
          zle: [
            { ...cm2(0, d), why: `$2\\pi r$ to długość okręgu. We wzorze na pole promień jest do kwadratu: $${r}^{2} = ${r} \\cdot ${r}$.` },
            { ...cm2(0, 4 * P), why: `Do wzoru wstawiamy promień $${r}$ cm, a nie średnicę $${d}$ cm.` },
            { ...cm2(0, r), why: `Zabrakło kwadratu przy promieniu: pole to $\\pi \\cdot ${r}^{2}$.` },
          ],
          podpowiedz: 'Pole koła to $\\pi r^2$. Podnieś promień do kwadratu.',
          explanation: ['Pole koła: $P = \\pi r^2$.', `Podstawiamy $r = ${r}$: $P = \\pi \\cdot ${r}^{2} = ${pi(P)}$ cm².`],
        };
      }
      return {
        intro: [`Średnica koła jest równa $${d}$ cm.`],
        stem: 'Pole tego koła jest równe',
        dobra: cm2(0, P),
        zle: [
          { ...cm2(0, d * d), why: `Do kwadratu podnosimy promień, a nie średnicę. Promień to $${d} : 2 = ${r}$ cm.` },
          { ...cm2(0, d), why: '$\\pi d$ to długość okręgu. Pole koła to $\\pi r^2$.' },
          { ...cm2(0, 2 * P), why: `Najpierw dzielimy średnicę przez $2$, dopiero potem podnosimy do kwadratu: $${r}^{2}$.` },
        ],
        podpowiedz: 'Pole koła to $\\pi r^2$. W treści jest średnica, więc najpierw oblicz promień.',
        explanation: [`Promień to połowa średnicy: $r = ${d} : 2 = ${r}$ cm.`, `Pole koła: $P = \\pi r^2 = \\pi \\cdot ${r}^{2} = ${pi(P)}$ cm².`],
      };
    },
  },
  {
    id: 'promien-z-dlugosci', dzial: D, skill: 'Promień i średnica z długości okręgu',
    rodzina: 'promien-z-okregu-lub-kola', trudnosc: 2,
    dla: [],
    losuj: (los) => {
      const r = zListy(los, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15]);
      const d = 2 * r;
      const intro = [`Długość okręgu jest równa $${pi(d)}$ cm.`];
      if (los() < 0.5) {
        return {
          intro,
          stem: 'Promień tego okręgu jest równy',
          dobra: cm(r),
          zle: [
            { ...cm(d), why: `$${d}$ cm to średnica. Promień jest dwa razy krótszy.` },
            { ...cm(2 * d), why: 'Liczbę przed $\\pi$ trzeba podzielić przez $2$, a nie pomnożyć.' },
            { ...cm(0, r), why: `Obie strony równania $2\\pi r = ${pi(d)}$ dzielimy przez $2\\pi$, więc $\\pi$ znika.` },
          ],
          podpowiedz: `Zapisz równanie: $2\\pi r = ${pi(d)}$. Podziel obie strony przez $2\\pi$.`,
          explanation: [`Długość okręgu to $2\\pi r$, więc $2\\pi r = ${pi(d)}$.`, `Dzielimy obie strony przez $2\\pi$: $r = ${r}$ cm.`],
        };
      }
      return {
        intro,
        stem: 'Średnica tego okręgu jest równa',
        dobra: cm(d),
        zle: [
          { ...cm(r), why: `$${r}$ cm to promień. Średnica jest dwa razy dłuższa.` },
          { ...cm(2 * d), why: 'Długość okręgu to $\\pi d$, więc wystarczy podzielić przez $\\pi$. Nie mnożymy już przez $2$.' },
          { ...cm(0, d), why: 'To długość okręgu z treści. Żeby dostać średnicę, trzeba podzielić ją przez $\\pi$.' },
        ],
        podpowiedz: 'Długość okręgu to $\\pi d$. Przez co trzeba podzielić, żeby zostało samo $d$?',
        explanation: [`Długość okręgu to $\\pi d$, więc $\\pi d = ${pi(d)}$.`, `Dzielimy obie strony przez $\\pi$: $d = ${d}$ cm.`],
      };
    },
  },
  {
    id: 'promien-z-pola', dzial: D, skill: 'Promień i średnica z pola koła',
    rodzina: 'promien-z-okregu-lub-kola', trudnosc: 2,
    dla: [],
    losuj: (los) => {
      const r = zListy(los, [3, 5, 6, 7, 8, 9, 10, 11, 12]);
      const P = r * r, d = 2 * r;
      const intro = [`Pole koła jest równe ${cm2(0, P).text}.`];
      const rowne = `$\\pi r^2 = ${pi(P)}$, więc $r^2 = ${P}$.`;
      if (los() < 0.5) {
        return {
          intro,
          stem: 'Promień tego koła jest równy',
          dobra: cm(r),
          zle: [
            { ...cm(P / 2), why: `Z $r^2 = ${P}$ trzeba wyciągnąć pierwiastek, a nie podzielić przez $2$.` },
            { ...cm(P), why: `$${P}$ to $r^2$, a nie $r$. Trzeba jeszcze wyciągnąć pierwiastek.` },
            { ...cm(d), why: `$${d}$ cm to średnica. Promień jest dwa razy krótszy.` },
          ],
          podpowiedz: `Zapisz równanie: $\\pi r^2 = ${pi(P)}$. Ile jest równe $r^2$?`,
          explanation: [rowne, `Szukamy liczby dodatniej, której kwadrat to $${P}$: $r = \\sqrt{${P}} = ${r}$ cm.`],
        };
      }
      return {
        intro,
        stem: 'Średnica tego koła jest równa',
        dobra: cm(d),
        zle: [
          { ...cm(r), why: `$${r}$ cm to promień. Pytanie jest o średnicę, czyli dwa promienie.` },
          { ...cm(P), why: `$${P}$ to $r^2$. Najpierw wyciągnij pierwiastek, potem pomnóż przez $2$.` },
          { ...cm(P / 2), why: `Z $r^2 = ${P}$ trzeba wyciągnąć pierwiastek, a nie podzielić przez $2$.` },
        ],
        podpowiedz: `Zapisz równanie: $\\pi r^2 = ${pi(P)}$. Oblicz promień, a na końcu średnicę.`,
        explanation: [rowne, `Promień: $r = \\sqrt{${P}} = ${r}$ cm.`, `Średnica to dwa promienie: $d = 2 \\cdot ${r} = ${d}$ cm.`],
      };
    },
  },
  {
    id: 'pole-figury-z-kolem', dzial: D, skill: 'Pole figury z kołem lub półkolem',
    rodzina: 'pole-figury-z-kolem', trudnosc: 2,
    dla: [],
    losuj: (los) => {
      const typ = zListy(los, ['polkole', 'kwadrat', 'pierscien'] as const);
      if (typ === 'polkole') {
        // Bez a = 6: takie zadanie jest w arkuszu próbnym z grudnia 2026.
        const a = zListy(los, [4, 8, 10, 12]), b = zListy(los, [3, 5, 7, 9]);
        const r = a / 2, pr = a * b, pol = (r * r) / 2;
        return {
          intro: [`Figurę zbudowano z prostokąta o bokach $${a}$ cm i $${b}$ cm oraz z półkola, którego średnicą jest bok długości $${a}$ cm (zobacz rysunek).`],
          figure: rysPolkole(a, b),
          stem: 'Pole tej figury jest równe',
          dobra: cm2(pr, pol),
          zle: [
            { ...cm2(pr, r * r), why: 'Dodano pole całego koła, a na rysunku jest jego połowa.' },
            { ...cm2(pr, (a * a) / 2), why: `$${a}$ cm to średnica półkola. Promień to $${r}$ cm.` },
            { ...cm2(pr, r), why: `$${pi(r)}$ to długość półokręgu. Pole półkola to $\\frac{1}{2}\\pi r^2$.` },
          ],
          podpowiedz: 'Policz osobno pole prostokąta i pole półkola. Promień półkola to połowa jego średnicy.',
          explanation: [
            `Prostokąt: $${a} \\cdot ${b} = ${pr}$ cm².`,
            `Promień półkola: $${a} : 2 = ${r}$ cm. Pole półkola: $\\frac{1}{2} \\cdot \\pi \\cdot ${r}^{2} = ${pi(pol)}$ cm².`,
            `Razem: $${pr} + ${pi(pol)}$ cm².`,
          ],
        };
      }
      if (typ === 'kwadrat') {
        const a = zListy(los, [6, 8, 10, 12, 14, 16, 20]);
        const r = a / 2, kw = a * a;
        return {
          intro: [`Z kwadratu o boku $${a}$ cm wycięto koło, które dotyka wszystkich boków kwadratu (zobacz rysunek).`],
          figure: rysKwadrat(a),
          stem: 'Pole pozostałej (zamalowanej) części jest równe',
          dobra: cm2(kw, -(r * r)),
          zle: [
            { ...cm2(kw, -(kw)), why: `Bok kwadratu to średnica koła. Promień to $${r}$ cm.` },
            { ...cm2(4 * a, -(a)), why: 'To różnica obwodu kwadratu i długości okręgu. Pytanie jest o pole.' },
            { ...cm2(kw, -(a)), why: `$${pi(a)}$ to długość okręgu. Od pola kwadratu odejmujemy pole koła: $\\pi r^2$.` },
          ],
          podpowiedz: 'Od pola kwadratu odejmij pole koła. Średnica koła jest taka jak bok kwadratu.',
          explanation: [
            `Kwadrat: $${a}^{2} = ${kw}$ cm².`,
            `Średnica koła jest równa bokowi kwadratu, więc $r = ${a} : 2 = ${r}$ cm. Pole koła: $\\pi \\cdot ${r}^{2} = ${pi(r * r)}$ cm².`,
            `Zostaje $${kw} - ${pi(r * r)}$ cm².`,
          ],
        };
      }
      const [R, r] = zListy(los, [[5, 3], [5, 2], [6, 4], [7, 3], [7, 5], [8, 5], [9, 7], [10, 6], [10, 8]] as const);
      const P = R * R - r * r;
      return {
        intro: [`Dwa okręgi mają wspólny środek. Promień większego jest równy $${R}$ cm, a mniejszego $${r}$ cm (zobacz rysunek).`],
        figure: rysPierscien(R, r),
        stem: 'Pole zamalowanego obszaru między okręgami jest równe',
        dobra: cm2(0, P),
        zle: [
          { ...cm2(0, (R - r) ** 2), why: `Nie wolno najpierw odjąć promieni, a potem podnieść do kwadratu. Liczymy $${R}^{2} - ${r}^{2}$.` },
          { ...cm2(0, R * R + r * r), why: 'Pola kół dodano, a mniejsze koło trzeba odjąć od większego.' },
          { ...cm2(0, 2 * (R - r)), why: 'To różnica długości okręgów. Pytanie jest o pole, więc promienie podnosimy do kwadratu.' },
        ],
        podpowiedz: 'Policz osobno pole dużego koła i pole małego koła. Co trzeba z nimi zrobić?',
        explanation: [
          `Duże koło: $\\pi \\cdot ${R}^{2} = ${pi(R * R)}$ cm². Małe koło: $\\pi \\cdot ${r}^{2} = ${pi(r * r)}$ cm².`,
          `Obszar między okręgami: $${pi(R * R)} - ${pi(r * r)} = ${pi(P)}$ cm².`,
        ],
      };
    },
  },
  {
    id: 'obwod-figury-z-polokregiem', dzial: D, skill: 'Obwód figury z półokręgiem',
    rodzina: 'obwod-figury-z-polokregiem', trudnosc: 3,
    dla: [],
    losuj: (los) => {
      const typ = zListy(los, ['polkole', 'bieznia', 'samo'] as const);
      if (typ === 'polkole') {
        const a = zListy(los, [4, 6, 8, 10, 12, 14]), b = zListy(los, [3, 5, 7, 9]);
        const boki = a + 2 * b;
        return {
          intro: [`Figurę zbudowano z prostokąta o bokach $${a}$ cm i $${b}$ cm oraz z półkola, którego średnicą jest bok długości $${a}$ cm (zobacz rysunek).`],
          figure: rysPolkole(a, b),
          stem: 'Obwód tej figury jest równy',
          dobra: cm(boki, a / 2),
          zle: [
            { ...cm(boki + a, a / 2), why: 'Bok, do którego dobudowano półkole, leży w środku figury. Nie liczy się do obwodu.' },
            { ...cm(boki, a), why: 'Dodano długość całego okręgu, a na brzegu figury jest jego połowa.' },
            { ...cm(boki + a, a), why: 'Obwód to tylko brzeg figury: trzy boki prostokąta i połowa okręgu.' },
          ],
          podpowiedz: 'Przejedź palcem po brzegu figury. Które boki prostokąta są na brzegu, a który jest w środku?',
          explanation: [
            `Na brzegu są trzy boki prostokąta: $${b} + ${a} + ${b} = ${boki}$ cm.`,
            `Połowa okręgu o średnicy $${a}$ cm: $\\frac{1}{2} \\cdot \\pi \\cdot ${a} = ${pi(a / 2)}$ cm.`,
            `Obwód: $${boki} + ${pi(a / 2)}$ cm.`,
          ],
        };
      }
      if (typ === 'bieznia') {
        const [b, a] = zListy(los, [[10, 6], [12, 8], [15, 10], [9, 4], [20, 12], [14, 8], [18, 10], [25, 16]] as const);
        return {
          intro: [`Figurę zbudowano z prostokąta o bokach $${b}$ cm i $${a}$ cm oraz z dwóch półkoli, których średnicami są boki długości $${a}$ cm (zobacz rysunek).`],
          figure: rysBieznia(b, a),
          stem: 'Obwód tej figury jest równy',
          dobra: cm(2 * b, a),
          zle: [
            { ...cm(2 * a + 2 * b, a), why: `Boki długości $${a}$ cm leżą w środku figury, więc nie liczą się do obwodu.` },
            { ...cm(2 * b, 2 * a), why: `$${a}$ cm to średnica półkoli, a nie promień. Dwa półokręgi to jeden okrąg o długości $\\pi d$.` },
            { ...cm(2 * b, a / 2), why: 'Policzono tylko jeden półokrąg, a na brzegu są dwa.' },
          ],
          podpowiedz: 'Dwa jednakowe półokręgi tworzą razem jeden okrąg. Które boki prostokąta są na brzegu figury?',
          explanation: [
            `Na brzegu są dwa boki po $${b}$ cm: razem $${2 * b}$ cm.`,
            `Dwa półokręgi to cały okrąg o średnicy $${a}$ cm. Jego długość: $${pi(a)}$ cm.`,
            `Obwód: $${2 * b} + ${pi(a)}$ cm.`,
          ],
        };
      }
      const r = zListy(los, [3, 4, 5, 6, 7, 8, 9, 10]);
      return {
        intro: [`Koło o promieniu $${r}$ cm rozcięto wzdłuż średnicy na dwa półkola.`],
        stem: 'Obwód jednego półkola jest równy',
        dobra: cm(2 * r, r),
        zle: [
          { ...cm(0, r), why: 'To sam półokrąg. Brzegiem półkola jest też średnica, wzdłuż której je rozcięto.' },
          { ...cm(2 * r, 2 * r), why: `$${pi(2 * r)}$ cm to długość całego okręgu, a półkole ma tylko połowę.` },
          { ...cm(r, r), why: 'Prosty brzeg półkola to średnica, czyli dwa promienie, a nie jeden.' },
        ],
        podpowiedz: 'Brzeg półkola ma dwie części: łuk i prosty odcinek. Jaki to odcinek?',
        explanation: [
          `Półokrąg: połowa z $2 \\cdot \\pi \\cdot ${r}$, czyli $${pi(r)}$ cm.`,
          `Prosty brzeg to średnica: $2 \\cdot ${r} = ${2 * r}$ cm.`,
          `Obwód półkola: $${2 * r} + ${pi(r)}$ cm.`,
        ],
      };
    },
  },
  {
    id: 'kolo-w-praktyce', dzial: D, skill: 'Koło w praktyce, π ≈ 3,14',
    rodzina: 'kolo-w-praktyce', trudnosc: 2,
    dla: [],
    losuj: (los) => {
      const okolo = (n: number) => dz(3.14 * n);
      if (los() < 0.5) {
        const d = zListy(los, [30, 40, 50, 60, 70, 80]);
        return {
          intro: [`Koło roweru ma średnicę $${d}$ cm. Przyjmij, że $\\pi \\approx 3{,}14$.`],
          stem: 'Podczas $100$ pełnych obrotów koła rower przejeżdża około',
          dobra: m(3.14 * d),
          zle: [
            { ...m(3.14 * 2 * d), why: `$${d}$ cm to średnica. Jeden obrót to $\\pi d$, bez mnożenia przez $2$.` },
            { ...m(3.14 * d / 2), why: `Do wzoru $2\\pi r$ wstawiono promień, ale zabrakło dwójki. Jeden obrót to $\\pi d$.` },
            { ...m(3.14 * d / 10), why: 'Błąd przy zamianie jednostek: $1$ m to $100$ cm, więc centymetry dzielimy przez $100$.' },
          ],
          podpowiedz: 'Podczas jednego obrotu rower przejeżdża tyle, ile wynosi długość okręgu koła. Na końcu zamień centymetry na metry.',
          explanation: [
            `Jeden obrót: $\\pi d \\approx 3{,}14 \\cdot ${d} = ${okolo(d)}$ cm.`,
            `$100$ obrotów to $100$ razy więcej, a $100$ cm to $1$ m, więc wychodzi $${okolo(d)}$ m.`,
          ],
        };
      }
      const r = zListy(los, [3, 4, 5, 6, 10, 20]);
      return {
        intro: [`Trawnik ma kształt koła o promieniu $${r}$ m. Przyjmij, że $\\pi \\approx 3{,}14$.`],
        stem: 'Pole tego trawnika jest równe około',
        dobra: m2(3.14 * r * r),
        zle: [
          { ...m2(3.14 * 2 * r), why: 'To długość brzegu trawnika ($2\\pi r$). Pole koła to $\\pi r^2$.' },
          { ...m2(3.14 * 4 * r * r), why: `Do wzoru wstawiamy promień $${r}$ m, a nie średnicę.` },
          { ...m2(3.14 * r), why: `Zabrakło kwadratu przy promieniu: $${r}^{2} = ${r} \\cdot ${r}$.` },
        ],
        podpowiedz: 'Pole koła to $\\pi r^2$. Najpierw podnieś promień do kwadratu, potem pomnóż przez $3{,}14$.',
        explanation: [`Kwadrat promienia: $${r}^{2} = ${r * r}$.`, `Pole: $\\pi r^2 \\approx 3{,}14 \\cdot ${r * r} = ${okolo(r * r)}$ m².`],
      };
    },
  },
];
