// Szablony fali B (B-53): stosunek, wielkości wprost proporcjonalne, skala. Treści własne, typy zadań jak w arkuszach CKE.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { zListy } from '../../lib/los';
import { odm, zakres, zPrzestrzeni } from './przestrzen';
import type { Szablon } from './typy';
import { coKtory, jedn, ladna, li, nwd, op, pary, trojki, typB, zla } from './wielkosci';

const D = 'procenty-proporcje' as const;

const TROJE = [[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5], [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 3, 7], [2, 5, 7], [3, 4, 5], [3, 4, 8], [1, 3, 6], [2, 4, 7]] as const;
const stosunek = zPrzestrzeni({ id: 'podzial-stosunek', dzial: D, skill: 'Podział w stosunku', rodzina: 'podzial-w-stosunku', trudnosc: 1, dla: ['cke-2023-czerwiec#14', 'cke-2020-czerwiec#3'] }, {
  najwieksza: typB({
    // Stosunek 1 : 3 : 6 zostaje tylko w kolejności i kwotach innych niż w arkuszu próbnym: tu są długości w centymetrach.
    dane: () => pary(TROJE.filter((r) => r.join() !== '1,3,6'), zakres(3, 15)).filter(([[a, b, c], k]) => (a + b + c) * k <= 200),
    zadanie: ([[a, b, c], k], los) => {
      const S = (a + b + c) * k, cm = jedn('cm');
      return {
        intro: [`${zListy(los, ['Sznurek', 'Drut', 'Kabel'])} o długości $${S}$ cm rozcięto na trzy części, których długości są w stosunku $${a} : ${b} : ${c}$.`],
        stem: 'Najdłuższa część ma długość',
        dobra: op(c * k, cm(c * k)),
        zle: [
          ...zla(S / 3, cm, `Części nie są równe. Podziel całość na $${a} + ${b} + ${c} = ${a + b + c}$ równych kawałków.`),
          ...(k > 1 ? zla(k, cm, `To długość jednego z $${a + b + c}$ równych kawałków. Najdłuższa część składa się z $${c}$ takich kawałków.`) : []),
          ...zla(b * k, cm, 'To długość środkowej części, a pytanie jest o najdłuższą.'),
          ...zla((a + b) * k, cm, 'Tyle mają razem dwie krótsze części.'),
        ],
        podpowiedz: 'Na ile równych kawałków trzeba podzielić całość? Ile takich kawałków ma najdłuższa część?',
        explanation: [`Równych kawałków jest $${a} + ${b} + ${c} = ${a + b + c}$.`, `Jeden kawałek: $${S} : ${a + b + c} = ${k}$ cm.`, `Najdłuższa część: $${c} \\cdot ${k} = ${c * k}$ cm.`],
      };
    },
  }),
  roznica: typB({
    dane: () => coKtory(2, trojki(zakres(1, 8), zakres(2, 9), zakres(3, 14)).filter(([a, b, k]) => a < b && nwd(a, b) === 1 && (a + b) * k <= 160 && (a + b) * k >= 20)),
    zadanie: ([a, b, k], los) => {
      const N = (a + b) * k, r = (b - a) * k, n = jedn('');
      const [x, y, dostal] = zListy(los, [['Ania', 'Bartek', 'dostał'], ['Olek', 'Zosia', 'dostała'], ['Maja', 'Kuba', 'dostał'], ['Igor', 'Lena', 'dostała']] as const);
      const co = zListy(los, [['naklejkę', 'naklejki', 'naklejek'], ['kartę', 'karty', 'kart'], ['monetę', 'monety', 'monet']] as const);
      const t = (v: number) => n(v).trim();
      return {
        intro: [`${x} i ${y} podzielili między siebie $${N}$ ${odm(N, co)} w stosunku $${a} : ${b}$. ${y} ${dostal} więcej ${co[2]} niż ${x}.`],
        stem: `${y} ${dostal} więcej ${co[2]} niż ${x} o`,
        dobra: op(r, t(r)),
        zle: [
          ...zla(b - a, t, `To różnica liczb w stosunku, czyli różnica części. Jedna część to $${k}$.`),
          ...zla(k, t, `To tylko jedna część. Różnica to $${b} - ${a} = ${b - a}$ ${odm(b - a, ['część', 'części', 'części'])}.`),
          ...zla(b * k, t, `Tyle ${dostal} ${y}. Pytanie jest o to, o ile więcej.`),
          ...zla(a * k, t, `Tyle jest w mniejszej części. Pytanie jest o różnicę.`),
        ],
        podpowiedz: 'Policz, ile przypada na jedną część. O ile części różnią się obie osoby?',
        explanation: [`Części jest razem $${a} + ${b} = ${a + b}$, więc jedna część to $${N} : ${a + b} = ${k}$.`, `Różnica: $${b} \\cdot ${k} - ${a} \\cdot ${k} = ${r}$.`],
      };
    },
  }),
  calosc: typB({
    dane: () => trojki([2, 3, 4, 5], zakres(3, 11), [50, 60, 80, 90, 100, 120, 150, 200]).filter(([a, b, k]) => a < b && nwd(a, b) === 1 && (a + b) * k <= 2000),
    zadanie: ([a, b, k], los) => {
      const X = a * k, ml = jedn('ml');
      const [co, zCzym, dop, wynik] = zListy(los, [
        ['Napój przygotowano, mieszając syrop z wodą', 'samej wody', 'syropu', 'Objętość otrzymanego napoju'],
        ['Zieloną farbę otrzymano, mieszając farbę niebieską z żółtą', 'samej żółtej farby', 'niebieskiej farby', 'Objętość otrzymanej zielonej farby'],
      ] as const);
      return {
        intro: [`${co} w stosunku $${a} : ${b}$. Użyto $${X}$ ml ${dop}.`],
        stem: `${wynik} jest równa`,
        dobra: op((a + b) * k, ml((a + b) * k)),
        zle: [
          ...zla(b * k, ml, `To objętość ${zCzym}. Trzeba dodać oba składniki.`),
          ...zla(X * (a + b), ml, `$${X}$ ml to $${a}$ części, a nie jedna.`),
          ...zla(X * b, ml, `$${X}$ ml to $${a}$ części, a nie jedna. Trzeba też dodać oba składniki.`),
          ...zla(X + b, ml, `$${b}$ to liczba części, a nie mililitry.`),
        ],
        podpowiedz: `$${X}$ ml to $${a}$ części. Ile mililitrów ma jedna część?`,
        explanation: [`Jedna część: $${X} : ${a} = ${k}$ ml.`, `Wszystkich części jest $${a} + ${b} = ${a + b}$, więc razem jest $${a + b} \\cdot ${k} = ${(a + b) * k}$ ml.`],
      };
    },
  }),
});

const litry = (x: number) => `$${li(x)}$ ${ladna(x) ? odm(x, ['litr', 'litry', 'litrów']) : 'litra'}`;
const wprost = zPrzestrzeni({ id: 'wprost-proporcjonalne', dzial: D, skill: 'Proporcjonalność prosta', rodzina: 'wprost-proporcjonalne', trudnosc: 1, dla: ['cke-2023-maj#1', 'cke-2022-maj#6'] }, {
  zuzycie: typB({
    // Na jednostkę nie wychodzi ładna liczba, więc trzeba porównać, ile razy wzrosła wielkość.
    dane: () => trojki([20, 24, 30, 36, 40, 45, 48, 50, 60, 75, 80, 90], [3, 4, 5, 6, 8, 9, 10, 12], [1.5, 2.5, 1.25, 3.5, 0.5, 0.75, 5 / 3, 4 / 3, 2 / 3, 7 / 3]).filter(([p, l, r]) => ladna(p * r) && ladna(l * r) && !ladna(p / l) && p / l > 4 && p / l < 14),
    zadanie: ([p, l, r], los) => {
      const q = Math.round(p * r), w = Math.round(l * r);
      const [wstep, na, naIle] = zListy(los, [
        ['Ilość zużytej farby jest wprost proporcjonalna do pola malowanej powierzchni.', `Na pomalowanie $${p}$ m$^2$ ściany zużyto ${litry(l)} farby.`, `Na pomalowanie $${q}$ m$^2$ takiej ściany potrzeba`],
        ['Ilość zużytego lakieru jest wprost proporcjonalna do pola lakierowanej podłogi.', `Na polakierowanie $${p}$ m$^2$ podłogi zużyto ${litry(l)} lakieru.`, `Na polakierowanie $${q}$ m$^2$ takiej podłogi potrzeba`],
      ] as const);
      const czego = wstep.includes('farby') ? 'farby' : 'lakieru', t = (v: number) => `${litry(v)} ${czego}`;
      return {
        intro: [`${wstep} ${na}`],
        stem: naIle,
        dobra: op(w, t(w)),
        zle: [
          ...zla(l + q - p, t, 'Dodano różnicę metrów do litrów. Obie wielkości zmieniają się tyle samo razy, a nie o tyle samo.'),
          ...zla((l * p) / q, t, `Odwrócono stosunek. Pole ${q > p ? 'jest większe, więc litrów też musi być więcej' : 'jest mniejsze, więc litrów też musi być mniej'}.`, 1),
          ...zla(q / l, t, 'Podzielono nowe pole przez litry zużyte na inne pole.', 1),
          ...zla(q > p ? l * Math.ceil(r) : l, t, q > p ? `Pole nie wzrosło dokładnie $${Math.ceil(r)}$ razy.` : 'Pole jest inne, więc ilość też się zmienia.'),
          ...zla(p / l, t, 'Tyle metrów kwadratowych przypada na litr. To nie jest liczba litrów.', 1),
        ],
        podpowiedz: `Jaką częścią $${p}$ m$^2$ jest $${q}$ m$^2$? Tak samo zmieni się liczba litrów.`,
        explanation: [`Nowe pole to $\\frac{${q}}{${p}}$ poprzedniego.`, `Tak samo zmienia się liczba litrów: $${l} \\cdot \\frac{${q}}{${p}} = ${w}$.`],
      };
    },
  }),
  przepis: typB({
    dane: () => trojki([6, 8, 10, 12, 15, 16, 18, 20], [120, 150, 160, 180, 200, 240, 250, 300, 320, 360, 400], [1.5, 2.5, 3.5, 1.25, 1.75, 2.25]).filter(([n, m, r]) => ladna(n * r) && ladna(m * r) && ladna(m * r / 10) && m / n >= 8 && m / n <= 40),
    zadanie: ([n, m, r], los) => {
      const M = m * r, N = n * r;
      const co = zListy(los, [['babeczkę', 'babeczki', 'babeczek'], ['bułkę', 'bułki', 'bułek'], ['ciastko', 'ciastka', 'ciastek']] as const);
      const t = (v: number) => `$${li(v)}$ ${odm(v, co)}`;
      return {
        intro: [`Do upieczenia $${n}$ jednakowych ${co[2]} potrzeba $${m}$ g mąki.`],
        stem: `Przy zachowaniu tych samych proporcji składników z $${M}$ g mąki można upiec`,
        dobra: op(N, t(N)),
        zle: [
          ...zla(n + M - m, t, 'Dodano różnicę gramów do liczby sztuk. Mąki jest tyle samo razy więcej, co sztuk.'),
          ...zla(m / n, t, 'To liczba gramów mąki na jedną sztukę, a nie liczba sztuk.'),
          ...zla(n * Math.floor(r), t, 'Mąki wystarczy na więcej: nie uwzględniono reszty z dzielenia.'),
          ...zla((n * m) / M, t, 'Odwrócono stosunek. Z większej ilości mąki wyjdzie więcej sztuk.'),
          ...zla(n * Math.ceil(r), t, 'Mąki nie wystarczy na tyle sztuk: zaokrąglono w górę, ile razy jest jej więcej.'),
        ],
        podpowiedz: 'Ile razy więcej jest mąki niż w przepisie? Możesz też policzyć, ile gramów przypada na jedną sztukę.',
        explanation: [`Mąki jest $\\frac{${M}}{${m}} = ${li(r)}$ razy tyle co w przepisie.`, `Sztuk będzie $${li(r)} \\cdot ${n} = ${N}$.`],
      };
    },
  }),
  ileRazy: typB({
    dane: () => pary([2, 3, 4, 5, 6, 8, 10, 12, 14, 15, 16, 20], [1.5, 2.5, 3.5, 4.5, 1.2, 1.4, 1.6, 1.25, 0.4, 0.8]).filter(([l, k]) => ladna(l * k, 1)),
    zadanie: ([l, k], los) => {
      const m = jedn('m'), [co, dop] = zListy(los, [['drutu', 'drutu'], ['kabla', 'kabla'], ['liny', 'liny']] as const);
      const tegoSamego = co === 'liny' ? 'tej samej liny' : `tego samego ${dop}`;
      return {
        intro: [`Masa ${co} jest wprost proporcjonalna do ${co === 'liny' ? 'jej' : 'jego'} długości. Kawałek ${co} o długości $${l}$ m ma masę $M$. Drugi kawałek ${tegoSamego} ma masę $${li(k)}M$.`],
        stem: `Drugi kawałek ${co} ma długość`,
        dobra: op(l * k, m(l * k)),
        zle: [
          ...zla(l + k, m, 'Masy różnią się tyle samo razy co długości. Trzeba mnożyć, a nie dodawać.', 2),
          ...zla(l / k, m, `Odwrócono zależność. Drugi kawałek ma ${k > 1 ? 'większą masę, więc jest dłuższy' : 'mniejszą masę, więc jest krótszy'}.`, 2),
          ...zla(l - k, m, 'Masy różnią się tyle samo razy co długości. Trzeba mnożyć, a nie odejmować.', 2),
          ...zla(Math.abs(l * k - l), m, 'To tylko różnica długości obu kawałków.', 2),
        ],
        podpowiedz: 'Ile razy zmieniła się masa? Długość zmienia się tyle samo razy.',
        explanation: [`Masa drugiego kawałka to $${li(k)}$ masy pierwszego. Tak samo jest z długością.`, `$${li(k)} \\cdot ${l} = ${li(l * k)}$ m.`],
      };
    },
  }),
});

const mLubKm = (m: number) => (m >= 1000 ? `$${li(m / 1000)}$ km` : `$${li(m)}$ m`);
const skalaTekst = (s: number) => `$1 : ${li(s)}$`;
const skala = zPrzestrzeni({ id: 'skala-dlugosc', dzial: D, skill: 'Skala i zamiana jednostek', rodzina: 'skala-dlugosci', trudnosc: 2, dla: ['cke-2024-czerwiec#12', 'cke-2023-maj#10'] }, {
  teren: typB({
    grupa: 'sd',
    dane: () => pary([2000, 2500, 5000, 10000, 15000, 20000, 25000, 30000, 50000], [2, 3, 4, 5, 6, 7, 8, 9, 12, 2.5, 3.5, 4.5, 7.5]).filter(([s, d]) => ladna((s * d) / 10000, 2)),
    zadanie: ([s, d], los) => {
      const m = (s * d) / 100;
      const [gdzie, a, b] = zListy<readonly string[]>(los, s >= 15000
        ? [['mapie', 'schroniskiem', 'szczytem'], ['mapie', 'wieżą widokową', 'przystanią']] as const
        : [['planie miasta', 'szkołą', 'biblioteką'], ['planie miasta', 'stadionem', 'dworcem']] as const);
      return {
        intro: [`Na ${gdzie} ${gdzie === 'mapie' ? 'wykonanej' : 'wykonanym'} w skali ${skalaTekst(s)} odległość w linii prostej między ${a} a ${b} jest równa $${li(d)}$ cm.`],
        stem: `W terenie odległość w linii prostej między ${a} a ${b} jest równa`,
        dobra: op(m, mLubKm(m)),
        zle: [
          ...zla(m * 10, mLubKm, 'Pomyłka o jedno zero przy zamianie centymetrów. $1$ m to $100$ cm, a $1$ km to $100\\,000$ cm.', 2),
          ...zla(m / 10, mLubKm, 'Pomyłka o jedno zero przy zamianie centymetrów. $1$ m to $100$ cm, a $1$ km to $100\\,000$ cm.', 2),
          ...zla(s / 100, mLubKm, `Tyle odpowiada jednemu centymetrowi, a ${gdzie === 'mapie' ? 'na mapie' : 'na planie'} odległość ma $${li(d)}$ cm.`, 2),
          ...zla(s / d / 100, mLubKm, 'W terenie odległość jest większa niż na papierze: mnożymy przez skalę, a nie dzielimy.', 1),
        ],
        podpowiedz: `Ile centymetrów w terenie odpowiada $1$ cm ${gdzie === 'mapie' ? 'na mapie' : 'na planie'}? Potem zamień jednostkę.`,
        explanation: [`W terenie: $${li(d)} \\cdot ${li(s)} = ${li(d * s)}$ cm.`, `To $${li(d * s)} : 100 = ${li(m)}$ m${m >= 1000 ? `, czyli $${li(m / 1000)}$ km` : ''}.`],
      };
    },
  }),
  plan: typB({
    dane: () => pary([50, 200, 250, 500, 1000], [8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100]).filter(([s, m]) => ladna((m * 100) / s, 1) && (m * 100) / s >= 2 && (m * 100) / s <= 40),
    zadanie: ([s, m], los) => {
      const x = (m * 100) / s, cm = jedn('cm');
      const [co, dop] = zListy<readonly string[]>(los, m <= 30 ? [['Sala gimnastyczna', 'sali'], ['Szklarnia', 'szklarni']] as const : [['Działka', 'działki'], ['Hala sportowa', 'hali']] as const);
      return {
        intro: [`${co} ma długość $${m}$ m. Uczniowie rysują plan tej ${dop} w skali ${skalaTekst(s)}.`],
        stem: `Na tym planie długość ${dop} jest równa`,
        dobra: op(x, cm(x)),
        zle: [
          ...zla(x * 10, cm, 'Pomyłka o jedno zero przy zamianie metrów na centymetry. $1$ m to $100$ cm.', 2),
          ...zla(x / 10, cm, 'Pomyłka o jedno zero przy zamianie metrów na centymetry. $1$ m to $100$ cm.', 2),
          ...zla((m * s) / 100, cm, 'Na planie długość jest mniejsza niż w rzeczywistości: dzielimy przez skalę, a nie mnożymy.', 1),
          ...zla(m, cm, 'Zmieniono tylko jednostkę, a pominięto skalę.'),
        ],
        podpowiedz: 'Zamień długość na centymetry. Ile razy mniejszy jest wymiar na planie?',
        explanation: [`$${m}$ m to $${li(m * 100)}$ cm.`, `Na planie: $${li(m * 100)} : ${li(s)} = ${li(x)}$ cm.`],
      };
    },
  }),
  jaka: typB({
    grupa: 'sd',
    dane: () => pary([2000, 2500, 5000, 10000, 15000, 20000, 25000, 30000, 50000], [2, 3, 4, 5, 6, 7, 8, 9, 12, 2.5, 3.5, 4.5, 7.5]).filter(([s, d]) => ladna((s * d) / 10000, 2)),
    zadanie: ([s, d], los) => {
      const m = (s * d) / 100;
      const [a, b] = zListy(los, [['dwoma mostami', ''], ['ratuszem', 'dworcem'], ['szpitalem', 'parkiem']] as const);
      const miedzy = b ? `${a} a ${b}` : a;
      return {
        intro: [`Odległość między ${miedzy} w linii prostej jest równa ${mLubKm(m)}. Na planie miasta ta odległość jest równa $${li(d)}$ cm.`],
        stem: 'Plan miasta wykonano w skali',
        dobra: op(s, skalaTekst(s)),
        zle: [
          ...zla(s / 100, skalaTekst, 'Nie zamieniono metrów na centymetry. Obie długości muszą być w tej samej jednostce.'),
          ...zla(s / 10, skalaTekst, 'Pomyłka o jedno zero przy zamianie jednostek. $1$ m to $100$ cm.'),
          ...zla(s * 10, skalaTekst, 'Pomyłka o jedno zero przy zamianie jednostek. $1$ m to $100$ cm.'),
          ...zla(m * 100, skalaTekst, `Tyle centymetrów ma cała odległość. Trzeba ją jeszcze podzielić przez $${li(d)}$.`),
        ],
        podpowiedz: 'Zapisz obie odległości w centymetrach. Ile centymetrów w terenie odpowiada $1$ cm na planie?',
        explanation: [`${mLubKm(m)} to $${li(m * 100)}$ cm.`, `Jednemu centymetrowi na planie odpowiada $${li(m * 100)} : ${li(d)} = ${li(s)}$ cm.`],
      };
    },
  }),
});

export const PROPORCJE: Szablon[] = [stosunek, wprost, skala];
