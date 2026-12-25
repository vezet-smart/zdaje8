// @vitest-environment jsdom
// Zdjęcie kartki nie ginie po odświeżeniu, a znika, gdy przestaje być potrzebne (B-24).
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { OcenaZadania } from '../src/components/OcenaOtwartych';
import { OcenaWCwiczeniu } from '../src/components/OcenaWCwiczeniu';
import { getSheet } from '../src/data/sheets';
import type { OpenAnswer, OpenTask } from '../src/data/types';
import { czytajZdjecie, usunZdjecia, zapiszZdjecie } from '../src/lib/zdjecie';
import { ustawWlasciciela } from '../src/lib/zaleglosci';

const SHEET = 'cke-2025-maj';
const task = getSheet(SHEET)!.tasks.find((t): t is OpenTask => t.kind === 'open')!;
const FOTO = 'data:image/jpeg;base64,AAAA';
let root: Root;
let box: HTMLElement;
const zapis = vi.fn<(a: OpenAnswer) => void>();

const otworz = () => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(createElement(OcenaZadania, { task, sheetId: SHEET, value: {}, onChange: zapis, onRetry: () => undefined })));
};
const kliknij = async (tekst: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent!.trim() === tekst)!;
  await act(async () => { b.click(); });
};
const serwer = (r: object) => vi.stubGlobal('fetch', async () => ({ ok: true, status: 200, json: async () => ({ points: 1, maxPoints: 2, transcription: '', criteria: [], feedback: '', unreadable: false, provider: 'x', demo: false, ...r }) }));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  sessionStorage.clear();
  zapis.mockClear();
  zapiszZdjecie(SHEET, task.number, FOTO);
});
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
  vi.unstubAllGlobals();
});

it('po odświeżeniu zdjęcie wraca i można je wysłać', async () => {
  otworz();
  expect(box.querySelector('img[alt^="Zdjęcie rozwiązania"]')?.getAttribute('src')).toBe(FOTO);
  serwer({});
  await kliknij('Wyślij do oceny');
  expect(zapis).toHaveBeenCalledWith(expect.objectContaining({ awarded: 1, source: 'ai' }));
  expect(czytajZdjecie(SHEET, task.number)).toBeNull();
});
it('przy braku sieci zdjęcie zostaje', async () => {
  otworz();
  vi.stubGlobal('fetch', async () => { throw new Error('offline'); });
  await kliknij('Wyślij do oceny');
  expect(box.textContent).toContain('Brak połączenia');
  expect(czytajZdjecie(SHEET, task.number)).toBe(FOTO);
});
it('nieczytelne zdjęcie i „Nie mam rozwiązania” usuwają kopię', async () => {
  otworz();
  serwer({ unreadable: true });
  await kliknij('Wyślij do oceny');
  expect(czytajZdjecie(SHEET, task.number)).toBeNull();
  zapiszZdjecie(SHEET, task.number, FOTO);
  await kliknij('Nie mam rozwiązania');
  expect(zapis).toHaveBeenCalledWith(expect.objectContaining({ awarded: 0, source: 'brak' }));
  expect(czytajZdjecie(SHEET, task.number)).toBeNull();
});
it('drugie dziecko nie widzi zdjęcia pierwszego, a zmiana konta je usuwa', () => {
  ustawWlasciciela('ola');
  zapiszZdjecie(SHEET, task.number, FOTO);
  ustawWlasciciela('jan');
  expect(czytajZdjecie(SHEET, task.number)).toBeNull();
  usunZdjecia();
  ustawWlasciciela('ola');
  expect(czytajZdjecie(SHEET, task.number)).toBeNull();
});
it('ćwiczenie też przywraca zdjęcie', () => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(createElement(MemoryRouter, null, createElement(OcenaWCwiczeniu, { task, sheetId: SHEET, sesja: 'd', onOcena: () => undefined }))));
  expect(box.querySelector('img[alt^="Zdjęcie rozwiązania"]')).not.toBeNull();
});
