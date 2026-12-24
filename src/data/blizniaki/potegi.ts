// Szablony do działu „Potęgi i pierwiastki” (B-28). Treści własne, typy zadań jak w arkuszach CKE.
// Wynik i złe odpowiedzi liczy kod. tests/blizniaki.test.ts przelicza każde zadanie drugi raz z samej treści.
import { calk, zListy } from '../../lib/los';
import type { Szablon } from './typy';

const D = 'potegi-pierwiastki' as const;
const m = (x: string) => `$${x}$`;
const nwd = (a: number, b: number): number => (b ? nwd(b, a % b) : a);
/** Liczba po polsku: przecinek dziesiętny. */
const dz = (x: number) => String(x).replace('.', '{,}');
/** Ułamek skrócony, z wyłączoną częścią całkowitą: 5/2 → 2\frac{1}{2}. */
function ulamek(l: number, mian: number): string {
  const d = nwd(l, mian);
  const [a, b] = [l / d, mian / d];
  if (b === 1) return String(a);
  const c = Math.floor(a / b);
  return `${c || ''}\\frac{${a - c * b}}{${b}}`;
}
const pot = (a: number | string, n: number) => (n === 1 ? String(a) : `${a}^{${n}}`);
const ROWNA = (w: string) => `Wartość wyrażenia $${w}$ jest równa`;

const TROJKI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]] as const;

export const POTEGI: Szablon[] = [
  {
    id: 'ta-sama-podstawa', dzial: D, skill: 'Działania na potęgach',
    rodzina: 'potegi-ta-sama-podstawa', trudnosc: 2,
    dla: ['cke-2025-czerwiec#4', 'cke-2024-maj#7', 'cke-2022-maj#5'],
    losuj: (los) => {
      const a = zListy(los, [2, 3, 5, 7, 10]);
      const [x, y] = [calk(los, 3, 9), calk(los, 3, 9)];
      const z = calk(los, 2, x + y - 2);
      const w = x + y - z;
      return {
        stem: ROWNA(`\\dfrac{${pot(a, x)} \\cdot ${pot(a, y)}}{${pot(a, z)}}`),
        dobra: { text: m(pot(a, w)), v: a ** w },
        zle: [
          ...(x * y > z ? [{ text: m(pot(a, x * y - z)), v: a ** (x * y - z), why: `Przy mnożeniu potęg o tej samej podstawie wykładniki się dodaje, a nie mnoży: $${x} + ${y} = ${x + y}$.` }] : []),
          { text: m(pot(a, x + y + z)), v: a ** (x + y + z), why: `Kreska ułamkowa to dzielenie, więc wykładnik $${z}$ trzeba odjąć, a nie dodać.` },
          { text: m(pot(a * a, w)), v: (a * a) ** w, why: `Podstawa się nie zmienia. Zostaje $${a}$, a działania robisz tylko na wykładnikach.` },
          { text: m(pot(a, w + 1)), v: a ** (w + 1), why: `Policz wykładniki jeszcze raz: $${x} + ${y} - ${z} = ${w}$.` },
        ],
        podpowiedz: 'Podstawa jest wszędzie ta sama. Zacznij od licznika: co robisz z wykładnikami, gdy mnożysz potęgi?',
        explanation: [
          `Licznik: przy mnożeniu wykładniki się dodaje. $${pot(a, x)} \\cdot ${pot(a, y)} = ${pot(a, x + y)}$.`,
          `Przy dzieleniu wykładniki się odejmuje: $${pot(a, x + y)} : ${pot(a, z)} = ${a}^{${x + y} - ${z}} = ${pot(a, w)}$.`,
        ],
      };
    },
  },
  {
    id: 'potega-potegi', dzial: D, skill: 'Potęga iloczynu i potęga potęgi',
    rodzina: 'potega-potegi-i-iloczynu', trudnosc: 2,
    dla: ['cke-2023-czerwiec#5', 'cke-2021-maj#4'],
    losuj: (los) => {
      const a = zListy(los, [2, 3, 5, 7, 10]);
      const [x, y, z] = [calk(los, 2, 6), calk(los, 2, 5), calk(los, 2, 8)];
      const w = x * y + z;
      return {
        stem: ROWNA(`(${pot(a, x)})^{${y}} \\cdot ${pot(a, z)}`),
        dobra: { text: m(pot(a, w)), v: a ** w },
        zle: [
          { text: m(pot(a, x + y + z)), v: a ** (x + y + z), why: `Przy potędze potęgi wykładniki się mnoży: $(${pot(a, x)})^{${y}} = ${pot(a, x * y)}$.` },
          { text: m(pot(a, x * y * z)), v: a ** (x * y * z), why: `Drugi znak to mnożenie potęg, więc wykładnik $${z}$ trzeba dodać, a nie pomnożyć.` },
          { text: m(pot(a, x * (y + z))), v: a ** (x * (y + z)), why: `Najpierw potęga potęgi: $${x} \\cdot ${y} = ${x * y}$. Dopiero potem dodaj $${z}$.` },
          { text: m(pot(a * a, w)), v: (a * a) ** w, why: `Podstawa się nie zmienia. Zostaje $${a}$.` },
        ],
        podpowiedz: 'Zacznij od nawiasu podniesionego do potęgi. Co wtedy robisz z wykładnikami: dodajesz czy mnożysz?',
        explanation: [
          `Potęga potęgi: wykładniki się mnoży. $(${pot(a, x)})^{${y}} = ${pot(a, x * y)}$.`,
          `Mnożenie potęg: wykładniki się dodaje. $${pot(a, x * y)} \\cdot ${pot(a, z)} = ${pot(a, w)}$.`,
        ],
      };
    },
  },
  {
    id: 'zmiana-podstawy', dzial: D, skill: 'Działania na potęgach',
    rodzina: 'potegi-sprowadzanie-podstawy', trudnosc: 2,
    dla: ['cke-2025-maj#8', 'cke-2022-czerwiec#10', 'cke-2020-czerwiec#7'],
    losuj: (los) => {
      const [a, p] = zListy(los, [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [5, 2], [10, 2], [10, 3]] as const);
      const A = a ** p;
      const [x, n] = [calk(los, 2, 7), calk(los, 2, 6)];
      const w = x + p * n;
      return {
        stem: `Liczba $${pot(a, x)} \\cdot ${pot(A, n)}$ jest równa`,
        dobra: { text: m(pot(a, w)), v: a ** w },
        zle: [
          { text: m(pot(a, x + n)), v: a ** (x + n), why: `Nie wolno dodać wykładników, dopóki podstawy są różne. Najpierw zamień: $${A} = ${pot(a, p)}$.` },
          { text: m(pot(a * A, x + n)), v: (a * A) ** (x + n), why: `Podstaw się nie mnoży, gdy wykładniki są różne. Zapisz $${A}$ jako $${pot(a, p)}$.` },
          { text: m(pot(a, x + p + n)), v: a ** (x + p + n), why: `$(${pot(a, p)})^{${n}}$ to $${pot(a, p * n)}$, bo przy potędze potęgi wykładniki się mnoży.` },
          { text: m(pot(a, w + 1)), v: a ** (w + 1), why: `Policz wykładniki jeszcze raz: $${x} + ${p * n} = ${w}$.` },
        ],
        podpowiedz: `Podstawy są różne, więc najpierw zapisz $${A}$ jako potęgę liczby $${a}$.`,
        explanation: [
          `$${A} = ${pot(a, p)}$, więc $${pot(A, n)} = (${pot(a, p)})^{${n}} = ${pot(a, p * n)}$.`,
          `$${pot(a, x)} \\cdot ${pot(a, p * n)} = ${pot(a, w)}$, bo wykładniki się dodaje.`,
        ],
      };
    },
  },
  {
    id: 'rozne-podstawy', dzial: D, skill: 'Iloraz potęg o różnych podstawach',
    rodzina: 'potegi-ten-sam-wykladnik', trudnosc: 2,
    dla: ['cke-2023-maj#7', 'cke-2021-czerwiec#5', 'cke-2021-marzec#7'],
    losuj: (los) => {
      const [a, b] = zListy(los, [[2, 3], [2, 5], [3, 2], [3, 5], [5, 2], [5, 3], [4, 3], [3, 4], [2, 7], [7, 2]] as const);
      const n = calk(los, 3, 9);
      const c = a * b;
      if (los() < 0.5) {
        return {
          stem: `Iloraz $\\dfrac{${pot(c, n)}}{${pot(b, n)}}$ jest równy`,
          dobra: { text: m(pot(a, n)), v: a ** n },
          zle: [
            { text: m(String(a)), v: a, why: `Wykładniki się tu nie skracają. $\\frac{${pot(c, n)}}{${pot(b, n)}} = \\left(\\frac{${c}}{${b}}\\right)^{${n}}$, więc wykładnik $${n}$ zostaje.` },
            { text: m(pot(c - b, n)), v: (c - b) ** n, why: `Podstawy trzeba podzielić, a nie odjąć: $${c} : ${b} = ${a}$.` },
            { text: m(pot(a, 2 * n)), v: a ** (2 * n), why: `Wykładnik jest w obu potęgach ten sam, więc go przepisujesz. Nie dodawaj $${n} + ${n}$.` },
            { text: m(pot(c, n - 1)), v: c ** (n - 1), why: `Odejmowanie wykładników działa tylko przy tej samej podstawie.` },
          ],
          podpowiedz: 'Wykładniki są takie same. Możesz podzielić same podstawy, a wykładnik przepisać.',
          explanation: [
            `Przy tych samych wykładnikach dzieli się podstawy: $\\frac{${pot(c, n)}}{${pot(b, n)}} = \\left(\\frac{${c}}{${b}}\\right)^{${n}}$.`,
            `$${c} : ${b} = ${a}$, więc wynik to $${pot(a, n)}$.`,
          ],
        };
      }
      return {
        stem: `Iloczyn $${pot(a, n)} \\cdot ${pot(b, n)}$ jest równy`,
        dobra: { text: m(pot(c, n)), v: c ** n },
        zle: [
          { text: m(pot(c, 2 * n)), v: c ** (2 * n), why: `Wykładnik jest w obu potęgach ten sam, więc go przepisujesz. Nie dodawaj $${n} + ${n}$.` },
          { text: m(pot(a + b, n)), v: (a + b) ** n, why: `Podstawy trzeba pomnożyć, a nie dodać: $${a} \\cdot ${b} = ${c}$.` },
          { text: m(pot(c, n * n)), v: c ** (n * n), why: `Wykładników się tu nie mnoży. Zostaje $${n}$.` },
        ],
        podpowiedz: 'Wykładniki są takie same. Możesz pomnożyć same podstawy, a wykładnik przepisać.',
        explanation: [
          `Przy tych samych wykładnikach mnoży się podstawy: $${pot(a, n)} \\cdot ${pot(b, n)} = (${a} \\cdot ${b})^{${n}}$.`,
          `$${a} \\cdot ${b} = ${c}$, więc wynik to $${pot(c, n)}$.`,
        ],
      };
    },
  },
  {
    id: 'potega-i-znak', dzial: D, skill: 'Potęgi liczb ujemnych',
    rodzina: 'potegi-i-znak', trudnosc: 2,
    dla: ['cke-2020-marzec#7'],
    losuj: (los) => {
      const nawias = los() < 0.6;
      const a = calk(los, 2, 5);
      const p = nawias ? zListy(los, a <= 3 ? [2, 3, 4] : [2, 3]) : 2;
      const b = calk(los, 2, 4);
      const q = b === 2 ? zListy(los, [3, 4]) : 3;
      const A = a ** p;
      const pierwszy = nawias && p % 2 === 0 ? A : -A;
      const B = b ** q;
      const w = pierwszy + B;
      const zapis = nawias ? `(-${a})^{${p}}` : `-${a}^{${p}}`;
      const znak = nawias
        ? `Nawias obejmuje minus, więc mnożysz $(-${a})$ przez siebie $${p}$ razy. ${p % 2 === 0 ? 'Parzysta liczba minusów daje plus' : 'Nieparzysta liczba minusów daje minus'}: $${zapis} = ${pierwszy}$.`
        : `Nie ma nawiasu, więc potęgujesz samo $${a}$, a minus zostaje: $${zapis} = ${pierwszy}$.`;
      const iloczyn = -a * p + b * q;
      return {
        stem: ROWNA(`${zapis} + ${b}^{${q}}`),
        dobra: { text: m(String(w)), v: w },
        zle: [
          { text: m(String(-pierwszy + B)), v: -pierwszy + B, why: `Sprawdź znak pierwszej liczby. ${znak}` },
          { text: m(String(iloczyn)), v: iloczyn, why: `Potęga to nie mnożenie przez wykładnik. $${b}^{${q}} = ${Array(q).fill(b).join(' \\cdot ')} = ${B}$.` },
          { text: m(String(pierwszy - B)), v: pierwszy - B, why: `Druga liczba jest dodatnia i trzeba ją dodać: $${pierwszy} + ${B} = ${w}$.` },
          { text: m(String(pierwszy + b * q)), v: pierwszy + b * q, why: `$${b}^{${q}}$ to nie $${b} \\cdot ${q}$. $${b}^{${q}} = ${B}$.` },
        ],
        podpowiedz: 'Policz osobno każdą potęgę. Przy pierwszej sprawdź, czy minus jest w nawiasie.',
        explanation: [znak, `$${b}^{${q}} = ${B}$.`, `$${pierwszy} + ${B} = ${w}$.`],
      };
    },
  },
  {
    id: 'potega-ulamka', dzial: D, skill: 'Potęgi ułamków i liczb ujemnych',
    rodzina: 'potegi-ulamkow', trudnosc: 1,
    dla: ['cke-2024-czerwiec#3'],
    losuj: (los) => {
      const [l, k] = zListy(los, [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [3, 10], [2, 9], [4, 7], [5, 7]] as const);
      const n = k <= 5 ? calk(los, 2, 3) : 2;
      const fr = (x: number, y: number) => `\\frac{${x}}{${y}}`;
      return {
        stem: `Liczba $\\left(${fr(l, k)}\\right)^{${n}}$ jest równa`,
        dobra: { text: m(fr(l ** n, k ** n)), v: l ** n / k ** n },
        zle: [
          { text: m(fr(l ** n, k)), v: l ** n / k, why: `Potęga dotyczy całego ułamka, więc mianownik też: $${k}^{${n}} = ${k ** n}$.` },
          { text: m(fr(l, k ** n)), v: l / k ** n, why: `Potęga dotyczy całego ułamka, więc licznik też: $${l}^{${n}} = ${l ** n}$.` },
          { text: m(fr(l * n, k * n)), v: l / k, why: `Potęga to nie mnożenie przez $${n}$. Pomnóż ułamek przez siebie $${n}$ razy.` },
          { text: m(fr(l * n, k)), v: (l * n) / k, why: `Potęga to nie mnożenie przez $${n}$. Pomnóż ułamek przez siebie $${n}$ razy.` },
        ],
        podpowiedz: 'Zapisz potęgę jako mnożenie ułamka przez siebie. Osobno mnożysz liczniki i osobno mianowniki.',
        explanation: [
          `$\\left(${fr(l, k)}\\right)^{${n}} = ${Array(n).fill(fr(l, k)).join(' \\cdot ')}$.`,
          `Licznik: $${l}^{${n}} = ${l ** n}$. Mianownik: $${k}^{${n}} = ${k ** n}$. Wynik: $${fr(l ** n, k ** n)}$.`,
        ],
      };
    },
  },
  {
    id: 'najwiekszy-szescian', dzial: D, skill: 'Sześciany liczb',
    rodzina: 'najwiekszy-szescian', trudnosc: 2,
    dla: ['cke-2019-kwiecien#14'],
    losuj: (los) => {
      const k = calk(los, 3, 7);
      const N = calk(los, k ** 3 + 5, (k + 1) ** 3 - 3);
      const w = N - k ** 3;
      return {
        intro: [`W pudełku jest $${N}$ jednakowych sześciennych klocków. Zbudowano z nich możliwie największy sześcian, a pozostałe klocki odłożono.`],
        stem: 'Liczba odłożonych klocków jest równa',
        dobra: { text: m(String(w)), v: w },
        zle: [
          { text: m(String(k ** 3)), v: k ** 3, why: `Tyle klocków jest w zbudowanym sześcianie. Pytanie jest o te, które zostały: $${N} - ${k ** 3}$.` },
          { text: m(String(N - (k - 1) ** 3)), v: N - (k - 1) ** 3, why: `Da się zbudować większy sześcian: $${k}^{3} = ${k ** 3}$, a to nadal nie więcej niż $${N}$.` },
          { text: m(String((k + 1) ** 3 - N)), v: (k + 1) ** 3 - N, why: `Tylu klocków brakuje do sześcianu o krawędzi $${k + 1}$. Pytanie jest o klocki, które zostały.` },
          { text: m(String(N - k ** 2)), v: N - k ** 2, why: `$${k}^{2}$ to jedna warstwa. Sześcian ma $${k}$ takich warstw, czyli $${k}^{3}$ klocków.` },
        ],
        podpowiedz: `Wypisz kolejne sześciany liczb: $1, 8, 27, \\ldots$ Szukaj największego, który nie przekracza $${N}$.`,
        explanation: [
          `$${k}^{3} = ${k ** 3}$, a $${k + 1}^{3} = ${(k + 1) ** 3}$ to już więcej niż $${N}$.`,
          `Największy sześcian ma więc krawędź z $${k}$ klocków. Zostaje $${N} - ${k ** 3} = ${w}$.`,
        ],
      };
    },
  },
  {
    id: 'pierwiastek-sumy', dzial: D, skill: 'Pierwiastek z sumy',
    rodzina: 'pierwiastek-z-wyniku-dzialania', trudnosc: 1,
    dla: ['cke-2020-lipiec#9'],
    losuj: (los) => {
      const [x, y, c] = zListy(los, TROJKI);
      const [a, b] = los() < 0.5 ? [x, y] : [y, x];
      const suma = los() < 0.5;
      const pod = suma ? `${a * a} + ${b * b}` : `${c * c} - ${a * a}`;
      const w = suma ? c : b;
      const zle1 = suma ? a + b : c - a;
      return {
        stem: ROWNA(`\\sqrt{${pod}}`),
        dobra: { text: m(String(w)), v: w },
        zle: [
          { text: m(String(zle1)), v: zle1, why: `Pierwiastka z ${suma ? 'sumy' : 'różnicy'} nie wolno rozdzielić na dwa pierwiastki. Najpierw policz to, co jest pod pierwiastkiem.` },
          { text: m(String(w * w)), v: w * w, why: `To liczba pod pierwiastkiem. Trzeba jeszcze wyciągnąć pierwiastek: $\\sqrt{${w * w}} = ${w}$.` },
          { text: m(dz((w * w) / 2)), v: (w * w) / 2, why: `Pierwiastek to nie dzielenie przez $2$. Szukasz liczby, która pomnożona przez siebie daje $${w * w}$.` },
          { text: m(String(w + 2)), v: w + 2, why: `Sprawdź: $${w + 2} \\cdot ${w + 2} = ${(w + 2) ** 2}$, a pod pierwiastkiem jest $${w * w}$.` },
        ],
        podpowiedz: `Najpierw policz ${suma ? 'sumę' : 'różnicę'} pod pierwiastkiem, a dopiero potem wyciągnij pierwiastek.`,
        explanation: [`Pod pierwiastkiem: $${pod} = ${w * w}$.`, `$\\sqrt{${w * w}} = ${w}$, bo $${w} \\cdot ${w} = ${w * w}$.`],
      };
    },
  },
  {
    id: 'pierwiastek-mieszana', dzial: D, skill: 'Pierwiastek z liczby mieszanej',
    rodzina: 'pierwiastek-z-ulamka', trudnosc: 2,
    dla: ['cke-2024-czerwiec#10', 'cke-2021-marzec#8'],
    losuj: (los) => {
      const [l, k] = zListy(los, [[3, 2], [5, 2], [7, 2], [9, 2], [4, 3], [5, 3], [7, 3], [8, 3], [10, 3], [5, 4], [7, 4], [9, 4], [11, 4], [6, 5], [7, 5], [8, 5], [9, 5]] as const);
      const [L, K] = [l * l, k * k];
      return {
        stem: `Liczba $\\sqrt{${ulamek(L, K)}}$ jest równa`,
        dobra: { text: m(ulamek(l, k)), v: l / k },
        zle: [
          { text: m(ulamek(L, 2 * K)), v: L / K / 2, why: `Pierwiastek to nie dzielenie przez $2$. Szukasz liczby, która pomnożona przez siebie daje $\\frac{${L}}{${K}}$.` },
          { text: m(ulamek(l, K)), v: l / K, why: `Pierwiastek trzeba wyciągnąć też z mianownika: $\\sqrt{${K}} = ${k}$.` },
          { text: m(ulamek(L, k)), v: L / k, why: `Pierwiastek trzeba wyciągnąć też z licznika: $\\sqrt{${L}} = ${l}$.` },
          { text: m(ulamek(l + k, k)), v: (l + k) / k, why: `Sprawdź część całkowitą: $\\frac{${l}}{${k}} = ${ulamek(l, k)}$.` },
        ],
        podpowiedz: 'Zamień liczbę mieszaną na ułamek niewłaściwy. Potem wyciągnij pierwiastek osobno z licznika i z mianownika.',
        explanation: [
          `$${ulamek(L, K)} = \\frac{${L}}{${K}}$.`,
          `$\\sqrt{\\frac{${L}}{${K}}} = \\frac{\\sqrt{${L}}}{\\sqrt{${K}}} = \\frac{${l}}{${k}} = ${ulamek(l, k)}$.`,
        ],
      };
    },
  },
  {
    id: 'dwa-pierwiastki', dzial: D, skill: 'Działania na pierwiastkach',
    rodzina: 'wartosci-pierwiastkow', trudnosc: 1,
    dla: ['cke-2023-maj#5'],
    losuj: (los) => {
      const [a, b] = [calk(los, 5, 13), calk(los, 2, 5)];
      const plus = los() < 0.5;
      const [A, B] = [a * a, b ** 3];
      const s = plus ? 1 : -1;
      const z = plus ? '+' : '-';
      const w = a + s * b;
      return {
        stem: ROWNA(`\\sqrt{${A}} ${z} \\sqrt[3]{${B}}`),
        dobra: { text: m(String(w)), v: w },
        zle: [
          { text: m(String(a + s * b * b)), v: a + s * b * b, why: `$\\sqrt[3]{${B}}$ to liczba, która pomnożona przez siebie trzy razy daje $${B}$, czyli $${b}$, a nie $${b * b}$.` },
          { text: m(String(a - s * b)), v: a - s * b, why: `Sprawdź znak między pierwiastkami. $${a} ${z} ${b} = ${w}$.` },
          ...(A + s * B > 0 ? [{ text: m(`\\sqrt{${A + s * B}}`), v: Math.sqrt(A + s * B), why: `Nie wolno połączyć dwóch pierwiastków w jeden przy ${plus ? 'dodawaniu' : 'odejmowaniu'}. Policz każdy osobno.` }] : []),
          { text: m(String(a + s * (b + 1))), v: a + s * (b + 1), why: `Sprawdź pierwiastek trzeciego stopnia: $${b} \\cdot ${b} \\cdot ${b} = ${B}$.` },
        ],
        podpowiedz: 'Policz każdy pierwiastek osobno. Mała trójka oznacza: jaka liczba pomnożona przez siebie trzy razy daje liczbę pod pierwiastkiem?',
        explanation: [`$\\sqrt{${A}} = ${a}$, bo $${a} \\cdot ${a} = ${A}$.`, `$\\sqrt[3]{${B}} = ${b}$, bo $${b} \\cdot ${b} \\cdot ${b} = ${B}$.`, `$${a} ${z} ${b} = ${w}$.`],
      };
    },
  },
  {
    id: 'wlaczanie', dzial: D, skill: 'Mnożenie i włączanie czynnika pod pierwiastek',
    rodzina: 'mnozenie-i-wlaczanie-pierwiastkow', trudnosc: 2,
    dla: [],
    losuj: (los) => {
      const [k, n] = [calk(los, 2, 7), zListy(los, [2, 3, 5, 6, 7, 10, 11])];
      const r = (x: number) => m(`\\sqrt{${x}}`);
      return {
        stem: `Liczba $${k}\\sqrt{${n}}$ jest równa`,
        dobra: { text: r(k * k * n), v: Math.sqrt(k * k * n) },
        zle: [
          { text: r(k * n), v: Math.sqrt(k * n), why: `Liczba $${k}$ wchodzi pod pierwiastek jako $${k}^{2} = ${k * k}$, bo $${k} = \\sqrt{${k * k}}$.` },
          { text: r(k * k + n), v: Math.sqrt(k * k + n), why: `Między $${k}$ i pierwiastkiem jest mnożenie, więc pod pierwiastkiem też mnożysz: $${k * k} \\cdot ${n}$.` },
          { text: r(k * n * n), v: Math.sqrt(k * n * n), why: `Do kwadratu podnosisz liczbę sprzed pierwiastka, czyli $${k}$, a nie $${n}$.` },
          { text: r(2 * k * n), v: Math.sqrt(2 * k * n), why: `$${k}^{2}$ to $${k} \\cdot ${k} = ${k * k}$, a nie $${k} \\cdot 2$.` },
        ],
        podpowiedz: `Zapisz $${k}$ jako pierwiastek z jakiejś liczby, a potem pomnóż pierwiastki.`,
        explanation: [`$${k} = \\sqrt{${k * k}}$.`, `$${k}\\sqrt{${n}} = \\sqrt{${k * k}} \\cdot \\sqrt{${n}} = \\sqrt{${k * k} \\cdot ${n}} = \\sqrt{${k * k * n}}$.`],
      };
    },
  },
  {
    id: 'miedzy-liczbami', dzial: D, skill: 'Szacowanie pierwiastków',
    rodzina: 'pierwiastek-miedzy-liczbami', trudnosc: 1,
    dla: ['cke-2022-maj#8'],
    losuj: (los) => {
      const k = calk(los, 4, 12);
      const N = calk(los, k * k + 1, (k + 1) ** 2 - 1);
      const op = (x: number) => ({ text: `między $${x}$ a $${x + 1}$`, v: x });
      const pol = Math.floor(N / 2);
      return {
        stem: `Liczba $\\sqrt{${N}}$ leży`,
        dobra: op(k),
        zle: [
          { ...op(k - 1), why: `$${k}^{2} = ${k * k}$, a to mniej niż $${N}$, więc pierwiastek jest większy od $${k}$.` },
          { ...op(k + 1), why: `$${k + 1}^{2} = ${(k + 1) ** 2}$, a to więcej niż $${N}$, więc pierwiastek jest mniejszy od $${k + 1}$.` },
          { ...op(pol), why: `Pierwiastek to nie połowa liczby. Szukaj liczby, która pomnożona przez siebie daje około $${N}$.` },
          { ...op(k - 2), why: `$${k - 1}^{2} = ${(k - 1) ** 2}$, a to dużo mniej niż $${N}$.` },
        ],
        podpowiedz: `Wypisz kilka kwadratów liczb: $${k - 2}^{2}, ${k - 1}^{2}, \\ldots$ Między którymi z nich leży $${N}$?`,
        explanation: [`$${k}^{2} = ${k * k}$ i $${k + 1}^{2} = ${(k + 1) ** 2}$.`, `$${k * k} < ${N} < ${(k + 1) ** 2}$, więc $${k} < \\sqrt{${N}} < ${k + 1}$.`],
      };
    },
  },
  {
    id: 'ile-liczb', dzial: D, skill: 'Szacowanie pierwiastków',
    rodzina: 'pierwiastek-miedzy-liczbami', trudnosc: 3,
    dla: ['cke-2023-czerwiec#9'],
    losuj: (los) => {
      const k = calk(los, 3, 9);
      const g = k + calk(los, 3, 7);
      const [A, B] = [calk(los, k * k + 1, (k + 1) ** 2 - 1), calk(los, g * g + 1, (g + 1) ** 2 - 1)];
      const w = g - k;
      return {
        stem: `Liczb naturalnych $n$, które spełniają warunek $\\sqrt{${A}} < n < \\sqrt{${B}}$, jest dokładnie`,
        dobra: { text: m(String(w)), v: w },
        zle: [
          { text: m(String(w + 1)), v: w + 1, why: `Policz jeszcze raz od $${k + 1}$ do $${g}$. Liczba $${k}$ nie pasuje, bo $${k}^{2} = ${k * k}$, a to mniej niż $${A}$.` },
          { text: m(String(w - 1)), v: w - 1, why: `Obie skrajne liczby pasują: $${k + 1}$ i $${g}$. Od $${k + 1}$ do $${g}$ jest ich $${g} - ${k + 1} + 1 = ${w}$.` },
          { text: m(String(w + 2)), v: w + 2, why: `Liczby $${k}$ i $${g + 1}$ nie pasują. Sprawdź ich kwadraty: $${k * k}$ i $${(g + 1) ** 2}$.` },
          { text: m(String(B - A - 1)), v: B - A - 1, why: `Tyle liczb jest między $${A}$ i $${B}$. Pytanie jest o liczby między ich pierwiastkami.` },
        ],
        podpowiedz: `Znajdź najmniejszą liczbę, której kwadrat jest większy od $${A}$. Potem największą, której kwadrat jest mniejszy od $${B}$.`,
        explanation: [
          `$${k}^{2} = ${k * k} < ${A}$ i $${k + 1}^{2} = ${(k + 1) ** 2} > ${A}$, więc pierwsza pasująca liczba to $${k + 1}$.`,
          `$${g}^{2} = ${g * g} < ${B}$ i $${g + 1}^{2} = ${(g + 1) ** 2} > ${B}$, więc ostatnia to $${g}$.`,
          `Pasujących liczb od $${k + 1}$ do $${g}$ jest: $${g} - ${k + 1} + 1 = ${w}$.`,
        ],
      };
    },
  },
];
