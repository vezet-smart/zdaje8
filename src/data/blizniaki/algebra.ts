// Szablony fali A (B-53): nawiasy, równania i równania z treści. Treści własne, typy zadań jak w arkuszach CKE.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy, type Los } from '../../lib/los';
import { calkowita, odm, rozne, typ, zakres, zPrzestrzeni } from './przestrzen';
import type { Opcja, Szablon, ZlaOpcja } from './typy';

const D = 'wyrazenia-rownania' as const;
const m = (x: string | number) => `$${x}$`;
/** Równanie w całości w jednym wierszu: na telefonie nie rozpada się w połowie. */
const ciag = (x: string) => `${'$'}{${x}}$`;
const naw = (n: number) => (n < 0 ? `(${n})` : String(n));

/** Wielomian od najwyższej potęgi: [2, -3, 5] → 2x^2 - 3x + 5. */
function w(...wsp: number[]): string {
  let s = '';
  wsp.forEach((a, i) => {
    if (!a) return;
    const p = wsp.length - 1 - i;
    const lit = p === 0 ? '' : p === 1 ? 'x' : `x^${p}`;
    const licz = Math.abs(a) === 1 && p ? '' : String(Math.abs(a));
    s += s ? ` ${a < 0 ? '-' : '+'} ${licz}${lit}` : `${a < 0 ? '-' : ''}${licz}${lit}`;
  });
  return s || '0';
}
/** Wartość do porównywania opcji: dwa różne wyrażenia mają różną wartość dla x = 97. */
const X = 97;
const wyr = (...wsp: number[]): Opcja => ({ text: m(w(...wsp)), v: wsp.reduce((s, a) => s * X + a, 0) });
const zle = (o: Opcja, why: string): ZlaOpcja => ({ ...o, why });
const liczba = (n: number, jedn = ''): Opcja => ({ text: `${m(n)}${jedn}`, v: n });

/** Ostatni krok równania: „3x = 6$, więc $x = 2”, a przy samym x bez powtórzenia. */
const krokX = (a: number, prawa: number) => (a === 1 ? m(`x = ${prawa}`) : `${m(`${w(a, 0)} = ${prawa}`)}, więc ${m(`x = ${prawa / a}`)}`);
const NIEZEROWE = (n: number) => zakres(-n, n).filter((x) => x !== 0);

// ---------- nawiasy ----------
const nawiasWyraz = zPrzestrzeni({ id: 'nawias-wyraz', dzial: D, skill: 'Mnożenie nawiasów i redukcja', rodzina: 'wyraz-razy-nawias', trudnosc: 1, dla: [] }, {
  rozwin: typ({
    grupa: 'abc',
    dane: () => [-6, -5, -4, -3, -2, 3, 4, 5, 6].flatMap((a) => [2, 3, 4, 5].flatMap((b) => [-7, -5, -4, -3, 3, 4, 5, 7].map((c) => [a, b, c]))),
    zadanie: ([a, b, c], los) => ({
      stem: `Wyrażenie $${a}(${w(b, c)})$ ${zListy(los, ['po wymnożeniu ma postać', 'jest równe'])}`,
      dobra: wyr(a * b, a * c),
      zle: [
        zle(wyr(a * b, c), `Przez $${a}$ mnożymy każdy składnik w nawiasie, także drugi: $${naw(a)} \\cdot ${naw(c)} = ${a * c}$.`),
        zle(wyr(a * b, -a * c), `Sprawdź znak drugiego składnika: $${naw(a)} \\cdot ${naw(c)} = ${a * c}$.`),
        zle(wyr(-a * b, a * c), `Sprawdź znak przy $x$: $${naw(a)} \\cdot ${b} = ${a * b}$.`),
        zle(wyr(a + b, a * c), `Liczby przy $x$ mnożymy, a nie dodajemy: $${naw(a)} \\cdot ${b} = ${a * b}$.`),
      ],
      podpowiedz: `Pomnóż $${a}$ najpierw przez $${w(b, 0)}$, a potem przez drugi składnik. Pilnuj znaków.`,
      explanation: [`$${naw(a)} \\cdot ${w(b, 0)} = ${w(a * b, 0)}$ oraz $${naw(a)} \\cdot ${naw(c)} = ${a * c}$.`, `Razem: $${w(a * b, a * c)}$.`],
    }),
  }),
  pole: typ({
    dane: () => zakres(3, 9).flatMap((a) => [2, 3, 4, 5].flatMap((b) => [1, 2, 3, 4, 5, 7].map((c) => [a, b, c]))),
    zadanie: ([a, b, c]) => ({
      intro: [`Jeden bok prostokąta ma długość $${a}$, a drugi $${w(b, c)}$.`],
      stem: 'Pole tego prostokąta opisuje wyrażenie',
      dobra: wyr(a * b, a * c),
      zle: [
        zle(wyr(a * b, c), `Przez $${a}$ mnożymy cały drugi bok, więc także liczbę $${c}$.`),
        zle(wyr(2 * b, 2 * a + 2 * c), 'To obwód. Pole prostokąta to iloczyn długości boków.'),
        zle(wyr(a * b, a + c), `Drugi składnik też mnożymy: $${a} \\cdot ${c} = ${a * c}$.`),
        zle(wyr(b, a + c), 'To suma długości dwóch boków, a pole to ich iloczyn.'),
      ],
      podpowiedz: 'Pole to iloczyn boków. Drugi bok weź w nawias i pomnóż każdy jego składnik.',
      explanation: [`Pole: $${a}(${w(b, c)})$.`, `$${a} \\cdot ${w(b, 0)} = ${w(a * b, 0)}$ oraz $${a} \\cdot ${c} = ${a * c}$, więc pole to $${w(a * b, a * c)}$.`],
    }),
  }),
  zeZmienna: typ({
    dane: () => [2, 3, 4, 5].flatMap((a) => [1, 2, 3, 4].flatMap((b) => [-7, -5, -3, -2, 2, 3, 5, 7].map((c) => [a, b, c]))),
    zadanie: ([a, b, c]) => ({
      stem: `Wyrażenie $${a}x(${w(b, c)})$ jest równe`,
      dobra: wyr(a * b, a * c, 0),
      zle: [
        zle(wyr(a * b, 0, c), `Przez $${a}x$ mnożymy także liczbę $${c}$.`),
        zle(wyr(a * b, 0, a * c), `Zginęło $x$ w drugim składniku: $${a}x \\cdot ${naw(c)} = ${w(a * c, 0)}$.`),
        zle(wyr(a * b, -a * c, 0), `Sprawdź znak: $${a}x \\cdot ${naw(c)} = ${w(a * c, 0)}$.`),
        zle(wyr(a * b + a * c, 0), 'Wyrazów z $x^2$ i z $x$ nie wolno dodać, bo nie są podobne.'),
      ],
      podpowiedz: `Pomnóż $${a}x$ przez każdy składnik nawiasu. Pamiętaj, że $x \\cdot x = x^2$.`,
      explanation: [`$${a}x \\cdot ${w(b, 0)} = ${w(a * b, 0, 0)}$.`, `$${a}x \\cdot ${naw(c)} = ${w(a * c, 0)}$. Razem: $${w(a * b, a * c, 0)}$.`],
    }),
  }),
  wstecz: typ({
    grupa: 'abc',
    dane: () => [-6, -5, -4, -3, -2, 3, 4, 5, 6].flatMap((a) => [2, 3, 4, 5].flatMap((b) => [-7, -5, -4, -3, 3, 4, 5, 7].map((c) => [a, b, c]))).filter(([a, b, c]) => rozne(a, [-a, a * b - b, a * c - c]) >= 3),
    zadanie: ([a, b, c]) => ({
      intro: [`Nawias $(${w(b, c)})$ pomnożono przez pewną liczbę i otrzymano $${w(a * b, a * c)}$.`],
      stem: 'Liczba, przez którą pomnożono nawias, jest równa',
      dobra: liczba(a),
      zle: [
        zle(liczba(-a), `Sprawdź znak: $${naw(-a)} \\cdot ${b} = ${-a * b}$, a przy $x$ ma być $${a * b}$.`),
        zle(liczba(a * b - b), `Nie odejmuj, tylko podziel: $${a * b} : ${b} = ${a}$.`),
        zle(liczba(a * c - c), `Nie odejmuj, tylko podziel: $${naw(a * c)} : ${naw(c)} = ${a}$.`),
        zle(liczba(a * b), `$${a * b}$ to liczba przy $x$ po mnożeniu. Podziel ją przez $${b}$.`),
      ],
      podpowiedz: 'Porównaj liczby przy $x$ przed mnożeniem i po mnożeniu.',
      explanation: [`Przy $x$ było $${b}$, a jest $${a * b}$, więc mnożnik to $${a * b} : ${b} = ${a}$.`, `Sprawdzenie: $${naw(a)} \\cdot ${naw(c)} = ${a * c}$. Zgadza się.`],
    }),
  }),
});

const dwaNawiasy = zPrzestrzeni({ id: 'dwa-nawiasy', dzial: D, skill: 'Mnożenie sum algebraicznych', rodzina: 'nawias-razy-nawias', trudnosc: 2, dla: ['cke-2019-kwiecien#8'] }, {
  rozwin: typ({
    grupa: 'kab',
    dane: () => [1, 2, 3].flatMap((k) => NIEZEROWE(6).flatMap((a) => NIEZEROWE(6).filter((b) => k * b + a !== 0).map((b) => [k, a, b]))),
    zadanie: ([k, a, b], los) => ({
      stem: `Wyrażenie $(${w(k, a)})(${w(1, b)})$ ${zListy(los, ['po poprawnym przekształceniu ma postać', 'jest równe'])}`,
      dobra: wyr(k, k * b + a, a * b),
      zle: [
        zle(wyr(k, 0, a * b), 'Zabrakło dwóch iloczynów. Każdy składnik pierwszego nawiasu mnożymy przez każdy składnik drugiego.'),
        zle(wyr(k, k * b + a, -a * b), `Sprawdź znak ostatniego iloczynu: $${naw(a)} \\cdot ${naw(b)} = ${a * b}$.`),
        zle(wyr(k, k * b - a, a * b), `Do $${w(k * b, 0)}$ trzeba dodać $${w(a, 0)}$, a nie odjąć.`),
        zle(wyr(k, a * b, k * b + a), 'Zamieniono miejscami: przy $x$ stoi suma dwóch iloczynów, a na końcu iloczyn liczb.'),
      ],
      podpowiedz: 'Będą cztery iloczyny: każdy składnik pierwszego nawiasu razy każdy składnik drugiego. Potem dodaj wyrazy z $x$.',
      explanation: [
        `$${w(k, 0)} \\cdot x = ${w(k, 0, 0)}$, $${w(k, 0)} \\cdot ${naw(b)} = ${w(k * b, 0)}$.`,
        `$${naw(a)} \\cdot x = ${w(a, 0)}$, $${naw(a)} \\cdot ${naw(b)} = ${a * b}$.`,
        `Razem: $${w(k, k * b + a, a * b)}$.`,
      ],
    }),
  }),
  wspolczynnik: typ({
    grupa: 'kab',
    dane: () => [1, 2, 3].flatMap((k) => NIEZEROWE(6).flatMap((a) => NIEZEROWE(6).map((b) => [k, a, b]))).filter(([k, a, b]) => k * b + a !== 0 && rozne(k * b + a, [a * b, k * b - a, k * b, a]) >= 3),
    zadanie: ([k, a, b]) => ({
      intro: [`Wyrażenie $(${w(k, a)})(${w(1, b)})$ zapisano bez nawiasów i zredukowano wyrazy podobne.`],
      stem: 'Liczba stojąca przy $x$ (w pierwszej potędze) jest równa',
      dobra: liczba(k * b + a),
      zle: [
        zle(liczba(a * b), `$${a * b}$ to wyraz bez $x$. Przy $x$ stoi suma $${k * b} + ${naw(a)}$.`),
        zle(liczba(k * b - a), `Wyrazy z $x$ dodajemy: $${k * b} + ${naw(a)} = ${k * b + a}$.`),
        zle(liczba(k * b), `Wyraz z $x$ powstaje dwa razy: $${w(k, 0)} \\cdot ${naw(b)}$ i $${naw(a)} \\cdot x$.`),
        zle(liczba(a), `Wyraz z $x$ powstaje dwa razy: $${naw(a)} \\cdot x$ i $${w(k, 0)} \\cdot ${naw(b)}$.`),
      ],
      podpowiedz: 'Znajdź dwa iloczyny, w których $x$ występuje dokładnie raz, i dodaj je.',
      explanation: [`Wyrazy z $x$: $${w(k, 0)} \\cdot ${naw(b)} = ${w(k * b, 0)}$ oraz $${naw(a)} \\cdot x = ${w(a, 0)}$.`, `Przy $x$ stoi $${k * b} + ${naw(a)} = ${k * b + a}$.`],
    }),
  }),
  pole: typ({
    dane: () => zakres(1, 9).flatMap((a) => zakres(a + 1, 9).map((b) => [a, b])),
    zadanie: ([a, b]) => ({
      intro: [`Boki prostokąta mają długości $x + ${a}$ i $x + ${b}$.`],
      stem: 'Pole tego prostokąta opisuje wyrażenie',
      dobra: wyr(1, a + b, a * b),
      zle: [
        zle(wyr(1, 0, a * b), 'Zabrakło wyrazów z $x$. Każdy składnik jednego boku mnożymy przez każdy składnik drugiego.'),
        zle(wyr(4, 2 * a + 2 * b), 'To obwód. Pole to iloczyn długości boków.'),
        zle(wyr(1, a * b, a + b), 'Zamieniono miejscami sumę i iloczyn: przy $x$ stoi suma liczb, a na końcu ich iloczyn.'),
        zle(wyr(2, a + b), 'To suma dwóch boków. Pole to ich iloczyn.'),
      ],
      podpowiedz: 'Zapisz oba boki w nawiasach i pomnóż każdy składnik przez każdy.',
      explanation: [`Pole: $(x + ${a})(x + ${b}) = x^2 + ${w(b, 0)} + ${w(a, 0)} + ${a * b}$.`, `$${b} + ${a} = ${a + b}$, więc pole to $${w(1, a + b, a * b)}$.`],
    }),
  }),
  sumaRazyRoznica: typ({
    dane: () => [1, 2, 3, 4, 5].flatMap((a) => [2, 3, 4, 5, 6, 7].filter((b) => a !== b).map((b) => [a, b])),
    zadanie: ([a, b], los) => {
      const odwrotnie = los() < 0.5; // (b - ax)(ax + b): kolejność składników zmylona celowo
      return {
        stem: `Wyrażenie $${odwrotnie ? `(${b} - ${w(a, 0)})(${w(a, b)})` : `(${w(a, b)})(${w(a, -b)})`}$ jest równe`,
        dobra: odwrotnie ? { text: m(`${b * b} - ${w(a * a, 0, 0)}`), v: b * b - (a * X) ** 2 } : wyr(a * a, 0, -b * b),
        zle: [
          zle(wyr(a * a, 0, b * b), `Wyrazy z $x$ się znoszą, ale jeden z kwadratów ma minus.`),
          zle(odwrotnie ? wyr(a * a, 0, -b * b) : { text: m(`${b * b} - ${w(a * a, 0, 0)}`), v: b * b - (a * X) ** 2 }, 'Pomylono, który kwadrat ma minus. Sprawdź znaki składników w nawiasach.'),
          zle(wyr(a * a, -2 * a * b, b * b), 'Wyrazy z $x$ mają przeciwne znaki, więc się znoszą.'),
          zle(wyr(a * a, 2 * a * b, b * b), 'Tak byłoby, gdyby oba nawiasy były takie same. Tutaj znaki są różne.'),
        ],
        podpowiedz: 'Pomnóż każdy składnik przez każdy. Co się stanie z wyrazami, w których $x$ jest raz?',
        explanation: [
          `Wyrazy z $x$: $${w(a * b, 0)}$ i $${w(-a * b, 0)}$. Razem dają $0$.`,
          `Zostają: $${w(a * a, 0, 0)}$ i $${b * b}$, z przeciwnymi znakami. Wynik: $${odwrotnie ? `${b * b} - ${w(a * a, 0, 0)}` : w(a * a, 0, -b * b)}$.`,
        ],
      };
    },
  }),
});

const minusPrzedNawiasem = zPrzestrzeni({ id: 'minus-przed-nawiasem', dzial: D, skill: 'Mnożenie nawiasów i redukcja', rodzina: 'wyraz-razy-nawias', trudnosc: 3, dla: ['cke-2024-maj#9'] }, {
  dwaIloczyny: typ({
    dane: () => [-5, -3, 2, 3, 5, 6].flatMap((a) => [2, 3, 4].flatMap((b) => [1, 2, 3].flatMap((c) => [-6, -5, -4, 2, 3, 5].map((d) => [a, b, c, d])))).filter(([a, b, c]) => a !== b * c),
    zadanie: ([a, b, c, d]) => ({
      stem: `Wyrażenie $x(${w(1, a)}) - ${b}(${w(c, d)})$ można zapisać w postaci`,
      dobra: wyr(1, a - b * c, -b * d),
      zle: [
        zle(wyr(1, a - b * c, b * d), `Minus przed nawiasem zmienia znak obu składników: $${naw(-b)} \\cdot ${naw(d)} = ${-b * d}$.`),
        zle(wyr(1, a - b * c, -d), `Przez $${b}$ mnożymy także drugi składnik: $${naw(-b)} \\cdot ${naw(d)} = ${-b * d}$.`),
        zle(wyr(1, a + b * c, -b * d), `Przed drugim nawiasem jest minus, więc $${w(b * c, 0)}$ odejmujemy.`),
        zle(wyr(1, a - c, -b * d), `Przez $${b}$ mnożymy także $${w(c, 0)}$.`),
      ],
      podpowiedz: `Drugi nawias mnożysz przez $${-b}$, razem z minusem. Oba znaki w nawiasie mogą się zmienić.`,
      explanation: [
        `$x(${w(1, a)}) = ${w(1, a, 0)}$.`,
        `$${-b}(${w(c, d)}) = ${w(-b * c, -b * d)}$.`,
        `Razem: $${w(1, a - b * c, -b * d)}$.`,
      ],
    }),
  }),
  odejmowanie: typ({
    dane: () => [3, 4, 5, 6].flatMap((a) => [-7, -4, 2, 5, 8].flatMap((b) => [1, 2, 7].flatMap((c) => [-9, -6, -3, 1, 4].map((d) => [a, b, c, d])))).filter(([, b, , d]) => b !== d),
    zadanie: ([a, b, c, d]) => ({
      intro: [`Od wyrażenia $${w(a, b)}$ odjęto wyrażenie $${w(c, d)}$.`],
      stem: 'Otrzymano wyrażenie',
      dobra: wyr(a - c, b - d),
      zle: [
        zle(wyr(a - c, b + d), `Odejmujemy całe wyrażenie, więc drugi składnik też zmienia znak: $${b} - ${naw(d)} = ${b - d}$.`),
        zle(wyr(c - a, d - b), 'Odjęto w odwrotnej kolejności. Od pierwszego wyrażenia odejmujemy drugie.'),
        zle(wyr(a + c, b + d), 'Wyrażenia dodano, a drugie trzeba było odjąć.'),
        zle(wyr(a + c, b - d), `Wyrazy z $x$ też odejmujemy: $${a} - ${c} = ${a - c}$.`),
      ],
      podpowiedz: 'Drugie wyrażenie zapisz w nawiasie, z minusem przed nim. Co stanie się ze znakami po opuszczeniu nawiasu?',
      explanation: [`$${w(a, b)} - (${w(c, d)})$. Po opuszczeniu nawiasu: $${w(a, b)} ${w(-c, -d).startsWith('-') ? `- ${w(-c, -d).slice(1)}` : `+ ${w(-c, -d)}`}$.`, `Razem: $${w(a - c, b - d)}$.`],
    }),
  }),
  iloczynMinusNawias: typ({
    dane: () => [2, 3, 4, 5].flatMap((a) => [2, 3].flatMap((b) => [-5, -4, -2, 3, 5].flatMap((c) => [1, 2, 3].flatMap((d) => [-8, -6, -1, 2, 7].map((e) => [a, b, c, d, e]))))).filter(([a, b, c, d, e]) => a * b !== d && a * c !== e),
    zadanie: ([a, b, c, d, e], los) => ({
      stem: `Wyrażenie $${a}(${w(b, c)}) - (${w(d, e)})$ po ${zListy(los, ['uproszczeniu', 'opuszczeniu nawiasów i redukcji'])} jest równe`,
      dobra: wyr(a * b - d, a * c - e),
      zle: [
        zle(wyr(a * b - d, a * c + e), `Minus przed drugim nawiasem zmienia też znak liczby $${e}$: $${a * c} - ${naw(e)} = ${a * c - e}$.`),
        zle(wyr(a * b - d, c - e), `Przez $${a}$ mnożymy oba składniki pierwszego nawiasu, także $${c}$.`),
        zle(wyr(a * b + d, a * c - e), `Przed drugim nawiasem jest minus, więc $${w(d, 0)}$ odejmujemy.`),
        zle(wyr(a * b + d, a * c + e), 'Drugi nawias trzeba odjąć, a nie dodać.'),
      ],
      podpowiedz: 'Najpierw wymnóż pierwszy nawias. Potem opuść drugi, zmieniając oba znaki.',
      explanation: [`$${a}(${w(b, c)}) = ${w(a * b, a * c)}$.`, `$-(${w(d, e)}) = ${w(-d, -e)}$.`, `Razem: $${w(a * b - d, a * c - e)}$.`],
    }),
  }),
});

// ---------- równania ----------
/** Równanie a(x + b) = kx + d z całkowitym rozwiązaniem x0 i co najmniej trzema całkowitymi wynikami z typowych błędów. */
const bledyNawiasu = ([a, b, k, x0]: number[]) => {
  const d = a * (x0 + b) - k * x0;
  return { d, bezMnozenia: (d - b) / (a - k), zlyZnak: (d + a * b) / (a - k), bezDzielenia: d - a * b, zlaStrona: (d - a * b) / (a + k) };
};
const daneNawiasu = () => [2, 3, 4, 5].flatMap((a) => NIEZEROWE(6).flatMap((b) => zakres(0, a - 1).flatMap((k) => [-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8].filter((x0) => x0 !== a).map((x0) => [a, b, k, x0]))))
  .filter((p) => { const e = bledyNawiasu(p); return e.d !== 0 && Math.abs(e.d) <= 40 && rozne(p[3], [e.bezMnozenia, e.zlyZnak, e.bezDzielenia, -p[3]].filter(calkowita)) >= 3 && [e.bezMnozenia, e.zlyZnak].every(calkowita); });
const lewa = (a: number, b: number) => `${a}(${w(1, b)})`;

const rownanieNawias = zPrzestrzeni({ id: 'rownanie-nawias', dzial: D, skill: 'Równanie z nawiasami', rodzina: 'rownanie-liniowe', trudnosc: 1, dla: ['cke-2022-czerwiec#4'] }, {
  rozwiazanie: typ({
    grupa: 'abkx',
    dane: daneNawiasu,
    zadanie: ([a, b, k, x0], los) => {
      const e = bledyNawiasu([a, b, k, x0]);
      const [L, P] = [lewa(a, b), w(k, e.d)];
      return {
        stem: k && los() < 0.5 ? `Wyrażenia $${L}$ i $${P}$ mają taką samą wartość, gdy $x$ jest równe` : `Rozwiązaniem równania ${ciag(`${L} = ${P}`)} jest liczba`,
        dobra: liczba(x0),
        zle: [
          zle(liczba(e.bezMnozenia), `Przez $${a}$ mnożymy cały nawias, więc także liczbę $${b}$.`),
          zle(liczba(e.zlyZnak), `Przenosząc $${a * b}$ na drugą stronę, zmieniamy znak.`),
          zle(liczba(e.bezDzielenia), `To jeszcze nie koniec: $${w(a - k, 0)} = ${e.bezDzielenia}$, więc trzeba podzielić przez $${a - k}$.`),
          zle(liczba(-x0), 'Zgubiony minus. Podstaw swój wynik do obu stron równania i porównaj.'),
        ].filter((o) => a - k !== 1 || o.v !== e.bezDzielenia),
        podpowiedz: `Najpierw pozbądź się nawiasu: pomnóż przez $${a}$ każdy jego składnik.`,
        explanation: [
          `Po wymnożeniu: ${ciag(`${w(a, a * b)} = ${P}`)}.`,
          `Zbieramy $x$ po jednej stronie: ${krokX(a - k, e.d - a * b)}.`,
          `Sprawdzenie: $${a} \\cdot (${x0} ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = ${a * (x0 + b)}$ oraz $${k ? `${k === 1 ? x0 : `${k} \\cdot ${naw(x0)}`} ${e.d < 0 ? '-' : '+'} ${Math.abs(e.d)}` : e.d} = ${k * x0 + e.d}$.`,
        ],
      };
    },
  }),
  krok: typ({
    grupa: 'abkx',
    dane: () => daneNawiasu().filter(([a, , k]) => a - k > 1),
    zadanie: ([a, b, k, x0]) => {
      const { d } = bledyNawiasu([a, b, k, x0]);
      const row = (l: number, p: number): Opcja => ({ text: m(`${w(l, 0)} = ${p}`), v: p / l });
      return {
        stem: `Po opuszczeniu nawiasu i uporządkowaniu równanie ${ciag(`${lewa(a, b)} = ${w(k, d)}`)} ma postać`,
        dobra: row(a - k, d - a * b),
        zle: [
          zle(row(a - k, d - b), `Przez $${a}$ trzeba pomnożyć także liczbę $${b}$.`),
          zle(row(a - k, d + a * b), `Liczba $${a * b}$ przechodzi na drugą stronę ze zmienionym znakiem.`),
          zle(row(a + k, d - a * b), k ? `Wyraz $${w(k, 0)}$ przechodzi na lewą stronę ze zmienionym znakiem.` : 'Sprawdź liczbę przy $x$.'),
          zle(row(a - k, a * b - d), 'Po prawej stronie odjęto w odwrotnej kolejności.'),
        ].filter((o) => k || !o.why.startsWith('Sprawdź')),
        podpowiedz: 'Wymnóż nawias. Potem wyrazy z $x$ zbierz po lewej stronie, a liczby po prawej.',
        explanation: [`Po wymnożeniu: ${ciag(`${w(a, a * b)} = ${w(k, d)}`)}.`, `$x$ na lewo, liczby na prawo: $${w(a - k, 0)} = ${d - a * b}$.`],
      };
    },
  }),
  blad: typ({
    grupa: 'abkx',
    dane: () => daneNawiasu().filter(([a, , k]) => a - k > 1 && k > 0),
    zadanie: ([a, b, k, x0], los) => {
      const { d } = bledyNawiasu([a, b, k, x0]);
      const n = a - k;
      const gdzie = zListy(los, [1, 2, 0] as const);
      // gdzie: 1 = zły nawias, 2 = zły znak przy przenoszeniu, 0 = bez błędu. Liczby są tak dobrane, że wyniki są całkowite.
      const r2 = gdzie === 1 ? b : a * b;
      const r3 = gdzie === 2 ? d + a * b : d - r2;
      const linie = [`${lewa(a, b)} = ${w(k, d)}`, `${w(a, r2)} = ${w(k, d)}`, `${w(n, 0)} = ${r3}`, `x = ${r3 / n}`];
      const opis = ['nigdzie, rozwiązanie jest poprawne', 'między wierszami (1) i (2)', 'między wierszami (2) i (3)', 'między wierszami (3) i (4)'];
      const dlaczego = [
        gdzie === 1 ? `Porównaj (1) i (2): czy liczbę $${b}$ też pomnożono przez $${a}$?` : `Porównaj (2) i (3): czy $${a * b}$ zmieniło znak po przeniesieniu?`,
        `Nawias wymnożono dobrze: $${a} \\cdot ${naw(b)} = ${a * b}$.`,
        'To przejście jest poprawne: wyrazy zmieniły znak przy przenoszeniu.',
        `Dzielenie jest poprawne: $${naw(r3)} : ${n} = ${r3 / n}$.`,
      ];
      return {
        intro: ['Oto rozwiązanie równania zapisane w czterech wierszach.', ...linie.map((l, i) => `(${i + 1}) $${l}$`)],
        stem: 'W tym rozwiązaniu błąd popełniono',
        dobra: { text: opis[gdzie], v: gdzie },
        zle: [0, 1, 2, 3].filter((i) => i !== gdzie).map((i) => zle({ text: opis[i], v: i }, dlaczego[i])),
        podpowiedz: 'Sprawdzaj wiersz po wierszu: czy nawias wymnożono w całości i czy po przeniesieniu zmienił się znak?',
        explanation: gdzie === 0
          ? [`(2): $${a} \\cdot ${naw(b)} = ${a * b}$, nawias wymnożony dobrze.`, `(3): po przeniesieniu wyrazy zmieniły znak. (4): $${naw(r3)} : ${n} = ${x0}$. Wszystko się zgadza.`]
          : gdzie === 1
            ? [`W wierszu (2) powinno być ${ciag(`${w(a, a * b)} = ${w(k, d)}`)}, bo $${a} \\cdot ${naw(b)} = ${a * b}$.`, `Poprawne rozwiązanie to $x = ${x0}$.`]
            : [`W wierszu (3) powinno być ${ciag(`${w(n, 0)} = ${d - a * b}`)}, bo $${a * b}$ po przeniesieniu zmienia znak.`, `Poprawne rozwiązanie to $x = ${x0}$.`],
      };
    },
  }),
});

const ulamekX = (a: number, b: number) => `\\frac{${w(1, a)}}{${b}}`;
/** (x + a)/b + c = d. */
const bledyUlamka = ([a, b, c, x0]: number[]) => {
  const d = (x0 + a) / b + c;
  return { d, bezC: b * d - a - c, bezPrawej: d - a - b * c, zlyZnak: b * (d - c) + a, bezNawiasu: b * d - a, bezMnozenia: d - c - a };
};
const daneUlamka = () => NIEZEROWE(7).flatMap((a) => [2, 3, 4, 5].flatMap((b) => [-5, -4, -3, -2, 2, 3, 4, 5, 6].flatMap((c) => zakres(-8, 14).filter((x) => x && x !== b && (x + a) % b === 0 && x + a !== 0).map((x0) => [a, b, c, x0]))))
  .filter((p) => { const e = bledyUlamka(p); return e.d !== 0 && rozne(p[3], [e.bezC, e.bezPrawej, e.zlyZnak, e.bezNawiasu]) === 4; });

const rownanieUlamek = zPrzestrzeni({ id: 'rownanie-ulamek', dzial: D, skill: 'Równanie z ułamkiem', rodzina: 'rownanie-liniowe', trudnosc: 2, dla: ['cke-2025-czerwiec#8'] }, {
  rozwiazanie: typ({
    grupa: 'abcx',
    dane: daneUlamka,
    zadanie: ([a, b, c, x0], los) => {
      const e = bledyUlamka([a, b, c, x0]);
      const L = los() < 0.5 && c > 0 ? `${c} + ${ulamekX(a, b)}` : `${ulamekX(a, b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
      return {
        stem: `Rozwiązaniem równania ${ciag(`${L} = ${e.d}`)} jest liczba`,
        dobra: liczba(x0),
        zle: [
          zle(liczba(e.bezC), `Mnożąc obie strony przez $${b}$, trzeba pomnożyć także liczbę $${c}$.`),
          zle(liczba(e.bezPrawej), `Prawą stronę też mnożymy przez $${b}$.`),
          zle(liczba(e.zlyZnak), `Na końcu $${a}$ przechodzi na drugą stronę ze zmienionym znakiem.`),
          zle(liczba(e.bezNawiasu), `Najpierw trzeba przenieść liczbę $${c}$, a dopiero potem mnożyć przez $${b}$.`),
        ],
        podpowiedz: 'Zostaw ułamek sam po jednej stronie, a potem pozbądź się mianownika.',
        explanation: [
          `Przenosimy $${c}$: $${ulamekX(a, b)} = ${e.d - c}$.`,
          `Mnożymy obie strony przez $${b}$: $${w(1, a)} = ${b * (e.d - c)}$, więc $x = ${x0}$.`,
          `Sprawdzenie: $\\frac{${x0 + a}}{${b}} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${e.d}$.`,
        ],
      };
    },
  }),
  mnozenie: typ({
    grupa: 'abcx',
    dane: () => daneUlamka().filter(([a, b, c, x0]) => rozne(x0, [bledyUlamka([a, b, c, x0]).bezC, bledyUlamka([a, b, c, x0]).bezPrawej]) === 2),
    zadanie: ([a, b, c, x0]) => {
      const e = bledyUlamka([a, b, c, x0]);
      const row = (srodek: number, prawa: number, l = `${w(1, a)}`): Opcja => {
        const mnoznik = l.startsWith('x') ? 1 : b;
        return { text: m(`${l} ${srodek < 0 ? '-' : '+'} ${Math.abs(srodek)} = ${prawa}`), v: (prawa - srodek) / mnoznik - a };
      };
      return {
        stem: `Po pomnożeniu obu stron równania ${ciag(`${ulamekX(a, b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${e.d}`)} przez $${b}$ otrzymujemy równanie`,
        dobra: row(b * c, b * e.d),
        zle: [
          zle(row(c, b * e.d), `Liczbę $${c}$ też trzeba pomnożyć przez $${b}$.`),
          zle(row(b * c, e.d), `Prawą stronę też trzeba pomnożyć przez $${b}$.`),
          zle(row(b * c, b * e.d, `${b}(${w(1, a)})`), `Mianownik $${b}$ się skrócił, więc przed nawiasem nie ma już $${b}$.`),
          zle(row(c, e.d), `Pozbyto się tylko mianownika. Pozostałe liczby też mnożymy przez $${b}$.`),
        ],
        podpowiedz: `Przez $${b}$ mnożymy każdy składnik po lewej i całą prawą stronę. Co zostanie z ułamka?`,
        explanation: [`Ułamek razy $${b}$ to sam licznik: $${w(1, a)}$.`, `$${b} \\cdot ${naw(c)} = ${b * c}$ oraz $${b} \\cdot ${naw(e.d)} = ${b * e.d}$.`],
      };
    },
  }),
  dwaUlamki: typ({
    dane: () => [[2, 3], [2, 4], [3, 6], [2, 6], [3, 4], [4, 6], [2, 5], [5, 10], [4, 12]].flatMap(([a, b]) => zakres(1, 15).map((t) => [a, b, t * (a + b)]))
      .map(([a, b, c]) => [a, b, c / 1]).filter(([a, b, c]) => { const g = nwd(a, b); return c % ((a + b) / g) === 0; })
      .map(([a, b, c]) => { const g = nwd(a, b); return [a, b, c / g]; })
      .filter(([a, b, c]) => c <= 60 && (c * a * b) / (a + b) > b && calkowita((c * a * b) / (a + b)) && rozne((c * a * b) / (a + b), [c * (a + b), c * a * b, (c * (a + b)) / 2].filter(calkowita)) >= 3),
    zadanie: ([a, b, c], los) => {
      const x0 = (c * a * b) / (a + b), n = (a * b) / nwd(a, b);
      return {
        stem: los() < 0.5 ? `Rozwiązaniem równania ${ciag(`\\frac{x}{${a}} + \\frac{x}{${b}} = ${c}`)} jest liczba` : `Suma $\\frac{x}{${a}} + \\frac{x}{${b}}$ jest równa $${c}$, gdy $x$ jest równe`,
        dobra: liczba(x0),
        zle: [
          zle(liczba(c * (a + b)), 'Nie wolno dodać mianowników. Sprowadź ułamki do wspólnego mianownika.'),
          zle(liczba(c * a * b), `Po pomnożeniu przez $${a * b}$ po lewej stronie jest $${a + b}x$, więc trzeba jeszcze podzielić przez $${a + b}$.`),
          zle(liczba((c * (a + b)) / 2), 'Dodano liczniki i mianowniki osobno. Ułamki dodajemy po sprowadzeniu do wspólnego mianownika.'),
        ],
        podpowiedz: `Pomnóż obie strony przez liczbę, która dzieli się i przez $${a}$, i przez $${b}$.`,
        explanation: [`Mnożymy przez $${n}$: $${w(n / a, 0)} + ${w(n / b, 0)} = ${c * n}$.`, `$${w(n / a + n / b, 0)} = ${c * n}$, więc $x = ${x0}$.`],
      };
    },
  }),
});
function nwd(a: number, b: number): number { return b ? nwd(b, a % b) : a; }

/** Boki ax + b i cx + d są równe dla x = x0. */
const daneBokow = () => [2, 3, 4, 5].flatMap((a) => zakres(1, a - 1).flatMap((c) => zakres(-9, 9).filter((b) => b).flatMap((b) => zakres(2, 9).map((x0) => [a, b, c, (a - c) * x0 + b, x0]))))
  .filter(([a, b, , d, x0]) => d && Math.abs(d) <= 15 && a * x0 + b >= 5 && a * x0 + b <= 30);

const rownanieBoki = zPrzestrzeni({ id: 'rownanie-boki', dzial: D, skill: 'Równanie z boków trójkąta równoramiennego', rodzina: 'rownanie-z-figury', trudnosc: 2, dla: ['cke-2021-czerwiec#10'] }, {
  rownoramienny: typ({
    dane: () => daneBokow().flatMap(([a, b, c, d, x0]) => { const r = a * x0 + b; return [4, 7, 10].filter((p) => p < 2 * r && p !== r && p !== x0).map((p) => [a, b, c, d, x0, p]); }).filter((_, i) => i % 5 === 0),
    zadanie: ([a, b, c, d, x0, p], los) => {
      const r = a * x0 + b;
      const obwod = los() < 0.5;
      return {
        intro: [`Trójkąt równoramienny ma podstawę długości $${p}$ cm. Jego ramiona mają długości $${w(a, b)}$ i $${w(c, d)}$ (w centymetrach).`],
        stem: obwod ? 'Obwód tego trójkąta jest równy' : 'Ramię tego trójkąta ma długość',
        dobra: liczba(obwod ? 2 * r + p : r, ' cm'),
        zle: [
          zle(liczba(x0, ' cm'), `$x = ${x0}$ to jeszcze nie odpowiedź. Podstaw je do wyrażenia opisującego ramię.`),
          ...(obwod ? [
            zle(liczba(r, ' cm'), 'To długość jednego ramienia. Obwód to suma trzech boków.'),
            zle(liczba(r + p, ' cm'), 'Są dwa ramiona, a tu policzono tylko jedno i podstawę.'),
            zle(liczba(2 * r, ' cm'), `Zabrakło podstawy: trzeba dodać $${p}$ cm.`),
          ] : [
            zle(liczba(2 * r + p, ' cm'), 'To obwód całego trójkąta. Pytanie jest o jedno ramię.'),
            zle(liczba(p, ' cm'), 'To długość podstawy. Ramiona są równe sobie, a nie podstawie.'),
            zle(liczba(2 * r, ' cm'), 'To suma obu ramion. Pytanie jest o jedno.'),
          ]),
        ],
        podpowiedz: 'Które dwa boki trójkąta równoramiennego są równe? Przyrównaj ich długości.',
        explanation: [
          `Ramiona są równe: $${w(a, b)} = ${w(c, d)}$, czyli ${krokX(a - c, d - b)}.`,
          `Ramię: $${a} \\cdot ${x0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${r}$ cm.`,
          ...(obwod ? [`Obwód: $2 \\cdot ${r} + ${p} = ${2 * r + p}$ cm.`] : []),
        ],
      };
    },
  }),
  prostokat: typ({
    dane: () => daneBokow().flatMap(([a, b, c, d, x0]) => { const L = a * x0 + b; return [3, 4, 5, 6].filter((s) => s < L && s !== x0).map((s) => [a, b, c, d, x0, s]); }).filter((_, i) => i % 7 === 0),
    zadanie: ([a, b, c, d, x0, s], los) => {
      const L = a * x0 + b;
      const pole = los() < 0.5;
      const j = pole ? ' cm²' : ' cm';
      return {
        intro: [`Dwa przeciwległe boki prostokąta mają długości $${w(a, b)}$ i $${w(c, d)}$, a trzeci bok ma długość $${s}$ (wszystkie w centymetrach).`],
        stem: `${pole ? 'Pole' : 'Obwód'} tego prostokąta jest ${pole ? 'równe' : 'równy'}`,
        dobra: liczba(pole ? L * s : 2 * (L + s), j),
        zle: [
          zle(liczba(pole ? 2 * (L + s) : L * s, j), pole ? 'To obwód. Pole to iloczyn dwóch sąsiednich boków.' : 'To pole. Obwód to suma długości czterech boków.'),
          zle(liczba(pole ? x0 * s : 2 * (x0 + s), j), `$x = ${x0}$ to jeszcze nie długość boku. Podstaw je do wyrażenia.`),
          zle(liczba(pole ? L * L : L + s, j), pole ? `Pomnożono przez siebie dwa przeciwległe boki. Drugi wymiar to $${s}$ cm.` : 'To suma dwóch boków, a prostokąt ma ich cztery.'),
          zle(liczba(L, j), 'To długość jednego boku. Trzeba jeszcze policzyć to, o co jest pytanie.'),
        ],
        podpowiedz: 'Przeciwległe boki prostokąta są równe. Zapisz to równaniem.',
        explanation: [
          `$${w(a, b)} = ${w(c, d)}$, czyli ${krokX(a - c, d - b)}.`,
          `Bok: $${a} \\cdot ${x0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${L}$ cm.`,
          pole ? `Pole: $${L} \\cdot ${s} = ${L * s}$ cm².` : `Obwód: $2 \\cdot (${L} + ${s}) = ${2 * (L + s)}$ cm.`,
        ],
      };
    },
  }),
  obwod: typ({
    // Boki x, x + a, 2x - b. Trójkąt musi istnieć, a najdłuższy bok ma być jeden.
    dane: () => zakres(5, 14).flatMap((x) => zakres(1, 7).flatMap((a) => zakres(1, 7).map((b) => [a, b, x]))).filter(([a, b, x]) => {
      const s = [x, x + a, 2 * x - b].sort((p, q) => p - q);
      return s[0] > 0 && s[0] + s[1] > s[2] && s[1] !== s[2] && s[0] !== s[1];
    }),
    zadanie: ([a, b, x]) => {
      const boki = [x, x + a, 2 * x - b], P = 4 * x + a - b, naj = Math.max(...boki);
      return {
        intro: [`Boki trójkąta mają długości $x$, $x + ${a}$ i $2x - ${b}$ (w centymetrach). Obwód tego trójkąta jest równy $${P}$ cm.`],
        stem: 'Najdłuższy bok tego trójkąta ma długość',
        dobra: liczba(naj, ' cm'),
        zle: [
          ...boki.filter((y) => y !== naj).map((y) => zle(liczba(y, ' cm'), y === x ? 'To wartość $x$, czyli tylko pierwszy bok. Policz też dwa pozostałe.' : 'To długość innego boku. Policz wszystkie trzy i porównaj.')),
          zle(liczba(P - naj, ' cm'), 'To suma dwóch krótszych boków.'),
          zle(liczba(4 * x, ' cm'), `$4x = ${4 * x}$ to dopiero krok w rozwiązaniu równania.`),
        ],
        podpowiedz: 'Dodaj wszystkie trzy wyrażenia i przyrównaj sumę do obwodu.',
        explanation: [
          `$x + x + ${a} + 2x - ${b} = ${P}$, czyli $${w(4, a - b)} = ${P}$ i $x = ${x}$.`,
          `Boki: $${x}$ cm, $${x} + ${a} = ${x + a}$ cm, $2 \\cdot ${x} - ${b} = ${2 * x - b}$ cm. Najdłuższy ma $${naj}$ cm.`,
        ],
      };
    },
  }),
});

// ---------- równania z treści ----------
const RZECZY = [['naklejka', 'naklejki', 'naklejek'], ['karta', 'karty', 'kart'], ['moneta', 'monety', 'monet'], ['kartka', 'kartki', 'kartek'], ['kulka', 'kulki', 'kulek'], ['pocztówka', 'pocztówki', 'pocztówek']] as const;
const PARY = [['Ola', 'Kuba'], ['Maja', 'Igor'], ['Tomek', 'Ania'], ['Zosia', 'Filip'], ['Adam', 'Hania']] as const;
const ile = (n: number, r: readonly [string, string, string]) => `$${n}$ ${odm(n, r)}`;
const kto = (los: Los) => ({ r: zListy(los, RZECZY), p: zListy(los, PARY) });

const sumaCzesci = zPrzestrzeni({ id: 'suma-czesci', dzial: D, skill: 'Równanie z jedną niewiadomą w zadaniu tekstowym', rodzina: 'rownanie-suma-czesci', trudnosc: 1, dla: ['cke-2020-marzec#6', 'cke-2022-czerwiec#2'] }, {
  razy: typ({
    grupa: 'razy',
    dane: () => zakres(2, 6).flatMap((k) => zakres(4, 20).map((x) => [k, x])).filter(([k, x]) => k !== x),
    zadanie: ([k, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = (k + 1) * x, duza = los() < 0.5;
      return {
        intro: [`${A} ma $${k}$ razy więcej ${r[2]} niż ${B}. Razem mają ${ile(S, r)}.`],
        stem: `Liczba ${r[2]}, które ma ${duza ? A : B}, jest równa`,
        dobra: liczba(duza ? k * x : x),
        zle: [
          zle(liczba(duza ? x : k * x), `Tyle ma ${duza ? B : A}. Sprawdź, o kogo jest pytanie.`),
          zle(liczba(S - k), `„$${k}$ razy więcej” to nie to samo co „o $${k}$ więcej”.`),
          ...(S % k === 0 ? [zle(liczba(S / k), `Wszystkich części jest $${k + 1}$, a nie $${k}$: ${B} też ma jedną.`)] : []),
          ...(S % 2 === 0 ? [zle(liczba(S / 2), 'To połowa wszystkich, a liczby nie są równe.')] : []),
          zle(liczba(x + k), `„$${k}$ razy więcej” oznacza mnożenie przez $${k}$, a nie dodawanie.`),
        ],
        podpowiedz: `Oznacz przez $x$ to, co ma ${B}. Ile wtedy ma ${A}? Dodaj i przyrównaj do $${S}$.`,
        explanation: [`${B}: $x$, ${A}: $${k}x$. Razem: $x + ${k}x = ${S}$, czyli $${k + 1}x = ${S}$.`, `$x = ${S} : ${k + 1} = ${x}$, a $${k} \\cdot ${x} = ${k * x}$.`, `Sprawdzenie: $${x} + ${k * x} = ${S}$.`],
      };
    },
  }),
  oIle: typ({
    grupa: 'oile',
    dane: () => [4, 6, 8, 10, 12, 14, 16].flatMap((d) => zakres(5, 24).map((x) => [d, x])).filter(([d, x]) => x !== d),
    zadanie: ([d, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = 2 * x + d, duza = los() < 0.5;
      return {
        intro: [`${A} i ${B} mają razem ${ile(S, r)}. ${A} ma o $${d}$ więcej niż ${B}.`],
        stem: `Liczba ${r[2]}, które ma ${duza ? A : B}, jest równa`,
        dobra: liczba(duza ? x + d : x),
        zle: [
          zle(liczba(duza ? x : x + d), `Tyle ma ${duza ? B : A}. Sprawdź, o kogo jest pytanie.`),
          zle(liczba(S / 2), `Tak byłoby, gdyby mieli po równo. Najpierw odejmij różnicę $${d}$.`),
          zle(liczba(S - d), `$${S} - ${d} = ${S - d}$ to dwie równe części. Trzeba jeszcze podzielić przez $2$.`),
          zle(liczba(S / 2 + d), `Różnica to $${d}$, więc od połowy każde z nich dzieli tylko $${d / 2}$.`),
        ],
        podpowiedz: `Oznacz przez $x$ mniejszą liczbę. Druga to $x + ${d}$.`,
        explanation: [`$x + x + ${d} = ${S}$, czyli $2x = ${S - d}$ i $x = ${x}$.`, `${B} ma $${x}$, a ${A}: $${x} + ${d} = ${x + d}$.`],
      };
    },
  }),
  trojka: typ({
    dane: () => zakres(2, 3).flatMap((k) => zakres(2, 12).flatMap((d) => zakres(4, 16).map((x) => [k, d, x]))).filter(([k, d, x]) => rozne(x, [x + d, k * x, ((k + 2) * x + d) / (k + 2), ((k + 2) * x + d) / 3].filter(calkowita)) >= 3),
    zadanie: ([k, d, x], los) => {
      const { r } = kto(los);
      const S = (k + 2) * x + d;
      return {
        intro: [`Ala, Bartek i Celina mają razem ${ile(S, r)}. Bartek ma o $${d}$ więcej niż Ala, a Celina ma $${k}$ razy więcej niż Ala.`],
        stem: `Liczba ${r[2]}, które ma Ala, jest równa`,
        dobra: liczba(x),
        zle: [
          zle(liczba(x + d), 'Tyle ma Bartek. Pytanie jest o Alę.'),
          zle(liczba(k * x), 'Tyle ma Celina. Pytanie jest o Alę.'),
          ...(S % 3 === 0 ? [zle(liczba(S / 3), 'Tak byłoby, gdyby wszyscy mieli po równo.')] : []),
          ...(S % (k + 2) === 0 ? [zle(liczba(S / (k + 2)), `Najpierw odejmij $${d}$, które Bartek ma ponad to, co Ala.`)] : []),
        ],
        podpowiedz: 'Oznacz przez $x$ to, co ma Ala. Zapisz pozostałe dwie liczby za pomocą $x$ i dodaj wszystkie.',
        explanation: [`Ala: $x$, Bartek: $x + ${d}$, Celina: $${k}x$. Razem: $${k + 2}x + ${d} = ${S}$.`, `$${k + 2}x = ${S - d}$, więc $x = ${x}$.`, `Sprawdzenie: $${x} + ${x + d} + ${k * x} = ${S}$.`],
      };
    },
  }),
  rownanieRazy: typ({
    grupa: 'razy',
    dane: () => zakres(2, 6).flatMap((k) => zakres(4, 20).map((x) => [k, x])).filter(([k, x]) => k !== x),
    zadanie: ([k, x], los) => {
      const { r, p: [A, B] } = kto(los);
      const S = (k + 1) * x;
      return {
        intro: [`${A} ma $${k}$ razy więcej ${r[2]} niż ${B}. Razem mają ${ile(S, r)}.`],
        stem: `Jeżeli przez $x$ oznaczymy liczbę ${r[2]}, które ma ${B}, to sytuację opisuje równanie`,
        dobra: { text: m(`x + ${k}x = ${S}`), v: x },
        zle: [
          zle({ text: m(`${k}x = ${S}`), v: S / k }, `To mówi tylko o tym, co ma ${A}. Razem to także $x$.`),
          zle({ text: m(`x + x + ${k} = ${S}`), v: (S - k) / 2 }, `Tak zapisujemy „o $${k}$ więcej”, a w treści jest „$${k}$ razy więcej”.`),
          zle({ text: m(`x + \\frac{x}{${k}} = ${S}`), v: (S * k) / (k + 1) }, `Tu $x$ byłoby większą liczbą, a oznacza to, co ma ${B}, czyli mniejszą.`),
          zle({ text: m(`${k}x - x = ${S}`), v: S / (k - 1) }, 'To różnica, a w treści podana jest suma.'),
        ],
        podpowiedz: `Zapisz za pomocą $x$, ile ma ${A}. Potem dodaj obie liczby.`,
        explanation: [`${B}: $x$, ${A}: $${k}x$.`, `Razem mają $${S}$, więc $x + ${k}x = ${S}$.`],
      };
    },
  }),
});

const MIEJSCA = [['kina', 'normalny', 'ulgowy'], ['muzeum', 'normalny', 'ulgowy'], ['teatru', 'normalny', 'ulgowy'], ['zoo', 'normalny', 'ulgowy']] as const;
const BILET = ['bilet', 'bilety', 'biletów'] as const;
const ZAKUPY = [['zeszyt', 'zeszyty', 'zeszytów', 'Blok', 'bloki', 'bloków'], ['długopis', 'długopisy', 'długopisów', 'Notes', 'notesy', 'notesów'], ['jogurt', 'jogurty', 'jogurtów', 'Sok', 'soki', 'soków'], ['znaczek', 'znaczki', 'znaczków', 'Album', 'albumy', 'albumów']] as const;

const liczbaRazyCena = zPrzestrzeni({ id: 'liczba-razy-cena', dzial: D, skill: 'Układanie równania z treści', rodzina: 'rownanie-liczba-razy-cena', trudnosc: 2, dla: ['cke-2020-marzec#10'] }, {
  bilety: typ({
    dane: () => [[20, 12], [25, 15], [18, 10], [30, 20], [24, 16], [16, 10]].flatMap(([p, q]) => [10, 12, 15, 20, 24, 25].flatMap((N) => zakres(3, N - 3).filter((u) => u !== N - u && u % 2 === 0).map((u) => [p, q, N, u]))).filter((_, i) => i % 2 === 0)
      .filter(([p, q, N, u]) => { const T = p * (N - u) + q * u; return rozne(u, [N - u, N / 2, T / (p + q), N * p - T].filter(calkowita)) >= 3; }),
    zadanie: ([p, q, N, u], los) => {
      const [gdzie] = zListy(los, MIEJSCA);
      const T = p * (N - u) + q * u;
      return {
        intro: [`Bilet normalny do ${gdzie} kosztuje $${p}$ zł, a ulgowy $${q}$ zł. Grupa kupiła łącznie ${ile(N, BILET)} i zapłaciła $${T}$ zł.`],
        stem: 'Liczba kupionych biletów ulgowych jest równa',
        dobra: liczba(u),
        zle: [
          zle(liczba(N - u), 'To liczba biletów normalnych. Pytanie jest o ulgowe.'),
          ...(N % 2 === 0 ? [zle(liczba(N / 2), 'Nic w treści nie mówi, że biletów obu rodzajów jest tyle samo.')] : []),
          ...(T % (p + q) === 0 ? [zle(liczba(T / (p + q)), 'Tak byłoby, gdyby biletów obu rodzajów było po równo.')] : []),
          zle(liczba(N * p - T), `To kwota, o którą zapłacono mniej niż za same normalne. Podziel ją przez różnicę cen: $${p - q}$ zł.`),
        ],
        podpowiedz: `Oznacz przez $x$ liczbę biletów ulgowych. Normalnych jest wtedy $${N} - x$. Zapisz, ile kosztowały wszystkie.`,
        explanation: [
          `$${q}x + ${p}(${N} - x) = ${T}$, czyli $${N * p} - ${p - q}x = ${T}$.`,
          `$${p - q}x = ${N * p - T}$, więc $x = ${u}$.`,
          `Sprawdzenie: $${u} \\cdot ${q} + ${N - u} \\cdot ${p} = ${T}$.`,
        ],
      };
    },
  }),
  rownanie: typ({
    dane: () => [[20, 12], [25, 15], [18, 10], [30, 20], [24, 16]].flatMap(([p, q]) => [3, 5, 8, 10, 12].flatMap((d) => [4, 6, 7, 9, 11, 15].map((x) => [p, q, d, x]))),
    zadanie: ([p, q, d, x], los) => {
      const [gdzie] = zListy(los, MIEJSCA);
      const T = p * x + q * (x + d);
      return {
        intro: [`Kasa ${gdzie} sprzedała bilety normalne po $${p}$ zł i ulgowe po $${q}$ zł, razem za $${T}$ zł. Ulgowych było o $${d}$ więcej niż normalnych.`],
        stem: 'Jeżeli przez $x$ oznaczymy liczbę biletów normalnych, to sytuację opisuje równanie',
        dobra: { text: m(`${p}x + ${q}(x + ${d}) = ${T}`), v: x },
        zle: [
          zle({ text: m(`${p}x + ${q}(x - ${d}) = ${T}`), v: (T + q * d) / (p + q) }, 'Ulgowych jest więcej niż normalnych, więc do $x$ dodajemy.'),
          zle({ text: m(`${p}(x + ${d}) + ${q}x = ${T}`), v: (T - p * d) / (p + q) }, 'Tu więcej byłoby biletów normalnych. W treści więcej jest ulgowych.'),
          zle({ text: m(`${p}x + ${q}x + ${d} = ${T}`), v: (T - d) / (p + q) }, `$${d}$ to liczba biletów, a nie kwota. Trzeba ją pomnożyć przez cenę biletu ulgowego.`),
          zle({ text: m(`${p}x + ${q} \\cdot ${d}x = ${T}`), v: T / (p + q * d) }, `„O $${d}$ więcej” zapisujemy jako $x + ${d}$, a nie $${d}x$.`),
        ],
        podpowiedz: 'Zapisz liczbę biletów ulgowych za pomocą $x$. Potem każdą liczbę biletów pomnóż przez cenę.',
        explanation: [`Normalnych jest $x$, ulgowych $x + ${d}$.`, `Normalne kosztują $${p}x$, ulgowe $${q}(x + ${d})$, a razem $${T}$ zł.`],
      };
    },
  }),
  drozszy: typ({
    dane: () => zakres(2, 5).flatMap((a) => zakres(2, 4).flatMap((b) => zakres(2, 9).flatMap((d) => zakres(2, 9).map((c) => [a, b, d, c]))))
      .filter(([a, b, d, c]) => { const T = a * c + b * (c + d); return c !== d && rozne(c, [c + d, T / (a + b), (T - d) / (a + b), T - b * d].filter(calkowita)) >= 3; }),
    zadanie: ([a, b, d, c], los) => {
      const z = zListy(los, ZAKUPY);
      const T = a * c + b * (c + d);
      return {
        intro: [`Za ${ile(a, [z[0], z[1], z[2]])} i ${ile(b, [z[3], z[4], z[5]])} zapłacono razem $${T}$ zł. ${z[3]} jest o $${d}$ zł droższy niż ${z[0]}.`],
        stem: `Cena jednego ${z[0] === 'zeszyt' ? 'zeszytu' : z[0] === 'długopis' ? 'długopisu' : z[0] === 'jogurt' ? 'jogurtu' : 'znaczka'} jest równa`,
        dobra: liczba(c, ' zł'),
        zle: [
          zle(liczba(c + d, ' zł'), `To cena droższej rzeczy. ${z[0][0].toUpperCase()}${z[0].slice(1)} jest o $${d}$ zł tańszy.`),
          ...(T % (a + b) === 0 ? [zle(liczba(T / (a + b), ' zł'), 'Tak byłoby, gdyby wszystko kosztowało tyle samo.')] : []),
          ...((T - d) % (a + b) === 0 ? [zle(liczba((T - d) / (a + b), ' zł'), `Droższych rzeczy jest $${b}$, więc trzeba odjąć $${b} \\cdot ${d} = ${b * d}$ zł, a nie $${d}$ zł.`)] : []),
          zle(liczba(T - b * d, ' zł'), `$${T - b * d}$ zł to cena $${a + b}$ sztuk. Podziel przez ich liczbę.`),
        ],
        podpowiedz: `Oznacz przez $x$ niższą cenę. Droższa rzecz kosztuje $x + ${d}$. Zapisz koszt wszystkich zakupów.`,
        explanation: [`$${a}x + ${b}(x + ${d}) = ${T}$, czyli $${a + b}x + ${b * d} = ${T}$.`, `$${a + b}x = ${T - b * d}$, więc $x = ${c}$ zł.`, `Sprawdzenie: $${a} \\cdot ${c} + ${b} \\cdot ${c + d} = ${T}$.`],
      };
    },
  }),
});

const SPRZET = ['roweru', 'kajaka', 'hulajnogi', 'deski'] as const;
const TOWAR = [['zeszyty', 'zeszytów', 'zeszytu'], ['pączki', 'pączków', 'pączka'], ['flamastry', 'flamastrów', 'flamastra'], ['batony', 'batonów', 'batona']] as const;

const dwaOpisy = zPrzestrzeni({ id: 'dwa-opisy', dzial: D, skill: 'Porównanie cenników i równanie', rodzina: 'rownanie-dwa-opisy', trudnosc: 3, dla: [] }, {
  cenniki: typ({
    dane: () => zakres(2, 9).flatMap((h) => zakres(3, 9).flatMap((b) => zakres(1, 5).flatMap((r) => [4, 6, 10, 15].map((c) => [c + r * h, b, c, b + r, h]))))
      .filter(([a, b, c, d, h]) => a <= 45 && rozne(h, [a - c, (a + c) / (b + d), (a - c) / b, d - b].filter(calkowita)) >= 3),
    zadanie: ([a, b, c, d, h], los) => {
      const s = zListy(los, SPRZET);
      return {
        intro: [`Za wypożyczenie ${s} pierwsza wypożyczalnia pobiera $${a}$ zł opłaty stałej i $${b}$ zł za każdą godzinę. Druga pobiera $${c}$ zł opłaty stałej i $${d}$ zł za każdą godzinę.`],
        stem: 'Koszt w obu wypożyczalniach jest taki sam, gdy liczba godzin jest równa',
        dobra: liczba(h),
        zle: [
          zle(liczba(a - c), `$${a - c}$ zł to różnica opłat stałych. Podziel ją przez różnicę cen za godzinę.`),
          zle(liczba(d - b), `$${d - b}$ zł to różnica cen za godzinę, a nie liczba godzin.`),
          ...(calkowita((a + c) / (b + d)) ? [zle(liczba((a + c) / (b + d)), 'Opłaty dodano, a trzeba porównać dwa koszty, czyli przyrównać je do siebie.')] : []),
          ...(calkowita((a - c) / b) ? [zle(liczba((a - c) / b), `Dzielimy przez różnicę cen za godzinę, czyli $${d} - ${b} = ${d - b}$ zł.`)] : []),
        ],
        podpowiedz: 'Zapisz koszt $x$ godzin w pierwszej i w drugiej wypożyczalni. Kiedy są równe?',
        explanation: [`Pierwsza: $${a} + ${b}x$, druga: $${c} + ${d}x$.`, `$${a} + ${b}x = ${c} + ${d}x$, czyli ${krokX(d - b, a - c)}.`, `Sprawdzenie: $${a} + ${b} \\cdot ${h} = ${a + b * h}$ oraz $${c} + ${d} \\cdot ${h} = ${c + d * h}$.`],
      };
    },
  }),
  brakujeZostaje: typ({
    dane: () => zakres(6, 12).flatMap((n) => zakres(3, n - 2).flatMap((k) => zakres(2, 9).flatMap((c) => zakres(1, (n - k) * c - 1).map((z) => [n, k, c, (n - k) * c - z, z]))))
      .filter(([n, k, c, br, z]) => br !== z && br <= 12 && z <= 12 && rozne(c, [(z - br) / (n - k), (br + z) / n, br + z, n * c - br, (br + z) / k].filter((x) => calkowita(x) && x > 0)) >= 3).filter((_, i) => i % 3 === 0),
    zadanie: ([n, k, c, br, z], los) => {
      const t = zListy(los, TOWAR);
      const cena = los() < 0.6;
      const ma = n * c - br;
      return {
        intro: [`Iga ma pewną kwotę. Na $${n}$ ${t[1]} zabraknie jej $${br}$ zł. Gdy kupi $${k}$ ${odm(k, ['', `takie same ${t[0]}`, `takich samych ${t[1]}`])}, zostanie jej $${z}$ zł.`],
        stem: cena ? `Cena jednego ${t[2]} jest równa` : 'Kwota, którą ma Iga, jest równa',
        dobra: liczba(cena ? c : ma, ' zł'),
        zle: cena ? [
          zle(liczba(br + z, ' zł'), `$${br} + ${z} = ${br + z}$ zł to cena $${n - k}$ sztuk. Podziel przez $${n - k}$.`),
          zle(liczba(ma, ' zł'), 'To kwota, którą ma Iga. Pytanie jest o cenę jednej sztuki.'),
          ...(calkowita((z - br) / (n - k)) && z > br ? [zle(liczba((z - br) / (n - k), ' zł'), 'Brakującą i pozostałą kwotę trzeba dodać, a nie odjąć.')] : []),
          ...(calkowita((br + z) / k) ? [zle(liczba((br + z) / k, ' zł'), `Różnica to $${n} - ${k} = ${n - k}$ sztuk i przez tyle dzielimy.`)] : []),
          ...(calkowita((br + z) / n) ? [zle(liczba((br + z) / n, ' zł'), `Różnica to $${n} - ${k} = ${n - k}$ sztuk i przez tyle dzielimy.`)] : []),
        ] : [
          zle(liczba(n * c, ' zł'), `Tyle kosztuje $${n}$ sztuk, a Idze brakuje do tego $${br}$ zł.`),
          zle(liczba(k * c, ' zł'), `Tyle zapłaci za $${k}$ sztuk. Zostanie jej jeszcze $${z}$ zł.`),
          zle(liczba(n * c + br, ' zł'), 'Skoro pieniędzy zabraknie, brakującą kwotę trzeba odjąć, a nie dodać.'),
          zle(liczba(c, ' zł'), 'To cena jednej sztuki. Pytanie jest o całą kwotę.'),
        ],
        podpowiedz: 'Oznacz przez $x$ cenę jednej sztuki. Zapisz posiadaną kwotę na dwa sposoby i przyrównaj.',
        explanation: [`Kwota to $${n}x - ${br}$ i jednocześnie $${k}x + ${z}$.`, `$${n}x - ${br} = ${k}x + ${z}$, czyli ${krokX(n - k, br + z)}.`, `Kwota: $${n} \\cdot ${c} - ${br} = ${ma}$ zł.`],
      };
    },
  }),
  rzedy: typ({
    dane: () => zakres(8, 16).flatMap((a) => [2, 3, 4].flatMap((r) => zakres(4, 15).flatMap((n) => zakres(1, r * n - 1).map((br) => [a, a + r, br, r * n - br, n]))))
      .filter(([a, b, br, w2, n]) => br < a && w2 < b && br !== w2 && rozne(n, [br + w2, Math.abs(br - w2) / (b - a), b - a, a * n + br].filter((x) => calkowita(x) && x > 0)) >= 3).filter((_, i) => i % 4 === 0),
    zadanie: ([a, b, br, wol, n], los) => {
      const osoby = los() < 0.4;
      const N = a * n + br;
      return {
        intro: [`W sali ustawiono krzesła w jednakowych rzędach. Gdy w każdym rzędzie jest $${a}$ krzeseł, dla $${br}$ ${odm(br, ['osoby', 'osób', 'osób'])} brakuje miejsc. Gdy w każdym z tych rzędów jest $${b}$ krzeseł, zostaje $${wol}$ ${odm(wol, ['wolne miejsce', 'wolne miejsca', 'wolnych miejsc'])}.`],
        stem: osoby ? 'Liczba osób jest równa' : 'Liczba rzędów jest równa',
        dobra: liczba(osoby ? N : n),
        zle: osoby ? [
          zle(liczba(n), 'To liczba rzędów. Pytanie jest o liczbę osób.'),
          zle(liczba(a * n), `Do osób, które usiadły, trzeba dodać $${br}$, dla których zabrakło miejsc.`),
          zle(liczba(b * n), `Tyle jest miejsc po $${b}$ w rzędzie, ale $${wol}$ z nich jest wolnych.`),
          zle(liczba(b * n + wol), 'Wolne miejsca trzeba odjąć, a nie dodać.'),
        ] : [
          zle(liczba(br + wol), `$${br} + ${wol} = ${br + wol}$ to różnica dla wszystkich rzędów. Podziel ją przez $${b - a}$.`),
          zle(liczba(N), 'To liczba osób. Pytanie jest o rzędy.'),
          zle(liczba(b - a), `O $${b - a}$ krzesła więcej jest w każdym rzędzie. To jeszcze nie liczba rzędów.`),
          ...(br !== wol && Math.abs(br - wol) % (b - a) === 0 ? [zle(liczba(Math.abs(br - wol) / (b - a)), 'Osoby bez miejsc i wolne miejsca trzeba dodać, a nie odjąć.')] : []),
        ],
        podpowiedz: 'Oznacz przez $x$ liczbę rzędów. Liczbę osób da się zapisać na dwa sposoby.',
        explanation: [`Liczba osób to $${a}x + ${br}$ i jednocześnie $${b}x - ${wol}$.`, `$${a}x + ${br} = ${b}x - ${wol}$, czyli ${krokX(b - a, br + wol)}.`, `Osób jest $${a} \\cdot ${n} + ${br} = ${N}$.`],
      };
    },
  }),
});

export const ALGEBRA: Szablon[] = [nawiasWyraz, dwaNawiasy, minusPrzedNawiasem, rownanieNawias, rownanieUlamek, rownanieBoki, sumaCzesci, liczbaRazyCena, dwaOpisy];
