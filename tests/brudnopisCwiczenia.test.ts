// @vitest-environment jsdom
// Brudnopis na ekranach ćwiczeń (B-59). Sam edytor wymaga prawdziwej przeglądarki, tu sprawdzamy wszystko wokół niego.
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TrybDemo } from '../src/components/Tryb';
import type { ChoiceTask } from '../src/data/types';
import { czytajBrudnopis, kluczBrudnopisu, zapiszBrudnopis } from '../src/lib/brudnopis';
import { findTask } from '../src/lib/daily';
import { zestawUrl } from '../src/lib/practice';
import { dayKey, otworzPiaskownice, store, zamknijPiaskownice } from '../src/lib/store';
import Daily from '../src/pages/Daily';
import Practice from '../src/pages/Practice';
import SheetSolve from '../src/pages/SheetSolve';
import Zestaw from '../src/pages/Zestaw';

const ZAMKNIETE = 'cke-2020-czerwiec#6';
const OTWARTE = 'cke-2021-czerwiec#17';
let root: Root;
let box: HTMLElement;
const przycisk = (t: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === t);
const pokaz = (el: ReactElement, path = '/') => act(async () => root.render(createElement(MemoryRouter, { initialEntries: [path] }, el)));
const odpowiedz = async () => {
  const dobra = (findTask(ZAMKNIETE)!.task as ChoiceTask).answer;
  await act(async () => { [...box.querySelectorAll<HTMLButtonElement>('[role=radio]')].find((b) => b.textContent!.trim().startsWith(dobra))!.click(); });
  await act(async () => { przycisk('Sprawdź')!.click(); });
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
  localStorage.clear();
  sessionStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => { act(() => root.unmount()); box.remove(); zamknijPiaskownice(); });

const ekrany: [string, string, (k: string) => Promise<void>][] = [
  ['Dzisiejsze 20 minut', dayKey(), async (k) => { store.saveDaily({ date: dayKey(), keys: [k], done: {} }); await pokaz(createElement(Daily)); }],
  ['zestaw', `cwicz-${dayKey()}`, (k) => pokaz(createElement(Zestaw), zestawUrl([k]))],
  ['pojedyncze ćwiczenie', `cwicz-${dayKey()}`, (k) => pokaz(createElement(Routes, null, createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) })), `/cwicz/${k.replace('#', '/')}`)],
];

describe.each(ekrany)('%s', (_n, sesja, otworz) => {
  it('zadanie zamknięte: brudnopis przed odpowiedzią, po sprawdzeniu sam podgląd', async () => {
    zapiszBrudnopis(kluczBrudnopisu(sesja, findTask(ZAMKNIETE)!.task.id), [{ tex: '3+5', podpis: 'razem' }]);
    await otworz(ZAMKNIETE);
    expect(przycisk('Edytuj brudnopis')).toBeDefined();
    await odpowiedz();
    expect(przycisk('Edytuj brudnopis')).toBeUndefined();
    expect(box.textContent).toContain('Twój brudnopis');
    expect(box.textContent).toContain('razem: ');
  });

  it('bez obliczeń po sprawdzeniu nic nie zostaje', async () => {
    await otworz(ZAMKNIETE);
    expect(przycisk('Brudnopis')).toBeDefined();
    await odpowiedz();
    expect(box.querySelector('.brudnopis-wejscie')).toBeNull();
  });

  it('zadanie otwarte: zamiast brudnopisu jest wpisywanie rozwiązania', async () => {
    await otworz(OTWARTE);
    expect(przycisk('Brudnopis')).toBeUndefined();
    expect(box.textContent).not.toContain('Wolę wpisać');
    const napisy = [...box.querySelectorAll('button')].map((b) => b.textContent!.trim());
    expect(napisy.slice(napisy.indexOf('Wpisz rozwiązanie')).slice(0, 4)).toEqual(['Wpisz rozwiązanie', 'Zrób zdjęcie lub wgraj plik', 'Nie mam rozwiązania', 'Pokaż podpowiedź']);
  });
});

it('obliczenia nie zmieniają wyników, XP ani powtórek', async () => {
  const przebieg = async (zBrudnopisem: boolean) => {
    localStorage.clear();
    if (zBrudnopisem) zapiszBrudnopis(kluczBrudnopisu(dayKey(), findTask(ZAMKNIETE)!.task.id), [{ tex: '1+1' }]);
    await ekrany[0][2](ZAMKNIETE);
    await odpowiedz();
    await act(async () => { root.render(null); });
    const dane = Object.entries({ ...localStorage }).filter(([k]) => k.startsWith('zdaje8:')).sort();
    return JSON.stringify(dane).replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'CZAS').replace(/\d{13}/g, 'CZAS');
  };
  const bez = await przebieg(false);
  expect(bez).toContain('odp');
  expect(await przebieg(true)).toBe(bez);
});

it('demo i podgląd rodzica trzymają obliczenia tylko w pamięci', async () => {
  otworzPiaskownice();
  store.saveDaily({ date: dayKey(), keys: [ZAMKNIETE], done: {} });
  const k = kluczBrudnopisu(dayKey(), findTask(ZAMKNIETE)!.task.id);
  zapiszBrudnopis(k, [{ tex: '1+1' }]);
  await pokaz(createElement(TrybDemo.Provider, { value: true }, createElement(Daily)));
  expect(przycisk('Edytuj brudnopis')).toBeDefined();
  expect(localStorage.length).toBe(0);
  zamknijPiaskownice();
  expect(czytajBrudnopis(k)).toEqual([]);
});

it('w arkuszu na razie nie ma brudnopisu', async () => {
  await pokaz(createElement(Routes, null, createElement(Route, { path: '/arkusze/:id', element: createElement(SheetSolve) })), '/arkusze/cke-2020-czerwiec');
  await act(async () => { przycisk('Rozpocznij arkusz')!.click(); });
  expect(box.querySelector('[role=radio]')).not.toBeNull();
  expect(box.querySelector('.brudnopis-wejscie')).toBeNull();
});
