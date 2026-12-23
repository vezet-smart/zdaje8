// @vitest-environment jsdom
// Nowy układ (B-24): każda strona się otwiera, a Start ma najwyżej jeden czerwony przycisk.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ParentPanel, { PrzykladowyPanel } from '../src/pages/ParentPanel';
import Daily from '../src/pages/Daily';
import Postepy from '../src/pages/Postepy';
import StudentHome from '../src/pages/StudentHome';
import { loadDemo, ustawPrzyklad } from '../src/lib/demoData';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { currentPlan, markDone, todaySet } from '../src/lib/practice';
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
    expect(linki()).toEqual(['Start', 'Arkusze', 'Postępy']);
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
    expect(otworz('/postepy')).toContain('Odznaki: 0 z 6');
    act(() => root.unmount());
    root = createRoot(box);
    zrob(1);
    expect(otworz('/postepy')).toMatch(/Odznaki: [1-6] z 6/);
    expect(otworz('/rodzic')).not.toContain('Odznaki');
    expect(mina()).toBeUndefined();
  });
});
