// Szablony fali A (B-53): obniżki, podwyżki i porównania w procentach. Treści własne, typy zadań jak w arkuszach CKE.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { calkowita, dz, odm, rozne, typ, zPrzestrzeni } from './przestrzen';
import type { Opcja, Szablon, ZlaOpcja } from './typy';

const D = 'procenty-proporcje' as const;
const zl = (n: number): Opcja => ({ text: `$${dz(n)}$ zł`, v: n });
const pr = (n: number, po = ''): Opcja => ({ text: `$${dz(n)}\\%$${po}`, v: n });
const licz = (n: number): Opcja => ({ text: `$${dz(n)}$`, v: n });
const zle = (o: Opcja, why: string): ZlaOpcja => ({ ...o, why });
const TOWAR = ['plecaka', 'kurtki', 'lampki', 'gry planszowej', 'głośnika', 'piłki', 'książki', 'zegarka'] as const;
const P = [5, 10, 15, 20, 25, 30, 40, 50];
const CENY = [40, 50, 60, 80, 90, 100, 120, 140, 150, 160, 180, 200, 240, 250, 260, 300, 320, 350, 360, 400, 450, 480, 500, 600];
const zmiana = (c: number, p: number) => (c * p) / 100;
const wPrzyblizeniuCalkowita = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;

const zmianaOProcent = zPrzestrzeni({ id: 'zmiana-o-procent', dzial: D, skill: 'Obniżka o procent', rodzina: 'wartosc-po-obnizce', trudnosc: 1, dla: ['cke-2020-lipiec#3'] }, {
  obnizka: typ({
    dane: () => CENY.flatMap((c) => P.map((p) => [c, p])).filter(([c, p]) => c > p && calkowita(zmiana(c, p)) && rozne(c - zmiana(c, p), [zmiana(c, p), c + zmiana(c, p), c - p]) >= 3),
    zadanie: ([c, p], los) => {
      const z = zmiana(c, p);
      return {
        intro: [`Cena ${zListy(los, TOWAR)} była równa $${c}$ zł. Obniżono ją o $${p}\\%$.`],
        stem: 'Nowa cena jest równa',
        dobra: zl(c - z),
        zle: [
          zle(zl(z), `$${dz(z)}$ zł to sama obniżka. Trzeba ją odjąć od ceny.`),
          zle(zl(c + z), 'Cenę obniżono, więc zmianę odejmujemy, a nie dodajemy.'),
          zle(zl(c - p), `$${p}\\%$ to nie $${p}$ zł. Najpierw policz procent z ceny.`),
          zle(zl(c - z / 2), `Odjęto za mało: $${p}\\%$ z $${c}$ zł to $${dz(z)}$ zł.`),
        ],
        podpowiedz: `Ile procent ceny zostaje po obniżce o $${p}\\%$?`,
        explanation: [`Obniżka: $${dz(p / 100)} \\cdot ${c} = ${dz(z)}$ zł.`, `Nowa cena: $${c} - ${dz(z)} = ${dz(c - z)}$ zł.`],
      };
    },
  }),
  podwyzka: typ({
    dane: () => CENY.flatMap((c) => P.map((p) => [c, p])).filter(([c, p]) => calkowita(zmiana(c, p)) && rozne(c + zmiana(c, p), [zmiana(c, p), c - zmiana(c, p), c + p]) >= 3),
    zadanie: ([c, p], los) => {
      const z = zmiana(c, p);
      const [kto, bylo] = zListy(los, [['Abonament kosztował', 'Podrożał'], ['Karnet na basen kosztował', 'Podrożał'], ['Kurs kosztował', 'Podrożał']] as const);
      return {
        intro: [`${kto} $${c}$ zł. ${bylo} o $${p}\\%$.`],
        stem: 'Po podwyżce kosztuje',
        dobra: zl(c + z),
        zle: [
          zle(zl(z), `$${dz(z)}$ zł to sama podwyżka. Trzeba ją dodać do ceny.`),
          zle(zl(c - z), 'Cena wzrosła, więc zmianę dodajemy.'),
          zle(zl(c + p), `$${p}\\%$ to nie $${p}$ zł. Najpierw policz procent z ceny.`),
          zle(zl(c + z / 2), `Dodano za mało: $${p}\\%$ z $${c}$ zł to $${dz(z)}$ zł.`),
        ],
        podpowiedz: `Policz $${p}\\%$ z ceny. Co z tym zrobić, gdy cena rośnie?`,
        explanation: [`Podwyżka: $${dz(p / 100)} \\cdot ${c} = ${dz(z)}$ zł.`, `Nowa cena: $${c} + ${dz(z)} = ${dz(c + z)}$ zł.`],
      };
    },
  }),
  stanowi: typ({
    grupa: 'p',
    dane: () => [-1, 1].flatMap((s) => [3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45].map((p) => [s, p])),
    zadanie: ([s, p]) => ({
      intro: [`Cenę towaru ${s < 0 ? 'obniżono' : 'podniesiono'} o $${p}\\%$.`],
      stem: 'Nowa cena stanowi',
      dobra: pr(100 + s * p, ' ceny początkowej'),
      zle: [
        zle(pr(p, ' ceny początkowej'), `$${p}\\%$ to sama zmiana. Cała cena początkowa to $100\\%$.`),
        zle(pr(100 - s * p, ' ceny początkowej'), s < 0 ? 'Cena spadła, więc od $100\\%$ odejmujemy.' : 'Cena wzrosła, więc do $100\\%$ dodajemy.'),
        zle(pr((100 + s * p) / 100, ' ceny początkowej'), `$${dz((100 + s * p) / 100)}$ to ułamek. W procentach jest sto razy więcej.`),
      ],
      podpowiedz: 'Cena początkowa to $100\\%$. Co się z nią stało?',
      explanation: [`$100\\% ${s < 0 ? '-' : '+'} ${p}\\% = ${100 + s * p}\\%$.`],
    }),
  }),
  mnoznik: typ({
    grupa: 'p',
    dane: () => [-1, 1].flatMap((s) => [3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45].map((p) => [s, p])),
    zadanie: ([s, p]) => ({
      stem: `Aby jednym działaniem obliczyć cenę po ${s < 0 ? 'obniżce' : 'podwyżce'} o $${p}\\%$, wystarczy cenę początkową pomnożyć przez`,
      dobra: licz((100 + s * p) / 100),
      zle: [
        zle(licz(p / 100), 'Tak obliczysz tylko kwotę zmiany, a nie nową cenę.'),
        zle(licz((100 - s * p) / 100), s < 0 ? 'Mnożnik większy od $1$ podnosi cenę, a tu jest obniżka.' : 'Mnożnik mniejszy od $1$ obniża cenę, a tu jest podwyżka.'),
        zle(licz((1000 + s * p) / 1000), `Tak wygląda zmiana o $${dz(p / 10)}\\%$. Jeden procent to $0{,}01$.`),
      ],
      podpowiedz: 'Ile procent ceny początkowej stanowi nowa cena? Zapisz to ułamkiem dziesiętnym.',
      explanation: [`Nowa cena to $100\\% ${s < 0 ? '-' : '+'} ${p}\\% = ${100 + s * p}\\%$ początkowej.`, `$${100 + s * p}\\% = ${dz((100 + s * p) / 100)}$.`],
    }),
  }),
});

const PROCENTY_ZMIANY = [10, 20, 25, 30, 40, 50, 60, 75];
const oIleProcent = zPrzestrzeni({ id: 'o-ile-procent', dzial: D, skill: 'O ile procent więcej', rodzina: 'o-ile-procent', trudnosc: 2, dla: ['cke-2017-grudzien#12'] }, {
  wzrost: typ({
    dane: () => [20, 40, 50, 60, 80, 120, 150, 160, 200, 240, 300, 400].flatMap((a) => [...PROCENTY_ZMIANY, 100, 150].map((p) => [a, p])).filter(([a, p]) => calkowita(zmiana(a, p)) && rozne(p, [zmiana(a, p), 100 + p, Math.round((100 * p) / (100 + p))]) >= 3 && zmiana(a, p) <= 200),
    zadanie: ([a, p], los) => {
      const b = a + zmiana(a, p), r = b - a;
      const zKonca = (100 * r) / b;
      return {
        intro: [`Cena ${zListy(los, TOWAR)} wzrosła z $${a}$ zł do $${b}$ zł.`],
        stem: 'Cena wzrosła o',
        dobra: pr(p),
        zle: [
          zle(pr(r), `$${r}$ to wzrost w złotych. Trzeba sprawdzić, jaką częścią ceny początkowej jest ta kwota.`),
          zle(pr(100 + p), `Nowa cena stanowi $${100 + p}\\%$ starej. Pytanie jest o sam wzrost.`),
          ...(wPrzyblizeniuCalkowita(zKonca) ? [zle(pr(Math.round(zKonca)), 'Wzrost porównano z ceną końcową, a trzeba z początkową.')] : []),
          ...(p === 100 ? [] : [zle(pr(100 - p > 0 ? 100 - p : p / 10), 'Podziel wzrost przez cenę początkową i zamień wynik na procenty.')]),
        ],
        podpowiedz: 'O ile złotych wzrosła cena? Jaką częścią ceny początkowej jest ta kwota?',
        explanation: [`Wzrost: $${b} - ${a} = ${r}$ zł.`, `$\\frac{${r}}{${a}} = ${dz(p / 100)}$, czyli $${p}\\%$.`],
      };
    },
  }),
  spadek: typ({
    dane: () => [20, 40, 50, 60, 80, 120, 150, 160, 200, 240, 250, 300, 400, 500].flatMap((a) => PROCENTY_ZMIANY.map((p) => [a, p])).filter(([a, p]) => calkowita(zmiana(a, p)) && rozne(p, [zmiana(a, p), 100 - p]) >= 2 && (wPrzyblizeniuCalkowita((100 * p) / (100 - p)) || p !== 50) && zmiana(a, p) <= 200),
    zadanie: ([a, p], los) => {
      const b = a - zmiana(a, p), r = a - b;
      const zKonca = (100 * r) / b;
      return {
        intro: [zListy(los, [`Liczba uczestników zajęć spadła z $${a}$ do $${b}$.`, `Podczas wyprzedaży cenę obniżono z $${a}$ zł do $${b}$ zł.`])],
        stem: 'To spadek o',
        dobra: pr(p),
        zle: [
          zle(pr(r), `$${r}$ to różnica, a nie procent. Podziel ją przez wartość początkową.`),
          zle(pr(100 - p), `Tyle procent zostało. Pytanie jest o to, ile ubyło.`),
          ...(wPrzyblizeniuCalkowita(zKonca) ? [zle(pr(Math.round(zKonca)), 'Spadek porównano z wartością końcową, a trzeba z początkową.')] : []),
          zle(pr(p / 2), `Sprawdź rachunek: $${r}$ trzeba podzielić przez $${a}$.`),
          zle(pr(p / 10), `Ułamek $${dz(p / 100)}$ to $${p}\\%$, a nie $${dz(p / 10)}\\%$.`),
        ],
        podpowiedz: 'Najpierw policz różnicę. Potem porównaj ją z tym, co było na początku.',
        explanation: [`Różnica: $${a} - ${b} = ${r}$.`, `$\\frac{${r}}{${a}} = ${dz(p / 100)}$, czyli $${p}\\%$.`],
      };
    },
  }),
  porownanie: typ({
    dane: () => [20, 24, 25, 30, 32, 36, 40, 48, 50, 60, 80].flatMap((b) => PROCENTY_ZMIANY.map((p) => [b, p])).filter(([b, p]) => calkowita(zmiana(b, p)) && rozne(p, [zmiana(b, p), 100 + p]) >= 2),
    zadanie: ([b, p], los) => {
      const a = b + zmiana(b, p), r = a - b;
      const zWiekszej = (100 * r) / a;
      const [x, y, co] = zListy(los, [['W sobotę bibliotekę odwiedziło', 'w piątek', ['osoba', 'osoby', 'osób']], ['W maju wypożyczono', 'w kwietniu', ['rower', 'rowery', 'rowerów']], ['Na wycieczkę do Krakowa zapisało się', 'do Gdańska', ['osoba', 'osoby', 'osób']]] as const);
      const wiecej = x.startsWith('W sobotę') ? 'Liczba osób w sobotę była większa niż w piątek o' : x.startsWith('W maju') ? 'Liczba rowerów wypożyczonych w maju była większa niż w kwietniu o' : 'Liczba osób zapisanych do Krakowa jest większa niż do Gdańska o';
      return {
        intro: [`${x} $${a}$ ${odm(a, co)}, a ${y} $${b}$ ${odm(b, co)}.`],
        stem: wiecej,
        dobra: pr(p),
        zle: [
          zle(pr(r), `$${r}$ to różnica, a nie procent. Porównaj ją z mniejszą liczbą.`),
          zle(pr(100 + p), `Większa liczba stanowi $${100 + p}\\%$ mniejszej. Pytanie jest o samą różnicę.`),
          ...(wPrzyblizeniuCalkowita(zWiekszej) ? [zle(pr(Math.round(zWiekszej)), 'Różnicę porównano z większą liczbą, a „więcej niż” odnosi się do mniejszej.')] : []),
          zle(pr(p / 10), `Ułamek $${dz(p / 100)}$ to $${p}\\%$, a nie $${dz(p / 10)}\\%$.`),
        ],
        podpowiedz: '„Więcej niż…”: ta druga liczba to $100\\%$.',
        explanation: [`Różnica: $${a} - ${b} = ${r}$.`, `Porównujemy z $${b}$: $\\frac{${r}}{${b}} = ${dz(p / 100)}$, czyli $${p}\\%$.`],
      };
    },
  }),
});

const BAZY = [40, 50, 60, 80, 100, 120, 150, 160, 180, 200, 240, 250, 300, 320, 360, 400, 450, 480, 500, 600, 800];
const cenaPrzedZmiana = zPrzestrzeni({ id: 'cena-przed-zmiana', dzial: D, skill: 'Cena przed obniżką', rodzina: 'odtworzenie-wartosci-poczatkowej', trudnosc: 3, dla: ['cke-2022-czerwiec#9', 'cke-2023-maj#6'] }, {
  poObnizce: typ({
    dane: () => BAZY.flatMap((a) => [10, 20, 25, 30, 40, 50].map((p) => [a, p])).filter(([a, p]) => { const b = a - zmiana(a, p); return calkowita(b) && calkowita(zmiana(b, p)) && rozne(a, [b + zmiana(b, p), b + p, b - zmiana(b, p)]) === 3; }),
    zadanie: ([a, p], los) => {
      const b = a - zmiana(a, p);
      return {
        intro: [`Po obniżce o $${p}\\%$ cena ${zListy(los, TOWAR)} jest równa $${b}$ zł.`],
        stem: 'Przed obniżką cena była równa',
        dobra: zl(a),
        zle: [
          zle(zl(b + zmiana(b, p)), `$${p}\\%$ policzono z ceny po obniżce. Obniżka dotyczyła ceny początkowej.`),
          zle(zl(b + p), `$${p}\\%$ to nie $${p}$ zł.`),
          zle(zl(b - zmiana(b, p)), 'Przed obniżką cena była wyższa, a nie niższa.'),
          zle(zl(2 * b), `Cena nie spadła o połowę: $${b}$ zł to $${100 - p}\\%$ ceny początkowej.`),
        ].filter((o) => p !== 50 || o.v !== 2 * b),
        podpowiedz: `Ile procent ceny początkowej stanowi $${b}$ zł?`,
        explanation: [`$${b}$ zł to $100\\% - ${p}\\% = ${100 - p}\\%$ ceny początkowej.`, `$${b} : ${dz((100 - p) / 100)} = ${a}$ zł.`, `Sprawdzenie: $${a} - ${dz(p / 100)} \\cdot ${a} = ${b}$.`],
      };
    },
  }),
  poPodwyzce: typ({
    dane: () => BAZY.flatMap((a) => [10, 20, 25, 30, 40, 50].map((p) => [a, p])).filter(([a, p]) => { const b = a + zmiana(a, p); return calkowita(b) && calkowita(zmiana(b, p)) && rozne(a, [b - zmiana(b, p), b - p, b + zmiana(b, p)]) === 3; }),
    zadanie: ([a, p], los) => {
      const b = a + zmiana(a, p);
      return {
        intro: [`${zListy(los, ['Karnet', 'Abonament', 'Bilet miesięczny'])} podrożał o $${p}\\%$ i teraz kosztuje $${b}$ zł.`],
        stem: 'Przed podwyżką kosztował',
        dobra: zl(a),
        zle: [
          zle(zl(b - zmiana(b, p)), `$${p}\\%$ policzono z nowej ceny. Podwyżka dotyczyła starej.`),
          zle(zl(b - p), `$${p}\\%$ to nie $${p}$ zł.`),
          zle(zl(b + zmiana(b, p)), 'Przed podwyżką cena była niższa, a nie wyższa.'),
          zle(zl(b / 2), `$${b}$ zł to $${100 + p}\\%$ starej ceny, a nie jej dwukrotność.`),
        ],
        podpowiedz: `Stara cena to $100\\%$. Ile procent starej ceny stanowi $${b}$ zł?`,
        explanation: [`$${b}$ zł to $100\\% + ${p}\\% = ${100 + p}\\%$ starej ceny.`, `$${b} : ${dz((100 + p) / 100)} = ${a}$ zł.`, `Sprawdzenie: $${a} + ${dz(p / 100)} \\cdot ${a} = ${b}$.`],
      };
    },
  }),
  zRoznicy: typ({
    dane: () => [20, 25, 40, 50, 60, 75, 80, 100, 120, 125, 150, 160, 200].flatMap((a) => [10, 20, 25, 30, 40, 60].map((p) => [a, p])).filter(([a, p]) => { const r = zmiana(a, p); return calkowita(r) && r >= 4 && r !== p && rozne(a, [a + r, r + p, r * 10]) >= 3; }),
    zadanie: ([a, p], los) => {
      const r = zmiana(a, p);
      const [wiecej, mniej, dop] = zListy(los, [['róż', 'tulipanów', 'tulipanów'], ['sosen', 'brzóz', 'brzóz'], ['kaczek', 'gęsi', 'gęsi']] as const);
      return {
        intro: [`Liczba ${wiecej} jest o $${p}\\%$ większa od liczby ${mniej}. ${wiecej[0].toUpperCase()}${wiecej.slice(1)} jest o $${r}$ więcej niż ${mniej}.`],
        stem: `Liczba ${dop} jest równa`,
        dobra: licz(a),
        zle: [
          zle(licz(a + r), `Tyle jest ${wiecej}. Pytanie jest o liczbę ${mniej}.`),
          zle(licz(r + p), 'Nie wolno dodać procentów do liczby sztuk.'),
          zle(licz(r * 10), `$${r}$ to $${p}\\%$, a nie $10\\%$.`),
          ...(calkowita((r * 100) / (100 - p)) ? [zle(licz((r * 100) / (100 - p)), `$${r}$ to $${p}\\%$ szukanej liczby, a nie $${100 - p}\\%$.`)] : []),
          zle(licz(2 * r), `$${r}$ to $${p}\\%$ szukanej liczby, a nie połowa.`),
        ].filter((o) => (p !== 10 || o.v !== r * 10)),
        podpowiedz: `Różnica to $${p}\\%$ mniejszej liczby. Ile to $10\\%$ albo $1\\%$?`,
        explanation: [`$${p}\\%$ szukanej liczby to $${r}$.`, `$${r} : ${dz(p / 100)} = ${a}$.`, `Sprawdzenie: $${dz(p / 100)} \\cdot ${a} = ${r}$.`],
      };
    },
  }),
});

const PARY = [[10, 10], [10, 20], [20, 10], [20, 20], [25, 20], [20, 25], [30, 10], [10, 30], [50, 10], [10, 50], [50, 20], [20, 50], [40, 10], [10, 40], [30, 20], [20, 30], [40, 25], [25, 40], [50, 40], [40, 50], [60, 50], [30, 30], [40, 20], [20, 40]];
const po2 = (s: number, p: number, t: number, q: number) => ((100 + s * p) * (100 + t * q)) / 100; // procent ceny początkowej
const dwieZmiany = zPrzestrzeni({ id: 'dwie-zmiany', dzial: D, skill: 'Procent od procentu', rodzina: 'wielokrotna-zmiana-procentowa', trudnosc: 2, dla: [] }, {
  cena: typ({
    dane: () => [100, 200, 300, 400, 500, 600, 800].flatMap((a) => PARY.flatMap(([p, q]) => [[-1, -1], [1, -1], [-1, 1]].map(([s, t]) => [a, s, p, t, q])))
      .filter(([a, s, p, t, q]) => { const k = (a * po2(s, p, t, q)) / 100; return calkowita(k) && 100 + s * p + t * q > 0 && rozne(k, [(a * (100 + s * p + t * q)) / 100, (a * (100 + s * p)) / 100, (a * po2(s, p, -t, q)) / 100]) === 3; }).filter((_, i) => i % 2 === 0),
    zadanie: ([a, s, p, t, q], los) => {
      const c1 = (a * (100 + s * p)) / 100, k = (a * po2(s, p, t, q)) / 100;
      const slowo = (z: number) => (z < 0 ? 'obniżono' : 'podniesiono');
      return {
        intro: [`Cena ${zListy(los, TOWAR)} była równa $${a}$ zł. Najpierw ${slowo(s)} ją o $${p}\\%$, a potem nową cenę ${slowo(t)} o $${q}\\%$.`],
        stem: 'Po obu zmianach cena jest równa',
        dobra: zl(k),
        zle: [
          zle(zl((a * (100 + s * p + t * q)) / 100), 'Drugi procent liczymy od ceny po pierwszej zmianie, a nie od początkowej.'),
          zle(zl(c1), 'To cena dopiero po pierwszej zmianie.'),
          zle(zl((a * po2(s, p, -t, q)) / 100), t < 0 ? 'Druga zmiana to obniżka, więc odejmujemy.' : 'Druga zmiana to podwyżka, więc dodajemy.'),
          zle(zl((a * (100 + t * q)) / 100), 'Pominięto pierwszą zmianę ceny.'),
        ],
        podpowiedz: 'Policz cenę po pierwszej zmianie. Drugi procent weź od tej nowej ceny.',
        explanation: [`Po pierwszej zmianie: $${dz((100 + s * p) / 100)} \\cdot ${a} = ${dz(c1)}$ zł.`, `Po drugiej: $${dz((100 + t * q) / 100)} \\cdot ${dz(c1)} = ${dz(k)}$ zł.`],
      };
    },
  }),
  stanowi: typ({
    grupa: 'spq',
    dane: () => PARY.flatMap(([p, q]) => [[1, -1], [-1, 1], [-1, -1]].map(([s, t]) => [s, p, t, q]))
      .filter(([s, p, t, q]) => 100 + s * p + t * q > 0 && rozne(po2(s, p, t, q), [100 + s * p + t * q, 100 + s * p, 100 + t * q]) === 3),
    zadanie: ([s, p, t, q]) => {
      const k = po2(s, p, t, q);
      const slowo = (z: number) => (z < 0 ? 'obniżono' : 'podniesiono');
      return {
        intro: [`Cenę towaru najpierw ${slowo(s)} o $${p}\\%$, a potem nową cenę ${slowo(t)} o $${q}\\%$.`],
        stem: 'Cena końcowa stanowi',
        dobra: pr(k, ' ceny początkowej'),
        zle: [
          zle(pr(100 + s * p + t * q, ' ceny początkowej'), 'Procentów nie wolno po prostu dodać, bo liczymy je od dwóch różnych cen.'),
          zle(pr(100 + s * p, ' ceny początkowej'), 'To dopiero po pierwszej zmianie.'),
          zle(pr(100 + t * q, ' ceny początkowej'), 'Pominięto pierwszą zmianę ceny.'),
        ],
        podpowiedz: 'Przyjmij, że cena początkowa to $100$ zł, i policz obie zmiany po kolei.',
        explanation: [`Weźmy cenę $100$ zł. Po pierwszej zmianie: $${100 + s * p}$ zł.`, `Po drugiej: $${dz((100 + t * q) / 100)} \\cdot ${100 + s * p} = ${dz(k)}$ zł, czyli $${dz(k)}\\%$ ceny początkowej.`],
      };
    },
  }),
  lacznaObnizka: typ({
    grupa: 'spq',
    dane: () => PARY.filter(([p, q]) => p + q < 100).map(([p, q]) => [-1, p, -1, q]).filter(([s, p, t, q]) => rozne(100 - po2(s, p, t, q), [p + q, po2(s, p, t, q), Math.max(p, q)]) === 3),
    zadanie: ([s, p, t, q]) => {
      const zostaje = po2(s, p, t, q), k = 100 - zostaje;
      return {
        intro: [`Sklep obniżył cenę o $${p}\\%$, a po tygodniu nową cenę jeszcze o $${q}\\%$.`],
        stem: 'W porównaniu z ceną początkową cena spadła łącznie o',
        dobra: pr(k),
        zle: [
          zle(pr(p + q), 'Drugą obniżkę liczymy od niższej ceny, więc razem to mniej niż suma procentów.'),
          zle(pr(zostaje), 'Tyle procent ceny zostało. Pytanie jest o to, o ile spadła.'),
          zle(pr(Math.max(p, q)), 'Obniżki były dwie i obie trzeba uwzględnić.'),
          ...(calkowita((p * q) / 100) ? [zle(pr((p * q) / 100), 'Pomnożono same obniżki. Pomnóż to, co zostaje po każdej z nich.')] : []),
        ],
        podpowiedz: 'Weź cenę $100$ zł i policz ją po pierwszej, a potem po drugiej obniżce.',
        explanation: [`Weźmy $100$ zł. Po pierwszej obniżce: $${100 - p}$ zł, po drugiej: $${dz((100 - q) / 100)} \\cdot ${100 - p} = ${dz(zostaje)}$ zł.`, `Cena spadła o $100 - ${dz(zostaje)} = ${dz(k)}$ zł ze $100$ zł, czyli o $${dz(k)}\\%$.`],
      };
    },
  }),
});

export const ZMIANA_PROCENT: Szablon[] = [zmianaOProcent, oIleProcent, cenaPrzedZmiana, dwieZmiany];
