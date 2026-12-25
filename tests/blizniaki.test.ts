// @vitest-environment jsdom
// Zadania z szablonów (B-28). Zły klucz uczy błędu, więc każde zadanie liczymy tu drugi raz z samej treści,
// osobnym kalkulatorem, bez korzystania z liczb, z których szablon je ułożył.
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import katex from 'katex';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SHEETS, getSheet, isProbny } from '../src/data/sheets';
import { TEMATY, tematZadania } from '../src/data/tematy';
import type { ChoiceTask } from '../src/data/types';
import { blizniak, cwiczoneSzablony, kluczPowtorki, kluczSzablonu, SZABLONY, SZABLONY_Z_LUK, zSzablonu } from '../src/lib/blizniaki';
import { buildDaily, findTask, record, type TaskLog } from '../src/lib/daily';
import { buildMapa } from '../src/lib/mapa';
import { recordOne, todaySet, zestawUrl } from '../src/lib/practice';
import { buildRaport } from '../src/lib/raportDzialow';
import { buildReport, trapFor } from '../src/lib/report';
import { dayKey, store } from '../src/lib/store';
import { stanTematow, zestawZTematu } from '../src/lib/tematy';
import Daily from '../src/pages/Daily';
import Zestaw from '../src/pages/Zestaw';

/** Mały kalkulator wzorów: + - \cdot : ^ \frac \sqrt[3] nawiasy, liczby mieszane, przecinek dziesiętny. */
function licz(tex: string): number {
  const s = tex.replace(/\$|\s|\\left|\\right/g, '').replace(/\{,\}/g, '.').replace(/\\dfrac/g, '\\frac');
  let i = 0;
  const jest = (t: string) => s.startsWith(t, i) && ((i += t.length), true);
  const grupa = () => { if (!jest('{')) throw new Error(`{ w ${tex}`); const v = suma(); if (!jest('}')) throw new Error(`} w ${tex}`); return v; };
  const ulamek = () => { const a = grupa(); return a / grupa(); };
  function atom(): number {
    if (jest('(')) { const v = suma(); if (!jest(')')) throw new Error(`) w ${tex}`); return v; }
    if (jest('\\frac')) return ulamek();
    if (jest('\\pi')) return Math.PI;
    if (jest('\\sqrt[3]')) return Math.cbrt(grupa());
    if (jest('\\sqrt')) return Math.sqrt(grupa());
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`Nie rozumiem „${s.slice(i)}” w ${tex}`);
    i += m[0].length;
    if (jest('\\frac')) return Number(m[0]) + ulamek(); // liczba mieszana
    return Number(m[0]);
  }
  const potega = () => { const a = atom(); return jest('^') ? a ** grupa() : a; };
  function iloczyn(): number {
    let v = potega();
    for (;;) {
      if (jest('\\cdot')) v *= potega();
      else if (jest(':')) v /= potega();
      else if (s.startsWith('\\sqrt', i) || s.startsWith('\\pi', i)) v *= potega();
      else return v;
    }
  }
  function suma(): number {
    let v = jest('-') ? -iloczyn() : iloczyn();
    for (;;) { if (jest('+')) v += iloczyn(); else if (jest('-')) v -= iloczyn(); else return v; }
  }
  const v = suma();
  if (i !== s.length) throw new Error(`Zostało „${s.slice(i)}” w ${tex}`);
  return v;
}
const bliskie = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-9);
const wzory = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);

const KOLA = new Set(['dlugosc-okregu', 'pole-kola', 'promien-z-dlugosci', 'promien-z-pola', 'pole-figury-z-kolem', 'obwod-figury-z-polokregiem', 'kolo-w-praktyce']);

/** Zadania o kole: wynik policzony od nowa z liczb w treści. */
function wynikKola(t: ChoiceTask): number {
  const tresc = t.intro.join(' ');
  const q = t.stem!;
  const n = wzory(tresc).filter((w) => /^\d+(\\pi)?$/.test(w)).map((w) => parseInt(w, 10));
  const kolo = (r: number) => Math.PI * r ** 2;
  if (/obrotów/.test(q)) return (3.14 * n[0] * 100) / 100; // 100 obrotów, z cm na m
  if (/^Trawnik/.test(tresc)) return 3.14 * n[0] ** 2;
  if (/rozcięto wzdłuż średnicy/.test(tresc)) return Math.PI * n[0] + 2 * n[0];
  if (/wspólny środek/.test(tresc)) return kolo(n[0]) - kolo(n[1]);
  if (/^Z kwadratu/.test(tresc)) return n[0] ** 2 - kolo(n[0] / 2);
  if (/dwóch półkoli/.test(tresc)) return 2 * n[0] + Math.PI * n[2];
  if (/z półkola/.test(tresc)) return /^Obwód/.test(q) ? n[0] + 2 * n[1] + (Math.PI * n[2]) / 2 : n[0] * n[1] + kolo(n[2] / 2) / 2;
  if (/^Długość okręgu/.test(tresc)) return /^Promień/.test(q) ? n[0] / 2 : n[0];
  if (/^Pole koła/.test(tresc)) return (/^Promień/.test(q) ? 1 : 2) * Math.sqrt(n[0]);
  const r = /^Średnica/.test(tresc) ? n[0] / 2 : n[0];
  return /^Pole/.test(q) ? kolo(r) : 2 * Math.PI * r;
}

/** Czy opcja jest prawdziwa, policzone tylko z treści zadania. */
function prawdziwa(id: string, t: ChoiceTask, text: string): boolean {
  if (KOLA.has(id)) return bliskie(licz(wzory(text)[0]), wynikKola(t));
  if (id === 'najwiekszy-szescian') {
    let zostalo = licz(wzory(t.intro[0])[0]);
    let k = 1;
    while ((k + 1) ** 3 <= zostalo) k++;
    zostalo -= k ** 3;
    return licz(text) === zostalo;
  }
  if (id === 'miedzy-liczbami') {
    const x = licz(wzory(t.stem!)[0]);
    const [a, b] = wzory(text).map(licz);
    return a < x && x < b;
  }
  if (id === 'ile-liczb') {
    const [a, , b] = wzory(t.stem!)[1].split('<');
    let n = 0;
    for (let k = 0; k < 1000; k++) if (licz(a) < k && k < licz(b)) n++;
    return licz(text) === n;
  }
  return bliskie(licz(text), licz(wzory(t.stem!)[0]));
}

describe('kalkulator w teście', () => {
  it('liczy znane przykłady', () => {
    expect(licz('$-2^{2} + 2^{3}$')).toBe(4);
    expect(licz('(-2)^{3}')).toBe(-8);
    expect(licz('\\sqrt{6\\frac{1}{4}}')).toBe(2.5);
    expect(licz('3\\sqrt{16} - \\sqrt[3]{27}')).toBeCloseTo(9);
    expect(licz('\\frac{2^{3} \\cdot 2^{4}}{2^{5}}')).toBe(4);
    expect(licz('12{,}5')).toBe(12.5);
    expect(licz('70 + \\frac{1}{2} \\cdot \\pi \\cdot 5^{2} - 2\\pi')).toBeCloseTo(70 + 10.5 * Math.PI);
  });
});

// Szablony z wypisaną przestrzenią (fala A) sprawdza w całości tests/falaA.test.ts.
describe.each(SZABLONY.filter((s) => !s.przestrzen).map((s) => [s.id, s] as const))('szablon %s', (id, s) => {
  const zadania = Array.from({ length: 500 }, (_, i) => zSzablonu(s, String(i)));
  it('500 losowań: dokładnie jedna prawdziwa odpowiedź i to ona jest w kluczu', () => {
    for (const t of zadania) {
      expect(t.options.map((o) => o.label)).toEqual(['A', 'B', 'C', 'D']);
      expect(new Set(t.options.map((o) => o.text)).size).toBe(4);
      expect(t.options.filter((o) => prawdziwa(id, t, o.text)).map((o) => o.label), `${t.stem} ${JSON.stringify(t.options)}`).toEqual([t.answer]);
    }
  }, 20_000); // na GitHubie „ile-liczb” trwa ponad 5 s
  it('równości w wyjaśnieniach i opisach błędów są prawdziwe', () => {
    for (const t of zadania) for (const tekst of [...t.explanation, ...Object.values(t.bledy!)]) for (const w of wzory(tekst)) {
      if (/\\ldots|\bn\b/.test(w)) continue;
      const czesci = w.split(/(=|<|>|\\approx)/);
      for (let i = 1; i < czesci.length; i += 2) {
        if (czesci[i] === '\\approx' || [czesci[i - 1], czesci[i + 1]].some((x) => /(?<![\\a-zA-Z])[a-zA-Z](?![a-zA-Z])/.test(x))) continue; // przybliżenie albo wzór z literą
        const [a, b] = [licz(czesci[i - 1]), licz(czesci[i + 1])];
        expect(czesci[i] === '=' ? bliskie(a, b) : czesci[i] === '<' ? a < b : a > b, `${w} (${t.stem})`).toBe(true);
      }
    }
  });
  it('każda zła odpowiedź ma opis, a podpowiedź nie zdradza wyniku', () => {
    for (const t of zadania) {
      const dobra = t.options.find((o) => o.label === t.answer)!.text;
      expect(t.podpowiedz).toBeTruthy();
      expect(t.podpowiedz).not.toContain(dobra);
      for (const o of t.options) if (o.label !== t.answer) expect(trapFor(t, [o.label])).toBeTruthy();
      expect(trapFor(t, [t.answer])).toBeUndefined();
    }
  });
  it('wzory się rysują, a liczby są różne', () => {
    for (const t of zadania.slice(0, 60)) for (const x of [...t.intro, t.stem!, t.podpowiedz!, ...t.explanation, ...Object.values(t.bledy!), ...t.options.map((o) => o.text)]) {
      expect(x).not.toMatch(/NaN|undefined|Infinity/);
      expect(x.split('$').length % 2, x).toBe(1);
      for (const w of wzory(x)) expect(() => katex.renderToString(w, { throwOnError: true })).not.toThrow();
    }
    expect(new Set(zadania.map((t) => t.intro.join() + t.stem)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(zadania.map((t) => t.answer)).size).toBe(4); // dobra odpowiedź nie stoi zawsze w tym samym miejscu
  });
  it('ma temat, a zadania CKE do zastąpienia istnieją i nie są z próbnych', () => {
    expect(tematZadania(zadania[0])).toBeDefined();
    for (const k of s.dla) {
      const p = findTask(k);
      expect(p, k).toBeDefined();
      expect(isProbny(p!.sheet.id)).toBe(false);
      expect(p!.task.kind).not.toBe('open');
      expect(p!.task.dzialy[0]).toBe(s.dzial);
    }
  });
});

const D = 'potegi-pierwiastki' as const;

describe('szablony w aplikacji', () => {
  it('jedno zadanie CKE ma najwyżej jeden szablon', () => {
    const k = SZABLONY.flatMap((s) => s.dla);
    expect(new Set(k).size).toBe(k.length);
  });
  it('klucz odtwarza to samo zadanie, a bliźniak zmienia liczby dopiero następnego dnia', () => {
    const k = kluczSzablonu(SZABLONY[0], 123);
    expect(findTask(k)!.task).toEqual(findTask(k)!.task);
    const c = SZABLONY[0].dla[0];
    expect(blizniak(c, '2026-12-22')).toEqual(blizniak(c, '2026-12-22'));
    expect(blizniak(c, '2026-12-22')!.task).not.toEqual(blizniak(c, '2026-12-29')!.task);
    expect(blizniak(c, '2026-12-22')!.key).toBe(c);
    expect(blizniak('cke-2025-maj#1', '2026-12-22')).toBeUndefined();
    expect(findTask('szablon-nie-ma#1')).toBeUndefined();
  });
  it('każdy temat działu daje pełny zestaw także wtedy, gdy zadania CKE są już zrobione', () => {
    let log: TaskLog = {};
    for (const p of TEMATY[D].flatMap((t) => zestawZTematu(D, t.id, {}, '2026-12-01', [], undefined, 99))) log = record(log, kluczPowtorki(p), 1, '2026-12-01');
    for (const t of TEMATY[D]) {
      const keys = zestawZTematu(D, t.id, log, '2026-12-22');
      expect(keys).toHaveLength(5);
      expect(keys.every((k) => k.startsWith('szablon-'))).toBe(true);
      expect(new Set(keys.map((k) => { const x = findTask(k)!.task as ChoiceTask; return x.intro.join() + x.stem; })).size).toBe(5);
    }
  });
  it('szablon z błędem wraca do zestawu dziennego i liczy się na mapie, w temacie i u rodzica', () => {
    const s = SZABLONY[0];
    const log = record({}, kluczSzablonu(s), 0, '2026-12-10');
    expect(cwiczoneSzablony(log)).toHaveLength(1);
    expect(buildDaily(log, '2026-12-22').keys).toContain(kluczSzablonu(s));
    expect(buildMapa(log)[D]).toMatchObject({ tried: 1, ok: 0 });
    expect(stanTematow(D, log).find((x) => x.polecany)).toMatchObject({ tried: 1, ok: 0 });
    const now = new Date('2026-12-22T12:00:00Z');
    const w = buildRaport([{ k: 'odp', at: '2026-12-22T10:00:00Z', key: kluczSzablonu(s, 55), score: 1 }], [], now);
    expect(w.find((x) => x.dzial === D)!.tydzien.odp).toBe(1);
  });
  it('koło: temat bez zadań CKE w ćwiczeniach daje pełny zestaw, a rysunek ma opis ze wszystkimi wymiarami', () => {
    const keys = zestawZTematu('figury-plaskie', 'kolo', {}, '2026-12-22');
    expect(keys).toHaveLength(5);
    expect(keys.every((k) => k.startsWith('szablon-'))).toBe(true);
    const zRysunkiem = SZABLONY.filter((s) => KOLA.has(s.id)).flatMap((s) => Array.from({ length: 100 }, (_, i) => zSzablonu(s, String(i)))).filter((t) => t.figure);
    expect(zRysunkiem.length).toBeGreaterThan(100);
    for (const t of zRysunkiem) for (const w of wzory(t.intro[0])) expect(t.figure!.alt).toContain(w);
  });
  it('dobra odpowiedź po podpowiedzi wraca po 7 dniach, bez podpowiedzi po 21', () => {
    expect(record({}, 'a#1', 1, '2026-12-01', true)['a#1']).toMatchObject({ box: 2, due: '2026-12-08', correct: 1 });
    expect(record({}, 'a#1', 1, '2026-12-01')['a#1']).toMatchObject({ box: 3 });
    expect(record({}, 'a#1', 0, '2026-12-01', true)['a#1']).toMatchObject({ box: 1 });
  });
});

describe('tematy bez zadań CKE w ćwiczeniach', () => {
  const dzien = (i: number) => dayKey(new Date(2026, 11, 23 + i, 12));
  const nowe = (keys: string[], log: TaskLog) => keys.filter((k) => KOLA.has(k.slice('szablon-'.length).split('#')[0]) && !log[k]);
  it('to dziś dokładnie szablony koła', () => {
    expect(new Set(SZABLONY_Z_LUK.map((s) => s.id))).toEqual(KOLA);
  });
  it.each([['wszystko dobrze', 1], ['wszystko źle', 0]])('całe koło wchodzi do zestawów przed pierwszym próbnym, najwyżej jedno nowe na raz: %s', (_n, score) => {
    let log: TaskLog = {};
    const kiedy: number[] = [];
    for (let i = 0; i < 40; i++) {
      const set = buildDaily(log, dzien(i), undefined, { zLuk: true, focus: 'figury-plaskie' });
      expect(set.keys).toHaveLength(6);
      const n = nowe(set.keys, log);
      expect(n.length).toBeLessThanOrEqual(1);
      if (n.length) kiedy.push(i);
      for (const k of set.keys) log = record(log, k, score, dzien(i));
    }
    expect(SZABLONY_Z_LUK.every((s) => log[kluczSzablonu(s)])).toBe(true);
    expect(kiedy).toHaveLength(SZABLONY_Z_LUK.length);
    kiedy.slice(1).forEach((d, i) => expect(d - kiedy[i]).toBeGreaterThanOrEqual(3));
  });
  it('zestaw dnia ma koło, ale nie w finiszu', () => {
    localStorage.clear();
    expect(nowe(todaySet('2027-01-04').keys, {})).toHaveLength(1);
    localStorage.clear();
    expect(nowe(todaySet('2027-04-28').keys, {})).toHaveLength(0);
  });
  it('bliźniak nigdy nie ma tych samych liczb co przykład przed nim', () => {
    const t = (k: string, d?: string) => { const x = (d ? blizniak(k, d)! : findTask(k)!).task as ChoiceTask; return x.intro.join() + x.stem + (x.figure?.alt ?? '') + x.options.map((o) => o.text).join('|'); };
    for (const s of SZABLONY) for (let i = 0; i < 60; i++) expect(t(kluczSzablonu(s), dzien(i))).not.toBe(t(kluczSzablonu(s)));
  });
  it('po błędzie z półkolem w próbnym „Ćwicz teraz” zaczyna od koła', () => {
    const s = getSheet('cke-2026-grudzien')!;
    const odp = (zle: number[]) => Object.fromEntries(s.tasks.map((t) => [t.number,
      t.kind === 'open' ? { awarded: zle.includes(t.number) ? 0 : t.points, source: 'ai' as const }
        : t.kind === 'choice' ? (zle.includes(t.number) ? t.options.find((o) => o.label !== t.answer)!.label : t.answer)
          : t.kind === 'pair' ? t.pairs.map((p) => p.answer) : t.statements.map((x) => x.answer)]));
    const klucze = (zle: number[]) => buildReport(s, odp(zle), SHEETS).focus[0].practice.map((p) => `${p.sheetId}#${p.number}`);
    const samo = klucze([14]);
    expect(samo).toHaveLength(5);
    expect(samo.every((k) => k.startsWith('szablon-') && findTask(k))).toBe(true);
    expect(samo[0]).toContain('pole-figury-z-kolem');
    const razem = klucze([14, 10]);
    expect(razem).toHaveLength(5);
    expect(razem.filter((k) => k.startsWith('szablon-'))).toHaveLength(2);
    expect(klucze([10]).some((k) => k.startsWith('szablon-'))).toBe(false);
  });
});

describe('ekrany', () => {
  let root: Root;
  let box: HTMLElement;
  const pokaz = (el: Parameters<typeof createElement>[0], path = '/') => act(() => root.render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(el))));
  const klik = (tekst: string) => act(() => { [...box.querySelectorAll('button')].find((b) => b.textContent!.trim().startsWith(tekst))!.click(); });
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
    localStorage.clear();
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
  });
  afterEach(() => { act(() => root.unmount()); box.remove(); });

  it('zestaw: podpowiedź na życzenie, wynik w jednym wpisie szablonu', () => {
    const k = kluczSzablonu(SZABLONY[0], 7);
    const t = findTask(k)!.task as ChoiceTask;
    pokaz(Zestaw, zestawUrl([k]));
    expect(box.textContent).not.toContain('Podpowiedź');
    klik('Pokaż podpowiedź');
    expect(box.textContent).toContain('Podpowiedź');
    klik(t.answer);
    klik('Sprawdź');
    expect(store.getTaskLog()).toEqual({ [kluczSzablonu(SZABLONY[0])]: expect.objectContaining({ box: 2, correct: 1 }) });
    expect(store.getEvents().filter((e) => e.k === 'odp')).toMatchObject([{ key: k, score: 1 }]);
  });
  it('nowy temat w zestawie dziennym: przykład, potem zadanie z innymi liczbami, powrót po 7 dniach', () => {
    const k = kluczSzablonu(SZABLONY_Z_LUK[0]);
    const dzis = dayKey();
    store.saveDaily({ date: dzis, keys: [k], done: {} });
    pokaz(Daily);
    expect(box.textContent).toContain('nowy temat');
    expect(box.textContent).toContain('Najpierw przykład');
    klik('Teraz Twoje zadanie');
    klik((blizniak(k, dzis)!.task as ChoiceTask).answer);
    klik('Sprawdź');
    expect(box.textContent).toContain('1/1 pkt');
    expect(box.textContent).not.toContain('powtórka');
    expect(store.getTaskLog()[k]).toMatchObject({ box: 2, seen: 1 });
  });
  it('powtórka: najpierw oryginał z rozwiązaniem, potem nowe liczby, wynik pod kluczem oryginału', () => {
    const c = SZABLONY[0].dla[0];
    recordOne(c, 0, '2026-12-01');
    const dzis = dayKey();
    store.saveDaily({ date: dzis, keys: [c], done: {} });
    const t = blizniak(c, dzis)!.task as ChoiceTask;
    pokaz(Daily);
    expect(box.textContent).toContain('Najpierw przykład');
    klik('Teraz Twoje zadanie');
    expect(box.textContent).toContain('powtórka · nowe liczby');
    expect(box.querySelectorAll('.opts .opt')).toHaveLength(4);
    klik(t.answer);
    klik('Sprawdź');
    expect(box.textContent).toContain('1/1 pkt'); // po sprawdzeniu nadal bliźniak, a nie oryginał
    expect(store.getTaskLog()[c]).toMatchObject({ box: 2 });
    expect(store.getDailyAll()[dzis].done).toEqual({ [c]: 1 });
  });
});
