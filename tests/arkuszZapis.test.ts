// @vitest-environment jsdom
// Autozapis i oddanie arkusza (B-24): zegar odświeża ekran co sekundę i nie może zerować zapisu.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SheetSolve from '../src/pages/SheetSolve';
import { store } from '../src/lib/store';

const ID = 'cke-2025-czerwiec';
let root: Root;
let box: HTMLElement;

const przyciski = (t: string) => [...box.querySelectorAll('button')].filter((b) => b.textContent?.includes(t));
const klik = (b: Element) => act(() => b.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const czas = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  window.scrollTo = () => undefined;
  localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(createElement(MemoryRouter, { initialEntries: [`/arkusze/${ID}`] },
    createElement(Routes, null, createElement(Route, { path: '/arkusze/:id', element: createElement(SheetSolve) })))));
  klik(przyciski('Rozpocznij arkusz')[0]);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
});

describe('autozapis arkusza', () => {
  it('zapisuje odpowiedź zaraz po zaznaczeniu', () => {
    klik(box.querySelector('button.opt')!);
    czas(500);
    expect(store.getProgress(ID)?.answers[1]).toBe('A');
  });
  it('zapisuje zegar mimo odświeżania co sekundę', () => {
    for (let i = 0; i < 31; i++) czas(1000);
    expect(store.getProgress(ID)!.secondsLeft).toBeLessThanOrEqual(125 * 60 - 28);
  });
  it('zapisuje przy wyjściu ze strony', () => {
    klik(box.querySelector('button.opt')!);
    act(() => root.unmount());
    expect(store.getProgress(ID)?.answers[1]).toBe('A');
    root = createRoot(box);
  });
});

describe('oddanie arkusza', () => {
  it('oba przyciski najpierw pytają, a po oddaniu postęp ma znacznik „oddane”', () => {
    for (const i of [0, 1]) {
      klik(przyciski('Oddaj arkusz')[i]);
      expect(przyciski('bez odpowiedzi. Oddać?')).toHaveLength(1);
      klik(przyciski('bez odpowiedzi. Oddać?')[0]); // podwójne dotknięcie
      expect(store.getAttempts()).toHaveLength(0);
      czas(6500);
      expect(przyciski('Oddaj arkusz')).toHaveLength(2);
    }
    klik(przyciski('Oddaj arkusz')[1]);
    czas(1000);
    klik(przyciski('bez odpowiedzi. Oddać?')[0]);
    czas(20000);
    expect(store.getAttempts()).toHaveLength(1);
    expect(store.getProgress(ID)?.oddane).toBe(true);
  });
});
