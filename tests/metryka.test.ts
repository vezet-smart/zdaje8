// Metryka zadań i katalog rodzin (Learning Engine 2.0, etap 2).
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { METRYKA, poziomZWykonania, SPRAWOZDANIA_CKE, WERSJA_METRYKI } from '../src/data/metryka';
import { RODZINY, type RodzinaId } from '../src/data/rodziny';
import { SHEETS, TRENINGOWE } from '../src/data/sheets';
import { TEMATY, tematZadania } from '../src/data/tematy';
import type { Task } from '../src/data/types';
import { SZABLONY } from '../src/lib/blizniaki';
import { allTasks } from '../src/lib/daily';

const umiejetnosci = Object.values(TEMATY).flat().map((t) => t.id);
const rodziny = Object.entries(RODZINY);

/**
 * Zadania, w których dominuje inna umiejętność niż temat, pod którym uczeń widzi je w aplikacji.
 * Lista jest jawna, żeby nowa rozbieżność nie weszła przypadkiem.
 */
const INNA_NIZ_TEMAT: Record<string, string> = {
  'cke-2026-grudzien#12': 'proporcje', 'cke-2026-czerwiec#2': 'proporcje', 'cke-2026-czerwiec#4': 'potegi-dzialania',
  'cke-2026-styczen#8': 'ujemne-os', 'cke-2026-styczen#11': 'proporcje', 'cke-2026-styczen#12': 'zapis', 'cke-2026-styczen#19': 'pola-obwody',
  'cke-2024-maj#18': 'procent', 'cke-2023-maj#2': 'podzielnosc', 'cke-2023-maj#13': 'zapis',
  'cke-2022-czerwiec#17': 'rownania-tresc', 'cke-2022-maj#18': 'pitagoras', 'cke-2021-czerwiec#1': 'procent',
  'cke-2020-lipiec#15': 'rownania', 'cke-2020-marzec#13': 'zapis', 'cke-2020-marzec#17': 'tekstowe',
  'cke-2019-kwiecien#6': 'procent', 'cke-2019-kwiecien#19': 'ulamki',
  // Wersja 2: w tych zadaniach temat był przepisany z aplikacji, choć rozwiązuje się je inną metodą.
  'cke-2026-maj#1': 'diagramy', 'cke-2025-maj#2': 'ulamki', 'cke-2024-maj#2': 'ulamki', 'cke-2021-maj#6': 'zapis', 'cke-2021-marzec#16': 'zapis',
  'cke-2020-lipiec#10': 'procent', 'cke-2020-czerwiec#17': 'tekstowe', 'cke-2018-grudzien#8': 'nawiasy', 'cke-2018-grudzien#17': 'tekstowe',
  // Wersja 3, po ślepej walidacji.
  'cke-2023-czerwiec#18': 'wlasnosci',
  // Wersja 6: obie prędkości są podane, a rozstrzyga zamiana jednostek. Temat w aplikacji zostaje, żeby nie zmieniać doboru.
  'cke-2018-grudzien#6': 'czas-jednostki',
};

describe('katalog rodzin', () => {
  it('umiejętności jest 30, a ich identyfikatory nie powtarzają się między działami', () => {
    expect(umiejetnosci).toHaveLength(30);
    expect(new Set(umiejetnosci).size).toBe(30);
  });
  it('każda rodzina ma umiejętność z tematów, własną nazwę i opis metody', () => {
    for (const [id, r] of rodziny) {
      expect(umiejetnosci, id).toContain(r.skillId);
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(r.metoda.length, id).toBeGreaterThan(25);
      expect(r.metoda, id).toMatch(/[.]$/);
    }
    expect(new Set(rodziny.map(([, r]) => r.nazwa)).size).toBe(rodziny.length);
    expect(new Set(rodziny.map(([, r]) => r.metoda)).size).toBe(rodziny.length);
  });
  it('każda umiejętność ma rodzinę, a każda rodzina zadanie albo szablon', () => {
    for (const u of umiejetnosci) expect(rodziny.some(([, r]) => r.skillId === u), u).toBe(true);
    const uzyte = new Set<string>([...Object.values(METRYKA).map((m) => m.familyId), ...SZABLONY.map((s) => s.rodzina)]);
    expect(rodziny.map(([id]) => id).filter((id) => !uzyte.has(id))).toEqual([]);
  });
});

describe('metryka zadań', () => {
  const klucze = allTasks().map((p) => p.key);
  it('ma ją dokładnie każde z 442 zadań: 361 do ćwiczeń i 81 z próbnych', () => {
    expect(klucze).toHaveLength(442);
    expect(TRENINGOWE.reduce((n, s) => n + s.tasks.length, 0)).toBe(361);
    expect(Object.keys(METRYKA).sort()).toEqual([...klucze].sort());
  });
  it('wszystkie pola są prawidłowe', () => {
    for (const [k, m] of Object.entries(METRYKA)) {
      expect(RODZINY[m.familyId], k).toBeDefined();
      expect(m.skillId, k).toBe(RODZINY[m.familyId].skillId);
      expect([1, 2, 3], k).toContain(m.trudnosc);
      expect(['CKE', 'szacunek'], k).toContain(m.zrodlo);
    }
  });
  it('zmiana przypisań wymaga nowej wersji metryki', () => {
    const skrot = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
    const zadania = Object.entries(METRYKA).sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, m]) => [k, m.skillId, m.familyId, m.trudnosc, !!m.niejednoznaczne]);
    // Od wersji 4 odcisk obejmuje też szablony, bo ich rodzina i poziom tak samo wpływają na dowody.
    const odcisk = skrot([zadania, SZABLONY.map((s) => [s.id, s.rodzina, s.trudnosc, !!s.cwiczebny])]);
    // Nie zgadza się? Podnieś WERSJA_METRYKI i dopisz nowy odcisk. Starych nie zmieniaj.
    const ODCISKI: Record<number, string> = { 2: 'bcebdbc09a346ad2', 3: 'abca83530b0c8a5b', 4: '3ab600bca4699e2e', 5: '780cc48bb72f26d6', 6: 'c46e32ce9866747c', 7: '7ad6715f76fc0b17' };
    // Wersja 6 zmieniła w zadaniach CKE dokładnie trzy przypisania. Po ich cofnięciu odcisk zadań jest taki jak w wersji 5, a poziomów nikt nie ruszał.
    const BYLO: Record<string, [string, string]> = {
      'cke-2018-grudzien#6': ['predkosc', 'zamiana-jednostek-predkosci'], 'cke-2017-grudzien#6': ['predkosc', 'zamiana-jednostek-predkosci'], 'cke-2020-czerwiec#5': ['predkosc', 'stala-predkosc-dwa-etapy'],
    };
    const wersja5 = zadania.map((z) => (BYLO[z[0] as string] ? [z[0], ...BYLO[z[0] as string], ...z.slice(3)] : z));
    // Wersja 5 zmieniła tylko jedno: dwa zadania z liczbą w odpowiedzi nie są dowodem układania równań.
    expect(skrot(wersja5.map((z) => (['cke-2022-czerwiec#2', 'cke-2020-marzec#6'].includes(z[0] as string) ? [...z.slice(0, 4), false] : z)))).toBe(ODCISKI[3]);
    expect(ODCISKI[WERSJA_METRYKI]).toBe(odcisk);
  });
  it('zadania niejednoznaczne są wypisane i mają powód', () => {
    expect(Object.entries(METRYKA).filter(([, m]) => m.niejednoznaczne !== undefined).map(([k]) => k)).toEqual(['cke-2026-grudzien#15', 'cke-2022-czerwiec#2', 'cke-2020-marzec#6', 'cke-2019-czerwiec#7']);
    for (const m of Object.values(METRYKA)) if (m.niejednoznaczne !== undefined) expect(m.niejednoznaczne.length).toBeGreaterThan(25);
  });
  it('źródło CKE tylko przy arkuszach ze sprawozdaniem, a szacunek bez procentu', () => {
    for (const [k, m] of Object.entries(METRYKA)) {
      const zeSprawozdania = k.split('#')[0] in SPRAWOZDANIA_CKE;
      expect(m.zrodlo, k).toBe(zeSprawozdania ? 'CKE' : 'szacunek');
      if (zeSprawozdania) expect(m.trudnosc, k).toBe(poziomZWykonania(m.wykonanie!));
      else expect(m.wykonanie, k).toBeUndefined();
    }
  });
  it('procenty CKE ważone punktami dają ogłoszony średni wynik w kraju', () => {
    for (const [id, s] of Object.entries(SPRAWOZDANIA_CKE)) {
      const a = SHEETS.find((x) => x.id === id)!;
      const srednia = a.tasks.reduce((n, t) => n + t.points * METRYKA[`${id}#${t.number}`].wykonanie!, 0) / a.maxPoints;
      expect(Math.abs(srednia - s.sredniWynik), id).toBeLessThanOrEqual(0.6);
    }
  });
  it('umiejętność różni się od tematu w aplikacji tylko w wypisanych zadaniach', () => {
    const inne = Object.fromEntries(allTasks().filter((p) => METRYKA[p.key].skillId !== tematZadania(p.task)!.id).map((p) => [p.key, METRYKA[p.key].skillId]));
    expect(inne).toEqual(INNA_NIZ_TEMAT);
  });
  it('w banku nie ma dwóch zadań o tej samej treści, więc klucz zadania jednoznacznie nazywa treść', () => {
    const tresc = (t: Task) => [...t.intro, t.instruction, t.kind === 'choice' ? `${t.stem}${t.options.map((o) => o.text).sort().join()}` : '',
      t.kind === 'truefalse' ? t.statements.map((s) => s.text).join() : '', t.kind === 'pair' ? t.pairs.map((s) => s.text).join() : ''].join('|').toLowerCase().replace(/\s+/g, ' ');
    const wszystkie = allTasks().map((p) => tresc(p.task));
    expect(new Set(wszystkie).size).toBe(442);
  });
});

describe('szablony', () => {
  it('mają rodzinę z umiejętności swojego tematu i trudność', () => {
    for (const s of SZABLONY) {
      expect(RODZINY[s.rodzina as RodzinaId].skillId, s.id).toBe(TEMATY[s.dzial].find((t) => t.skills.includes(s.skill))!.id);
      expect([1, 2, 3], s.id).toContain(s.trudnosc);
    }
  });
  it('zastępują w powtórkach tylko zadania z tej samej rodziny', () => {
    // Te dwa zadania tylko w jednej części mają od razu wspólną podstawę. Bliźniak ćwiczy tę część, a dobór powtórek ma zostać bez zmian.
    const czesciowe = ['cke-2025-czerwiec#4', 'cke-2024-maj#7'];
    const inne = SZABLONY.flatMap((s) => s.dla.filter((k) => METRYKA[k].familyId !== s.rodzina));
    expect(inne).toEqual(czesciowe);
    for (const s of SZABLONY) for (const k of s.dla) expect(METRYKA[k].skillId, `${s.id} → ${k}`).toBe(RODZINY[s.rodzina as RodzinaId].skillId);
  });
});
