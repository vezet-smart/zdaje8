import { describe, expect, it } from 'vitest';
import { doCsv, podsumuj, porownaj, zKopii, type OcenaCzlowieka, type Probka, type WynikAI } from '../src/lib/testAi';

const w = (points: number, o: Partial<WynikAI> = {}): WynikAI => ({
  at: '2026-12-22T10:00:00Z', ms: 1000, provider: 'm1', points, unreadable: false, transcription: '', criteria: [], feedback: '', ...o,
});
let n = 0;
const p = (czlowiek: OcenaCzlowieka | undefined, ...wyniki: WynikAI[]): Probka => ({
  id: `p${n++}`, created: '2026-12-22T10:00:00Z', sheetId: 'cke-2026-maj', taskNumber: 17, maxPoints: 3, czlowiek, wyniki,
});
const ile = (k: number, f: () => Probka) => Array.from({ length: k }, f);

describe('porownaj', () => {
  it('rozróżnia zgodne, zawyżone, zaniżone i nieodczytane', () => {
    expect(porownaj(2, w(2))).toBe('zgodne');
    expect(porownaj(1, w(2))).toBe('zawyzone');
    expect(porownaj(2, w(1))).toBe('zanizone');
    expect(porownaj(2, w(0, { unreadable: true }))).toBe('odrzucone');
    expect(porownaj('nieczytelne', w(0, { unreadable: true }))).toBe('zgodne');
    expect(porownaj('nieczytelne', w(1))).toBe('zawyzone');
  });
});

describe('podsumuj', () => {
  it('do zgodności bierze pierwszą ocenę, kolejne do powtarzalności', () => {
    const [s] = podsumuj([p(2, w(1), w(2)), p(3, w(3), w(3))]);
    expect(s).toMatchObject({ probki: 2, zgodne: 1, zanizone: 1, powtorzone: 2, powtarzalne: 1 });
  });
  it('rozdziela modele i pomija próbki bez oceny człowieka', () => {
    const s = podsumuj([p(2, w(2), w(1, { provider: 'm2' })), p(undefined, w(3))]);
    expect(s.map((x) => [x.provider, x.probki, x.zgodne])).toEqual([['m1', 1, 1], ['m2', 1, 0]]);
  });
  it('próg: 50 próbek, 85% zgodnych, najwyżej 5% zawyżonych', () => {
    const ok = () => p(2, w(2)), mniej = () => p(2, w(1)), wiecej = () => p(2, w(3));
    expect(podsumuj([...ile(43, ok), ...ile(5, mniej), ...ile(2, wiecej)])[0].spelnia).toBe(true);
    expect(podsumuj([...ile(42, ok), ...ile(8, mniej)])[0].spelnia).toBe(false);
    expect(podsumuj([...ile(47, ok), ...ile(3, wiecej)])[0].spelnia).toBe(false);
    expect(podsumuj(ile(49, ok))[0].spelnia).toBe(false);
  });
});

describe('eksport', () => {
  it('CSV: cudzysłowy, nowe linie i formuły są bezpieczne', () => {
    const csv = doCsv([p(2, w(2, { transcription: '=1+1', feedback: 'krok "a"\nkrok b' }))]);
    expect(csv).toContain(`"'=1+1"`);
    expect(csv).toContain('"krok ""a""\nkrok b"');
  });
  it('kopia zapasowa wraca bez zmian, zły plik jest odrzucony', () => {
    const x = [p(2, w(2))];
    expect(zKopii(JSON.stringify(x))).toEqual(x);
    expect(() => zKopii('[{"id":1}]')).toThrow();
    expect(() => zKopii('nie json')).toThrow();
  });
});
