// „Na czym opieramy naukę”: 8 filarów w 3 grupach. Adresy publikacji sprawdzone 23.12.2026.
// Badania dotyczą metod, a nie Zdaje8, i strona mówi to wprost. Nowy filar: najpierw sprawdzić, co badanie naprawdę pokazało.
// Bergman i Chan (2021): powiadomienia dla rodziców zmniejszyły liczbę niezaliczonych przedmiotów, ale nie zmieniły wyników testów stanowych.

/** Opis publikacji i jej adres. */
type Zrodlo = [opis: string, adres: string];
export interface Filar { nazwa: string; opis: string; zrodla: Zrodlo[] }

const doi = (d: string) => `https://doi.org/${d}`;

export const FILARY: { grupa: string; filary: Filar[] }[] = [
  {
    grupa: 'Metody nauki',
    filary: [
      { nazwa: 'Powtórki w odstępach', opis: 'Zadanie z błędem wraca po 3 dniach, potem po tygodniu i po 3 tygodniach. Wiedza zostaje dłużej niż po nauce na raz.',
        zrodla: [['Carpenter, Pan i Butler, 2022', doi('10.1038/s44159-022-00089-1')], ['Murray i in., 2025 (matematyka)', doi('10.1007/s10648-025-10035-1')]] },
      { nazwa: 'Działy na zmianę', opis: 'Zadania z różnych działów są przemieszane, jak na egzaminie. Dziecko uczy się rozpoznawać, jaką metodą rozwiązać zadanie.',
        zrodla: [['Rohrer i in., 2020 (54 klasy 7.)', doi('10.1037/edu0000367')], ['Brunmair i Richter, 2019', doi('10.1037/bul0000209')]] },
      { nazwa: 'Błąd z wyjaśnieniem', opis: 'Przy złej odpowiedzi aplikacja pokazuje, skąd ten błąd się bierze, a nie tylko „źle”.',
        zrodla: [['Metcalfe, 2017', doi('10.1146/annurev-psych-010416-044022')], ['Wisniewski, Zierer i Hattie, 2020', doi('10.3389/fpsyg.2019.03087')]] },
      { nazwa: 'Rozwiązywanie zamiast czytania', opis: 'Dziecko rozwiązuje zadania, zamiast czytać notatki. To jedna z dwóch metod najwyżej ocenionych w przeglądzie 10 technik nauki.',
        zrodla: [['Dunlosky i in., 2013', doi('10.1177/1529100612453266')], ['Yang i in., 2021 (222 badania w klasach)', doi('10.1037/bul0000309')]] },
      { nazwa: 'Trudność na miarę', opis: 'Zestaw celuje w około 80% dobrych odpowiedzi: dość trudno, żeby się uczyć, dość łatwo, żeby się nie zniechęcić.',
        zrodla: [['Rosenshine, 2012', 'https://www.aft.org/sites/default/files/Rosenshine.pdf']] },
      { nazwa: 'Najpierw przykład', opis: 'Przed powtórką zadania z błędem dziecko widzi podobne zadanie rozwiązane krok po kroku.',
        zrodla: [['Barbieri i in., 2023 (55 badań z matematyki)', doi('10.1007/s10648-023-09745-1')]] },
    ],
  },
  {
    grupa: 'Motywacja',
    filary: [
      { nazwa: 'Motywacja przez rozwój', opis: 'Rozwiązywanie zadań rozwija robota Z8. Elementy gry wspierają motywację i zaangażowanie, a nagrody są związane z nauką, nie czasem przed ekranem.',
        zrodla: [['Sailer i Homner, 2020', doi('10.1007/s10648-019-09498-w')], ['Li, Hew i Du, 2024', doi('10.1007/s11423-023-10337-7')]] },
    ],
  },
  {
    grupa: 'Monitorowanie postępów i wsparcie rodzica',
    filary: [
      { nazwa: 'Postępy widoczne dla ucznia i rodzica', opis: 'Uczeń widzi własny rozwój, a rodzic otrzymuje informacje pomagające wspierać go w realizacji planu. Regularne monitorowanie postępów sprzyja osiąganiu celów. W tym wieku bardziej niż pomoc w zadaniach pomaga rozmowa o celu, np. o wymarzonym liceum.',
        zrodla: [['Harkin i in., 2016', doi('10.1037/bul0000025')], ['Bergman i Chan, 2021', 'https://ideas.repec.org/a/uwp/jhriss/v56y2021i1p125-158.html'], ['Hill i Tyson, 2009', doi('10.1037/a0015362')]] },
    ],
  },
];

export const ILE_FILAROW = FILARY.reduce((n, g) => n + g.filary.length, 0);
