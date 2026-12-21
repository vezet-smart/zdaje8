import { describe, expect, it } from 'vitest';
import { SHEETS } from '../src/data/sheets';
import type { Dzial } from '../src/data/types';
import { allTasks } from '../src/lib/daily';
import { buildRaport, najnizszyWynik, OKNO_MS, PROG_ODPOWIEDZI, type WierszDzialu } from '../src/lib/raportDzialow';
import { etykietaStatusu } from '../src/lib/mapa';
import type { Attempt, Zdarzenie } from '../src/lib/store';

const NOW = new Date('2027-01-20T12:00:00Z');
const ago = (days: number) => new Date(NOW.getTime() - days * 86400000).toISOString();

// Zadanie z działu głównego „liczby” (albo dowolnego, który ma zadania w bazie).
const pool = allTasks(SHEETS);
const keyFor = (d: Dzial) => pool.find((p) => p.task.dzialy[0] === d)!.key;
const row = (rows: ReturnType<typeof buildRaport>, d: Dzial) => rows.find((r) => r.dzial === d)!;

const odp = (key: string, daysAgo: number, score: number): Zdarzenie => ({ k: 'odp', at: ago(daysAgo), key, score });

describe('raport per dział', () => {
  it('pokazuje wszystkie działy, nawet bez danych', () => {
    const rows = buildRaport([], [], NOW);
    expect(rows).toHaveLength(7);
    expect(row(rows, 'liczby' as Dzial).tydzien.odp).toBe(0);
  });

  it('procent dopiero od 5 odpowiedzi w oknie', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const few = [1, 2, 3, 4].map((i) => odp(k, i, 1));
    expect(row(buildRaport(few, [], NOW), d).tydzien).toEqual({ odp: 4 });
    const five = [...few, odp(k, 5, 0)];
    expect(row(buildRaport(five, [], NOW), d).tydzien).toEqual({ odp: 5, pct: 80 });
    expect(PROG_ODPOWIEDZI).toBe(5);
  });

  it('okno to 7 dni: zdarzenia starsze trafiają do poprzedniego tygodnia', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const evs = [1, 2, 3, 4, 5].map((i) => odp(k, i, 1)); // ostatni tydzień
    const old = [8, 9, 10, 11, 12].map((i) => odp(k, i, 0)); // tydzień wcześniej
    const r = row(buildRaport([...evs, ...old], [], NOW), d);
    expect(r.tydzien).toEqual({ odp: 5, pct: 100 });
    expect(r.poprzedni).toEqual({ odp: 5, pct: 0 });
    expect(r.zmiana).toBe('up');
  });

  it('zmiana: w dół, bez zmian, brak przy za małej próbie', () => {
    const d = 'liczby' as Dzial;
    const k = keyFor(d);
    const down = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 0)), ...[8, 9, 10, 11, 12].map((i) => odp(k, i, 1))];
    expect(row(buildRaport(down, [], NOW), d).zmiana).toBe('down');
    const same = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 1)), ...[8, 9, 10, 11, 12].map((i) => odp(k, i, 1))];
    expect(row(buildRaport(same, [], NOW), d).zmiana).toBe('flat');
    const thin = [...[1, 2, 3, 4, 5].map((i) => odp(k, i, 1)), odp(k, 9, 1)];
    expect(row(buildRaport(thin, [], NOW), d).zmiana).toBeUndefined();
  });

  it('odpowiedź liczy się do działu głównego zadania, a klucz nieznany jest pomijany', () => {
    const evs = [odp('nie-ma#1', 1, 1), odp('nie-ma#2', 2, 1)];
    const rows = buildRaport(evs, [], NOW);
    expect(rows.every((r) => r.tydzien.odp === 0)).toBe(true);
  });

  it('punkty z arkuszy z ostatniego tygodnia sumują się per dział', () => {
    const att = {
      id: 'a1',
      sheetId: SHEETS[0].id,
      sheetName: '',
      finishedAt: ago(2),
      total: 0,
      max: 0,
      perDzial: { 'liczby': [3, 4] },
      perTask: {},
      perType: { zamkniete: [0, 0], otwarteKrotkie: [0, 0], otwarteDlugie: [0, 0] },
      timeSpentSec: 0,
      onPaper: false,
    } as unknown as Attempt;
    const old = { ...att, id: 'a2', finishedAt: ago(20) };
    const rows = buildRaport([], [att, old], NOW);
    expect(row(rows, 'liczby' as Dzial).arkusze).toEqual({ got: 3, max: 4 });
    expect(rows.filter((r) => r.arkusze).length).toBe(1);
  });

  it('okno ma 7 dni', () => {
    expect(OKNO_MS).toBe(7 * 86400000);
  });
});

describe('stan działu dla rodzica (B-17, B-20)', () => {
  it('etykiety stanu bez prognozy, z progiem 4 odpowiedzi', () => {
    expect(etykietaStatusu('niesprawdzony', 0)).toBe('Jeszcze nie sprawdzony');
    expect(etykietaStatusu('w-toku', 3)).toBe('Za mało danych');
    expect(etykietaStatusu('w-toku', 6)).toBe('W toku');
    expect(etykietaStatusu('opanowany', 5)).toBe('Opanowany');
    expect(etykietaStatusu('do-cwiczenia', 4)).toBe('Do ćwiczenia');
    expect(etykietaStatusu('w-toku', 3)).toBe('Za mało danych');
  });

  const wiersz = (label: string, odp: number, pct?: number): WierszDzialu => ({
    dzial: 'liczby', label, tydzien: pct === undefined ? { odp } : { odp, pct }, poprzedni: { odp: 0 },
  });

  it('najniższy wynik bierze tylko działy z procentem i pisze o nich rzeczowo', () => {
    const txt = najnizszyWynik([wiersz('Liczby', 8, 75), wiersz('Figury', 6, 50), wiersz('Bryły', 2)]);
    expect(txt).toBe('Najniższy wynik w tym tygodniu: Figury, 50% dobrze (6 odpowiedzi).');
  });

  it('bez działów z progiem nie wskazuje działu', () => {
    expect(najnizszyWynik([wiersz('Bryły', 2)])).toBe('Za mało odpowiedzi w tym tygodniu, żeby wskazać dział do poprawy.');
  });

  it('teksty nie zawierają zakazanych fraz (zda, dobrej drodze, opóźnienie)', () => {
    const teksty = [
      etykietaStatusu('opanowany', 9), etykietaStatusu('w-toku', 6), etykietaStatusu('w-toku', 1),
      najnizszyWynik([wiersz('Liczby', 8, 75)]), najnizszyWynik([]),
    ];
    for (const t of teksty) {
      expect(t.toLowerCase()).not.toMatch(/\bzda\b|dobrej drodze|opóźnieni/);
    }
  });
});
