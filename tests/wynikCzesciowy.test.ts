// @vitest-environment jsdom
// Oddany arkusz: wynik częściowy, stany zadań, awarie oceny i brak podwójnego naliczania.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getSheet } from '../src/data/sheets';
import type { AnswerMap } from '../src/data/types';
import { buildAttempt } from '../src/lib/attempt';
import { wynikCzesciowy } from '../src/lib/autoOcena';
import { store } from '../src/lib/store';
import { sumaXp } from '../src/lib/xp';
import { zapiszZdjecie } from '../src/lib/zdjecie';
import SheetSolve from '../src/pages/SheetSolve';

const sheet = getSheet('cke-2026-maj')!; // otwarte: 15–20
const ZAMKNIETE = Object.fromEntries(sheet.tasks.filter((t) => t.kind === 'choice').map((t) => [t.number, (t as { answer: string }).answer]));
const ODDANO = '2026-12-20T10:00:00.000Z';
let root: Root;
let box: HTMLElement;
let odpowiedzi: Record<number, () => Promise<unknown>>;
const f = vi.fn(async (_: string, o: RequestInit) => odpowiedzi[JSON.parse(o.body as string).taskNumber]());
const ocena = (points: number, maxPoints: number) => async () => ({ ok: true, status: 200, json: async () => ({ points, maxPoints, transcription: 't', criteria: [], feedback: `Komentarz ${points}`, unreadable: false, provider: 'x', demo: false }) });
const awaria = async () => ({ ok: false, status: 502, json: async () => ({ error: 'ai', message: 'Ocena chwilowo nie działa.' }) });

const czekaj = () => act(async () => { await new Promise((r) => setTimeout(r, 5)); });
const przycisk = (t: string) => [...box.querySelectorAll('button')].find((b) => b.textContent?.includes(t));
const klik = (b?: Element) => act(async () => { b!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const zad = (n: number) => box.querySelector(`#zadanie-${n}`)!.textContent!;
const otworz = () => {
  root = createRoot(box);
  act(() => root.render(createElement(MemoryRouter, { initialEntries: [`/arkusze/${sheet.id}`] },
    createElement(Routes, null, createElement(Route, { path: '/arkusze/:id', element: createElement(SheetSolve) }), createElement(Route, { path: '*', element: createElement('p', null, 'lista') })))));
};
function oddany(answers: AnswerMap) {
  const a = { ...buildAttempt(sheet, answers, 3600, true), id: 'proba', finishedAt: ODDANO };
  store.addAttempt(a);
  store.saveProgress({ sheetId: sheet.id, answers, secondsLeft: 125 * 60 - 3600, startedAt: ODDANO, updatedAt: ODDANO, oddane: true, attemptId: a.id });
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = () => undefined;
  f.mockClear();
  vi.stubGlobal('fetch', f);
  odpowiedzi = {};
  box = document.body.appendChild(document.createElement('div'));
});
afterEach(() => { act(() => root.unmount()); box.remove(); vi.unstubAllGlobals(); });

it('pięć zadań czeka: widać punkty i komentarz ocenionego, a rozwiązań jeszcze nie', async () => {
  oddany({ ...ZAMKNIETE, 15: { text: 'x = 38' } });
  odpowiedzi[15] = ocena(1, 2);
  otworz();
  await czekaj();
  expect(box.textContent).toContain('Wynik częściowy, jeszcze nie końcowy');
  expect(box.textContent).toContain('czeka 5 zadań');
  expect(zad(15)).toContain('Ocenione');
  expect(zad(15)).toContain('1 z 2 pkt');
  expect(zad(15)).toContain('Komentarz 1');
  expect(zad(16)).toContain('Oczekuje na ocenę');
  expect(zad(16)).not.toContain('0 z');
  expect(box.textContent).not.toContain('Jak przyznaje się punkty');
  expect(przycisk('Pokaż pełny wynik')!.disabled).toBe(true);
  // rodzic i nagrody: to jeszcze nie wynik
  expect(store.getWyniki()).toHaveLength(0);
  expect(store.getCzekajace()).toHaveLength(1);
  expect(sumaXp(store.getXp())).toBe(0);
});

it('zadania bez odpowiedzi można oddać jako puste, a wynik końcowy nalicza się raz', async () => {
  oddany({ ...ZAMKNIETE, 15: { text: 'x = 38' } });
  odpowiedzi[15] = ocena(2, 2);
  zapiszZdjecie(sheet.id, 20, 'data:image/jpeg;base64,AAAA');
  otworz();
  await czekaj();
  await klik(przycisk('Nie mam rozwiązań pozostałych zadań (4)')); // 20 ma zdjęcie, więc go nie obejmuje
  expect(zad(16)).toContain('Oczekuje na ocenę');
  await act(async () => { await new Promise((r) => setTimeout(r, 650)); });
  await klik(przycisk('jako puste, 0 pkt?'));
  expect(zad(16)).toContain('Brak odpowiedzi');
  expect(przycisk('Pokaż pełny wynik')!.disabled).toBe(true);
  odpowiedzi[20] = ocena(3, 3);
  await klik([...box.querySelectorAll('#zadanie-20 button')].find((b) => b.textContent === 'Wyślij do oceny'));
  await czekaj();
  const pokaz = przycisk('Pokaż pełny wynik')!;
  expect(pokaz.disabled).toBe(false);
  await act(async () => { pokaz.click(); pokaz.click(); });
  await czekaj();
  const [w] = store.getWyniki();
  expect(w.total).toBe(Object.keys(ZAMKNIETE).length + 5);
  expect(w).toMatchObject({ finishedAt: ODDANO, onPaper: true, timeSpentSec: 3600 });
  expect(store.getEvents().filter((e) => e.k === 'arkusz')).toEqual([expect.objectContaining({ at: ODDANO, total: w.total })]);
  expect(Object.values(store.getTaskLog()).every((t) => t.seen === 1)).toBe(true);
  const xp = sumaXp(store.getXp());
  expect(xp).toBe(30 + Math.round((60 * w.total) / w.max) + sumaXp(Object.fromEntries(Object.entries(store.getXp()).filter(([x]) => x.startsWith('m:')))));
  act(() => root.unmount());
  otworz();
  await czekaj();
  expect(sumaXp(store.getXp())).toBe(xp);
});

it('awaria oceny to nie błąd ucznia: odpowiedź zostaje, a ponowienie działa', async () => {
  oddany({ 15: { text: 'x = 38' } });
  odpowiedzi[15] = awaria;
  otworz();
  await czekaj();
  expect(zad(15)).toContain('Błąd techniczny oceny');
  expect(zad(15)).toContain('x = 38');
  expect(store.getProgress(sheet.id)!.answers[15]).toEqual({ text: 'x = 38' });
  odpowiedzi[15] = ocena(2, 2);
  await klik(przycisk('Spróbuj ponownie'));
  await czekaj();
  expect(zad(15)).toContain('Ocenione');
});

it('ocena przychodzi po wyjściu z ekranu: nie ginie i nie jest wysyłana drugi raz', async () => {
  let gotowe!: () => void;
  oddany({ 15: { text: 'x = 38' } });
  odpowiedzi[15] = () => new Promise((r) => { gotowe = () => void ocena(2, 2)().then(r); });
  otworz();
  await czekaj();
  await klik(przycisk('Dokończę później'));
  act(() => root.unmount());
  otworz(); // powrót, gdy ocena jeszcze trwa
  await czekaj();
  gotowe();
  await czekaj();
  expect(f).toHaveBeenCalledTimes(1);
  expect(zad(15)).toContain('2 z 2 pkt');
  expect(store.getProgress(sheet.id)!.answers[15]).toMatchObject({ awarded: 2, text: 'x = 38' });
  act(() => root.unmount());
  otworz(); // odświeżenie: ocenione zadanie nie idzie do AI ponownie
  await czekaj();
  expect(f).toHaveBeenCalledTimes(1);
});

it('zdjęcie ocenione po wyjściu z ekranu też zostaje zapisane', async () => {
  let gotowe!: () => void;
  oddany({});
  zapiszZdjecie(sheet.id, 16, 'data:image/jpeg;base64,AAAA');
  odpowiedzi[16] = () => new Promise((r) => { gotowe = () => void ocena(3, 3)().then(r); });
  otworz();
  await klik(przycisk('Wyślij do oceny'));
  act(() => root.unmount());
  gotowe();
  await czekaj();
  expect(store.getProgress(sheet.id)!.answers[16]).toMatchObject({ awarded: 3, source: 'ai' });
  otworz();
  await czekaj();
  expect(zad(16)).toContain('3 z 3 pkt');
});

it('zadania czekające nie wchodzą do maksimum wyniku częściowego', () => {
  const w = wynikCzesciowy(sheet, { ...ZAMKNIETE, 15: { awarded: 1, source: 'ai' }, 16: { awarded: 0, source: 'brak' } });
  expect(w.otwarte).toEqual([1, 5]);
  expect(w.czeka).toEqual([17, 18, 19, 20]);
  expect(w.max).toBe(w.zamkniete[1] + 5);
});
