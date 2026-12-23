// @vitest-environment jsdom
// Lekka strona startowa (B-39): nowa osoba nie pobiera arkuszy ani Firebase, zanim coś zobaczy.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dayKey, EXAM_DATE, terminyProbnych } from '../src/lib/daty';
import { buildPlan } from '../src/lib/plan';
import { zapamietajKonto, znanaOsoba } from '../src/lib/wejscie';
import Wejscie from '../src/Wejscie';

const { zamontowana } = vi.hoisted(() => ({ zamontowana: { razy: 0 } }));
vi.mock('../src/App', async () => {
  const { createElement: h, useEffect } = await import('react');
  return { default: () => { useEffect(() => { zamontowana.razy++; }, []); return h('p', null, 'CAŁA APLIKACJA'); } };
});

/** Wszystkie pliki, które przeglądarka pobierze od razu: zwykłe importy, bez typów i bez import(). */
function odRazu(start: string): string[] {
  const widziane = new Set<string>();
  const idz = (plik: string) => {
    if (widziane.has(plik)) return;
    widziane.add(plik);
    const kod = readFileSync(plik, 'utf8');
    for (const m of kod.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;]*?\sfrom\s+)?'([^']+)'/gm)) {
      if (!m[1].startsWith('.')) { widziane.add(m[1]); continue; }
      const baza = resolve(dirname(plik), m[1].replace(/\.js$/, ''));
      const cel = [baza + '.ts', baza + '.tsx'].find(existsSync);
      if (cel) idz(cel);
    }
  };
  idz(resolve(start));
  return [...widziane];
}

describe('co pobiera strona startowa', () => {
  it('bez arkuszy, banku błędów, Firebase i KaTeX-a', () => {
    const pliki = odRazu('src/main.tsx');
    expect(pliki.some((p) => p.endsWith('/pages/Landing.tsx'))).toBe(true);
    expect(pliki.filter((p) => /arkusze\/|data\/(sheets|bledy|tematy)|firebase|katex|lib\/(store|sync|sesja|xp)\.ts/.test(p))).toEqual([]);
    // Ten sam przegląd widzi te pliki w aplikacji, więc pusta lista wyżej coś znaczy.
    expect(odRazu('src/App.tsx').some((p) => p.endsWith('/data/bledy.ts'))).toBe(true);
    expect(odRazu('src/App.tsx')).toContain('firebase/auth');
  });
  it('terminy próbnych są takie same jak w planie', () => {
    for (const today of [dayKey(), '2027-01-10', '2027-03-21', '2027-04-30']) {
      const plan = buildPlan({ examDate: EXAM_DATE, today, attempts: [], log: {}, activity: {} });
      expect(terminyProbnych(EXAM_DATE, today)).toEqual(plan.probne.map((p) => p.date));
    }
  });
});

describe('wejście', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  let box: HTMLElement;
  let root: Root;
  let idz: (dokad: string) => void;
  const Steruj = () => { idz = useNavigate(); return null; };
  const otworz = async (adres: string) => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => { root.render(createElement(MemoryRouter, { initialEntries: [adres] }, createElement(Steruj), createElement(Wejscie))); });
    await act(async () => { await vi.dynamicImportSettled(); });
  };
  beforeEach(() => { localStorage.clear(); zamontowana.razy = 0; });
  afterEach(() => { act(() => root?.unmount()); box?.remove(); });

  it('nowa osoba: sama strona, a po kliknięciu aplikacja, która już zostaje', async () => {
    await otworz('/');
    expect(box.querySelector('h1')!.textContent).toContain('20 minut dziennie');
    expect(box.textContent).toContain('Zaloguj się');
    await act(async () => { idz('/arkusze'); await vi.dynamicImportSettled(); });
    expect(box.textContent).toContain('CAŁA APLIKACJA');
    await act(async () => { idz('/'); });
    expect(box.textContent).toContain('CAŁA APLIKACJA');
    expect(zamontowana.razy).toBe(1);
  });
  it('zalogowany albo ktoś z zapisanymi wynikami dostaje od razu aplikację', async () => {
    for (const klucz of ['zdaje8-konto', 'zdaje8:tasklog']) {
      localStorage.clear();
      localStorage.setItem(klucz, '1');
      await otworz('/');
      expect(box.textContent).toContain('CAŁA APLIKACJA');
      act(() => root.unmount());
    }
  });
  it('inny adres otwiera aplikację, a wylogowanie zapomina konto', async () => {
    await otworz('/przyklad?u=ola');
    expect(box.textContent).toContain('CAŁA APLIKACJA');
    zapamietajKonto(true);
    expect(znanaOsoba()).toBe(true);
    zapamietajKonto(false);
    expect(znanaOsoba()).toBe(false);
  });
});
