// @vitest-environment jsdom
// Nowy układ (B-24): każda strona się otwiera, a Start ma najwyżej jeden czerwony przycisk.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ParentPanel, { PrzykladowyPanel } from '../src/pages/ParentPanel';
import Postepy from '../src/pages/Postepy';
import StudentHome from '../src/pages/StudentHome';
import { loadDemo, ustawPrzyklad } from '../src/lib/demoData';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { currentPlan } from '../src/lib/practice';
import { store } from '../src/lib/store';
import { ustawWlasciciela } from '../src/lib/zaleglosci';

let root: Root;
let box: HTMLElement;

function otworz(path: string) {
  act(() => root.render(createElement(MemoryRouter, { initialEntries: [path], key: path },
    createElement(Link, { to: '/uczen', id: 'dalej' }, 'dalej'),
    createElement(Routes, null,
      createElement(Route, { path: '/uczen', element: createElement(StudentHome) }),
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
  it('Postępy otwierają się bez danych i z danymi', () => {
    expect(otworz('/postepy')).toContain('Mapa działów');
    act(() => root.unmount());
    root = createRoot(box);
    loadDemo('ola');
    expect(otworz('/postepy')).toContain('Co poprawić');
  });
});
