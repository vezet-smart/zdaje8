// @vitest-environment jsdom
// Rodzaj próby i pokazana treść w zapisie odpowiedzi (Learning Engine 2.0, etap 2).
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getSheet } from '../src/data/sheets';
import type { AnswerMap, ChoiceTask, Sheet } from '../src/data/types';
import { buildAttempt } from '../src/lib/attempt';
import { blizniak, kluczSzablonu, SZABLONY, zKlucza } from '../src/lib/blizniaki';
import { findTask, pickExample } from '../src/lib/daily';
import { zdobyte } from '../src/lib/krysztaly';
import { przeliczPodejscie } from '../src/lib/ocenaArkusza';
import { markDone, recordOne, recordSheet, todaySet } from '../src/lib/practice';
import { historiaProb, idTresci, mozeBycSamodzielna, rodzajProby, widziane, widzianeWArkuszu } from '../src/lib/proby';
import { buildSessions } from '../src/lib/sesje';
import { dayKey, store, type Attempt, type Zdarzenie } from '../src/lib/store';
import { polaczone } from '../src/lib/xp';
import { scal } from '../src/lib/zaleglosci';
import Daily from '../src/pages/Daily';

type Odp = Extract<Zdarzenie, { k: 'odp' }>;
const odp = () => store.getEvents().filter((e): e is Odp => e.k === 'odp');
const ost = () => odp().at(-1)!;
const A = 'cke-2025-maj#1', B = 'cke-2025-maj#2';
const POTEGI = SZABLONY.find((s) => s.id === 'ta-sama-podstawa')!;
const zd = (k: string) => findTask(k)!;
const dobre = (s: Sheet): AnswerMap => Object.fromEntries(s.tasks.map((t) => [t.number, t.kind === 'open' ? { awarded: t.points, source: 'ai' } : t.kind === 'choice' ? t.answer : t.kind === 'pair' ? t.pairs.map((p) => p.answer) : t.statements.map((x) => x.answer)]));
const oddaj = (id: string): Attempt => {
  const s = getSheet(id)!;
  const a = { ...buildAttempt(s, dobre(s), 60, true), widziane: widzianeWArkuszu(id) };
  store.addAttempt(a);
  recordSheet(s, dobre(s));
  return a;
};

beforeEach(() => localStorage.clear());

describe('identyfikator treści', () => {
  it('zadanie z arkusza ma swój klucz', () => expect(idTresci(zd(A))).toBe(A));
  it('to samo zadanie z innego ziarna i z odpowiedziami w innej kolejności to ta sama treść', () => {
    const wedlugTresci = new Map<string, { id: string; uklady: Set<string> }>();
    // W fali A o treści decydują dane, a nie tekst: to sprawdza tests/falaA.test.ts.
    for (const s of SZABLONY.filter((x) => !x.przestrzen)) for (let i = 0; i < 400; i++) {
      const p = zKlucza(kluczSzablonu(s, i))!;
      const t = p.task as ChoiceTask;
      const tekst = `${s.id}|${t.intro.join()}|${t.stem}|${t.figure?.alt ?? ''}`;
      const bylo = wedlugTresci.get(tekst) ?? { id: idTresci(p), uklady: new Set<string>() };
      expect(idTresci(p)).toBe(bylo.id);
      bylo.uklady.add(t.options.map((o) => o.text).join());
      wedlugTresci.set(tekst, bylo);
    }
    // Różne treści mają różne identyfikatory, a powtórzeń z inną kolejnością odpowiedzi naprawdę jest dużo.
    expect(new Set([...wedlugTresci.values()].map((x) => x.id)).size).toBe(wedlugTresci.size);
    expect([...wedlugTresci.values()].filter((x) => x.uklady.size > 1).length).toBeGreaterThan(100);
  });
  it('szablon, który wylosował liczby zadania CKE, daje treść tego zadania', () => {
    const s = SZABLONY.find((x) => x.id === 'miedzy-liczbami')!;
    const p = Array.from({ length: 3000 }, (_, i) => zKlucza(kluczSzablonu(s, i))!).find((x) => (x.task as ChoiceTask).stem!.includes('\\sqrt{60}'))!;
    expect(idTresci(p)).toBe('cke-2022-maj#8');
  });
  it('identyfikatory nie zmieniają się między wersjami (są już w zapisach uczniów)', () => {
    expect(SZABLONY.slice(0, 3).map((s) => idTresci(zKlucza(kluczSzablonu(s, 1))!))).toMatchInlineSnapshot(`
      [
        "szablon-ta-sama-podstawa:1qkn5vd",
        "szablon-potega-potegi:rx1pio",
        "szablon-zmiana-podstawy:1jeaaye",
      ]
    `);
  });
});

describe('trzy rodzaje prób', () => {
  it('ćwiczenie: pierwszy raz nowe, drugi raz identyczna powtórka', () => {
    recordOne(A, 0);
    expect(ost()).toMatchObject({ key: A, tresc: A, proba: 'nowe', cw: true });
    recordOne(A, 1, '2026-12-30');
    expect(ost()).toMatchObject({ proba: 'powtorka' });
  });
  it('szablon: pierwszy raz nowy, inne liczby to wariant, te same liczby z innym ziarnem to powtórka', () => {
    const s = SZABLONY.find((x) => x.id === 'potega-ulamka')!; // mało różnych treści, więc powtórzenie łatwo znaleźć
    const k = (i: number) => kluczSzablonu(s, i);
    recordOne(k(1), 1);
    expect(ost().proba).toBe('nowe');
    const tresc = ost().tresc;
    const te = Array.from({ length: 500 }, (_, i) => i + 2);
    recordOne(k(te.find((i) => idTresci(zd(k(i))) !== tresc)!), 1);
    expect(ost().proba).toBe('wariant');
    recordOne(k(te.find((i) => idTresci(zd(k(i))) === tresc)!), 1);
    expect(ost()).toMatchObject({ proba: 'powtorka', tresc });
  });
  it('wariant po zadaniu CKE, ale zadanie CKE po szablonie jest nowe', () => {
    recordOne(POTEGI.dla[0], 0);
    recordOne(kluczSzablonu(POTEGI, 5), 1);
    expect(ost().proba).toBe('wariant');
    recordOne(POTEGI.dla[1], 1);
    expect(ost().proba).toBe('nowe');
  });
  it('podpowiedź zapisuje się tylko, gdy uczeń ją otworzył', () => {
    recordOne(A, 1, undefined, true);
    expect(ost().podpowiedz).toBe(true);
    recordOne(B, 1);
    expect(ost()).not.toHaveProperty('podpowiedz');
    expect(ost()).not.toHaveProperty('przyklad');
  });
  it('zadanie widziane w arkuszu albo jako rozwiązany przykład nie jest potem nowe', () => {
    oddaj('cke-2024-maj');
    recordOne('cke-2024-maj#3', 1);
    expect(ost().proba).toBe('powtorka');
    markDone(todaySet().keys[0], 1, undefined, false, { zadanie: zd(todaySet().keys[0]), przyklad: B });
    recordOne(B, 1);
    expect(ost().proba).toBe('powtorka');
  });
  it('zadanie z rozpoczętego arkusza też było widziane', () => {
    store.saveProgress({ sheetId: 'cke-2025-maj', answers: { 1: ['A', 'C'] }, secondsLeft: 10, startedAt: '', updatedAt: '' });
    recordOne(A, 1);
    expect(ost().proba).toBe('powtorka');
    recordOne(B, 1);
    expect(ost().proba).toBe('nowe');
  });
});

describe('arkusz', () => {
  it('zapisuje, które zadania uczeń znał wcześniej, i trzyma to po ocenie zadań otwartych', () => {
    recordOne('cke-2025-maj#4', 1);
    const s = getSheet('cke-2025-maj')!;
    const a = oddaj(s.id);
    expect(a.widziane).toEqual([4]);
    expect(przeliczPodejscie(s, dobre(s), a.id)!.widziane).toEqual([4]);
    expect(oddaj(s.id).widziane).toHaveLength(s.tasks.length);
  });
  it('własne, jeszcze nieoddane odpowiedzi nie liczą się jako widziane wcześniej', () => {
    store.saveProgress({ sheetId: 'cke-2025-maj', answers: { 1: ['A', 'C'] }, secondsLeft: 10, startedAt: '', updatedAt: '' });
    expect(widzianeWArkuszu('cke-2025-maj')).toEqual([]);
  });
  it('stare podejście bez nowego pola nie dostaje go przy ocenie', () => {
    const s = getSheet('cke-2025-maj')!;
    const a = buildAttempt(s, dobre(s), 60, true);
    store.addAttempt(a);
    expect(przeliczPodejscie(s, dobre(s), a.id)).not.toHaveProperty('widziane');
  });
});

describe('starsze zapisy', () => {
  const stare: Zdarzenie[] = [
    { k: 'widok', at: '2026-12-01T16:00:00.000Z', until: '2026-12-01T16:20:00.000Z' },
    { k: 'odp', at: '2026-12-01T16:01:00.000Z', key: A, score: 1 },
    { k: 'odp', at: '2026-12-01T16:02:00.000Z', key: kluczSzablonu(POTEGI, 7), score: 1, cw: true },
    { k: 'odp', at: '2026-12-01T16:03:00.000Z', key: 'szablon-nie-ma-takiego#1', score: 1, cw: true },
    { k: 'odp', at: '2026-12-01T16:04:00.000Z', key: 'cke-1999-maj#1', score: 0 },
  ];
  it('wczytują się bez błędów i nigdy nie są próbą samodzielną', () => {
    const s = getSheet('cke-2024-maj')!;
    const h = historiaProb(stare, [buildAttempt(s, dobre(s), 60, true)]);
    expect(h).toHaveLength(4 + s.tasks.length);
    expect(h.every((p) => p.rodzaj === 'nieznany' && !mozeBycSamodzielna(p))).toBe(true);
    expect(buildSessions(stare)[0].tasks).toBe(4);
  });
  it('treść ze starego zapisu nie jest już nowa', () => {
    localStorage.setItem('zdaje8:events', JSON.stringify(stare));
    recordOne(A, 1);
    expect(ost().proba).toBe('powtorka');
    recordOne(kluczSzablonu(POTEGI, 7), 1);
    expect(ost().proba).toBe('powtorka');
    recordOne(kluczSzablonu(POTEGI, 8), 1);
    expect(ost().proba).toBe('wariant');
  });
  it('sam stan powtórek (zdarzenia dawno wycięte) też wystarcza', () => {
    const w = widziane({ log: { [A]: { box: 3, due: '', last: '2026-10-01', seen: 1, correct: 1 } }, zdarzenia: [], podejscia: [], rozpoczete: [] });
    expect(rodzajProby(A, w)).toBe('powtorka');
  });
  it('dawna powtórka mogła pokazać wariant, więc jego treść uznajemy za widzianą', () => {
    const e: Zdarzenie = { k: 'odp', at: '2026-12-05T16:00:00.000Z', key: POTEGI.dla[0], score: 1 };
    const w = widziane({ log: {}, zdarzenia: [e], podejscia: [], rozpoczete: [] });
    expect(rodzajProby(idTresci(blizniak(POTEGI.dla[0], '2026-12-05')!), w)).toBe('powtorka');
  });
});

describe('dwa urządzenia', () => {
  const na = (at: string, key: string, x: Partial<Odp> = {}): Odp => ({ k: 'odp', at, key, score: 1, tresc: key, proba: 'nowe', ...x });
  it('oba offline zapisały „nowe”: po połączeniu nowa jest tylko pierwsza', () => {
    const telefon = [na('2026-12-24T15:00:00.000Z', A)], komputer = [na('2026-12-24T10:00:00.000Z', A), na('2026-12-24T10:05:00.000Z', B, { podpowiedz: true })];
    const E = 'zdaje8:events';
    const razem = JSON.parse(scal({ [E]: JSON.stringify(komputer) }, { [E]: JSON.stringify(telefon) })[E]!) as Odp[];
    expect(razem).toHaveLength(3);
    const h = historiaProb(razem, []);
    expect(h.map((p) => p.rodzaj)).toEqual(['nowe', 'nowe', 'powtorka']);
    expect(h.map(mozeBycSamodzielna)).toEqual([true, false, false]);
    // Kolejność łączenia nie ma znaczenia, a powtórne łączenie nie dubluje.
    const odwrotnie = scal({ [E]: JSON.stringify(telefon) }, { [E]: JSON.stringify(komputer) })[E]!;
    expect(JSON.parse(odwrotnie)).toEqual(razem);
    expect(JSON.parse(scal({ [E]: odwrotnie }, { [E]: JSON.stringify(razem) })[E]!)).toHaveLength(3);
  });
  it('zadanie zrobione w arkuszu na drugim urządzeniu też obniża rodzaj', () => {
    const s = getSheet('cke-2025-maj')!;
    const a = { ...buildAttempt(s, dobre(s), 60, true), finishedAt: '2026-12-24T09:00:00.000Z', widziane: [] };
    const h = historiaProb([na('2026-12-24T10:00:00.000Z', A)], [a]);
    expect(h.filter((p) => p.zrodlo === 'arkusz').every(mozeBycSamodzielna)).toBe(true);
    expect(h.at(-1)).toMatchObject({ key: A, rodzaj: 'powtorka' });
  });
  it('rodzaju nie da się podnieść przy odczycie', () => {
    expect(historiaProb([na('2026-12-24T10:00:00.000Z', A, { proba: 'powtorka' })], [])[0].rodzaj).toBe('powtorka');
  });
});

describe('nagrody', () => {
  it('XP, kryształy i sesje są takie same z nowymi polami i bez nich', () => {
    oddaj('cke-2024-maj');
    for (const k of todaySet().keys) markDone(k, 1, undefined, false, { zadanie: zd(k), podpowiedz: true, przyklad: B });
    for (const n of [5, 6, 7]) recordOne(`cke-2025-maj#${n}`, 1);
    const stan = () => ({ xp: polaczone(), krysztaly: zdobyte(), sesje: buildSessions(store.getEvents()), log: store.getTaskLog() });
    const zPolami = stan();
    expect(odp().every((e) => e.tresc && e.proba)).toBe(true);
    localStorage.setItem('zdaje8:events', JSON.stringify(store.getEvents().map((e) => (e.k === 'odp' ? { k: e.k, at: e.at, key: e.key, score: e.score, ...(e.cw && { cw: true }) } : e))));
    localStorage.setItem('zdaje8:attempts', JSON.stringify(store.getAttempts().map((a) => ({ ...a, widziane: undefined }))));
    expect(stan()).toEqual(zPolami);
    expect(zPolami.krysztaly).toBeGreaterThan(0);
  });
});

describe('ekran „Dzisiejsze 20 minut”', () => {
  let root: Root;
  let box: HTMLDivElement;
  const klik = (tekst: string) => act(() => { [...box.querySelectorAll('button:not(.btn-brudnopis)')].find((b): b is HTMLButtonElement => b.textContent!.trim().startsWith(tekst))!.click(); });
  beforeEach(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    window.scrollTo = () => undefined;
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
  });
  afterEach(() => { act(() => root.unmount()); box.remove(); });
  const otworz = (keys: string[]) => {
    store.saveDaily({ date: dayKey(), keys, done: {} });
    act(() => root.render(createElement(MemoryRouter, null, createElement(Daily))));
  };

  it('powtórka z nowymi liczbami: treść wariantu i przykładu, klucz oryginału', () => {
    const c = POTEGI.dla[0];
    recordOne(c, 0, '2026-12-01');
    const w = blizniak(c, dayKey())!;
    otworz([c]);
    klik('Teraz Twoje zadanie');
    klik((w.task as ChoiceTask).answer);
    klik('Sprawdź');
    expect(ost()).toEqual({ k: 'odp', at: expect.any(String), key: c, score: 1, tresc: idTresci(w), proba: 'wariant', przyklad: c });
  });
  it('powtórka bez szablonu: przykładem jest inne zadanie i ono przestaje być nowe', () => {
    const c = 'cke-2024-maj#2';
    recordOne(c, 0, '2026-12-01');
    const p = pickExample(zd(c), store.getTaskLog(), [c])!;
    otworz([c]);
    klik('Teraz Twoje zadanie');
    klik((zd(c).task as ChoiceTask).answer);
    klik('Sprawdź');
    expect(ost()).toMatchObject({ key: c, tresc: c, proba: 'powtorka', przyklad: p.key });
    recordOne(p.key, 1);
    expect(ost().proba).toBe('powtorka');
  });
  it('nowe zadanie z otwartą podpowiedzią', () => {
    const c = 'cke-2024-maj#2';
    otworz([c]);
    klik('Pokaż podpowiedź');
    klik((zd(c).task as ChoiceTask).answer);
    klik('Sprawdź');
    expect(ost()).toMatchObject({ tresc: c, proba: 'nowe', podpowiedz: true });
    expect(ost()).not.toHaveProperty('przyklad');
  });
});
