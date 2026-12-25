// Szablony fali B (B-53): prędkość, droga i czas. Treści własne, typy zadań jak w arkuszach CKE.
// Zadanie podaje, ile trwała jazda, a nie godziny wyjazdu i przyjazdu: te należą do obliczeń zegarowych.
// Raz wdrożonego szablonu nie zmieniamy: historia trzyma tylko ziarno, więc zmiana podmieniłaby uczniowi stare zadania.
import { calk, zListy } from '../../lib/los';
import { odm, zPrzestrzeni } from './przestrzen';
import type { Szablon } from './typy';
import { coKtory, jedn, kmh, ladna, li, MINUTY, ms, op, pary, trojki, trwa, typB, zla } from './wielkosci';

const D = 'procenty-proporcje' as const;
const km = jedn('km'), m = jedn('m');
/** Czas w godzinach do rachunku: $\frac{40}{60}$. */
const wGodz = (t: number) => `\\frac{${t}}{60}`;
/** Pojazd pasujący do prędkości w km/h. */
const POJAZDY = [[12, 27, 'Rowerzysta', 'jechał', 'pokonał'], [28, 48, 'Tramwaj', 'jechał', 'przejechał'], [36, 75, 'Autobus', 'jechał', 'przejechał'], [50, 110, 'Samochód', 'jechał', 'przejechał'], [80, 160, 'Pociąg', 'jechał', 'przejechał']] as const;
const pojazdy = (v: number) => POJAZDY.filter(([a, b]) => v >= a && v <= b);
const V = [12, 15, 16, 18, 20, 21, 24, 27, 30, 32, 36, 40, 42, 45, 48, 50, 54, 60, 64, 66, 70, 72, 75, 80, 84, 90, 96, 100, 105, 110, 120, 140, 150];

const zDrogi = zPrzestrzeni({ id: 'predkosc-droga-czas', dzial: D, skill: 'Prędkość, droga i czas', rodzina: 'predkosc-z-drogi-i-czasu', trudnosc: 1, dla: ['cke-2023-czerwiec#11'] }, {
  kmNaGodzine: typB({
    dane: () => pary(V, [5, 6, 10, 12, 15, 20, 24, 25, 30, 36, 40, 45, 48, 50, 54]).filter(([v, t]) => ladna((v * t) / 60) && (v * t) / 60 >= 2 && !(v === 72 && t === 40) && !([60, 90].includes(v) && t === 12)),
    zadanie: ([v, t], los) => {
      const s = (v * t) / 60, [, , kto, jechal, pokonal] = zListy(los, pojazdy(v));
      return {
        intro: [`${kto} ${pokonal} ze stałą prędkością $${s}$ km w czasie $${t}$ ${odm(t, ['minuty', 'minut', 'minut'])}.`],
        stem: `${kto} ${jechal} z prędkością`,
        dobra: op(v, kmh(v)),
        zle: [
          ...zla((s * 100) / t, kmh, `$${t}$ ${odm(t, MINUTY)} to nie $${li(t / 100)}$ godziny. Godzina ma $60$ minut.`, 1),
          ...zla((s * t) / 60, kmh, 'Drogę pomnożono przez czas. Prędkość to droga podzielona przez czas.', 1),
          ...zla(s / t, kmh, 'To liczba kilometrów na minutę, a jednostka to kilometry na godzinę.', 2),
          ...zla(s, kmh, `Tyle kilometrów pokonano w $${t}$ ${odm(t, MINUTY)}, a nie w godzinę.`),
        ],
        podpowiedz: `Jaką częścią godziny jest $${t}$ ${odm(t, ['minuta', 'minuty', 'minut'])}?`,
        explanation: [`$${t}$ ${odm(t, ['minuta', 'minuty', 'minut'])} to $${wGodz(t)}$ godziny.`, `Prędkość: $${s} : ${wGodz(t)} = ${v}$ km na godzinę.`],
      };
    },
  }),
  mNaSekunde: typB({
    dane: () => pary([0.5, 0.8, 1.2, 1.5, 2, 2.5, 4, 5, 6, 8], [16, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60, 75, 80, 120]).filter(([v, t]) => ladna(v * t) && v * t >= 10 && v * t <= (v <= 1.5 ? 150 : v <= 2.5 ? 120 : 400)),
    zadanie: ([v, t], los) => {
      const s = v * t;
      const [kto, robil, pokonal, jak] = zListy<readonly string[]>(los, v <= 1.5 ? [['Pływak', 'płynął', 'przepłynął', 'Pływak'], ['Winda', 'poruszała się', 'pokonała', 'Winda']] as const : v <= 2.5 ? [['Winda', 'poruszała się', 'pokonała', 'Winda'], ['Piechur', 'szedł', 'przeszedł', 'Piechur']] as const : [['Biegacz', 'biegł', 'przebiegł', 'Biegacz'], ['Rowerzysta', 'jechał', 'przejechał', 'Rowerzysta']] as const);
      return {
        intro: [`${kto} ${pokonal} ze stałą prędkością $${s}$ m w czasie $${t}$ s.`],
        stem: `${jak} ${robil} z prędkością`,
        dobra: op(v, ms(v)),
        zle: [
          ...zla(t / s, ms, 'Podzielono czas przez drogę. Prędkość to droga podzielona przez czas.', 2),
          ...zla(v * 3.6, ms, `$${li(v * 3.6)}$ to ta sama prędkość w kilometrach na godzinę, a jednostka to metry na sekundę.`, 2),
          ...zla(v * 60, ms, 'Tyle metrów przypada na minutę, a nie na sekundę.', 2),
          ...zla(s - t, ms, 'Odjęto czas od drogi. Prędkość to droga podzielona przez czas.', 2),
        ],
        podpowiedz: 'Ile metrów przypada na jedną sekundę?',
        explanation: [`Prędkość to droga podzielona przez czas: $${s} : ${t} = ${li(v)}$ metra na sekundę.`.replace('metra', ladna(v) ? odm(v, ['metr', 'metry', 'metrów']) : 'metra')],
      };
    },
  }),
  ktorySzybciej: typB({
    dane: () => {
      const jazdy = pary([36, 39, 40, 42, 45, 48, 50, 51, 54, 57, 60, 63, 66, 69, 72], [15, 20, 25, 30, 40, 45, 50]).filter(([v, t]) => ladna((v * t) / 60) && !(v === 72 && t === 40));
      return coKtory(7, pary(jazdy, jazdy).filter(([[v, t], [w, u]]) => t !== u && Math.abs(v - w) >= 3 && Math.abs(v - w) <= 20 && v * t !== w * u).map(([[v, t], [w, u]]) => [v, t, w, u]));
    },
    zadanie: ([v, t, w, u], los) => {
      const s = (v * t) / 60, r = (w * u) / 60, d = Math.abs(v - w);
      const [A, B] = zListy(los, [['Autobus', 'samochód dostawczy'], ['Bus', 'motocykl'], ['Samochód osobowy', 'autobus']] as const);
      const a = A.toLowerCase(), kto = (pierwszy: boolean) => (pierwszy ? a : B);
      // Znak odróżnia pojazd: plus pierwszy, minus drugi.
      const o = (pierwszy: boolean, ile: number) => op(pierwszy ? ile : -ile, `${kto(pierwszy)}, o ${kmh(ile)}`);
      const lepszy = v > w;
      return {
        intro: [`${A} przejechał $${s}$ km w czasie $${t}$ minut, a ${B} przejechał $${r}$ km w czasie $${u}$ minut. Oba pojazdy jechały ze stałą prędkością.`],
        stem: 'Z większą prędkością jechał',
        dobra: o(lepszy, d),
        zle: [
          { ...o(!lepszy, d), why: `Różnica się zgadza, ale szybszy był ${kto(lepszy)}.` },
          { ...o(s > r, Math.abs(s - r)), why: `$${Math.abs(s - r)}$ to różnica dróg w kilometrach. Pojazdy jechały przez różny czas, więc trzeba porównać prędkości.` },
          { ...o(t < u, Math.abs(t - u)), why: `$${Math.abs(t - u)}$ to różnica czasów w minutach. Pojazdy przejechały różne drogi, więc trzeba porównać prędkości.` },
          { ...o(!(s > r), Math.abs(s - r)), why: `$${Math.abs(s - r)}$ to różnica dróg, a nie prędkości.` },
        ],
        podpowiedz: 'Ile kilometrów każdy pojazd przejechałby w ciągu godziny?',
        explanation: [`${A}: $${s} : ${wGodz(t)} = ${v}$ km na godzinę.`, `${B[0].toUpperCase()}${B.slice(1)}: $${r} : ${wGodz(u)} = ${w}$ km na godzinę.`, `Różnica: $${Math.max(v, w)} - ${Math.min(v, w)} = ${d}$.`],
      };
    },
  }),
});

const drogaCzas = zPrzestrzeni({ id: 'droga-lub-czas', dzial: D, skill: 'Droga, prędkość i czas', rodzina: 'droga-lub-czas-z-predkosci', trudnosc: 2, dla: ['cke-2025-maj#9', 'cke-2019-czerwiec#4'] }, {
  droga: typB({
    dane: () => pary(V, [5, 10, 12, 15, 20, 25, 35, 40, 45, 50, 55, 75, 80, 90, 105]).filter(([v, t]) => ladna((v * t) / 60) && (v * t) / 60 >= 3 && !(v === 21 && t === 80) && !(v === 72 && t === 40)),
    zadanie: ([v, t], los) => {
      const s = (v * t) / 60, [, , kto, jechal, pokonal] = zListy(los, pojazdy(v));
      return {
        intro: [`${kto} ${jechal} ze stałą prędkością ${kmh(v)} przez ${trwa(t)}.`],
        stem: `W tym czasie ${kto.toLowerCase()} ${pokonal}`,
        dobra: op(s, km(s)),
        zle: [
          ...zla((v * t) / 100, km, `${t < 60 ? `$${t}$ ${odm(t, MINUTY)} to nie $${li(t / 100)}$ godziny` : `$${t}$ minut to nie $${li(t / 100)}$ godziny`}. Godzina ma $60$ minut.`, 1),
          ...zla(v, km, 'Tyle kilometrów pokonałby w ciągu całej godziny, a jazda trwała inaczej.'.replace('inaczej', t < 60 ? 'krócej' : 'dłużej')),
          ...zla((v * 60) / t, km, 'Prędkość podzielono przez czas. Drogę obliczamy, mnożąc prędkość przez czas.', 1),
          ...zla(s * 10, km, 'Pomyłka o jedno zero przy dzieleniu przez $60$.'),
        ],
        podpowiedz: 'Zapisz czas jako ułamek godziny.',
        explanation: [`Czas jazdy to $${t}$ minut, czyli $${wGodz(t)}$ godziny.`, `Droga: $${v} \\cdot ${wGodz(t)} = ${s}$ km.`],
      };
    },
  }),
  minuty: typB({
    dane: () => pary(V, [6, 10, 12, 15, 18, 20, 24, 25, 30, 35, 36, 40, 42, 45, 48, 50, 54, 55]).filter(([v, t]) => ladna((v * t) / 60) && (v * t) / 60 >= 3),
    zadanie: ([v, t], los) => {
      const s = (v * t) / 60, [, , kto, jechal, pokonal] = zListy(los, pojazdy(v)), min = (x: number) => `$${li(x)}$ ${odm(x, MINUTY)}`;
      return {
        intro: [`${kto} ${jechal} ze stałą prędkością ${kmh(v)} i ${pokonal} $${s}$ km.`],
        stem: `${kto} ${jechal} przez`,
        dobra: op(t, min(t)),
        zle: [
          ...zla((s * 100) / v, min, `$${li(s / v)}$ godziny to nie $${li((s * 100) / v)}$ minut. Godzina ma $60$ minut.`),
          ...zla((v * 60) / s, min, 'Podzielono prędkość przez drogę. Czas to droga podzielona przez prędkość.'),
          ...zla(v - s, min, 'Od prędkości nie można odjąć drogi. Czas to droga podzielona przez prędkość.'),
          ...zla(60 - t, min, 'Tyle minut brakuje do pełnej godziny.'),
        ],
        podpowiedz: `Jaką częścią drogi pokonywanej w godzinę jest $${s}$ km?`,
        explanation: [`Czas to droga podzielona przez prędkość: $\\frac{${s}}{${v}}$ godziny.`, `W minutach: $\\frac{${s}}{${v}} \\cdot 60 = ${t}$.`],
      };
    },
  }),
  sekundy: typB({
    dane: () => pary([2, 3, 4, 5, 6, 8, 10, 12, 15], [15, 20, 25, 30, 35, 40, 45, 50, 60]).filter(([v, t]) => v * t >= 60 && v * t <= 900 && v * t !== 600),
    zadanie: ([v, t], los) => {
      const s = v * t, sek = jedn('s');
      const [kto, pokonal] = zListy<readonly string[]>(los, v <= 8 ? [['Biegaczka', 'pokonała'], ['Biegacz', 'pokonał']] as const : [['Rowerzysta', 'pokonał'], ['Kolarka', 'pokonała']] as const);
      return {
        intro: [`${kto} ${pokonal} odcinek drogi o długości $${s}$ m ze stałą prędkością ${ms(v)}.`],
        stem: `${kto} ${pokonal} ten odcinek w czasie`,
        dobra: op(t, sek(t)),
        zle: [
          ...zla(s * v, sek, 'Drogę pomnożono przez prędkość. Czas to droga podzielona przez prędkość.'),
          ...zla(s - v, sek, 'Od drogi nie można odjąć prędkości. Czas to droga podzielona przez prędkość.'),
          ...zla(t * 10, sek, 'Pomyłka o jedno zero przy dzieleniu.'),
          ...zla(t / 10, sek, 'Pomyłka o jedno zero przy dzieleniu.', 1),
        ],
        podpowiedz: `W każdej sekundzie pokonuje $${v}$ m. Ile sekund potrzeba na całą drogę?`,
        explanation: [`Czas to droga podzielona przez prędkość: $${s} : ${v} = ${t}$ s.`],
      };
    },
  }),
  zostalo: typB({
    dane: () => coKtory(3, trojki([40, 45, 48, 50, 54, 60, 64, 66, 72, 80, 84, 90, 96], [75, 80, 90, 100, 105, 135, 140, 150], [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90]).filter(([v, t]) => ladna((v * t) / 60))),
    zadanie: ([v, t, reszta], los) => {
      const s = (v * t) / 60, Dr = s + reszta, h = Math.floor(t / 60), mi = t % 60;
      const kto = zListy(los, ['Kierowca', 'Kierowca autobusu', 'Motocyklista'] as const);
      return {
        intro: [`${kto} ma do przejechania $${Dr}$ km. Przez ${h === 1 ? 'pierwszą godzinę' : `pierwsze $${h}$ godziny`} i $${mi}$ ${odm(mi, MINUTY)} jechał ze stałą prędkością ${kmh(v)}.`],
        stem: 'Do celu zostało mu jeszcze',
        dobra: op(reszta, km(reszta)),
        zle: [
          ...zla(s, km, 'To droga, którą już przejechał. Pytanie jest o tę, która została.'),
          ...zla(Dr - h * v, km, `Policzono tylko pełne godziny, a jechał jeszcze $${mi}$ ${odm(mi, MINUTY)}.`),
          ...zla(Dr - (v * (100 * h + mi)) / 100, km, `$${mi}$ ${odm(mi, MINUTY)} to nie $${li(mi / 100)}$ godziny. Godzina ma $60$ minut.`, 1),
          ...zla(Dr - (h + 1) * v, km, `Jechał krócej niż $${h + 1}$ godziny.`),
        ],
        podpowiedz: 'Najpierw oblicz, ile kilometrów już przejechał.',
        explanation: [`Jechał przez $${t}$ minut, więc przejechał $${v} \\cdot ${wGodz(t)} = ${s}$ km.`, `Zostało: $${Dr} - ${s} = ${reszta}$ km.`],
      };
    },
  }),
});

/** „do tunelu wjechał początek pociągu, … wyjechał z niego koniec pociągu” albo to samo z mostem. */
const OBIEKTY = [['tunel', 'Tunel', 'do tunelu wjechał', 'wyjechał z niego', 'przez tunel'], ['most', 'Most', 'na most wjechał', 'zjechał z niego', 'przez most']] as const;
const minelo = (t: number) => `${odm(t, ['minęła', 'minęły', 'minęło'])} $${t}$ ${odm(t, ['sekunda', 'sekundy', 'sekund'])}`;
const przejazdy = () => coKtory(3, trojki([100, 120, 140, 150, 160, 180, 200, 210, 240, 250, 280, 300], [200, 240, 260, 300, 330, 360, 400, 420, 450, 480, 540, 600, 660, 720, 750, 800, 900], [12, 15, 18, 20, 24, 25, 30]))
  .filter(([p, o, v]) => o > p && ladna((p + o) / v) && (p + o) / v >= 15 && !(p === 150 && o === 350));
const pociag = zPrzestrzeni({ id: 'pociag-tunel', dzial: D, skill: 'Droga, prędkość i czas: pociąg w tunelu', rodzina: 'pociag-przez-tunel', trudnosc: 3, dla: ['cke-2020-czerwiec#5'] }, {
  czas: typB({
    grupa: 'pov', dane: przejazdy,
    zadanie: ([p, o, v], los) => {
      const [nazwa, , wjazd, wyjazd, przez] = OBIEKTY[calk(los, 0, 1)], t = (p + o) / v, s = jedn('s');
      return {
        intro: [`Pociąg o długości $${p}$ m przejechał ${przez} o długości $${o}$ m ze stałą prędkością ${ms(v)}.`],
        stem: `Czas od chwili, gdy ${wjazd} początek pociągu, do chwili, gdy ${wyjazd} koniec pociągu, jest równy`,
        dobra: op(t, s(t)),
        zle: [
          ...zla(o / v, s, `W tym czasie początek pociągu dojedzie do końca ${nazwa === 'tunel' ? 'tunelu' : 'mostu'}, ale reszta pociągu jeszcze nie.`, 2),
          ...zla((o - p) / v, s, 'Długość pociągu odjęto, a trzeba ją dodać: do przejechania jest więcej, a nie mniej.', 2),
          ...zla(p / v, s, 'W tym czasie pociąg przejedzie tylko drogę równą swojej długości.', 2),
          ...zla((o + 2 * p) / v, s, 'Długość pociągu policzono dwa razy.', 2),
        ],
        podpowiedz: `Jaką drogę musi przejechać początek pociągu, zanim koniec pociągu ${nazwa === 'tunel' ? 'opuści tunel' : 'zjedzie z mostu'}?`,
        explanation: [`Początek pociągu przejeżdża długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'} i jeszcze długość pociągu: $${o} + ${p} = ${o + p}$ m.`, `Czas: $${o + p} : ${v} = ${t}$ s.`],
      };
    },
  }),
  obiekt: typB({
    grupa: 'pov', dane: przejazdy,
    zadanie: ([p, o, v], los) => {
      const [nazwa, Nazwa, wjazd, wyjazd, przez] = OBIEKTY[calk(los, 0, 1)], t = (p + o) / v;
      return {
        intro: [`Pociąg o długości $${p}$ m przejeżdżał ${przez} ze stałą prędkością ${ms(v)}. Od chwili, gdy ${wjazd} początek pociągu, do chwili, gdy ${wyjazd} koniec pociągu, ${minelo(t)}.`],
        stem: `${Nazwa} ma długość`,
        dobra: op(o, m(o)),
        zle: [
          ...zla(o + p, m, `To cała droga początku pociągu. Zawiera ona też długość pociągu.`),
          ...zla(o + 2 * p, m, 'Długość pociągu dodano, a trzeba ją odjąć od przejechanej drogi.'),
          ...zla(o - p, m, 'Długość pociągu odjęto dwa razy.'),
          ...zla(p, m, 'To długość pociągu.'),
        ],
        podpowiedz: `Oblicz drogę przejechaną w tym czasie. Z czego się składa: tylko z długości ${nazwa === 'tunel' ? 'tunelu' : 'mostu'}?`,
        explanation: [`W tym czasie pociąg przejechał $${v} \\cdot ${t} = ${o + p}$ m.`, `To długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'} i pociągu razem, więc ${nazwa} ma $${o + p} - ${p} = ${o}$ m.`],
      };
    },
  }),
  pociag: typB({
    grupa: 'pov', dane: przejazdy,
    zadanie: ([p, o, v], los) => {
      const [nazwa, , wjazd, wyjazd, przez] = OBIEKTY[calk(los, 0, 1)], t = (p + o) / v;
      return {
        intro: [`Pociąg przejeżdżał ${przez} o długości $${o}$ m ze stałą prędkością ${ms(v)}. Od chwili, gdy ${wjazd} początek pociągu, do chwili, gdy ${wyjazd} koniec pociągu, ${minelo(t)}.`],
        stem: 'Pociąg ma długość',
        dobra: op(p, m(p)),
        zle: [
          ...zla(o + p, m, `To cała droga początku pociągu. Zawiera ona też długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'}.`),
          ...zla(2 * o + p, m, `Długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'} dodano, a trzeba ją odjąć od przejechanej drogi.`),
          ...zla(o, m, `To długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'}.`),
          ...zla(p / 2, m, 'Różnicę podzielono jeszcze przez $2$, a to niepotrzebne.'),
        ],
        podpowiedz: 'Oblicz drogę przejechaną w tym czasie. Jaka jej część przypada na sam pociąg?',
        explanation: [`W tym czasie pociąg przejechał $${v} \\cdot ${t} = ${o + p}$ m.`, `To długość ${nazwa === 'tunel' ? 'tunelu' : 'mostu'} i pociągu razem, więc pociąg ma $${o + p} - ${o} = ${p}$ m.`],
      };
    },
  }),
});

export const PREDKOSC: Szablon[] = [zDrogi, drogaCzas, pociag];
