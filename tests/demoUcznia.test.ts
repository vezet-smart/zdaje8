// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { zdalnie } = vi.hoisted(() => ({ zdalnie: vi.fn() }));
vi.mock('../src/lib/auth', () => ({ obserwujLogowanie: (f: (u: null) => void) => { f(null); return () => undefined; } }));
vi.mock('../src/lib/sync', async (oryginal) => ({ ...(await oryginal<object>()), zapiszZdalnie: zdalnie }));

import App from '../src/App';
import { gradeOpen } from '../src/lib/aiClient';
import { findTask } from '../src/lib/daily';
import { przykladNaStronie, ustawPrzyklad } from '../src/lib/demoData';
import { ZESTAW_DEMO } from '../src/lib/demoUcznia';
import { kup, saldo } from '../src/lib/krysztaly';
import { store } from '../src/lib/store';
import { mojZ8 } from '../src/lib/xp';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
window.scrollTo = () => undefined;
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
const START_XP = 270;
const zrzut = () => JSON.stringify(Object.entries({ ...localStorage }).filter(([k]) => k !== 'zdaje8-konto').sort());

afterEach(() => { ustawPrzyklad(null); vi.useRealTimers(); });

describe('dane demo ucznia (B-45)', () => {
  beforeEach(() => { ustawPrzyklad(null); localStorage.clear(); });

  it('adres /demo to osobny przykład', () => {
    expect(przykladNaStronie('/demo', '')).toBe('uczen');
    expect(przykladNaStronie('/demo/z8', '')).toBe('uczen');
    expect(przykladNaStronie('/przyklad', '?u=tomek')).toBe('tomek');
    expect(przykladNaStronie('/demonstracja', '')).toBeNull();
    expect(przykladNaStronie('/uczen', '')).toBeNull();
  });

  it('zestaw: 6 zadań zamkniętych z 6 działów, bez arkuszy próbnych i bez AI', () => {
    const zadania = ZESTAW_DEMO.map((k) => findTask(k)!.task);
    expect(zadania).toHaveLength(6);
    expect(zadania.every((t) => t.kind !== 'open')).toBe(true);
    expect(new Set(zadania.map((t) => t.dzialy[0])).size).toBe(6);
  });

  it('każdego dnia ten sam start, a po zestawie jeszcze bez ewolucji, nawet przy komplecie', () => {
    for (let i = 0; i < 16; i++) {
      vi.useFakeTimers({ now: new Date(2026, 11, 24 + i * 3 + (i % 7), 12) });
      for (const dobre of [0, 6]) {
        ustawPrzyklad(null);
        vi.setSystemTime(new Date(Date.now() + (dobre ? 86400000 : 0)));
        ustawPrzyklad('uczen');
        expect(mojZ8()).toMatchObject({ xp: START_XP, poziom: 0, nastepny: 400 });
        expect(store.getWyniki().map((a) => a.total)).toHaveLength(3);
        expect(saldo()).toBeGreaterThanOrEqual(60);
        expect(saldo()).toBeLessThan(120);
        const dzis = Object.values(store.getDailyAll()).at(-1)!;
        store.saveDaily({ ...dzis, done: Object.fromEntries(dzis.keys.map((k, n) => [k, n < dobre ? 1 : 0])) });
        const po = mojZ8();
        expect(po.xp).toBeGreaterThanOrEqual(START_XP + (dobre ? 72 : 24));
        expect([po.poziom, po.doWyboru]).toEqual([0, false]);
      }
    }
  });

  it('w demo ocena AI nie wychodzi do serwera', async () => {
    const siec = vi.spyOn(globalThis, 'fetch');
    ustawPrzyklad('uczen');
    await expect(gradeOpen({ sheetId: 'cke-2026-maj', taskNumber: 15, text: 'x' })).rejects.toMatchObject({ code: 'demo' });
    expect(siec).not.toHaveBeenCalled();
    siec.mockRestore();
  });
});

describe('demo ucznia na ekranie', () => {
  let box: HTMLElement; let root: Root; let idz: NavigateFunction; let adres = '';
  const Steruj = () => { idz = useNavigate(); adres = useLocation().pathname; return null; };
  const otworz = async (a: string) => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => { root.render(createElement(MemoryRouter, { initialEntries: [a] }, createElement(Steruj), createElement(App))); });
  };
  const klik = (napis: string) => act(() => {
    const el = [...box.querySelectorAll<HTMLElement>('a, button')].find((x) => x.textContent!.trim().startsWith(napis));
    if (!el) throw new Error(`Brak: ${napis}. Jest: ${box.textContent}`);
    el.click();
  });
  afterEach(() => { act(() => root.unmount()); box.remove(); });

  const linki = () => [...box.querySelectorAll('a')].map((a) => a.getAttribute('href')!);
  const tylkoDemo = () => expect(linki().filter((h) => h !== '/' && h !== '/logowanie?nowe=1' && !/^\/demo(\/|$)/.test(h))).toEqual([]);
  const odpowiedz = (klucz: string) => {
    const t = findTask(klucz)!.task;
    const klikRadio = (el: Element) => act(() => (el as HTMLElement).click());
    if (t.kind === 'choice') klikRadio(box.querySelectorAll('[role=radio]')[t.options.findIndex((o) => o.label === t.answer)]);
    else for (const g of [...box.querySelectorAll('[role=radiogroup]')]) klikRadio(g.querySelector('[role=radio]')!);
  };

  it('cały zestaw bez konta: wyjaśnienia, nagrody i zapowiedź ewolucji. Kryształy na jeden kolor, bez zapisu w przeglądarce i w chmurze', async () => {
    localStorage.clear();
    localStorage.setItem('zdaje8:tasklog', JSON.stringify({ 'cke-2026-maj#1': { box: 1, due: '2027-01-01', last: '2026-12-20', seen: 1, correct: 0 } }));
    const przed = zrzut();
    zdalnie.mockClear();
    await otworz('/demo');
    expect(box.textContent).toContain('To demo na przykładowych danych');
    expect(box.textContent).toContain(`${START_XP} z 400 XP`);
    tylkoDemo();
    klik('Zaczynam');
    expect(adres).toBe('/demo/zestaw');
    for (const [i, k] of ZESTAW_DEMO.entries()) {
      expect(box.textContent).toContain(`Zadanie ${i + 1} z 6`);
      expect(box.textContent).not.toContain('Rozpocznij własną ścieżkę');
      odpowiedz(k);
      klik('Sprawdź');
      expect(box.querySelector('.feedback.info')).not.toBeNull();
      klik(i === 5 ? 'Zakończ' : 'Dalej');
    }
    expect(box.textContent).toMatch(/\+\d+ XP · \+\d+ kryształ/);
    expect(box.querySelector('.btn-primary.cta-demo')!.textContent).toBe('Rozpocznij własną ścieżkę i rozwijaj swojego Z8');
    tylkoDemo();

    expect(box.textContent).toMatch(/Następny krok: pierwsza ewolucja Z8\. Brakuje do niej \d+ XP/);
    expect(box.textContent).not.toContain('Wybierz ścieżkę');

    const xp = mojZ8().xp;
    klik('Zobacz ścieżki i kolory Z8');
    expect(adres).toBe('/demo/z8');
    expect(box.textContent).toContain('Po zebraniu pierwszego progu XP');
    expect(box.querySelectorAll('.formy .zamknieta')).toHaveLength(15);
    expect(box.querySelectorAll('.sciezka button')).toHaveLength(0);
    expect([...box.querySelectorAll('#wyglad button')].map((b) => b.textContent)).toEqual(['Kup za 60', 'Kup za 60', 'Kup za 60']);
    act(() => { kup('blekit'); });
    expect(store.getZ8().kolor).toBe('blekit');
    tylkoDemo();

    klik('Postępy');
    expect(box.textContent).toContain('16 z 30 pkt');
    tylkoDemo();
    // Wyjście i powrót: postęp demo zostaje, prawdziwe dane są nietknięte.
    await act(async () => { idz('/arkusze'); });
    expect(mojZ8().xp).not.toBe(xp);
    await act(async () => { idz('/demo'); });
    expect(mojZ8().xp).toBe(xp);
    expect(box.textContent).toContain('Na dziś zrobione');
    await act(async () => { idz('/'); });
    // Strona arkuszy zapisuje tylko „aplikacja otwarta” (tak jak bez demo).
    localStorage.removeItem('zdaje8:events');
    expect(zrzut()).toBe(przed);
    expect(zdalnie.mock.calls.every(([k]) => k === 'zdaje8:events')).toBe(true);
  });
});
