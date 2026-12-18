// Egzamin ósmoklasisty z matematyki, 14 maja 2025 (CKE).
// Treść przepisana z arkusza CKE, rysunki narysowane na nowo. Wyjaśnienia napisane od zera.
import type { Sheet } from '../types.js';
import { barChartH, polygon } from '../figures.js';

const sheet: Sheet = {
  id: 'cke-2025-maj',
  name: 'Egzamin ósmoklasisty, maj 2025',
  date: '2025-05-14',
  source: 'Arkusz CKE',
  durationMin: 125,
  maxPoints: 30,
  tasks: [
    {
      id: 'cke-2025-maj-01', skill: 'Procent z danych na diagramie',
      number: 1,
      points: 1,
      kind: 'pair',
      dzialy: ['procenty-proporcje', 'dane-prawdopodobienstwo'],
      intro: [
        'Deskorolka kosztuje $180$ zł. Na diagramie przedstawiono kwoty, które Aldona odłożyła w styczniu, w lutym, w marcu i w kwietniu na zakup deskorolki.',
      ],
      figure: {
        src: barChartH(
          [
            { label: 'kwiecień', value: 30 },
            { label: 'marzec', value: 60 },
            { label: 'luty', value: 40 },
            { label: 'styczeń', value: 50 },
          ],
          60,
          10,
          'kwota, zł',
        ),
        alt: 'Diagram słupkowy: styczeń 50 zł, luty 40 zł, marzec 60 zł, kwiecień 30 zł.',
      },
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        {
          text: 'W styczniu i lutym łącznie Aldona odłożyła ___ kwoty potrzebnej na zakup deskorolki.',
          options: [{ label: 'A', text: '$45\\%$' }, { label: 'B', text: '$50\\%$' }],
          answer: 'B',
        },
        {
          text: 'W marcu Aldona odłożyła kwotę o ___ większą od kwoty odłożonej w styczniu.',
          options: [{ label: 'C', text: '$10\\%$' }, { label: 'D', text: '$20\\%$' }],
          answer: 'D',
        },
      ],
      explanation: [
        'Odczytujemy z diagramu: styczeń $50$ zł, luty $40$ zł, marzec $60$ zł.',
        'Styczeń i luty razem: $50 + 40 = 90$ zł. To połowa z $180$ zł, czyli $50\\%$.',
        'Marzec względem stycznia: $60 - 50 = 10$ zł więcej. Porównujemy z kwotą ze stycznia: $\\frac{10}{50} = 20\\%$.',
        'Uwaga na pułapkę: „o 10 zł więcej” to nie „o 10% więcej”. Procent liczymy względem kwoty, z którą porównujemy.',
      ],
    },
    {
      id: 'cke-2025-maj-02', skill: 'Działania na ułamkach i liczbach ujemnych',
      number: 2,
      points: 1,
      kind: 'choice',
      dzialy: ['liczby'],
      intro: ['Dane jest wyrażenie $$\\left(2{,}4 - 5\\tfrac{1}{3}\\right) : (-2)$$'],
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wartość tego wyrażenia jest równa',
      options: [
        { label: 'A', text: '$\\left(-1\\tfrac{8}{15}\\right)$' },
        { label: 'B', text: '$\\left(-1\\tfrac{7}{15}\\right)$' },
        { label: 'C', text: '$1\\tfrac{7}{15}$' },
        { label: 'D', text: '$1\\tfrac{8}{15}$' },
      ],
      answer: 'C',
      explanation: [
        'Zamieniamy na ułamki: $2{,}4 = \\frac{12}{5}$, $5\\frac{1}{3} = \\frac{16}{3}$.',
        'Odejmowanie: $\\frac{12}{5} - \\frac{16}{3} = \\frac{36}{15} - \\frac{80}{15} = -\\frac{44}{15}$.',
        'Dzielenie przez $(-2)$: $-\\frac{44}{15} : (-2) = \\frac{22}{15} = 1\\frac{7}{15}$. Minus przez minus daje plus.',
      ],
    },
    {
      id: 'cke-2025-maj-03', skill: 'Reszta z dzielenia',
      number: 3,
      points: 1,
      kind: 'choice',
      dzialy: ['liczby'],
      intro: ['Dane są liczby: $91$, $92$, $95$, $97$.'],
      instruction: 'Która z podanych liczb przy dzieleniu przez $7$ daje resztę $1$? Wybierz właściwą odpowiedź spośród podanych.',
      options: [
        { label: 'A', text: '$91$' },
        { label: 'B', text: '$92$' },
        { label: 'C', text: '$95$' },
        { label: 'D', text: '$97$' },
      ],
      answer: 'B',
      explanation: [
        '$91 = 7 \\cdot 13$, więc $91$ dzieli się przez $7$ bez reszty.',
        'Następna liczba, $92 = 91 + 1$, daje resztę $1$.',
        'Sprawdzenie pozostałych: $95 = 91 + 4$ (reszta $4$), $97 = 91 + 6$ (reszta $6$).',
      ],
    },
    {
      id: 'cke-2025-maj-04', skill: 'Średnia arytmetyczna i suma',
      number: 4,
      points: 1,
      kind: 'pair',
      dzialy: ['dane-prawdopodobienstwo'],
      intro: [
        'Średnia arytmetyczna czterech liczb $a$, $b$, $c$, $d$ jest równa $9$, a średnia arytmetyczna dwóch liczb $e$ i $f$ jest równa $6$.',
      ],
      instruction: 'Uzupełnij zdania. Wybierz odpowiedź spośród oznaczonych literami A i B oraz odpowiedź spośród oznaczonych literami C i D.',
      pairs: [
        {
          text: 'Suma liczb $a$, $b$, $c$, $d$ jest o ___ większa od sumy liczb $e$ i $f$.',
          options: [{ label: 'A', text: '$3$' }, { label: 'B', text: '$24$' }],
          answer: 'B',
        },
        {
          text: 'Średnia arytmetyczna liczb $a$, $b$, $c$, $d$, $e$, $f$ jest równa ___.',
          options: [{ label: 'C', text: '$8$' }, { label: 'D', text: '$7{,}5$' }],
          answer: 'C',
        },
      ],
      explanation: [
        'Suma czterech liczb: $4 \\cdot 9 = 36$. Suma dwóch liczb: $2 \\cdot 6 = 12$.',
        'Różnica sum: $36 - 12 = 24$.',
        'Średnia wszystkich sześciu: $\\frac{36 + 12}{6} = \\frac{48}{6} = 8$.',
        'Pułapka: średnia średnich $\\frac{9 + 6}{2} = 7{,}5$ jest błędna, bo grupy mają różną liczbę elementów.',
      ],
    },
    {
      id: 'cke-2025-maj-05', skill: 'Przekształcanie wzoru',
      number: 5,
      points: 1,
      kind: 'choice',
      dzialy: ['wyrazenia-rownania', 'figury-plaskie'],
      intro: ['Obwód pięciokąta przedstawionego na rysunku wyraża się wzorem $L = 2a + 2b + c$.'],
      figure: {
        src: polygon(
          [
            [30, 160],
            [190, 168],
            [210, 70],
            [70, 14],
            [120, 98],
          ],
          [
            [0, 'a', 0, 26],
            [1, 'c', 18, 6],
            [2, 'a', 6, -10],
            [3, 'b', -22, 2],
            [4, 'b', -20, 0],
          ],
          '0 0 240 200',
        ),
        alt: 'Pięciokąt wklęsły: dwa boki długości a, dwa boki długości b i jeden bok długości c.',
        width: 280,
      },
      instruction: 'Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.',
      stem: 'Wielkość $a$ wyznaczoną poprawnie z podanego wzoru opisuje równanie',
      options: [
        { label: 'A', text: '$a = \\dfrac{L - 2b - c}{2}$' },
        { label: 'B', text: '$a = \\dfrac{L - 2b + c}{2}$' },
        { label: 'C', text: '$a = L + 2b - c$' },
        { label: 'D', text: '$a = L - 2b - c$' },
      ],
      answer: 'A',
      explanation: [
        'Zaczynamy od $L = 2a + 2b + c$.',
        'Przenosimy $2b$ i $c$ na lewą stronę: $L - 2b - c = 2a$.',
        'Dzielimy obie strony przez $2$: $a = \\frac{L - 2b - c}{2}$.',
      ],
    },
  ],
};

export default sheet;
