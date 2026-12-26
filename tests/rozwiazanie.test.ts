// @vitest-environment jsdom
// Wpisywanie rozwiązania zadania otwartego we wspólnym edytorze (B-62): prywatność, oddanie, awarie.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KLAWISZE, SYMBOLE, stronaLiter, ZNAKI_W_TEKSCIE, type WierszObliczen } from '../src/lib/brudnopis';
import { findTask } from '../src/lib/daily';
import { KEYBOARD } from '../src/lib/mathInput';
import { store } from '../src/lib/store';
import { zapiszZdjecie } from '../src/lib/zdjecie';
import Practice from '../src/pages/Practice';
import { doWpisania } from './atrapaEdytora';

vi.mock('../src/components/brudnopis/Brudnopis', () => import('./atrapaEdytora'));

const TRAPEZ = '/cwicz/cke-2020-lipiec/17';
const DOBRE = { points: 2, maxPoints: 2, transcription: '', criteria: [], feedback: '', unreadable: false, provider: 'x', demo: false };
let root: Root;
let box: HTMLElement;
let zapytania: Record<string, unknown>[];
let odpowiedz: () => Promise<unknown>;
const przycisk = (t: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === t);
const klik = async (t: string) => { const b = przycisk(t); if (!b) throw new Error(`Brak „${t}”: ${box.textContent!.slice(0, 400)}`); await act(async () => { b.click(); }); };
const strona = async (path: string) => { await act(async () => root.render(createElement(MemoryRouter, { key: path + Math.random(), initialEntries: [path] }, createElement(Routes, null, createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) }))))); };
const wpisz = async (wiersze: WierszObliczen[], przez = 'Wpisz rozwiązanie') => {
  doWpisania.wiersze = wiersze;
  await klik(przez);
  await act(async () => { await vi.dynamicImportSettled(); });
  await klik('atrapa: wpisz');
  await klik('atrapa: zapisz i wróć');
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
  localStorage.clear();
  sessionStorage.clear();
  zapytania = [];
  odpowiedz = async () => ({ ok: true, status: 200, json: async () => DOBRE });
  vi.stubGlobal('fetch', (_u: string, o: { body: string }) => { zapytania.push(JSON.parse(o.body)); return odpowiedz(); });
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => { act(() => root.unmount()); box.remove(); vi.unstubAllGlobals(); });

const TRESC: WierszObliczen[] = [{ tex: 'P=\\frac{(7+5)\\cdot3}{2}=18' }, { tex: 'BE=4' }, { tex: '', podpis: 'Odpowiedź: Odcinek BE ma długość 4.' }];

it('do AI trafia tylko po „Oddaj do oceny”, raz, jako czytelny tekst', async () => {
  await strona(TRAPEZ);
  await wpisz(TRESC);
  expect(box.textContent).toContain('Sprawdź rozwiązanie. Usuń obliczenia, których nie chcesz oddać do oceny.');
  expect(box.querySelectorAll('.rozwiazanie-podglad > div')).toHaveLength(3);
  expect(box.querySelectorAll('.rozwiazanie-podglad .katex')).toHaveLength(2);
  expect(przycisk('Edytuj rozwiązanie')).toBeDefined();
  expect(przycisk('Nie mam rozwiązania')).toBeUndefined();
  expect(zapytania).toEqual([]);
  await klik('Oddaj do oceny');
  expect(zapytania).toEqual([{ sheetId: 'cke-2020-lipiec', taskNumber: 17, text: 'P = ((7+5)·3)/2 = 18\nBE = 4\nOdpowiedź: Odcinek BE ma długość 4.' }]);
  expect(box.textContent).toContain('Twój zapis');
});

it('treść nie trafia do danych, które idą do Firestore ani do logów', async () => {
  const log = (['log', 'info', 'warn', 'error'] as const).map((m) => vi.spyOn(console, m));
  await strona(TRAPEZ);
  await wpisz(TRESC);
  await klik('Oddaj do oceny');
  const wspolne = JSON.stringify([store.getEvents(), store.getTaskLog(), Object.entries({ ...localStorage }).filter(([k]) => k.startsWith('zdaje8:'))]);
  expect(wspolne).toContain('cke-2020-lipiec#17');
  expect(wspolne).not.toMatch(/Odcinek BE|frac|BE = 4|BE=4/);
  for (const l of log) { expect(JSON.stringify(l.mock.calls)).not.toMatch(/Odcinek BE|frac/); l.mockRestore(); }
});

it('dwa szybkie dotknięcia to jedno zapytanie i jeden zapis wyniku', async () => {
  let pusc = () => undefined as void;
  odpowiedz = () => new Promise((r) => { pusc = () => r({ ok: true, status: 200, json: async () => DOBRE }); });
  await strona(TRAPEZ);
  await wpisz(TRESC);
  await act(async () => { const b = przycisk('Oddaj do oceny')!; b.click(); b.click(); });
  expect(przycisk('Sprawdzam…')!.disabled).toBe(true);
  expect(przycisk('Edytuj rozwiązanie')!.disabled).toBe(true);
  expect(przycisk('Zrób zdjęcie lub wgraj plik')!.disabled).toBe(true);
  await act(async () => { pusc(); });
  expect(zapytania).toHaveLength(1);
  expect(store.getEvents().filter((e) => e.k === 'odp')).toHaveLength(1);
});

it('awaria oceny: komunikat, praca zostaje także po odświeżeniu, można ponowić', async () => {
  odpowiedz = async () => ({ ok: false, status: 502, json: async () => ({ error: 'ai', message: 'Ocena chwilowo nie działa.' }) });
  await strona(TRAPEZ);
  await wpisz(TRESC);
  await klik('Oddaj do oceny');
  expect(box.querySelector('[role=alert]')!.textContent).toContain('Ocena chwilowo nie działa.');
  expect(store.getEvents()).toEqual([]);
  await strona(TRAPEZ);
  expect(box.querySelectorAll('.rozwiazanie-podglad > div')).toHaveLength(3);
  odpowiedz = async () => ({ ok: true, status: 200, json: async () => DOBRE });
  await klik('Oddaj do oceny');
  expect(store.getEvents().filter((e) => e.k === 'odp')).toHaveLength(1);
});

it.each([['puste', [{ tex: '' }]], ['same spacje', [{ tex: '\\ ' }, { tex: ' ', podpis: '   ' }]]])('%s: nie ma czego oddać', async (_n, w) => {
  await strona(TRAPEZ);
  await wpisz(w);
  expect(przycisk('Oddaj do oceny')).toBeUndefined();
  expect(przycisk('Wpisz rozwiązanie')).toBeDefined();
  expect(przycisk('Nie mam rozwiązania')).toBeDefined();
});

it('inne zadanie zaczyna od pustej kartki, a po ocenie to samo też', async () => {
  await strona(TRAPEZ);
  await wpisz(TRESC);
  await strona('/cwicz/cke-2020-lipiec/16');
  expect(przycisk('Wpisz rozwiązanie')).toBeDefined();
  await strona(TRAPEZ);
  await klik('Oddaj do oceny');
  await strona(TRAPEZ);
  expect(przycisk('Wpisz rozwiązanie')).toBeDefined();
});

it('zdjęcie i wpisany tekst nie kasują się nawzajem, a każde oddaje się osobno', async () => {
  zapiszZdjecie('cke-2020-lipiec', 17, 'data:image/jpeg;base64,AAAA');
  await strona(TRAPEZ);
  expect(przycisk('Wyślij do oceny')).toBeDefined();
  await wpisz(TRESC);
  expect(box.querySelector('img[alt^="Zdjęcie rozwiązania"]')).not.toBeNull();
  expect(przycisk('Oddaj wpisane do oceny')).toBeDefined();
  await klik('Wyślij do oceny');
  expect(zapytania).toEqual([{ sheetId: 'cke-2020-lipiec', taskNumber: 17, image: 'data:image/jpeg;base64,AAAA' }]);
});

it('za długiego rozwiązania nie wysyła po cichu obciętego', async () => {
  await strona(TRAPEZ);
  await wpisz(Array.from({ length: 10 }, () => ({ tex: '', podpis: 'a'.repeat(450) })));
  await klik('Oddaj do oceny');
  expect(zapytania).toEqual([]);
  expect(box.querySelector('[role=alert]')!.textContent).toContain('za długie');
});

describe('nic ze starego pola nie zginęło', () => {
  it('każdy znak ze starej klawiatury jest też w nowej', () => {
    const matematyka = new Set([...SYMBOLE.map((k) => k.znak), '²', '·', 'a/b']);
    const stare = KEYBOARD.map((k) => ({ 'x²': '²', 'x³': '³' })[k.label] ?? k.label);
    for (const z of stare) expect(matematyka.has(z), z).toBe(true);
    for (const z of stare) if (!['a/b', '∛'].includes(z)) expect(ZNAKI_W_TEKSCIE, z).toContain(z);
  });
  it('strona symboli mieści się na klawiaturze, a litery są w każdym dziale', () => {
    expect(SYMBOLE).toHaveLength(19);
    expect(SYMBOLE).toContain(KLAWISZE.litery);
    const litery = stronaLiter(findTask('cke-2021-czerwiec#17')!.task).map((k) => k.znak);
    expect(litery).toHaveLength(19);
    for (const l of ['a', 'b', 'c', 'n']) expect(litery).toContain(l);
  });
});
