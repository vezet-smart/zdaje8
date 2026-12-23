// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import type { DailySet } from '../src/lib/daily';
import { clearDemo, loadDemo } from '../src/lib/demoData';
import { KOLORY, TLA, ileKrysztalow, krysztalyZDnia, kup, saldo, zaloz, zdobyteKrysztaly } from '../src/lib/krysztaly';
import { store } from '../src/lib/store';
import { dopiszXp, mojZ8, wybierzSciezke } from '../src/lib/xp';
import { scal } from '../src/lib/zaleglosci';

const dzien = (n: number) => `2027-01-${String(n).padStart(2, '0')}`; // 4.01.2027 to poniedziałek
const zestaw = (date: string, dobre: number): DailySet => {
  const keys = Array.from({ length: 6 }, (_, i) => `x#${i}`);
  return { date, keys, done: Object.fromEntries(keys.map((k, i) => [k, i < dobre ? 1 : 0])) };
};
const arkusze = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`a:x${i}`, 0]));
beforeEach(() => localStorage.clear());

describe('zdobywanie', () => {
  it('1 za dobrą odpowiedź, a 0/6 nic', () => {
    store.saveDaily(zestaw(dzien(4), 0));
    expect(krysztalyZDnia(dzien(4))).toBe(0);
    store.saveDaily(zestaw(dzien(5), 4));
    expect(krysztalyZDnia(dzien(5))).toBe(4);
    expect(saldo(dzien(5))).toBe(4);
  });
  it('piąty zestaw w tygodniu dodaje 10, szósty liczy się tylko, gdy jest lepszy', () => {
    for (let i = 4; i <= 8; i++) store.saveDaily(zestaw(dzien(i), 2));
    expect(krysztalyZDnia(dzien(8))).toBe(12);
    store.saveDaily(zestaw(dzien(9), 5));
    expect(krysztalyZDnia(dzien(9))).toBe(3);
    expect(saldo(dzien(9))).toBe(23);
  });
  it('arkusz 20, dział 30, tydzień 10, forma 50, ćwiczenia 0', () => {
    expect(zdobyteKrysztaly({ 'a:x': 90 }, 0)).toBe(20);
    expect(zdobyteKrysztaly({ 'm:bryly': 40 }, 0)).toBe(30);
    expect(zdobyteKrysztaly({ [`t:${dzien(4)}`]: 5, [`t:${dzien(11)}`]: 4 }, 0)).toBe(10);
    expect(zdobyteKrysztaly({}, 2)).toBe(100);
    expect(zdobyteKrysztaly({ [`c:${dzien(4)}`]: 10, [dzien(4)]: 72 }, 0)).toBe(0);
  });
  it('nowa forma po zestawie wlicza się do nagrody za ten zestaw', () => {
    store.setXp({ 'a:x': 360 });
    store.setZ8({ tygodnie: 20 });
    store.saveDaily(zestaw(dzien(4), 6));
    expect(dopiszXp(dzien(4)).poziom).toBe(1);
    expect(krysztalyZDnia(dzien(4))).toBe(56);
  });
  it('kryształy zostają, gdy stare zestawy znikną, i nie liczą się drugi raz', () => {
    store.saveDaily(zestaw(dzien(4), 5));
    dopiszXp(dzien(4));
    dopiszXp(dzien(4));
    localStorage.removeItem('zdaje8:daily');
    expect(saldo(dzien(4))).toBe(5);
  });
});

describe('zakupy', () => {
  it('kupuje, zakłada i nie pobiera dwa razy', () => {
    store.setXp(arkusze(5)); // 100
    expect(kup('blekit', dzien(4))).toBe(true);
    expect(kup('blekit', dzien(5))).toBe(true);
    expect(store.getZakupy()).toEqual({ blekit: dzien(4) });
    expect(saldo()).toBe(40);
    expect(mojZ8().kolor).toBe('blekit');
  });
  it('bez środków nic się nie zmienia', () => {
    store.setXp(arkusze(2));
    expect(kup('roz')).toBe(false);
    expect(store.getZakupy()).toEqual({});
    expect(mojZ8().kolor).toBeUndefined();
  });
  it('zakup nie zmienia XP ani formy, a wygląd przetrwa zmianę ścieżki', () => {
    store.setXp({ ...arkusze(10), 'a:duzo': 900 });
    const przed = mojZ8();
    kup('zielen');
    kup('noc');
    wybierzSciezke('lumi');
    expect(mojZ8()).toMatchObject({ xp: przed.xp, poziom: przed.poziom, sciezka: 'lumi', kolor: 'zielen', tlo: 'noc' });
    zaloz({ kolor: undefined });
    expect(mojZ8().kolor).toBeUndefined();
    expect(mojZ8().tlo).toBe('noc');
  });
  it('wszystko kosztuje 780, tyle co w cenniku', () => expect([...KOLORY, ...TLA].reduce((s, r) => s + r.cena, 0)).toBe(780));
});

describe('dwa urządzenia', () => {
  const js = JSON.stringify;
  it('oba zakupy zostają, saldo nie spada poniżej zera', () => {
    const w = scal({ 'zdaje8:zakupy': js({ blekit: dzien(5) }) }, { 'zdaje8:zakupy': js({ roz: dzien(6), blekit: dzien(4) }) });
    expect(JSON.parse(w['zdaje8:zakupy']!)).toEqual({ blekit: dzien(4), roz: dzien(6) });
    localStorage.setItem('zdaje8:zakupy', w['zdaje8:zakupy']!);
    store.setXp(arkusze(4));
    expect(saldo()).toBe(0);
    store.setXp(arkusze(7));
    expect(saldo()).toBe(20);
  });
  it('ścieżka z jednego urządzenia i kolor z drugiego zostają oba', () => {
    const w = scal(
      { 'zdaje8:z8': js({ tygodnie: 20, sciezka: 'neo', wybrano: '2027-01-06' }) },
      { 'zdaje8:z8': js({ tygodnie: 20, sciezka: 'lumi', wybrano: '2027-01-05', kolor: 'roz', tlo: 'noc', ubrano: '2027-01-05' }) },
    );
    expect(JSON.parse(w['zdaje8:z8']!)).toMatchObject({ sciezka: 'neo', kolor: 'roz', tlo: 'noc' });
  });
});

it('odmiana', () => expect([0, 1, 3, 5, 12, 22].map(ileKrysztalow)).toEqual(['0 kryształów', '1 kryształ', '3 kryształy', '5 kryształów', '12 kryształów', '22 kryształy']));
it('dane przykładowe nie zostawiają zakupów', () => {
  loadDemo('ola');
  store.setZakupy({ roz: dzien(4) });
  clearDemo();
  expect(store.getZakupy()).toEqual({});
});
