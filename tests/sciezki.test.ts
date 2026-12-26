// @vitest-environment jsdom
// Etap 2.1: każdy ekran, na którym uczeń rozwiązuje zadania, zapisuje pełny opis próby, także gdy zamknie aplikację w połowie.
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getSheet, SHEETS } from '../src/data/sheets';
import type { AnswerMap, ChoiceTask, Sheet, Task } from '../src/data/types';
import { buildAttempt } from '../src/lib/attempt';
import { blizniak, FALA_A, kluczSzablonu, SZABLONY } from '../src/lib/blizniaki';
import { findTask, pickExample } from '../src/lib/daily';
import { recordOne, zestawUrl } from '../src/lib/practice';
import { historiaProb, idTresci, mozeBycSamodzielna, wiarygodnyWynik, widzianeWArkuszu, zapiszPomoc, zapiszPorzucony } from '../src/lib/proby';
import { buildSessions } from '../src/lib/sesje';
import { dayKey, otworzPiaskownice, store, zamknijPiaskownice, type Zdarzenie } from '../src/lib/store';
import { polaczone } from '../src/lib/xp';
import { scal } from '../src/lib/zaleglosci';
import Daily from '../src/pages/Daily';
import Practice from '../src/pages/Practice';
import SheetSolve from '../src/pages/SheetSolve';
import Zestaw from '../src/pages/Zestaw';
import { doWpisania } from './atrapaEdytora';

vi.mock('../src/components/brudnopis/Brudnopis', () => import('./atrapaEdytora'));

type Odp = Extract<Zdarzenie, { k: 'odp' }>;
const odp = () => store.getEvents().filter((e): e is Odp => e.k === 'odp');
const ost = () => odp().at(-1)!;
const pomoc = () => store.getEvents().filter((e) => e.k === 'pomoc');
const historia = () => historiaProb(store.getEvents(), store.getAttempts());
const zd = (k: string) => findTask(k)!;
const KW = 'cke-2024-maj#2'; // zamknięte, bez szablonu
const OTW = 'cke-2021-czerwiec#17';
const POTEGI = SZABLONY.find((s) => s.id === 'ta-sama-podstawa')!;
const CKE = POTEGI.dla[0];

let root: Root | null = null;
let box: HTMLElement;
let ai: 'ok' | 'demo';
const przycisk = (t: string) => [...box.querySelectorAll('button')].find((b) => b.textContent!.trim().startsWith(t));
const klik = async (t: string) => { const b = przycisk(t); if (!b) throw new Error(`Brak przycisku „${t}”: ${box.textContent!.slice(0, 300)}`); await act(async () => { b.click(); }); };
const zamknij = () => { act(() => root?.unmount()); root = null; };
const pokaz = async (el: ReactElement, path = '/') => {
  zamknij();
  root = createRoot(box);
  await act(async () => root!.render(createElement(MemoryRouter, { initialEntries: [path] }, el)));
};
const zestawDnia = (keys: string[]) => { store.saveDaily({ date: dayKey(), keys, done: {} }); return pokaz(createElement(Daily)); };
const cwicz = (key: string) => { const [s, n] = key.split('#'); return pokaz(createElement(Routes, null, createElement(Route, { path: '/cwicz/:sheetId/:num', element: createElement(Practice) })), `/cwicz/${s}/${n}`); };
const zestaw = (key: string) => pokaz(createElement(Zestaw), zestawUrl([key]));
const arkusz = (id: string) => pokaz(createElement(Routes, null, createElement(Route, { path: '/arkusze/:id', element: createElement(SheetSolve) })), `/arkusze/${id}`);
const zaznacz = async (t: Task) => {
  // Wśród odpowiedzi, a nie wszystkich przycisków: „B” to też początek „Brudnopisu”.
  const o = [...box.querySelectorAll<HTMLButtonElement>('[role=radio]')].find((b) => b.textContent!.trim().startsWith((t as ChoiceTask).answer))!;
  await act(async () => { o.click(); });
  await klik('Sprawdź');
};
const wpisz = async () => {
  doWpisania.wiersze = [{ tex: 'x=8' }, { tex: '', podpis: '24 osoby' }];
  await klik('Wpisz rozwiązanie');
  await act(async () => { await vi.dynamicImportSettled(); });
  await klik('atrapa: wpisz');
  await klik('atrapa: zapisz i wróć');
  await klik('Oddaj do oceny');
};
const dobre = (s: Sheet): AnswerMap => Object.fromEntries(s.tasks.map((t) => [t.number, t.kind === 'open' ? { awarded: t.points, source: 'ai' } : t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer) : t.statements.map((x) => x.answer)]));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => undefined) as unknown as typeof window.scrollTo;
  localStorage.clear();
  sessionStorage.clear();
  ai = 'ok';
  vi.stubGlobal('fetch', async () => ({ ok: true, status: 200, json: async () => ({ points: 1, maxPoints: 3, transcription: '', criteria: [], feedback: '', unreadable: false, provider: 'x', demo: ai === 'demo' }) }));
  box = document.body.appendChild(document.createElement('div'));
});
afterEach(() => { zamknij(); box.remove(); vi.unstubAllGlobals(); vi.useRealTimers(); zamknijPiaskownice(); });

describe('aplikacja zamknięta po obejrzeniu przykładu', () => {
  const przygotuj = async () => {
    recordOne(KW, 0, '2026-12-01');
    const p = pickExample(zd(KW), store.getTaskLog(), [KW])!;
    await zestawDnia([KW]);
    return p;
  };
  it('przykład zapisuje się w chwili pokazania, a jego treść przestaje być nowa', async () => {
    const p = await przygotuj();
    zamknij(); // bez „Teraz Twoje zadanie” i bez odpowiedzi
    expect(pomoc()).toEqual([{ k: 'pomoc', at: expect.any(String), key: KW, przyklad: p.key }]);
    recordOne(p.key, 1);
    expect(ost().proba).toBe('powtorka');
  });
  it('po ponownym otwarciu nie ma drugiego wpisu, a odpowiedź niesie przykład', async () => {
    const p = await przygotuj();
    zamknij();
    await pokaz(createElement(Daily));
    await klik('Teraz Twoje zadanie');
    zamknij();
    await pokaz(createElement(Daily));
    expect(pomoc()).toHaveLength(1);
    await klik('Teraz Twoje zadanie');
    await zaznacz(zd(KW).task);
    expect(ost()).toMatchObject({ key: KW, przyklad: p.key });
  });
  it('odpowiedź tego samego zadania w ćwiczeniu też nie jest samodzielna', async () => {
    const p = await przygotuj();
    zamknij();
    await zestaw(KW);
    await zaznacz(zd(KW).task);
    expect(ost()).toMatchObject({ cw: true, przyklad: p.key });
    expect(historia().at(-1)!.przyklad).toBe(true);
  });
  it('następna odpowiedź po tej już nie dziedziczy starego przykładu', async () => {
    await przygotuj();
    zamknij();
    recordOne(KW, 1);
    recordOne(KW, 1);
    expect(ost()).not.toHaveProperty('przyklad');
  });
  it.each([['zestaw dnia', (k: string) => zestawDnia([k])], ['zestaw z mapy', zestaw], ['ćwiczenie', cwicz]] as const)('podpowiedź (%s) zostaje po zamknięciu, a kolejka powtórek działa jak dotąd', async (_n, otworz) => {
    for (const k of [KW, OTW]) {
      await otworz(k);
      await klik('Pokaż podpowiedź');
      zamknij();
      expect(pomoc().at(-1)).toMatchObject({ key: k, podpowiedz: true });
      recordOne(k, 1);
      expect(ost()).toMatchObject({ key: k, podpowiedz: true });
      expect(store.getTaskLog()[k as never]).toMatchObject({ box: 3 }); // bez zmian w algorytmie: liczy się tylko podpowiedź z tego podejścia
    }
  });
});

describe('ścieżka po ścieżce', () => {
  it('zestaw dnia: nowe zamknięte, nowe otwarte, powtórka z wariantem, pierwszy szablon', async () => {
    await zestawDnia([KW]);
    await zaznacz(zd(KW).task);
    expect(ost()).toEqual({ k: 'odp', at: expect.any(String), key: KW, score: 1, tresc: KW, proba: 'nowe' });

    await zestawDnia([OTW]);
    await wpisz();
    expect(ost()).toMatchObject({ key: OTW, tresc: OTW, proba: 'nowe', ocena: 'ai' });

    recordOne(CKE, 0, '2026-12-01');
    const w = blizniak(CKE, dayKey())!;
    await zestawDnia([CKE]);
    await klik('Teraz Twoje zadanie');
    await zaznacz(w.task);
    expect(ost()).toMatchObject({ key: CKE, tresc: idTresci(w), proba: 'wariant', przyklad: CKE });

    const sz = kluczSzablonu(SZABLONY.find((s) => s.id !== POTEGI.id && pickExample(zd(kluczSzablonu(s, 3)), {}, []))!, 3);
    const naEkranie = blizniak(sz, dayKey())!; // szablon w zestawie dnia dostaje świeże liczby
    await zestawDnia([sz]);
    const przyklad = przycisk('Teraz Twoje zadanie');
    if (przyklad) await klik('Teraz Twoje zadanie');
    await zaznacz(naEkranie.task);
    expect(ost()).toMatchObject({ key: sz, tresc: idTresci(naEkranie), score: 1, proba: expect.stringMatching(/nowe|wariant/) });
    expect(!!ost().przyklad).toBe(!!przyklad);
    expect(pomoc().length).toBe(przyklad ? 2 : 1);
  });
  it.each([['zestaw z mapy', zestaw], ['ćwiczenie', cwicz]] as const)('%s: zamknięte, otwarte, identyczna powtórka', async (_n, otworz) => {
    await otworz(KW);
    await zaznacz(zd(KW).task);
    expect(ost()).toEqual({ k: 'odp', at: expect.any(String), key: KW, score: 1, cw: true, tresc: KW, proba: 'nowe' });
    await otworz(OTW);
    await wpisz();
    expect(ost()).toMatchObject({ key: OTW, tresc: OTW, proba: 'nowe', ocena: 'ai' });
    await otworz(KW);
    await zaznacz(zd(KW).task);
    expect(ost()).toMatchObject({ key: KW, proba: 'powtorka' });
  });
  it('zestaw z mapy: szablon', async () => {
    const k = kluczSzablonu(POTEGI, 7);
    await zestaw(k);
    await zaznacz(zd(k).task);
    expect(ost()).toMatchObject({ key: k, tresc: idTresci(zd(k)), proba: 'nowe', cw: true });
  });
  it('arkusz: przerwany i wznowiony, oddany, z oceną zadań otwartych', async () => {
    const id = 'cke-2025-maj';
    recordOne(`${id}#4`, 1);
    await arkusz(id);
    await klik('Rozpocznij arkusz');
    await act(async () => { box.querySelector<HTMLButtonElement>('button.opt')!.click(); });
    zamknij();
    await arkusz(id);
    await klik('Wróć do arkusza');
    await klik('Oddaj arkusz');
    await new Promise((r) => setTimeout(r, 1100));
    await klik(przycisk('Brakuje') ? 'Brakuje' : [...box.querySelectorAll('button')].find((b) => b.textContent!.includes('Oddać?'))!.textContent!.trim());
    const a = store.getAttempts()[0];
    expect(a.widziane).toEqual([4]);
    while (przycisk('Nie mam rozwiązania')) await klik('Nie mam rozwiązania');
    const h = historia().filter((p) => p.zrodlo === 'arkusz');
    expect(h).toHaveLength(getSheet(id)!.tasks.length);
    const otwarte = h.filter((p) => zd(p.key).task.kind === 'open');
    expect(otwarte.length).toBeGreaterThan(3);
    expect(new Set(otwarte.map((p) => p.ocena))).toEqual(new Set(['brak']));
    expect(h.filter((p) => p.rodzaj === 'powtorka').map((p) => p.key)).toEqual([`${id}#4`]);
  });
  it('arkusz zaczęty od nowa: zadania z odpowiedzią zostają widziane, reszta nie', async () => {
    const id = 'cke-2025-maj';
    store.saveProgress({ sheetId: id, answers: { 2: 'A', 5: 'B' }, secondsLeft: 100, startedAt: '', updatedAt: '' });
    await arkusz(id);
    await klik('Zacznij od nowa');
    expect(store.getProgress(id)).toBeNull();
    expect(widzianeWArkuszu(id)).toEqual([2, 5]);
    recordOne(`${id}#2`, 1);
    expect(ost().proba).toBe('powtorka');
    recordOne(`${id}#3`, 1);
    expect(ost().proba).toBe('nowe');
    zapiszPorzucony(null);
    expect(store.getEvents().filter((e) => e.k === 'porzucony')).toHaveLength(1);
  });
  it('demo i podgląd rodzica nie zostawiają śladu na koncie', async () => {
    otworzPiaskownice([]);
    recordOne(KW, 0, '2026-12-01');
    await zestawDnia([KW]);
    expect(pomoc()).toHaveLength(1);
    zamknij();
    zamknijPiaskownice();
    expect(store.getEvents()).toEqual([]);
  });
});

describe('kto przyznał punkty', () => {
  it('samoocena jest oznaczona i nie jest dowodem', async () => {
    ai = 'demo';
    await cwicz(OTW);
    await wpisz();
    const pkt = [...box.querySelectorAll('button')].find((b) => b.textContent!.trim() === '3' || b.textContent!.trim().startsWith('3 '))!;
    await act(async () => { pkt.click(); });
    expect(ost()).toMatchObject({ key: OTW, score: 1, ocena: 'reczne' });
    expect(wiarygodnyWynik(historia().at(-1)!)).toBe(false);
  });
  it('zamknięte i AI są wiarygodne, a dawne otwarte bez źródła nie', () => {
    recordOne(KW, 1);
    recordOne(OTW, 1, undefined, false, 'ai');
    recordOne('cke-2021-czerwiec#18', 1);
    recordOne('cke-2021-czerwiec#19', 0, undefined, false, 'brak');
    expect(historia().map((p) => [p.ocena, wiarygodnyWynik(p)])).toEqual([['klucz', true], ['ai', true], ['nieznana', false], ['brak', true]]);
  });
});

describe('dwa urządzenia', () => {
  const E = 'zdaje8:events';
  const lacz = (a: Zdarzenie[], b: Zdarzenie[]) => JSON.parse(scal({ [E]: JSON.stringify(a) }, { [E]: JSON.stringify(b) })[E]!) as Zdarzenie[];
  const o = (at: string, key: string): Zdarzenie => ({ k: 'odp', at, key, score: 1, tresc: key, proba: 'nowe' });
  it('przykład na telefonie, odpowiedź na komputerze: próba nie jest samodzielna', () => {
    const tel: Zdarzenie[] = [{ k: 'pomoc', at: '2026-12-24T10:00:00.000Z', key: KW, przyklad: CKE }, { k: 'pomoc', at: '2026-12-24T10:01:00.000Z', key: OTW, podpowiedz: true }];
    const komp = [o('2026-12-24T11:00:00.000Z', KW), o('2026-12-24T11:01:00.000Z', OTW), o('2026-12-24T11:02:00.000Z', CKE)];
    const razem = lacz(tel, komp);
    expect(lacz(komp, tel)).toEqual(razem);
    expect(lacz(razem, komp)).toEqual(razem);
    const h = historiaProb(razem, []);
    expect(h.map((p) => [p.key, p.rodzaj, p.przyklad, p.podpowiedz, mozeBycSamodzielna(p)])).toEqual([[KW, 'nowe', true, false, false], [OTW, 'nowe', false, true, false], [CKE, 'powtorka', false, false, false]]);
  });
});

describe('pomoc i odpowiedź o tej samej godzinie, z dwóch urządzeń bez internetu', () => {
  const E = 'zdaje8:events';
  const lacz = (a: Zdarzenie[], b: Zdarzenie[]) => JSON.parse(scal({ [E]: JSON.stringify(a) }, { [E]: JSON.stringify(b) })[E]!) as Zdarzenie[];
  const T = '2026-12-24T10:00:00.000Z', POTEM = '2026-12-24T18:00:00.000Z';
  const odpow = (at: string, tresc: string): Zdarzenie => ({ k: 'odp', at, key: KW, score: 1, tresc, proba: 'nowe' });
  it.each([['podpowiedź', { podpowiedz: true }], ['przykład', { przyklad: CKE }]] as const)('%s zostaje przy swojej próbie w każdej kolejności scalania', (_n, jaka) => {
    const pomocT = { k: 'pomoc', at: T, key: KW, ...jaka } as Zdarzenie;
    const [pierwsza, druga] = [odpow(T, KW), odpow(POTEM, 'cke-2024-maj#3')];
    const uklady: [Zdarzenie[], Zdarzenie[]][] = [[[pomocT], [pierwsza, druga]], [[pierwsza, druga], [pomocT]], [[pierwsza], [pomocT, druga]], [[druga], [pierwsza, pomocT]], [[pierwsza, pomocT], [druga]]];
    for (const [a, b] of uklady) for (const razem of [lacz(a, b), lacz(b, a), lacz(lacz(a, b), a)]) {
      const h = historiaProb(razem, []);
      expect(h.map((p) => [p.tresc, p.podpowiedz || p.przyklad, mozeBycSamodzielna(p)])).toEqual([[KW, true, false], ['cke-2024-maj#3', false, true]]);
    }
  });
  it('w aplikacji pomoc i odpowiedź zapisane w tej samej milisekundzie też są jedną próbą', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(T));
    zapiszPomoc(KW, { podpowiedz: true });
    recordOne(KW, 1);
    vi.setSystemTime(new Date(POTEM));
    recordOne(KW, 1);
    expect(historia().map((p) => p.podpowiedz)).toEqual([true, false]);
  });
});

describe('zadania fali A w zestawie dnia (B-53)', () => {
  const s = FALA_A[0], k = kluczSzablonu(s);
  it('pierwsze zadanie jest bez przykładu, z podpowiedzią na życzenie', async () => {
    await zestawDnia([k]);
    const t = blizniak(k, dayKey())!.task as ChoiceTask;
    expect(przycisk('Teraz Twoje zadanie')).toBeUndefined();
    expect(box.textContent).not.toContain('nowy temat');
    expect(pomoc()).toEqual([]);
    await klik('Pokaż podpowiedź');
    await zaznacz(t);
    expect(ost()).toMatchObject({ key: k, score: 1, proba: 'nowe', podpowiedz: true });
    expect(ost()).not.toHaveProperty('przyklad');
    expect(store.getTaskLog()[k]).toMatchObject({ box: 2 }); // z podpowiedzią wraca szybciej, jak dotąd
  });
  it('bez podpowiedzi to samodzielna próba, a po błędzie wraca z przykładem', async () => {
    await zestawDnia([k]);
    await zaznacz(blizniak(k, dayKey())!.task);
    expect(mozeBycSamodzielna(historia().at(-1)!)).toBe(true);
    expect(store.getTaskLog()[k]).toMatchObject({ box: 3 });
    zamknij();
    localStorage.clear();
    recordOne(k, 0, '2026-12-01');
    await zestawDnia([k]);
    expect(przycisk('Teraz Twoje zadanie')).toBeDefined();
  });
});

describe('nagrody i czas nauki', () => {
  it('nowe zdarzenia nie zmieniają XP, sesji ani powtórek, także między „widokami”', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T15:00:00Z'));
    const nauka = (zPomoca: boolean) => {
      localStorage.clear();
      vi.setSystemTime(new Date('2026-12-24T15:00:00Z'));
      const s = getSheet('cke-2024-maj')!;
      store.addAttempt(buildAttempt(s, dobre(s), 60, true));
      for (let i = 0; i < 40; i++) {
        store.seen();
        if (zPomoca && i % 3 === 0) zapiszPomoc(SHEETS[0].id + '#' + (i % 15 + 1), i % 2 ? { podpowiedz: true } : { przyklad: zd(KW) });
        if (i % 5 === 4) recordOne(`cke-2025-maj#${i % 12 + 1}`, 1);
        vi.setSystemTime(Date.now() + 30_000);
      }
      if (zPomoca) store.addEvent({ k: 'porzucony', at: new Date().toISOString(), sheetId: 'cke-2025-maj', zadania: [1] });
      return { xp: polaczone(), sesje: buildSessions(store.getEvents()), log: store.getTaskLog(), widoki: store.getEvents().filter((e) => e.k === 'widok') };
    };
    const bez = nauka(false);
    expect(nauka(true)).toEqual(bez);
    expect(pomoc().length).toBeGreaterThan(5);
    expect(bez.sesje[0].tasks).toBeGreaterThan(0);
  });
});
