// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { przykladZAdresu, ustawPrzyklad } from '../src/lib/demoData';
import { store } from '../src/lib/store';
import { ustawKontekst } from '../src/lib/sync';

const zrzut = () => JSON.stringify(Object.entries({ ...localStorage }).sort());

describe('przykładowy panel rodzica (B-27)', () => {
  beforeEach(() => {
    ustawPrzyklad(null);
    ustawKontekst(null);
    localStorage.clear();
  });

  it('czyta ucznia z adresu', () => {
    expect(przykladZAdresu('/przyklad', '?u=tomek')).toBe('tomek');
    expect(przykladZAdresu('/przyklad/', '')).toBe('ola');
    expect(przykladZAdresu('/przyklad', '?u=ktos')).toBe('ola');
    expect(przykladZAdresu('/przyklad/arkusze', '?u=tomek')).toBe('tomek');
    expect(przykladZAdresu('/przyklady', '?u=ola')).toBeNull();
    expect(przykladZAdresu('/uczen', '?u=ola')).toBeNull();
  });

  it('pokazuje dane przykładowe, a niczego nie zapisuje w przeglądarce', () => {
    store.setProfile({ ...store.getProfile(), childName: 'Wiktor' });
    store.addMinutes(12);
    const przed = zrzut();

    ustawPrzyklad('ola');
    expect(store.getProfile().childName).toBe('Ola');
    expect(store.getAttempts().map((a) => a.total)).toEqual([28, 25, 21]);
    ustawPrzyklad('tomek');
    expect(store.getProfile().childName).toBe('Tomek');
    expect(store.getAttempts().map((a) => a.total)).toEqual([12, 9, 6]);
    store.clearProgress('cke-2026-maj');
    expect(zrzut()).toBe(przed);

    ustawPrzyklad(null);
    expect(store.getProfile().childName).toBe('Wiktor');
    expect(store.getAttempts()).toHaveLength(0);
  });

  it('działa także dla zalogowanego rodzica', () => {
    ustawKontekst({ rodzinaId: 'r', dzieckoUid: 'd', mozeZapisywac: false });
    ustawPrzyklad('ola');
    expect(store.getAttempts()).toHaveLength(3);
  });
});
