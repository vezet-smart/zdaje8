// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { odlozPostep, przywrocPostep } from '../src/lib/lokalnyPostep';

const K = 'zdaje8:progress:cke-2026-maj';
const p = (updatedAt: string, odp = 'A') => JSON.stringify({ sheetId: 'cke-2026-maj', answers: { 1: odp }, secondsLeft: 100, startedAt: '2026-12-22T10:00:00Z', updatedAt });
const STARY = p('2026-12-22T10:01:00Z', 'A');
const NOWY = p('2026-12-22T10:05:00Z', 'B');

/** Odświeżenie strony: odłóż, wyczyść, ściągnij z chmury, przywróć. */
function odswiez(uid: string, zdalne: string | undefined) {
  const o = odlozPostep(uid);
  localStorage.removeItem(K);
  if (zdalne !== undefined) localStorage.setItem(K, zdalne);
  return przywrocPostep(uid, o);
}

describe('rozpoczęty arkusz po odświeżeniu', () => {
  beforeEach(() => { localStorage.clear(); localStorage.setItem('zdaje8-uczen', 'ola'); localStorage.setItem(K, NOWY); });
  it('nowsza wersja z przeglądarki wygrywa i idzie do chmury', () => {
    expect(odswiez('ola', STARY)).toEqual([K]);
    expect(localStorage.getItem(K)).toBe(NOWY);
  });
  it('brak w chmurze: zostaje wersja z przeglądarki', () => {
    expect(odswiez('ola', undefined)).toEqual([K]);
    expect(localStorage.getItem(K)).toBe(NOWY);
  });
  it('nowsza wersja z chmury (inne urządzenie) wygrywa', () => {
    localStorage.setItem(K, STARY);
    expect(odswiez('ola', NOWY)).toEqual([]);
    expect(localStorage.getItem(K)).toBe(NOWY);
  });
  it('arkusz zakończony na innym urządzeniu nie wraca', () => {
    expect(odswiez('ola', 'null')).toEqual([]);
    expect(localStorage.getItem(K)).toBe('null');
  });
  it('postęp jednego dziecka nie trafia do drugiego', () => {
    expect(odswiez('tomek', undefined)).toEqual([]);
    expect(localStorage.getItem(K)).toBeNull();
  });
});
