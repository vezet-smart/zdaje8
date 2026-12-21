import { describe, expect, it } from 'vitest';
import { SHEETS } from '../src/data/sheets';
import { DZIALY, OBSZARY, TAGI, normalizeDzial, normalizePerDzial, type Dzial } from '../src/data/types';
import { buildMapa, statusOf } from '../src/lib/mapa';
import { keyOf, record, type TaskLog } from '../src/lib/daily';

const all = SHEETS.flatMap((s) => s.tasks.map((t) => ({ s, t })));

describe('działy i tagi zadań', () => {
  it('każde zadanie ma co najmniej jeden poprawny dział i poprawne tagi', () => {
    for (const { s, t } of all) {
      expect(t.dzialy.length, `${s.id} #${t.number}`).toBeGreaterThan(0);
      for (const d of t.dzialy) expect(DZIALY, `${s.id} #${t.number}: ${d}`).toHaveProperty(d);
      for (const g of t.tagi ?? []) expect(TAGI, `${s.id} #${t.number}: ${g}`).toHaveProperty(g);
    }
  });
  it('4 obszary obejmują dokładnie 7 działów, każdy raz', () => {
    const inAreas = OBSZARY.flatMap((o) => o.dzialy);
    expect(OBSZARY).toHaveLength(4);
    expect(inAreas.sort()).toEqual((Object.keys(DZIALY) as Dzial[]).sort());
  });
  it('każdy dział ma zadania w bazie', () => {
    for (const d of Object.keys(DZIALY)) expect(all.some(({ t }) => t.dzialy[0] === d), d).toBe(true);
  });
  it('stare nazwy działów przechodzą na nowe, a „zadania tekstowe” znikają', () => {
    expect(normalizeDzial('planimetria')).toBe('figury-plaskie');
    expect(normalizeDzial('uklad-wspolrzednych')).toBe('figury-plaskie');
    expect(normalizeDzial('procenty')).toBe('procenty-proporcje');
    expect(normalizeDzial('zadania-tekstowe')).toBeUndefined();
    expect(normalizePerDzial({ planimetria: [2, 4], 'uklad-wspolrzednych': [1, 1], 'zadania-tekstowe': [0, 3] })).toEqual({ 'figury-plaskie': [3, 5] });
  });
});

describe('status kafelka', () => {
  it('progi', () => {
    expect(statusOf(0, 0)).toBe('niesprawdzony');
    expect(statusOf(1, 0)).toBe('w-toku'); // za mało danych, żeby uznać dział za słaby
    expect(statusOf(3, 1)).toBe('w-toku'); // poniżej 4 odpowiedzi nie oceniamy
    expect(statusOf(4, 1)).toBe('do-cwiczenia');
    expect(statusOf(3, 3)).toBe('w-toku'); // za mało zadań na „opanowany”
    expect(statusOf(5, 5)).toBe('opanowany');
    expect(statusOf(5, 3)).toBe('w-toku');
  });

  it('liczy z ostatniej próby i wskazuje błędne zadanie do poprawy', () => {
    const bryly = all.filter(({ t }) => t.dzialy[0] === 'bryly');
    let log: TaskLog = {};
    const [a, b, c] = bryly;
    log = record(log, keyOf(a.s.id, a.t.number), 0, '2026-12-01');
    log = record(log, keyOf(b.s.id, b.t.number), 0, '2026-12-02');
    log = record(log, keyOf(c.s.id, c.t.number), 1, '2026-12-02');
    let m = buildMapa(log).bryly;
    expect([m.tried, m.ok, m.status]).toEqual([3, 1, 'w-toku']); // 3 odpowiedzi to za mało, żeby oceniać
    expect(m.next).toEqual({ sheetId: a.s.id, number: a.t.number }); // najdawniej zrobione błędne
    // poprawka: ostatnia próba dobra, zadanie liczy się już jako dobre
    log = record(log, keyOf(a.s.id, a.t.number), 1, '2026-12-05');
    m = buildMapa(log).bryly;
    expect([m.ok, m.status]).toEqual([2, 'w-toku']);
    expect(m.weakSkills).toEqual(b.t.skill ? [b.t.skill] : []);
  });

  it('pusty dziennik: wszystko niesprawdzone, z zadaniem na start', () => {
    for (const s of Object.values(buildMapa({}))) {
      expect(s.status).toBe('niesprawdzony');
      expect(s.next).toBeDefined();
    }
  });
});
