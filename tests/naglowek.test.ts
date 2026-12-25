// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { wyloguj } = vi.hoisted(() => ({ wyloguj: vi.fn(async () => {}) }));
vi.mock('../src/lib/sesja', async (org) => ({ ...(await org<object>()), kontoAktywne: () => ({ rola: 'uczen', imie: 'łucja' }), wylogujIWyczysc: wyloguj }));

import { STUDENT_LINKS, Topbar } from '../src/components/Brand';
import Daily from '../src/pages/Daily';
import Practice from '../src/pages/Practice';
import Zestaw from '../src/pages/Zestaw';
import { markDone, todaySet } from '../src/lib/practice';

let box: HTMLElement;
let root: Root;
let adres = '';
function Adres() { adres = useLocation().pathname; return null; }
const otworz = (wpisy: string[]) => act(() => root.render(createElement(MemoryRouter, { initialEntries: wpisy },
  createElement(Adres),
  createElement(Routes, null,
    createElement(Route, { path: '/dzis', element: createElement(Daily) }),
    createElement(Route, { path: '/zestaw', element: createElement(Zestaw) }),
    createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) }),
    createElement(Route, { path: '*', element: createElement(Topbar, { links: STUDENT_LINKS }) })))));
const x = () => box.querySelector<HTMLElement>('[aria-label="Wyjdź z ćwiczenia"]')!;

beforeEach(() => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  wyloguj.mockClear();
  window.scrollTo = () => {};
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => { act(() => root.unmount()); box.remove(); });

describe('nagłówek (B-60)', () => {
  it.each(['/dzis', '/zestaw?k=cke-2022-czerwiec%231', '/cwicz/cke-2022-czerwiec/1'])('%s: w trakcie zadania nie ma menu ani konta, jest wyjście', (a) => {
    otworz([a]);
    expect(box.querySelector('nav')).toBeNull();
    expect(box.querySelector('.konto')).toBeNull();
    act(() => x().click());
    expect(adres).toBe('/uczen');
  });
  it('wyjście z zestawu dnia zachowuje zrobione zadania', () => {
    markDone(todaySet().keys[0], 1);
    otworz(['/dzis']);
    expect(box.textContent).toContain('Zadanie 2 z 6');
    act(() => x().click());
    expect(Object.keys(todaySet().done)).toHaveLength(1);
  });
  it('zestaw z działu wraca do działu', () => {
    otworz(['/zestaw?k=cke-2022-czerwiec%231&dzial=bryly']);
    act(() => x().click());
    expect(adres).toBe('/dzial/bryly');
  });
  it('„Zmień konto” jest pod inicjałem, zamyka je Escape i dotknięcie obok', async () => {
    otworz(['/uczen']);
    const kolko = box.querySelector<HTMLElement>('.konto-kolko')!;
    expect(kolko.textContent).toBe('Ł');
    expect(box.textContent).not.toContain('Zmień konto');
    act(() => kolko.click());
    expect(box.textContent).toContain('Zalogowano: łucja');
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(box.textContent).not.toContain('Zmień konto');
    act(() => kolko.click());
    act(() => { document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })); });
    expect(box.textContent).not.toContain('Zmień konto');
    act(() => kolko.click());
    await act(async () => { box.querySelector<HTMLElement>('.konto-menu button')!.click(); });
    expect(wyloguj).toHaveBeenCalledOnce();
    expect(adres).toBe('/logowanie');
  });
});
