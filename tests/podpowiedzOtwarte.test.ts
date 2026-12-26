// @vitest-environment jsdom
// Podpowiedź przy zadaniach otwartych: tylko w ćwiczeniach, na życzenie, z szybszym powrotem zadania (B-28).
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OcenaZadania } from '../src/components/OcenaOtwartych';
import { TaskView } from '../src/components/TaskView';
import { SHEETS, getSheet } from '../src/data/sheets';
import type { OpenTask } from '../src/data/types';
import { dayKey, store } from '../src/lib/store';
import { zestawUrl } from '../src/lib/practice';
import Daily from '../src/pages/Daily';
import Practice from '../src/pages/Practice';
import Zestaw from '../src/pages/Zestaw';
import { doWpisania } from './atrapaEdytora';

vi.mock('../src/components/brudnopis/Brudnopis', () => import('./atrapaEdytora'));

const SHEET = 'cke-2021-czerwiec';
const KEY = `${SHEET}#17`;
const task = getSheet(SHEET)!.tasks.find((t) => t.number === 17) as OpenTask;
let root: Root;
let box: HTMLElement;
const przycisk = (tekst: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === tekst);
const klik = async (tekst: string) => { await act(async () => { przycisk(tekst)!.click(); }); };
const pokaz = (el: ReactElement, path = '/') => act(() => root.render(createElement(MemoryRouter, { initialEntries: [path] }, el)));
const wpisz = async () => {
  doWpisania.wiersze = [{ tex: 'x=8' }, { tex: '', podpis: '24 osoby' }];
  await klik('Wpisz rozwiązanie');
  await act(async () => { await vi.dynamicImportSettled(); });
  await klik('atrapa: wpisz');
  await klik('atrapa: zapisz i wróć');
  await klik('Oddaj do oceny');
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal('fetch', async () => ({ ok: true, status: 200, json: async () => ({ points: task.points, maxPoints: task.points, transcription: '', criteria: [], feedback: '', unreadable: false, provider: 'x', demo: false }) }));
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => { act(() => root.unmount()); box.remove(); vi.unstubAllGlobals(); });

it('każde zadanie otwarte ma podpowiedź', () => {
  for (const s of SHEETS) for (const t of s.tasks) if (t.kind === 'open') expect(t.hint.trim().length, `${s.id}#${t.number}`).toBeGreaterThan(15);
});

const ekrany: [string, () => void][] = [
  ['Dzisiejsze 20 minut', () => { store.saveDaily({ date: dayKey(), keys: [KEY], done: {} }); pokaz(createElement(Daily)); }],
  ['zestaw', () => pokaz(createElement(Zestaw), zestawUrl([KEY]))],
  ['pojedyncze ćwiczenie', () => pokaz(createElement(Routes, null, createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) })), `/cwicz/${SHEET}/17`)],
];
describe.each(ekrany)('%s', (_n, otworz) => {
  it('podpowiedź dopiero po kliknięciu, a zadanie wraca po 7 dniach', async () => {
    otworz();
    expect(box.querySelector('.podpowiedz')).toBeNull();
    await klik('Pokaż podpowiedź');
    expect(box.querySelector('.podpowiedz')!.textContent).toContain('Oznacz literą liczbę chłopców');
    await wpisz();
    expect(store.getTaskLog()[KEY]).toMatchObject({ box: 2, correct: 1 });
    expect(przycisk('Pokaż podpowiedź')).toBeUndefined();
  });
  it('bez podpowiedzi zadanie wraca po 21 dniach', async () => {
    otworz();
    await wpisz();
    expect(store.getTaskLog()[KEY]).toMatchObject({ box: 3, correct: 1 });
  });
});

it('w arkuszu i na ekranie ocen po oddaniu nie ma podpowiedzi', () => {
  pokaz(createElement(TaskView, { task, answer: undefined, onAnswer: () => undefined, reveal: false }));
  expect(przycisk('Pokaż podpowiedź')).toBeUndefined();
  pokaz(createElement(OcenaZadania, { task, sheetId: SHEET, value: {}, onChange: () => undefined, onRetry: () => undefined }));
  expect(przycisk('Pokaż podpowiedź')).toBeUndefined();
});
