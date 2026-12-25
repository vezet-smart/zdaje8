// @vitest-environment jsdom
// Nowy układ (B-24): każda strona się otwiera, a Start ma najwyżej jeden czerwony przycisk.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ParentPanel, { PrzykladowyPanel } from '../src/pages/ParentPanel';
import Daily from '../src/pages/Daily';
import Zestaw from '../src/pages/Zestaw';
import Postepy from '../src/pages/Postepy';
import StudentHome from '../src/pages/StudentHome';
import MojZ8 from '../src/pages/MojZ8';
import { loadDemo, ustawPrzyklad } from '../src/lib/demoData';
import { findTask } from '../src/lib/daily';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { currentPlan, markDone, todaySet } from '../src/lib/practice';
import { Ewolucja, Forma, Z8 } from '../src/components/Z8';
import { mojZ8 } from '../src/lib/xp';
import { getSheet } from '../src/data/sheets';
import { store } from '../src/lib/store';
import { ustawWlasciciela } from '../src/lib/zaleglosci';

let root: Root;
let box: HTMLElement;

function otworz(path: string) {
  act(() => root.render(createElement(MemoryRouter, { initialEntries: [path], key: path },
    createElement(Link, { to: '/uczen', id: 'dalej' }, 'dalej'),
    createElement(Routes, null,
      createElement(Route, { path: '/uczen', element: createElement(StudentHome) }),
      createElement(Route, { path: '/dzis', element: createElement(Daily) }),
      createElement(Route, { path: '/zestaw', element: createElement(Zestaw) }),
      createElement(Route, { path: '/z8', element: createElement(MojZ8) }),
      createElement(Route, { path: '/postepy', element: createElement(Postepy) }),
      createElement(Route, { path: '/przyklad/:widok?', element: createElement(PrzykladowyPanel) }),
      createElement(Route, { path: '/rodzic/:widok?', element: createElement(ParentPanel) }),
    ))));
  return box.textContent ?? '';
}
const wyjdz = () => act(() => { box.querySelector('#dalej')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo; // jak w nowym Chrome
  // jsdom go nie ma, a wykres mierzy nim szerokość karty.
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
  localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

describe('panel rodzica', () => {
  it.each([
    ['dzialy', 'Mapa działów'], ['arkusze', 'Raport dla arkusza'], ['historia', 'aktywnie'], ['ustawienia', 'Dzienny cel'],
  ])('otwiera podstronę %s i pozwala z niej wyjść', (widok, tekst) => {
    loadDemo('tomek');
    expect(otworz(`/rodzic/${widok}`)).toContain(tekst);
    wyjdz();
    expect(box.textContent).toContain('Cześć');
  });
  it('panel i plan dziecka wskazują ten sam najsłabszy dział', () => {
    loadDemo('tomek');
    const slaby = najslabszyDzial(store.getWyniki(), store.getTaskLog())!;
    const plan = currentPlan();
    if (plan.faza === 'podstawy') expect(plan.focus).toBe(slaby.dzial); // w dalszych fazach nie ma działu tygodnia
    expect(otworz('/rodzic')).toContain(slaby.label.toLowerCase());
  });
  it('przykładowy panel ma podstrony, nie ma ustawień i da się z niego wyjść', () => {
    ustawPrzyklad('tomek');
    expect(otworz('/przyklad?u=tomek')).not.toContain('Ustawienia');
    expect([...box.querySelectorAll('.linki a')].map((a) => a.getAttribute('href'))).toContain('/przyklad/arkusze?u=tomek');
    expect(otworz('/przyklad/arkusze?u=tomek')).toContain('Raport dla arkusza');
    wyjdz();
    expect(box.textContent).toContain('Cześć');
    ustawPrzyklad(null);
  });
  it('bez danych podpowiada pierwszy krok', () => {
    expect(otworz('/rodzic')).toContain('Zacznijcie od jednego arkusza');
  });
});

describe('nauka bez arkusza (B-54)', () => {
  const zwykle = (t: string) => t.replace(/\u00a0/g, ' ');
  /** `ile` ukończonych zestawów w kolejnych dniach, co drugie zadanie źle. */
  const trenuj = (ile: number, zadan = 6) => {
    for (let i = 0; i < ile; i++) {
      const dzien = `2027-01-${String(4 + i).padStart(2, '0')}`;
      vi.setSystemTime(new Date(`${dzien}T16:00:00Z`));
      todaySet(dzien).keys.slice(0, zadan).forEach((k, j) => { vi.setSystemTime(Date.now() + 120_000); markDone(k, j % 2, dzien); });
    }
  };
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); });
  afterEach(() => { vi.useRealTimers(); });

  it('Postępy i panel podają te same liczby i nie każą zaczynać od początku', () => {
    trenuj(5);
    const uczen = zwykle(otworz('/postepy'));
    expect(uczen).toContain('Za Tobą 5 zestawów i 30 zadań');
    expect(uczen).not.toContain('Zacznij od');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(0);
    const rodzic = zwykle(otworz('/rodzic'));
    expect(rodzic).toContain('Od początku nauki: 5 zestawów i 30 zadań');
    expect(rodzic).not.toContain('Zacznijcie');
    expect(rodzic).not.toContain('Przykład:');
  });
  it('niedokończony zestaw: same zadania', () => {
    trenuj(1, 2);
    expect(zwykle(otworz('/postepy'))).toContain('Za Tobą 2 zadania');
    expect(zwykle(otworz('/rodzic'))).toContain('Od początku nauki: 2 zadania');
  });
  it('po arkuszu wraca wynik, a nie liczba zestawów', () => {
    loadDemo('ola');
    expect(otworz('/postepy')).not.toContain('Za Tobą');
    expect(otworz('/rodzic')).not.toContain('Od początku nauki');
  });
  it('panel rodzica niczego nie zapisuje', () => {
    trenuj(5);
    const przed = JSON.stringify({ ...localStorage });
    otworz('/rodzic');
    otworz('/rodzic/dzialy');
    expect(JSON.stringify({ ...localStorage })).toBe(przed);
  });
  it('koniec treningu nie obiecuje, że następnym razem będzie łatwiej', () => {
    trenuj(1);
    const t = otworz('/dzis');
    expect(t).toContain('wrócą w powtórkach, najwcześniej za 3 dni.');
    expect(t).not.toContain('łatwiej');
  });
});

describe('uczeń', () => {
  it('Start ma jeden czerwony przycisk, na początku i po arkuszach', () => {
    otworz('/uczen');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(1);
    act(() => root.unmount());
    root = createRoot(box);
    loadDemo('tomek');
    otworz('/uczen');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(1);
  });
  it('dziecko po starcie bez internetu nie widzi linku do panelu rodzica', () => {
    const linki = () => [...box.querySelectorAll('.nav a')].map((x) => x.textContent);
    otworz('/uczen');
    expect(linki()).toContain('Rodzic');
    act(() => root.unmount());
    root = createRoot(box);
    ustawWlasciciela('ola');
    otworz('/uczen');
    expect(linki()).toEqual(['Start', 'Arkusze', 'Postępy', 'Mój Z8']);
  });
  it('Postępy bez danych: jeden krok do „Dzisiejszych 20 minut”, bez arkusza na start', () => {
    const t = otworz('/postepy');
    expect([...box.querySelectorAll('.btn-primary')].map((x) => x.getAttribute('href'))).toEqual(['/dzis']);
    expect(t).not.toContain('Arkusz na start');
    expect(t).not.toContain('Pojawi się po pierwszych');
    expect(t).toContain('Jeszcze bez wyników');
  });
  it.each(['ola', 'tomek'] as const)('Postępy z danymi (%s): bez czerwonego przycisku, szczegóły zwinięte', (kto) => {
    loadDemo(kto);
    const t = otworz('/postepy');
    expect(t).toContain('Wyniki rosną');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(0);
    expect(box.querySelectorAll('.postepy details[open]')).toHaveLength(0);
    expect(t).toContain('Szczegóły ostatniego arkusza');
    expect(t).not.toContain('Uciekło');
  });
  it('Postępy wskazują ten sam dział co plan i panel rodzica', () => {
    loadDemo('tomek');
    const slaby = najslabszyDzial(store.getWyniki(), store.getTaskLog())!;
    otworz('/postepy');
    expect(box.querySelector('[data-dzial]')?.getAttribute('data-dzial')).toBe(slaby.dzial);
    expect(currentPlan().focus).toBe(slaby.dzial);
  });
  it('Postępy po pierwszym arkuszu: punkt startu, bez wykresu', () => {
    loadDemo('tomek');
    const pierwszy = store.getWyniki().slice(-1);
    localStorage.setItem('zdaje8:attempts', JSON.stringify(pierwszy));
    expect(otworz('/postepy')).toContain('To Twój punkt startu');
    expect(box.querySelector('.trend')).toBeNull();
  });
  it('plan u rodzica nadal ma listę egzaminów próbnych', () => {
    loadDemo('tomek');
    expect(otworz('/rodzic/arkusze') + otworz('/rodzic/dzialy') + otworz('/rodzic/historia')).toContain('Egzaminy próbne');
  });
});

describe('robot i odznaki (B-30)', () => {
  const mina = () => box.querySelector('.z8')?.getAttribute('data-mina');
  const zrob = (score: number) => todaySet().keys.forEach((k) => markDone(k, score));
  it('na Starcie robot odpoczywa po skończonym zestawie', () => {
    otworz('/uczen');
    expect(mina()).toBe('spokojny');
    act(() => root.unmount());
    root = createRoot(box);
    zrob(0);
    otworz('/uczen');
    expect(mina()).toBe('odpoczynek');
  });
  it.each([[1, 'komplet'], [0, 'radosc']])('po zestawie z wynikiem %s robot ma minę %s', (score, m) => {
    zrob(score);
    otworz('/dzis');
    expect(mina()).toBe(m);
    expect(box.textContent!.indexOf('dobrze')).toBeGreaterThan(-1);
  });
  it('w trakcie zadania nie ma robota', () => {
    otworz('/dzis');
    expect(mina()).toBeUndefined();
  });
  it('Postępy liczą odznaki, panel rodzica ich nie pokazuje', () => {
    expect(otworz('/postepy')).toContain('Odznaki: 0 z 12');
    act(() => root.unmount());
    root = createRoot(box);
    zrob(1);
    expect(otworz('/postepy')).toMatch(/Odznaki: [1-9] z 12/);
    expect(otworz('/rodzic')).not.toContain('Odznaki');
    expect(mina()).toBeUndefined();
  });
});

describe('XP i ścieżki (B-31)', () => {
  const swiezo = (path: string) => { act(() => root.unmount()); root = createRoot(box); return otworz(path); };
  const zXp = (xp: number) => { store.setXp({ 'a:x': xp }); store.setZ8({ tygodnie: 20 }); };
  it('po zestawie widać XP, a na Starcie pasek prowadzi do „Mój Z8”', () => {
    todaySet().keys.forEach((k) => markDone(k, 1));
    expect(otworz('/dzis')).toContain('+72 XP');
    expect(swiezo('/uczen')).toMatch(/72 z \d+ XP/);
    expect(box.querySelector('.z8-pasek')?.getAttribute('href')).toBe('/z8');
  });
  it('przed pierwszym progiem ścieżek nie da się wybrać', () => {
    zXp(399);
    otworz('/z8');
    expect(box.querySelectorAll('.sciezka')).toHaveLength(3);
    expect(box.querySelectorAll('.sciezka button')).toHaveLength(0);
  });
  it('wybór ścieżki zmienia robota tu i na Starcie, bez czerwonych przycisków', () => {
    zXp(900);
    expect(otworz('/z8')).toContain('Wybierz ścieżkę');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(0);
    act(() => { box.querySelector<HTMLButtonElement>('[aria-label="Wybierz ścieżkę LUMI"]')!.click(); });
    expect(box.querySelector('.moj-z8 .ewolucja-nowa .z8')?.getAttribute('data-forma')).toBe('lumi-2');
    expect(swiezo('/uczen')).toContain('LUMI');
    expect(box.querySelector('.z8-pasek .z8')?.getAttribute('data-forma')).toBe('lumi-2');
  });
  it('rodzic nie widzi XP ani robota', () => {
    loadDemo('ola');
    zXp(900);
    for (const p of ['/rodzic', '/rodzic/historia', '/rodzic/arkusze', '/rodzic/dzialy']) expect(swiezo(p)).not.toMatch(/\bXP\b|Z8/);
    expect(box.querySelector('.z8')).toBeNull();
  });
});

describe('animacje Z8 (B-32)', () => {
  const swiezo = (path: string) => { act(() => root.unmount()); root = createRoot(box); return otworz(path); };
  const RUCH = '.z8-ruch, .ewolucja, .rosnie';
  /** Otwiera zestaw z ostatnim zadaniem do zrobienia i klika je do końca. */
  function skonczZestaw() {
    const set = todaySet();
    // Ostatnie: zamknięte z arkusza CKE, bo przed szablonem jest jeszcze przykład.
    const ostatnie = set.keys.find((k) => !k.startsWith('szablon') && findTask(k)!.task.kind === 'choice')!;
    store.saveDaily({ ...set, keys: [...set.keys.filter((k) => k !== ostatnie), ostatnie] });
    set.keys.filter((k) => k !== ostatnie).forEach((k) => markDone(k, 1));
    swiezo('/dzis');
    const klik = (el: Element | null | undefined) => act(() => { (el as HTMLElement).click(); });
    const przycisk = (t: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === t);
    expect(box.querySelector(RUCH)).toBeNull();
    klik(box.querySelector('main [role="radio"]'));
    klik(przycisk('Sprawdź'));
    expect(box.querySelector(RUCH)).toBeNull(); // w zadaniu nic się nie rusza
    klik(przycisk('Zakończ'));
  }
  it('Start: robot wita się raz dziennie', () => {
    otworz('/uczen');
    expect(box.querySelector('.czesc')).not.toBeNull();
    swiezo('/uczen');
    expect(box.querySelector(RUCH)).toBeNull();
  });
  it('po zestawie robot skacze i pasek rośnie, po ponownym otwarciu już nie', () => {
    skonczZestaw();
    expect(box.querySelector('.podskok, .podskok-wysoki')).not.toBeNull();
    expect(box.querySelector('.rosnie')).not.toBeNull();
    swiezo('/dzis');
    expect(box.textContent).toContain('XP');
    expect(box.querySelector(RUCH)).toBeNull();
  });
  it('nowa forma po zestawie: ewolucja ze starej w nową, tylko raz', () => {
    store.setXp({ 'a:x': 845 - 50 });
    store.setZ8({ tygodnie: 20, sciezka: 'neo', wybrano: '2026-12-23' });
    skonczZestaw();
    expect([...box.querySelectorAll('.ewolucja .z8')].map((x) => x.getAttribute('data-forma'))).toEqual(['neo-1', 'neo-2']);
    swiezo('/dzis');
    expect(box.querySelector('.ewolucja')).toBeNull();
  });
  it('wybór ścieżki pokazuje przemianę z Origin', () => {
    store.setXp({ 'a:x': 500 });
    store.setZ8({ tygodnie: 20 });
    otworz('/z8');
    expect(box.querySelector('.ewolucja')).toBeNull();
    act(() => { box.querySelector<HTMLButtonElement>('[aria-label="Wybierz ścieżkę ORBIT"]')!.click(); });
    expect(box.querySelector('.ewolucja-stara .z8')?.getAttribute('data-mina')).toBe('spokojny');
    expect(box.querySelector('.ewolucja-nowa .z8')?.getAttribute('data-forma')).toBe('orbit-1');
  });
});

describe('miny po ewolucji (B-35)', () => {
  const FORMY = ['orbit', 'lumi', 'neo'].flatMap((s) => [1, 2, 3, 4, 5].map((n) => [s, n] as const));
  it.each(FORMY)('%s %i ma 4 różne miny', (sciezka, poziom) => {
    const rysunki = (['spokojny', 'radosc', 'komplet', 'odpoczynek'] as const).map((mina) => {
      act(() => root.render(createElement(Forma, { sciezka: sciezka as 'neo', poziom, size: 128, mina })));
      expect(box.querySelector('.z8')?.getAttribute('data-mina')).toBe(mina);
      return box.querySelector('.z8-mina')!.innerHTML;
    });
    expect(new Set(rysunki).size).toBe(4);
  });
  it('każda forma i mina ma też dużą grafikę na gęste ekrany (B-38)', () => {
    const duza = () => expect(box.querySelector('img')!.getAttribute('srcset')).toMatch(/duze\/[\w/-]+\.webp 512w$/);
    for (const [sciezka, poziom] of FORMY) {
      for (const kolor of [undefined, 'blekit', 'zielen', 'roz'] as const) {
        act(() => root.render(createElement(Forma, { sciezka: sciezka as 'neo', poziom, size: 128, kolor })));
        duza();
      }
    }
    for (const mina of ['spokojny', 'radosc', 'komplet', 'odpoczynek'] as const) {
      act(() => root.render(createElement(Z8, { mina })));
      duza();
    }
  });
  it('Z8 przekazuje minę formie, a ewolucja kończy się podaną miną', () => {
    const stan = (poziom: number) => ({ ...mojZ8(), sciezka: 'neo' as const, poziom });
    act(() => root.render(createElement(Z8, { mina: 'odpoczynek', stan: stan(3) })));
    expect(box.querySelector('[data-forma=neo-3]')?.getAttribute('data-mina')).toBe('odpoczynek');
    act(() => root.render(createElement(Ewolucja, { z: stan(1), na: stan(2), size: 128, mina: 'komplet' })));
    expect(box.querySelector('.ewolucja-nowa .z8')?.getAttribute('data-mina')).toBe('komplet');
  });
});

describe('kryształy na ekranach (B-34)', () => {
  const guzik = (t: string) => [...box.querySelectorAll('button')].find((b) => b.getAttribute('aria-label')?.startsWith(t) || b.textContent === t);
  const klik = (t: string) => act(() => guzik(t)!.click());
  afterEach(() => vi.useRealTimers());
  it('zakup: pierwsze dotknięcie pyta, szybkie drugie nie kupuje, spokojne drugie tak', () => {
    vi.useFakeTimers();
    store.setXp({ 'a:x': 90, 'a:y': 90, 'a:z': 90 }); // 3 arkusze: 60 kryształów
    expect(otworz('/z8')).toContain('Masz 60 kryształów');
    expect(box.querySelector('.saldo')!.textContent).toContain('60 kryształów');
    expect(box.querySelector('.saldo .krysztal')).not.toBeNull();
    klik('Kup: Błękit');
    klik('Na pewno kupić: Błękit');
    expect(store.getZakupy()).toEqual({});
    act(() => vi.advanceTimersByTime(700));
    klik('Na pewno kupić: Błękit');
    expect(Object.keys(store.getZakupy())).toEqual(['blekit']);
    expect(box.textContent).toContain('Masz 0 kryształów');
    expect(box.querySelector('.saldo')!.textContent).toContain('0 kryształów');
    expect(box.querySelector('.moj-z8 .z8')?.getAttribute('data-kolor')).toBe('blekit');
    expect(box.querySelectorAll('.btn-primary')).toHaveLength(0);
    act(() => root.unmount());
    root = createRoot(box);
    otworz('/uczen');
    expect(box.querySelector('.z8-pasek .z8')?.getAttribute('data-kolor')).toBe('blekit');
    expect(box.textContent).not.toContain('kryształ');
  });
  it('pytanie o zakup znika po 5 sekundach', () => {
    vi.useFakeTimers();
    store.setXp({ 'a:x': 90, 'a:y': 90, 'a:z': 90 });
    otworz('/z8');
    klik('Kup: Róż');
    act(() => vi.advanceTimersByTime(5100));
    expect(guzik('Na pewno kupić')).toBeUndefined();
  });
  it('bez środków nie ma przycisku zakupu, tylko ile brakuje', () => {
    store.setXp({ 'a:x': 90 });
    expect(otworz('/z8')).toContain('60 kryształów, brakuje 40');
    expect(guzik('Kup')).toBeUndefined();
  });
  it('po zestawie widać XP i kryształy', () => {
    todaySet().keys.forEach((k, i) => markDone(k, i < 4 ? 1 : 0));
    expect(otworz('/dzis')).toContain('+56 XP · +4 kryształy');
  });
  it('ćwiczenie działu daje XP, a ponad limitem mówi, dlaczego nie', () => {
    const t = getSheet('cke-2025-maj')!.tasks.find((x) => x.kind === 'choice')!;
    if (t.kind !== 'choice') throw new Error('brak zadania ABCD');
    const cwicz = () => {
      otworz(`/zestaw?k=cke-2025-maj%23${t.number}`);
      act(() => { ([...box.querySelectorAll('main button, main input')] as HTMLElement[])['ABCD'.indexOf(t.answer)].click(); });
      act(() => { [...box.querySelectorAll('button')].find((b) => b.textContent === 'Sprawdź')!.click(); });
      act(() => { [...box.querySelectorAll('button')].find((b) => b.textContent === 'Zakończ')!.click(); });
      return box.textContent!;
    };
    expect(cwicz()).toContain('+2 XP');
    expect(box.textContent).not.toContain('kryszta');
    act(() => root.unmount());
    root = createRoot(box);
    expect(cwicz()).toContain('Tym razem bez XP');
  });
  it('rodzic nie widzi kryształów', () => {
    loadDemo('ola');
    for (const p of ['/rodzic', '/rodzic/historia', '/rodzic/arkusze', '/rodzic/dzialy']) expect(otworz(p)).not.toMatch(/kryszta|Mój Z8/i);
  });
});
