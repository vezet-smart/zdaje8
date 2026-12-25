// Szablony fali B (B-53): zamiana jednostek (także jednostek prędkości), zegar, kalendarz. Treści własne, typy zadań jak w arkuszach CKE.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { odm, zakres, zPrzestrzeni } from './przestrzen';
import type { Szablon, ZlaOpcja } from './typy';
import { cmmin, cms, coKtory, godzina, jedn, kmh, kmmin, ladna, li, mmin, ms, op, pary, trojki, trwa, typB, zla } from './wielkosci';

const D = 'liczby' as const;
const cm = jedn('cm'), razy = jedn('razy');
/** „Większa 1 razy” nie ma sensu, więc taka odpowiedź odpada. */
const zlaRazy = (v: number, why: string, miejsca = 0) => (v > 1 ? zla(v, razy, why, miejsca) : []);

const jednostki = zPrzestrzeni({ id: 'zamiana-jednostek', dzial: D, skill: 'Zamiana jednostek masy', rodzina: 'zamiana-jednostek', trudnosc: 1, dla: ['cke-2023-czerwiec#3', 'cke-2025-czerwiec#3'] }, {
  czas: typB({
    dane: () => pary(zakres(1, 8), [1, 2, 3, 4, 6, 7, 8, 9]),
    zadanie: ([h, d], los) => {
      const x = h + d / 10, min = h * 60 + 6 * d;
      const [co, ten] = zListy(los, h <= 3 ? [['Lot samolotem', 'Ten lot'], ['Spływ kajakowy', 'Ten spływ'], ['Rejs statkiem', 'Ten rejs']] as const : [['Lot samolotem', 'Ten lot'], ['Rejs statkiem', 'Ten rejs']] as const);
      return {
        intro: [`${co} trwał $${li(x)}$ godziny.`],
        stem: `${ten} trwał`,
        dobra: op(min, trwa(min)),
        zle: [
          ...zla(h * 60 + 10 * d, trwa, `$${li(d / 10)}$ godziny to nie $${10 * d}$ minut. Godzina ma $60$ minut, a nie $100$.`),
          ...zla(h * 60 + d, trwa, `Cyfra po przecinku to dziesiąte części godziny, a nie minuty.`),
          ...zla(h * 60 + 60 - 6 * d, trwa, 'Tyle minut brakuje do następnej pełnej godziny.'),
          ...zla(h * 60, trwa, 'Pominięto część po przecinku.'),
        ],
        podpowiedz: `Ile minut to $0{,}1$ godziny?`,
        explanation: [`$${li(d / 10)}$ godziny to $${li(d / 10)} \\cdot 60 = ${6 * d}$ ${odm(6 * d, ['minuta', 'minuty', 'minut'])}.`, `Razem: ${trwa(min)}.`],
      };
    },
  }),
  dlugosc: typB({
    dane: () => coKtory(5, trojki([1.2, 1.5, 1.6, 1.8, 2.1, 2.4, 2.5, 2.7, 3.2, 3.5], [15, 25, 35, 40, 45, 55, 60, 65, 75], [20, 30, 40, 50, 60, 70, 80, 90]).filter(([L, a, b]) => L * 100 - a - b > 10)),
    zadanie: ([L, a, b], los) => {
      const c = Math.round(L * 100), r = c - a - b / 10;
      const [od, stem] = zListy(los, [['Od listwy', 'Pozostała część listwy ma długość'], ['Od deski', 'Pozostała część deski ma długość'], ['Od wstążki', 'Pozostała część wstążki ma długość']] as const);
      return {
        intro: [`${od} o długości $${li(L)}$ m odcięto dwa kawałki: jeden o długości $${a}$ cm, a drugi o długości $${b}$ mm.`],
        stem,
        dobra: op(r, cm(r)),
        zle: [
          ...zla(c - a - b, cm, `$${b}$ mm to nie $${b}$ cm. $1$ cm to $10$ mm.`),
          ...zla(c - a - b / 100, cm, `$${b}$ mm to nie $${li(b / 100)}$ cm. $1$ cm to $10$ mm, a nie $100$ mm.`, 1),
          ...zla(c - a, cm, 'Odjęto tylko pierwszy kawałek.'),
          ...zla(c - b / 10, cm, 'Odjęto tylko drugi kawałek.'),
          ...zla(c, cm, 'To długość przed odcięciem kawałków.'),
        ],
        podpowiedz: 'Zapisz wszystkie trzy długości w centymetrach.',
        explanation: [`$${li(L)}$ m to $${c}$ cm, a $${b}$ mm to $${b / 10}$ cm.`, `Zostało: $${c} - ${a} - ${b / 10} = ${r}$ cm.`],
      };
    },
  }),
  masa: typB({
    dane: () => [...pary([0.02, 0.025, 0.03, 0.035, 0.04, 0.05], [2, 4, 5, 8, 10]), ...pary([0.12, 0.15, 0.16, 0.18, 0.2, 0.24, 0.3], [150, 160, 200, 240])].filter(([t, g]) => ladna((t * 1e6) / g)),
    zadanie: ([t, g], los) => {
      const n = Math.round((t * 1e6) / g);
      const [A, a, b, bd] = t < 0.1
        ? zListy(los, [['Worek cementu', 'worka cementu', 'gwóźdź', 'gwoździa'], ['Worek ziemi', 'worka ziemi', 'żołądź', 'żołędzia']] as const)
        : zListy(los, [['Motocykl', 'motocykla', 'telefon', 'telefonu'], ['Kucyk', 'kucyka', 'jabłko', 'jabłka']] as const);
      return {
        intro: [`${A} ma masę $${li(t)}$ t, a ${b} ma masę $${g}$ g.`],
        stem: `Masa ${a} jest większa od masy ${bd}`,
        dobra: op(n, razy(n)),
        zle: [
          ...zlaRazy(n / 10, 'Pomyłka o jedno zero. $1$ t to $1000$ kg, a $1$ kg to $1000$ g.'),
          ...zlaRazy(n / 100, 'Pomyłka o dwa zera. $1$ t to $1000$ kg, a $1$ kg to $1000$ g.'),
          ...zlaRazy(n * 10, 'Pomyłka o jedno zero w drugą stronę. $1$ t to $1000$ kg, a $1$ kg to $1000$ g.'),
          ...zlaRazy((t * 1000) / g, 'Porównano kilogramy z gramami. Obie masy muszą być w tej samej jednostce.', 1),
        ],
        podpowiedz: 'Zapisz obie masy w gramach.',
        explanation: [`$${li(t)}$ t to $${li(t * 1000)}$ kg, czyli $${li(t * 1e6)}$ g.`, `$${li(t * 1e6)} : ${g} = ${li(n)}$.`],
      };
    },
  }),
});

const jednostkiPredkosci = zPrzestrzeni({ id: 'jednostki-predkosci', dzial: D, skill: 'Zamiana jednostek prędkości', rodzina: 'zamiana-jednostek-predkosci', trudnosc: 3, dla: ['cke-2018-grudzien#6'] }, {
  oIle: typB({
    dane: () => [...pary([18, 27], [3, 4, 6, 8]), ...pary([36, 45, 54], [8, 9, 11, 12, 13, 14, 16]), ...pary([63, 72, 81, 90], [15, 16, 18, 19, 21, 22, 24, 26, 28])].filter(([k, m]) => Math.abs(k - 3.6 * m) >= 1),
    zadanie: ([k, m]) => {
      const [A, a, B, b] = k < 30 ? ['Rowerzysta', 'rowerzysty', 'biegacz', 'biegacza'] : k < 60 ? ['Skuter', 'skutera', 'chart', 'charta'] : ['Samochód', 'samochodu', 'gepard', 'geparda'];
      const w = 3.6 * m, d = Math.abs(k - w), pierwszy = k > w;
      return {
        intro: [`${A} jedzie z prędkością ${kmh(k)}, a ${B} biegnie z prędkością ${ms(m)}.`],
        stem: `Prędkość ${pierwszy ? a : b} jest większa od prędkości ${pierwszy ? b : a} o`,
        dobra: op(d, kmh(d)),
        zle: [
          ...zla(Math.abs(k - m), kmh, 'Odjęto liczby w różnych jednostkach. Najpierw zapisz obie prędkości w tej samej jednostce.', 1),
          ...zla(Math.abs(k / 3.6 - m), kmh, 'Tyle wynosi różnica w metrach na sekundę, a odpowiedzi są w kilometrach na godzinę.', 1),
          ...zla(Math.abs(k - 3 * m), kmh, 'Przyjęto przelicznik $3$, a $1$ metr na sekundę to $3{,}6$ kilometra na godzinę.', 1),
          ...zla(Math.abs(k - 6 * m), kmh, 'Przyjęto przelicznik $6$, a $1$ metr na sekundę to $3{,}6$ kilometra na godzinę.', 1),
        ],
        podpowiedz: 'Ile metrów pokona w ciągu godziny ktoś, kto w każdej sekundzie pokonuje $1$ metr?',
        explanation: [`W godzinie jest $3600$ sekund, więc $${m}$ m na sekundę to $${m} \\cdot 3600 = ${li(m * 3600)}$ m na godzinę, czyli $${li(w)}$ km na godzinę.`, `Różnica: $${li(Math.max(k, w))} - ${li(Math.min(k, w))} = ${li(d)}$.`],
      };
    },
  }),
  ileRazy: typB({
    // [1, km/h, cm/s] albo [2, m/s, cm/min]
    dane: () => [
      ...pary([0.18, 0.36, 0.54, 0.72, 0.9, 1.08, 1.44, 1.8], [0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2]).map(([a, b]) => [1, a, b, (a / 0.036) / b]),
      ...pary([0.5, 0.8, 1, 1.2, 1.5, 2], [60, 90, 120, 150, 200, 240, 300]).map(([a, b]) => [2, a, b, (a * 6000) / b]),
    ].filter(([, , , r]) => ladna(r) && r >= 5 && r <= 100),
    zadanie: ([rodzaj, a, b, r]) => {
      const n = Math.round(r);
      const wspolne = [
        ...zlaRazy(n / 10, 'Pomyłka o jedno zero. $1$ m to $100$ cm.'),
        ...zlaRazy(n * 10, 'Pomyłka o jedno zero. $1$ m to $100$ cm.'),
      ];
      return rodzaj === 1 ? {
        intro: [`Żółw porusza się z prędkością ${kmh(a)}, a ślimak – z prędkością ${cms(b)}.`],
        stem: 'Prędkość żółwia jest większa od prędkości ślimaka',
        dobra: op(n, razy(n)),
        zle: [...wspolne, ...zlaRazy(n * 60, 'Godzinę potraktowano jak $60$ sekund. Godzina ma $3600$ sekund.'), ...zlaRazy((a / b) * 100, 'Zamieniono tylko długość, a pominięto zamianę godzin na sekundy.')],
        podpowiedz: 'Zapisz obie prędkości w centymetrach na sekundę.',
        explanation: [`$${li(a)}$ km na godzinę to $${li(a * 100000)}$ cm na godzinę, czyli $${li(a * 100000)} : 3600 = ${li(a / 0.036)}$ cm na sekundę.`, `$${li(a / 0.036)} : ${li(b)} = ${n}$.`],
      } : {
        intro: [`Winda porusza się z prędkością ${ms(a)}, a roleta opuszcza się z prędkością ${cmmin(b)}.`],
        stem: 'Prędkość windy jest większa od prędkości rolety',
        dobra: op(n, razy(n)),
        zle: [...wspolne, ...zlaRazy(n * 60, 'Minutę potraktowano jak $3600$ sekund. Minuta ma $60$ sekund.'), ...zlaRazy(b / (a * 100), 'Porównano centymetry na minutę z centymetrami na sekundę i odwrócono kolejność.')],
        podpowiedz: 'Zapisz obie prędkości w centymetrach na minutę.',
        explanation: [`$${li(a)}$ m na sekundę to $${li(a * 100)}$ cm na sekundę, czyli $${li(a * 100)} \\cdot 60 = ${li(a * 6000)}$ cm na minutę.`, `$${li(a * 6000)} : ${b} = ${n}$.`],
      };
    },
  }),
  najwieksza: typB({
    dane: () => {
      const w = pary(pary([45, 48, 54, 57, 63], [13, 14, 15, 16, 17]), pary([780, 840, 870, 930, 990], [0.8, 0.85, 0.9, 0.95, 1])).map(([[a, b], [c, d]]) => [a, b, c, d]);
      const kmH = ([a, b, c, d]: number[]) => [a, b * 3.6, c * 0.06, d * 60];
      const dobre = w.filter((x) => { const y = [...kmH(x)].sort((p, q) => q - p); return y[0] - y[1] >= 1 && y.every((p, i) => !i || y[i - 1] - p > 0.3); });
      // Po równo zadań, w których wygrywa każdy z czterech dronów.
      return [0, 1, 2, 3].flatMap((i) => { const moje = dobre.filter((x) => { const y = kmH(x); return y[i] === Math.max(...y); }); return coKtory(Math.max(1, Math.floor(moje.length / 25)), moje).slice(0, 25); });
    },
    zadanie: ([a, b, c, d]) => {
      const v = [a, b * 3.6, c * 0.06, d * 60], nr = ['I', 'II', 'III', 'IV'], naj = v.indexOf(Math.max(...v));
      const zle: ZlaOpcja[] = v.flatMap((x, i) => (i === naj ? [] : [{ v: i + 1, text: `dron ${nr[i]}`, why: i === 2 ? `Liczba $${c}$ jest największa, ale to metry na minutę. To $${li(x)}$ km na godzinę, a dron ${nr[naj]} leciał z prędkością $${li(v[naj])}$ km na godzinę.` : `Dron ${nr[i]} leciał z prędkością $${li(x)}$ km na godzinę, a dron ${nr[naj]} z prędkością $${li(v[naj])}$ km na godzinę.` }]));
      return {
        intro: [`Zmierzono prędkości czterech dronów. Dron I leciał z prędkością ${kmh(a)}, dron II – ${ms(b)}, dron III – ${mmin(c)}, a dron IV – ${kmmin(d)}.`],
        stem: 'Z największą prędkością leciał',
        dobra: op(naj + 1, `dron ${nr[naj]}`),
        zle,
        podpowiedz: 'Zapisz wszystkie prędkości w tej samej jednostce, na przykład w kilometrach na godzinę.',
        explanation: [`W kilometrach na godzinę: dron I $${a}$, dron II $${b} \\cdot 3{,}6 = ${li(v[1])}$, dron III $${c} \\cdot 60 : 1000 = ${li(v[2])}$, dron IV $${li(d)} \\cdot 60 = ${li(v[3])}$.`, `Największa z tych liczb to $${li(v[naj])}$.`],
      };
    },
  }),
});

const DLUGO = [65, 70, 75, 80, 85, 95, 100, 105, 108, 110, 115, 125, 130, 135, 140, 145, 155, 165, 170];
const naSto = (d: number) => Math.floor(d / 60) * 100 + (d % 60);
const wDobie = (min: number) => (min > 0 && min < 1440 ? min : -1);
const zegar = zPrzestrzeni({ id: 'zegar', dzial: D, skill: 'Obliczenia zegarowe', rodzina: 'obliczenia-zegarowe', trudnosc: 2, dla: ['cke-2024-maj#10', 'cke-2021-marzec#5'] }, {
  koniec: typB({
    dane: () => coKtory(4, pary(zakres(96, 234).map((x) => x * 5), DLUGO)).filter(([s, d]) => (s % 60) + (d % 60) > 60 && s + naSto(d) < 1430),
    zadanie: ([s, d], los) => ({
      intro: [`${zListy(los, ['Koncert', 'Trening', 'Festyn'])} rozpoczął się o godzinie ${godzina(s)} i trwał ${trwa(d)}.`],
      stem: 'Zakończył się o godzinie',
      dobra: op(s + d, godzina(s + d)),
      zle: [
        ...zla(s + d - 60, godzina, 'Minuty dały ponad $60$, więc trzeba dodać jeszcze jedną godzinę.'),
        ...zla(wDobie(s + naSto(d)), godzina, `Czas trwania zamieniono na $${naSto(d)}$ minut, jakby godzina miała $100$ minut.`),
        ...zla(wDobie(s - d), godzina, 'Czas odjęto. Koniec jest później niż początek.'),
        ...zla(wDobie(s + Math.floor(d / 60) * 60), godzina, 'Dodano tylko pełne godziny.'),
      ],
      podpowiedz: 'Najpierw dodaj pełne godziny, potem minuty. Co się dzieje po przekroczeniu $60$ minut?',
      explanation: [`Po ${Math.floor(d / 60) === 1 ? 'godzinie' : `$${Math.floor(d / 60)}$ godzinach`} jest ${godzina(s + Math.floor(d / 60) * 60)}.`, `Po kolejnych $${d % 60}$ minutach jest ${godzina(s + d)}.`],
    }),
  }),
  poczatek: typB({
    dane: () => coKtory(4, pary(zakres(120, 264).map((x) => x * 5), DLUGO)).filter(([e, d]) => e % 60 < d % 60 && e % 60 > 0 && e + d < 1430 && e - d >= 420),
    zadanie: ([e, d], los) => ({
      intro: [`${zListy(los, ['Wycieczka rowerowa', 'Próba teatru', 'Wyprawa do lasu'])} trwała ${trwa(d)} i zakończyła się o godzinie ${godzina(e)}.`],
      stem: 'Rozpoczęła się o godzinie',
      dobra: op(e - d, godzina(e - d)),
      zle: [
        ...zla(e - d + 60, godzina, 'Zabrakło minut do odjęcia, więc trzeba cofnąć się o jeszcze jedną godzinę.'),
        ...zla(Math.floor(e / 60) * 60 - Math.floor(d / 60) * 60 + (d % 60) - (e % 60), godzina, 'Od większej liczby minut odjęto mniejszą, choć kolejność jest odwrotna.'),
        ...zla(e + d, godzina, 'Czas dodano. Początek jest wcześniej niż koniec.'),
        ...zla(e - Math.floor(d / 60) * 60, godzina, 'Odjęto tylko pełne godziny.'),
      ],
      podpowiedz: 'Cofnij się najpierw o pełne godziny, a potem o minuty.',
      explanation: [`${Math.floor(d / 60) === 1 ? 'Godzinę' : `$${Math.floor(d / 60)}$ godziny`} wcześniej była ${godzina(e - Math.floor(d / 60) * 60)}.`, `Jeszcze $${d % 60}$ minut wcześniej była ${godzina(e - d)}.`],
    }),
  }),
  zPrzerwa: typB({
    dane: () => coKtory(11, trojki(zakres(96, 200).map((x) => x * 5), [125, 130, 140, 145, 155, 165, 170, 185, 190, 200, 215], [10, 15, 20, 25, 30, 40])).filter(([s, d, b]) => (s + d) % 60 < s % 60 && s + d < 1320 && d - b > 90),
    zadanie: ([s, d, b], los) => {
      const co = zListy(los, ['Warsztaty plastyczne', 'Zajęcia sportowe', 'Zawody szachowe'] as const);
      return {
        intro: [`${co} rozpoczęły się o godzinie ${godzina(s)} i zakończyły o godzinie ${godzina(s + d)}. W tym czasie była jedna przerwa, która trwała $${b}$ minut.`],
        stem: `${co.split(' ')[0]} bez przerwy trwały`,
        dobra: op(d - b, trwa(d - b)),
        zle: [
          ...zla(d, trwa, 'Nie odjęto przerwy.'),
          ...zla(d + b, trwa, 'Przerwę dodano, a trzeba ją odjąć.'),
          ...zla(d - b - 60, trwa, 'Zgubiono jedną pełną godzinę.'),
          ...zla(d - b + 40, trwa, 'Godziny odjęto jak liczby z przecinkiem. Godzina ma $60$ minut, a nie $100$.'),
        ],
        podpowiedz: 'Ile czasu minęło od rozpoczęcia do zakończenia? Co zrobić z przerwą?',
        explanation: [`Od ${godzina(s)} do ${godzina(s + d)} minęło $${d}$ minut.`, `Bez przerwy: $${d} - ${b} = ${d - b}$ minut, czyli ${trwa(d - b)}.`],
      };
    },
  }),
});

const DNI = [['poniedziałek', 'w poniedziałek'], ['wtorek', 'we wtorek'], ['środa', 'w środę'], ['czwartek', 'w czwartek'], ['piątek', 'w piątek'], ['sobota', 'w sobotę'], ['niedziela', 'w niedzielę']] as const;
const MIESIACE = ['', 'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const NAZWA_MIESIACA = ['', '', '', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
/** Dni w miesiącu. Od marca do grudnia rok nie ma znaczenia, a luty w szablonach nie występuje. */
const ILE = [0, 31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const reszta = (n: number) => ((n % 7) + 7) % 7;
/** Data po n dniach od d.m, licząc każdy miesiąc według `dlugosc`. */
function po(d: number, m: number, n: number, dlugosc = (x: number) => ILE[x]): [number, number] {
  let dz = d + n, mi = m;
  while (mi < 12 && dz > dlugosc(mi)) dz -= dlugosc(mi++);
  return [dz, mi];
}
const data = ([d, m]: readonly [number, number]) => `$${d}$ ${MIESIACE[m]}`;
const nrDaty = ([d, m]: readonly [number, number]) => m * 100 + d;
const istnieje = ([d, m]: readonly [number, number]) => m >= 3 && m <= 12 && d >= 1 && d <= ILE[m];
const zlaData = (x: readonly [number, number], why: string): ZlaOpcja[] => (istnieje(x) ? [{ v: nrDaty(x), text: data(x), why }] : []);
const kalendarz = zPrzestrzeni({ id: 'kalendarz', dzial: D, skill: 'Obliczenia kalendarzowe', rodzina: 'obliczenia-kalendarzowe', trudnosc: 3, dla: ['cke-2019-kwiecien#1'] }, {
  zaIleDni: typB({
    dane: () => pary(zakres(0, 6), zakres(16, 100)).filter(([w, n]) => reszta(n) !== 0 && n !== 18 && n !== 31 && (w + n) % 3 === 0),
    zadanie: ([w, n]) => {
      const t = (k: number) => DNI[reszta(k)][0], o = (k: number) => op(reszta(k), t(k));
      return {
        intro: [`Dzisiaj jest ${t(w)}.`],
        stem: `Za $${n}$ dni będzie`,
        dobra: o(w + n),
        zle: [
          { ...o(w), why: `Ten sam dzień tygodnia byłby tylko wtedy, gdyby $${n}$ dzieliło się przez $7$.` },
          { ...o(w + n - 1), why: 'Dzisiejszy dzień policzono jako pierwszy. Jeden dzień mija dopiero jutro.' },
          { ...o(w + n + 1), why: 'Policzono o jeden dzień za dużo.' },
          { ...o(w - n), why: 'Odliczono dni wstecz, a pytanie jest o przyszłość.' },
        ],
        podpowiedz: 'Co ile dni powtarza się ten sam dzień tygodnia? Ile dni zostaje ponad pełne tygodnie?',
        explanation: [`$${n} = 7 \\cdot ${Math.floor(n / 7)} + ${reszta(n)}$, więc mijają pełne tygodnie i jeszcze ${reszta(n) === 1 ? 'jeden dzień' : `$${reszta(n)}$ dni`}.`, `Dziś jest ${t(w)}, więc wtedy będzie ${t(w + n)}.`],
      };
    },
  }),
  ktoraData: typB({
    dane: () => coKtory(35, trojki(zakres(3, 10), zakres(2, 28), zakres(20, 75))).filter(([m, d, n]) => d !== 18 && n !== 31 && po(d, m, n)[1] > m && po(d, m, n)[1] <= 12 && istnieje(po(d, m, n))),
    zadanie: ([m, d, n], los) => {
      const zDl = (x: number) => { let i = m; while (ILE[i] !== x) i++; return `${NAZWA_MIESIACA[i]} ma $${x}$ dni.`; };
      const k = po(d, m, n), k30 = po(d, m, n, () => 30), k31 = po(d, m, n, () => 31);
      const [wstep, stem] = zListy(los, [
        ...(m >= 4 && m <= 6 && n >= 45 ? [[`Uczniowie posadzili fasolę ${data([d, m])}. Zbiory zaplanowali dokładnie $${n}$ dni później.`, 'Zbiory zaplanowano na']] : []),
        [`Zapisy na obóz rozpoczęły się ${data([d, m])}, a zakończyły dokładnie $${n}$ dni później.`, 'Zapisy zakończyły się'],
        [`Wystawę otwarto ${data([d, m])}, a zamknięto dokładnie $${n}$ dni później.`, 'Wystawę zamknięto'],
      ]);
      return {
        intro: [wstep],
        stem,
        dobra: op(nrDaty(k), data(k)),
        zle: [
          ...zlaData(k30, `Przyjęto, że każdy miesiąc ma $30$ dni. ${zDl(31)}`),
          ...zlaData(k31, `Przyjęto, że każdy miesiąc ma $31$ dni. ${zDl(30)}`),
          ...zlaData([k[0] - 1, k[1]], 'Dzień początkowy policzono jako pierwszy. Jeden dzień mija dopiero następnego dnia.'),
          ...zlaData([k[0] + 1, k[1]], 'Policzono o jeden dzień za dużo.'),
          ...zlaData([k[0], k[1] + 1], 'Pomyłka o cały miesiąc.'),
        ],
        podpowiedz: `Ile dni zostało do końca miesiąca? Resztę odliczaj od początku następnego.`,
        explanation: wyliczenie(d, m, n),
      };
    },
  }),
  nastepnyMiesiac: typB({
    dane: () => coKtory(145, trojki(zakres(3, 11), pary(zakres(1, 28), zakres(1, 28)), zakres(0, 6))).filter(([m, [d, e]]) => reszta(ILE[m] - d + e) !== 0 && !([2, 18].includes(d) && [2, 18].includes(e))),
    zadanie: ([m, [d, e], w]) => {
      const n = ILE[m] - d + e, inna = ILE[m] === 31 ? 30 : 31;
      const o = (k: number) => op(reszta(k), DNI[reszta(k)][1]);
      return {
        intro: [`W pewnym roku ${data([d, m])} wypada ${DNI[w][1]}.`],
        stem: `W tym samym roku ${data([e, m + 1])} wypada`,
        dobra: o(w + n),
        zle: [
          { ...o(w + n + inna - ILE[m]), why: `Przyjęto, że ${NAZWA_MIESIACA[m].toLowerCase()} ma $${inna}$ dni, a ma $${ILE[m]}$.` },
          { ...o(w), why: `Między tymi datami jest $${n}$ ${n % 10 === 1 && n === 1 ? 'dzień' : 'dni'}, a to nie są pełne tygodnie.` },
          { ...o(w + n + ILE[m] - inna), why: 'Pomyłka o jeden dzień przy liczeniu. Dnia początkowego nie liczymy.' },
          { ...o(w - n), why: 'Dni tygodnia odliczono wstecz, a druga data jest później.' },
        ],
        podpowiedz: 'Ile dni mija między tymi datami? Ile z nich zostaje ponad pełne tygodnie?',
        explanation: [`${NAZWA_MIESIACA[m]} ma $${ILE[m]}$ dni, więc mija $${ILE[m]} - ${d} + ${e} = ${n}$ dni.`, `$${n} = 7 \\cdot ${Math.floor(n / 7)} + ${reszta(n)}$, więc dzień tygodnia przesuwa się o $${reszta(n)}$ i wypada ${DNI[reszta(w + n)][1]}.`],
      };
    },
  }),
});

/** Odliczanie miesiąc po miesiącu, od daty d.m. */
function wyliczenie(d: number, m: number, n: number): string[] {
  const kroki = [`Do końca miesiąca zostało $${ILE[m]} - ${d} = ${ILE[m] - d}$ dni, bo ${NAZWA_MIESIACA[m].toLowerCase()} ma $${ILE[m]}$ dni.`];
  let zostalo = n - (ILE[m] - d), mi = m + 1;
  while (zostalo > ILE[mi]) { kroki.push(`${NAZWA_MIESIACA[mi]} ma $${ILE[mi]}$ dni.`); zostalo -= ILE[mi++]; }
  kroki.push(`Zostaje $${zostalo}$ ${zostalo === 1 ? 'dzień' : 'dni'}, więc szukana data to ${data([zostalo, mi])}.`);
  return kroki;
}

export const CZAS_JEDNOSTKI: Szablon[] = [jednostki, jednostkiPredkosci, zegar, kalendarz];
