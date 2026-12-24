// @vitest-environment jsdom
// Wskazówki do zadań zamkniętych z arkuszy (B-46): pierwszy krok, bez odpowiedzi, tylko w ćwiczeniach.
import katex from 'katex';
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TaskView } from '../src/components/TaskView';
import { WSKAZOWKI, wskazowka } from '../src/data/wskazowki';
import { findTask, keyOf } from '../src/lib/daily';
import { zestawUrl } from '../src/lib/practice';
import { SHEETS, TRENINGOWE } from '../src/data/sheets';
import { dayKey, store } from '../src/lib/store';
import Daily from '../src/pages/Daily';
import Practice from '../src/pages/Practice';
import Zestaw from '../src/pages/Zestaw';

const zadania = new Map(SHEETS.flatMap((s) => s.tasks.map((t) => [t.id, t] as const)));

it('każda należy do zadania zamkniętego i nie podaje dobrej odpowiedzi', () => {
  for (const [id, tekst] of Object.entries(WSKAZOWKI)) {
    const t = zadania.get(id)!;
    expect(t, id).toBeDefined();
    expect(t.kind, id).not.toBe('open');
    expect(tekst.length, id).toBeLessThan(170);
    expect((tekst.match(/\$/g) ?? []).length % 2, id).toBe(0);
    const dobre = t.kind === 'choice' ? [t.options.find((o) => o.label === t.answer)!.text]
      : t.kind === 'pair' ? t.pairs.map((p) => p.options.find((o) => o.label === p.answer)!.text) : [];
    for (const d of dobre) expect(tekst, id).not.toContain(d);
  }
});

it('ma ją każde zadanie zamknięte do ćwiczeń, a wzory się renderują', () => {
  const zamkniete = TRENINGOWE.flatMap((s) => s.tasks).filter((t) => t.kind !== 'open');
  expect(zamkniete.filter((t) => !wskazowka(t)).map((t) => t.id)).toEqual([]);
  for (const [id, tekst] of Object.entries(WSKAZOWKI))
    for (const [, wzor] of tekst.matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(wzor, { throwOnError: true, strict: 'error' }), id).not.toThrow();
});

const SHEET = 'cke-2023-maj';
const KEY = keyOf(SHEET, 9); // ostrosłup i graniastosłup
let root: Root;
let box: HTMLElement;
const klik = (tekst: string) => act(() => { [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === tekst)!.click(); });
const pokaz = (el: ReactElement, path = '/') => act(() => root.render(createElement(MemoryRouter, { initialEntries: [path] }, el)));
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
  localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => { act(() => root.unmount()); box.remove(); });

const ekrany: [string, () => void][] = [
  ['Dzisiejsze 20 minut', () => { store.saveDaily({ date: dayKey(), keys: [KEY], done: {} }); pokaz(createElement(Daily)); }],
  ['zestaw', () => pokaz(createElement(Zestaw), zestawUrl([KEY]))],
  ['pojedyncze ćwiczenie', () => pokaz(createElement(Routes, null, createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) })), `/cwicz/${SHEET}/9`)],
];
describe.each(ekrany)('%s', (_n, otworz) => {
  it.each([[true, 2], [false, 3]])('podpowiedź na życzenie: %s, pudełko powtórek: %i', (zPodpowiedzia, pudelko) => {
    otworz();
    expect(box.querySelector('.podpowiedz')).toBeNull();
    if (zPodpowiedzia) {
      klik('Pokaż podpowiedź');
      expect(box.querySelector('.podpowiedz')!.textContent).toContain('Ile podstaw ma graniastosłup?');
    }
    act(() => { box.querySelectorAll<HTMLElement>('[role=radio]')[1].click(); }); // B, dobra
    klik('Sprawdź');
    expect(store.getTaskLog()[KEY].box).toBe(pudelko);
  });
});

it('w pełnym arkuszu wskazówki nie ma', () => {
  pokaz(createElement(TaskView, { task: findTask(KEY)!.task, answer: undefined, onAnswer: () => undefined, reveal: false }));
  expect(box.textContent).not.toContain('podpowiedź');
});
