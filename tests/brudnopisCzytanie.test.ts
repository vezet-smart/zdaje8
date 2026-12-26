// @vitest-environment jsdom
// Czytanie zadania w brudnopisie (B-59). MathLive wymaga prawdziwej przeglądarki, więc pole wiersza jest tu atrapą.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Brudnopis from '../src/components/brudnopis/Brudnopis';
import { findTask } from '../src/lib/daily';

vi.mock('../src/components/brudnopis/pole', () => ({
  aktywuj: () => undefined,
  kursorWMiejscu: () => undefined,
  pokaz: () => undefined,
  pokazane: new WeakMap(),
  nowePole: (rodzic: HTMLElement, tex: string) => rodzic.appendChild(Object.assign(document.createElement('div'), { value: tex, position: 0, getElementInfo: () => undefined })),
}));

let root: Root;
const przycisk = (t: string) => [...document.querySelectorAll('button')].find((b) => b.textContent!.startsWith(t));
const kliknij = (el: Element) => act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const tresc = () => document.querySelector('.b-tresc')!;
const otworz = (klucz: string, onZamknij = () => undefined) => act(async () => root.render(createElement(Brudnopis, { task: findTask(klucz)!.task, poczatek: [], onZmiana: () => undefined, onZamknij })));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  root = createRoot(document.body.appendChild(document.createElement('div')));
});
afterEach(() => { act(() => root.unmount()); document.body.innerHTML = ''; });

it('zdania P/F i rysunek są w całym zadaniu, a klawiatura znika na czas czytania', async () => {
  await otworz('cke-2026-grudzien#1');
  expect(tresc().querySelector('figure')).not.toBeNull();
  await kliknij(tresc());
  expect(tresc().textContent).toContain('siedem razy mniejsza');
  expect(tresc().textContent).toContain('mniejsza od masy skandu');
  expect(tresc().querySelector('figure')).not.toBeNull();
  expect(document.querySelector<HTMLElement>('.b-dol')!.hidden).toBe(true);
  await kliknij(document.querySelector('.b-kartka')!);
  expect(document.querySelector<HTMLElement>('.b-dol')!.hidden).toBe(false);
});

it.each(['pair', 'choice'] as const)('%s: całe zadanie pokazuje też odpowiedzi do wyboru', async (rodzaj) => {
  const klucz = { pair: 'cke-2019-czerwiec', choice: 'cke-2020-czerwiec' }[rodzaj];
  const nr = Array.from({ length: 20 }, (_, i) => i + 1).find((n) => findTask(`${klucz}#${n}`)?.task.kind === rodzaj)!;
  const task = findTask(`${klucz}#${nr}`)!.task;
  await otworz(`${klucz}#${nr}`);
  await kliknij(przycisk('Całe zadanie')!);
  const ile = task.kind === 'pair' ? task.pairs.flatMap((p) => p.options).length : task.kind === 'choice' ? task.options.length : 0;
  expect(ile).toBeGreaterThan(1);
  expect(tresc().querySelectorAll('.b-opcje li')).toHaveLength(ile);
  await kliknij(przycisk('Pisz dalej')!);
  expect(przycisk('Całe zadanie')).toBeDefined();
});

it('Escape przy czytaniu wraca do pisania, a dopiero potem zamyka brudnopis', async () => {
  const zamknij = vi.fn();
  await otworz('cke-2026-grudzien#1', zamknij);
  await kliknij(tresc());
  const esc = () => act(async () => { document.querySelector('.brudnopis')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
  await esc();
  expect(zamknij).not.toHaveBeenCalled();
  await esc();
  expect(zamknij).toHaveBeenCalledOnce();
});

it.each([['zamknięte', 'cke-2020-czerwiec#6', 'Brudnopis', 'Wróć do zadania', false], ['otwarte', 'cke-2020-lipiec#17', 'Twoje rozwiązanie', 'Zapisz i wróć', true]] as const)('zadanie %s: ten sam edytor, inny nagłówek i powrót', async (_n, klucz, naglowek, powrot, ocena) => {
  await otworz(klucz);
  expect(document.querySelector('.b-naglowek strong')!.textContent).toBe(naglowek);
  expect(przycisk(powrot)).toBeDefined();
  expect(document.body.textContent!.includes('ocenione dopiero po oddaniu')).toBe(ocena);
  expect(document.body.textContent).not.toContain('Tego nie oceniamy');
  expect(przycisk('Tekst')).toBeDefined();
  expect(przycisk('Oddaj')).toBeUndefined();
});

it('tekst: Enter daje następny wiersz pod spodem, a spóźnione zgłoszenie z MathLive nie zmienia aktywnego', async () => {
  const zapis: { tex: string; podpis?: string }[][] = [];
  await act(async () => root.render(createElement(Brudnopis, { task: findTask('cke-2020-lipiec#16')!.task, poczatek: [], onZmiana: (w) => zapis.push(w), onZamknij: () => undefined })));
  const pola = () => [...document.querySelectorAll<HTMLElement & { value: string }>('.b-pole > div')];
  const enter = (el: Element) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  pola()[0].value = 'a+b';
  await enter(pola()[0]);
  await act(async () => { pola()[0].dispatchEvent(new Event('input')); }); // dopiero po Enterze
  await kliknij(przycisk('Tekst')!);
  const t = document.querySelector('textarea')!;
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(t, 'Ponieważ suma wynosi 180°'); t.dispatchEvent(new Event('input', { bubbles: true })); });
  await enter(t);
  expect(document.querySelector('textarea')).toBeNull();
  await kliknij(przycisk('Tekst')!);
  expect(zapis.at(-1)).toEqual([{ tex: 'a+b' }, { tex: '', podpis: 'Ponieważ suma wynosi 180°' }, { tex: '' }]);
  expect([...document.querySelectorAll('.b-wiersz')].findIndex((w) => w.querySelector('textarea'))).toBe(2);
});
