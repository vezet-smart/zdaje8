// @vitest-environment jsdom
// Ćwiczenie wybranego działu (B-28).
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isProbny } from '../src/data/sheets';
import { TEMATY, tematZadania } from '../src/data/tematy';
import { DZIALY, type Dzial } from '../src/data/types';
import { allTasks, findTask, record, type TaskLog } from '../src/lib/daily';
import { SZABLONY } from '../src/lib/blizniaki';
import { loadDemo } from '../src/lib/demoData';
import { stanTematow, zestawZTematu } from '../src/lib/tematy';
import DzialPage from '../src/pages/Dzial';
import StudentHome from '../src/pages/StudentHome';
import Zestaw from '../src/pages/Zestaw';

const pool = allTasks();
const dzialy = Object.keys(DZIALY) as Dzial[];
const D: Dzial = 'potegi-pierwiastki';
const zad = (id: string) => pool.filter((p) => p.task.dzialy[0] === D && tematZadania(p.task)?.id === id && !isProbny(p.sheet.id));

describe('tematy: dane', () => {
  it('każde zadanie ma dokładnie jeden temat w swoim dziale', () => {
    const zle = pool.filter((p) => TEMATY[p.task.dzialy[0]].filter((t) => t.skills.includes(p.task.skill ?? '')).length !== 1);
    expect(zle.map((p) => `${p.key}: ${p.task.skill}`)).toEqual([]);
  });
  it('dział ma 3–6 tematów, a na listach nie ma umiejętności bez zadań', () => {
    for (const d of dzialy) {
      expect(TEMATY[d].length).toBeGreaterThanOrEqual(3);
      expect(TEMATY[d].length).toBeLessThanOrEqual(6);
      const uzyte = new Set([...pool.map((p) => p.task), ...SZABLONY.map((s) => ({ dzialy: [s.dzial], skill: s.skill }))].filter((t) => t.dzialy[0] === d).map((t) => t.skill));
      expect(TEMATY[d].flatMap((t) => t.skills).filter((s) => !uzyte.has(s))).toEqual([]);
    }
  });
});

describe('zestaw z tematu', () => {
  it('w każdym temacie bez historii daje nowe zadania z tego tematu, bez egzaminów próbnych', () => {
    for (const d of dzialy) for (const t of TEMATY[d]) {
      const keys = zestawZTematu(d, t.id, {}, '2026-12-22');
      expect(keys.length, `${d}/${t.id}`).toBeGreaterThanOrEqual(3);
      expect(keys.length).toBeLessThanOrEqual(5);
      expect(new Set(keys).size).toBe(keys.length);
      for (const k of keys) {
        const p = findTask(k)!;
        expect(tematZadania(p.task)).toBe(t);
        expect(isProbny(p.sheet.id)).toBe(false);
      }
    }
  });
  it('najpierw błędy, najdawniejsze na początku, a dzisiejsze na końcu', () => {
    const [a, b, c, dobre] = zad('potegi-dzialania');
    let log: TaskLog = {};
    log = record(log, a.key, 0, '2026-12-20');
    log = record(log, b.key, 0, '2026-12-10');
    log = record(log, c.key, 0, '2026-12-22');
    log = record(log, dobre.key, 1, '2026-12-01');
    const keys = zestawZTematu(D, 'potegi-dzialania', log, '2026-12-22');
    expect(keys.slice(0, 2)).toEqual([b.key, a.key]);
    expect(keys).not.toContain(c.key);
    expect(keys).not.toContain(dobre.key);
  });
  it('pomija zadania czekające w zestawie dziennym', () => {
    const k = zestawZTematu(D, 'szacowanie', {}, '2026-12-22')[0];
    expect(zestawZTematu(D, 'szacowanie', {}, '2026-12-22', [k])).not.toContain(k);
  });
  it('zadanie z próbnego wraca dopiero, gdy uczeń je już robił', () => {
    const p = pool.find((x) => isProbny(x.sheet.id) && x.task.dzialy[0] === D && x.task.kind !== 'open')!;
    const t = tematZadania(p.task)!.id;
    expect(zestawZTematu(D, t, {}, '2026-12-22', [], pool, 99)).not.toContain(p.key);
    expect(zestawZTematu(D, t, record({}, p.key, 0, '2026-12-01'), '2026-12-22')[0]).toBe(p.key);
  });
});

describe('polecany temat', () => {
  const polecany = (log: TaskLog) => stanTematow(D, log).filter((s) => s.polecany).map((s) => s.temat.id);
  it('bez historii pierwszy, po błędach ten z największą ich liczbą', () => {
    expect(polecany({})).toEqual([TEMATY[D][0].id]);
    let log: TaskLog = {};
    for (const p of zad('szacowanie').slice(0, 2)) log = record(log, p.key, 0, '2026-12-01');
    log = record(log, zad('pierwiastki')[0].key, 0, '2026-12-01');
    expect(polecany(log)).toEqual(['szacowanie']);
  });
  it('nic nie poleca, gdy wszystko sprawdzone i bez błędów', () => {
    let log: TaskLog = {};
    for (const t of TEMATY[D]) log = record(log, zad(t.id)[0].key, 1, '2026-12-01');
    expect(polecany(log)).toEqual([]);
  });
});

describe('ekrany', () => {
  let root: Root;
  let box: HTMLElement;
  const otworz = (path: string) => act(() => root.render(createElement(MemoryRouter, { initialEntries: [path], key: path },
    createElement(Routes, null,
      createElement(Route, { path: '/uczen', element: createElement(StudentHome) }),
      createElement(Route, { path: '/dzial/:id?', element: createElement(DzialPage) }),
      createElement(Route, { path: '/zestaw', element: createElement(Zestaw) })))));
  const klik = (sel: string) => act(() => { box.querySelector(sel)!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
  });
  afterEach(() => { act(() => root.unmount()); box.remove(); });

  it('ze strony startowej w trzech dotknięciach do zadania', () => {
    otworz('/uczen');
    klik('a[href="/dzial"]');
    klik(`a[href="/dzial/${D}"]`);
    expect(box.querySelectorAll('.polecany')).toHaveLength(1);
    klik('.temat.polecany');
    expect(box.textContent).toContain(`Ćwicz: ${TEMATY[D][0].nazwa}`);
    expect(box.textContent).toContain('Zadanie 1 z 5');
  });
  it('każdy dział otwiera się z danymi, a nieznany pokazuje wybór działu', () => {
    loadDemo('tomek');
    for (const d of dzialy) {
      otworz(`/dzial/${d}`);
      expect(box.querySelectorAll('.temat')).toHaveLength(TEMATY[d].length);
    }
    otworz('/dzial/nie-ma');
    expect(box.textContent).toContain('Co chcesz poćwiczyć?');
  });
});
