// @vitest-environment jsdom
// Pełna ścieżka uczeń → chmura → rodzic, nagrody Z8 i konta (sprint stabilizacyjny przed betą).
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { baza, odrzuca, auth, konta } = vi.hoisted(() => ({
  baza: new Map<string, Record<string, unknown>>(),
  odrzuca: { klucz: '', siec: true },
  auth: { currentUser: null as null | { uid: string; email?: string } },
  konta: new Map<string, { uid: string; haslo: string }>(),
}));
const kod = (code: string) => Object.assign(new Error(code), { code });
vi.mock('../src/lib/firebase', () => ({ auth, db: {}, app: {}, firebaseConfig: {} }));
vi.mock('firebase/app', () => ({ initializeApp: () => ({}), deleteApp: async () => undefined }));
vi.mock('firebase/auth', () => ({
  getAuth: () => ({ currentUser: null }),
  onAuthStateChanged: () => () => undefined,
  signOut: async (a: typeof auth) => { a.currentUser = null; },
  createUserWithEmailAndPassword: async (a: typeof auth, email: string, haslo: string) => {
    if (konta.has(email)) throw kod('auth/email-already-in-use');
    konta.set(email, { uid: `u-${email}`, haslo });
    a.currentUser = { uid: `u-${email}`, email };
    return { user: a.currentUser };
  },
  signInWithEmailAndPassword: async (a: typeof auth, email: string, haslo: string) => {
    const k = konta.get(email);
    if (!k || k.haslo !== haslo) throw kod('auth/invalid-credential');
    a.currentUser = { uid: k.uid, email };
    return { user: a.currentUser };
  },
  deleteUser: async (u: { email: string }) => { konta.delete(u.email); },
}));
vi.mock('firebase/firestore', () => {
  const snap = (p: string) => ({ id: p.split('/').pop()!, exists: () => baza.has(p), data: () => baza.get(p) });
  const online = () => { if (!odrzuca.siec) throw kod('unavailable'); };
  const odmowa = (p: string) => { if (odrzuca.klucz && p.includes(odrzuca.klucz)) throw kod('permission-denied'); };
  return {
    doc: (a: unknown, ...s: string[]) => [...(typeof a === 'string' ? [a] : []), ...s].join('/'),
    collection: (_: unknown, ...s: string[]) => s.join('/'),
    getDoc: async (p: string) => { online(); return snap(p); },
    getDocsFromServer: async (c: string) => { online(); return [...baza.keys()].filter((k) => k.startsWith(c + '/')).map(snap); },
    setDoc: async (p: string, d: Record<string, unknown>, o?: { merge?: boolean }) => { online(); odmowa(p); baza.set(p, o?.merge ? { ...baza.get(p), ...d } : d); },
    runTransaction: async (_: unknown, f: (t: unknown) => Promise<unknown>) => {
      online();
      return f({ get: async (p: string) => snap(p), set: (p: string, d: Record<string, unknown>) => { odmowa(p); baza.set(p, d); } });
    },
    arrayUnion: (x: unknown) => [x],
  };
});

import type { User } from 'firebase/auth';
import { zalozKontoDziecka, zarejestrujRodzica } from '../src/lib/auth';
import { keyOf } from '../src/lib/daily';
import { buildMapa } from '../src/lib/mapa';
import { dopiszOdznaki } from '../src/lib/odznaki';
import { dailyStats, markDone, recordOne, todaySet } from '../src/lib/practice';
import { odswiezDziecko, startSesji, wybierzDziecko } from '../src/lib/sesja';
import { buildSessions } from '../src/lib/sesje';
import { dayKey, store, ustawPodgladRodzica } from '../src/lib/store';
import { dopiszXp, mojZ8, wybierzSciezke, xpZDnia } from '../src/lib/xp';
import Daily from '../src/pages/Daily';
import Logowanie from '../src/pages/Logowanie';
import ParentPanel from '../src/pages/ParentPanel';
import Landing from '../src/pages/Landing';
import { Prywatnosc, Regulamin } from '../src/pages/Zasady';

const login = async (uid: string) => { await chwila(); auth.currentUser = { uid }; return startSesji({ uid } as User); };
const chwila = () => new Promise((r) => setTimeout(r, 8));
const wChmurze = (uid: string, d: string) => JSON.parse((baza.get(`rodziny/mama/dzieci/${uid}/dane/${d}`)?.json as string) ?? 'null');

let root: Root | undefined;
let box: HTMLElement;
const pokaz = async (el: ReactElement, adres = '/') => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => { root!.render(createElement(MemoryRouter, { initialEntries: [adres] }, el)); await chwila(); });
};
const zamknij = () => { act(() => root?.unmount()); root = undefined; box?.remove(); };

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = () => undefined;
  ustawPodgladRodzica(false);
  localStorage.clear();
  sessionStorage.clear();
  baza.clear();
  konta.clear();
  odrzuca.klucz = '';
  odrzuca.siec = true;
  auth.currentUser = null;
  baza.set('users/mama', { uid: 'mama', rola: 'rodzic', rodzinaId: 'mama', imie: 'Anna' });
  for (const u of ['ola', 'jan']) baza.set(`users/${u}`, { uid: u, rola: 'uczen', rodzinaId: 'mama', imie: u });
  baza.set('rodziny/mama', { dzieci: ['ola', 'jan'] });
});
afterEach(() => { zamknij(); vi.useRealTimers(); });

describe('uczeń → rodzic', () => {
  it('wynik, statystyki, mapa i powtórka trafiają do panelu właściwego dziecka', async () => {
    await login('ola');
    const set = todaySet();
    const [zle, ...dobre] = set.keys;
    markDone(zle, 0);
    dobre.forEach((k) => markDone(k, 1));
    markDone(zle, 0); // to samo zadanie drugi raz
    dopiszXp();
    dopiszOdznaki();
    const log = store.getTaskLog();
    expect(log[zle]).toMatchObject({ box: 1, seen: 1, correct: 0 });
    expect(log[zle].due > dayKey()).toBe(true);
    const xp = mojZ8().xp;
    await chwila();

    await login('mama');
    expect(store.getTaskLog()).toEqual(log);
    expect(dailyStats().completeDays).toBe(1);
    expect(buildSessions(store.getEvents()).at(-1)).toMatchObject({ tasks: 6, correct: 5 });
    expect(Object.values(buildMapa(store.getTaskLog())).some((d) => d.status !== 'niesprawdzony')).toBe(true);
    expect(mojZ8().xp).toBe(xp);

    await wybierzDziecko('jan');
    expect(store.getTaskLog()).toEqual({});
    expect(dailyStats().completeDays).toBe(0);
  });
  it('zadanie z błędem naprawdę wraca w zestawie w dniu powtórki', async () => {
    await login('ola');
    const k = keyOf('cke-2025-maj', 1);
    recordOne(k, 0);
    const { due } = store.getTaskLog()[k];
    const przed = new Date(due + 'T12:00:00');
    przed.setDate(przed.getDate() - 1);
    expect(todaySet(dayKey(przed)).keys).not.toContain(k);
    expect(todaySet(due).keys).toContain(k);
    recordOne(k, 1, due);
    expect(store.getTaskLog()[k].due > due).toBe(true);
  });
  it('odrzucony zapis jednego klucza nie zatrzymuje pozostałych', async () => {
    await login('ola');
    odrzuca.klucz = '/daily';
    markDone(todaySet().keys[0], 1);
    await chwila();
    expect(wChmurze('ola', 'daily')).toBeNull();
    expect(Object.keys(wChmurze('ola', 'tasklog'))).toHaveLength(1);
    expect(wChmurze('ola', 'events')).toHaveLength(1);
    odrzuca.klucz = '';
    recordOne(keyOf('cke-2025-maj', 1), 1);
    await chwila();
    expect(Object.keys(wChmurze('ola', 'daily'))).toHaveLength(1);
  });
});

describe('panel rodzica', () => {
  it('„Widok ucznia” działa na kopii: kliknięcia rodzica nie zmieniają danych dziecka', async () => {
    await login('ola');
    recordOne(keyOf('cke-2025-maj', 1), 1);
    await login('mama');
    const przed = { ...localStorage };
    ustawPodgladRodzica(true);
    const [k] = todaySet().keys;
    markDone(k, 1);
    expect(todaySet().done[k]).toBe(1); // podgląd działa jak prawdziwa aplikacja
    expect(Object.keys(store.getTaskLog())).toContain('cke-2025-maj#1');
    ustawPodgladRodzica(false);
    recordOne(keyOf('cke-2025-maj', 2), 1); // także zapis spóźniony, już po wyjściu z podglądu
    expect({ ...localStorage }).toEqual(przed);
  });
  it('po powrocie do otwartego panelu widać nowe wyniki, a bez internetu zostają poprzednie', async () => {
    await login('ola');
    recordOne(keyOf('cke-2025-maj', 1), 1);
    await login('mama');
    const dane = 'rodziny/mama/dzieci/ola/dane/tasklog';
    baza.set(dane, { json: JSON.stringify({ ...store.getTaskLog(), 'cke-2025-maj#2': { box: 1, seen: 1, correct: 0, last: '2026-12-23', due: '2026-12-26' } }) });
    expect(await odswiezDziecko()).toBe(false); // świeżo wczytane
    odrzuca.siec = false;
    await expect(odswiezDziecko(Date.now() + 61_000)).rejects.toThrow();
    expect(Object.keys(store.getTaskLog())).toHaveLength(1);
    odrzuca.siec = true;
    expect(await odswiezDziecko(Date.now() + 61_000)).toBe(true);
    expect(Object.keys(store.getTaskLog())).toHaveLength(2);
    expect(store.getProfile().childName).toBe('ola');
  });
  it('chwilowe otwarcie aplikacji nie jest sesją, dłuższe bez zadań widać', async () => {
    const t = (min: number) => new Date(Date.UTC(2026, 11, 20, 10, min)).toISOString();
    baza.set('rodziny/mama/dzieci/ola/dane/events', { json: JSON.stringify([{ k: 'widok', at: t(0), until: t(1) }, { k: 'widok', at: t(30), until: t(50) }]) });
    await login('mama');
    const { Route, Routes } = await import('react-router-dom');
    await pokaz(createElement(Routes, null, createElement(Route, { path: '/rodzic/:widok?', element: createElement(ParentPanel) })), '/rodzic/historia');
    expect(box.querySelectorAll('.sesje li')).toHaveLength(1);
    expect(box.textContent).toContain('Otwarte 20 min');
  });
});

describe('Z8', () => {
  it('odświeżenie, ponowne wejście i drugie urządzenie nie dają nagrody drugi raz', async () => {
    await login('ola');
    todaySet().keys.forEach((k) => markDone(k, 1));
    expect(dopiszXp().xp).toBeGreaterThanOrEqual(72);
    expect(xpZDnia()).toBe(72);
    expect(dopiszOdznaki()).toContain('zestaw');
    wybierzSciezke('lumi');
    const stan = mojZ8();
    await chwila();
    for (let i = 0; i < 3; i++) {
      expect(dopiszXp()).toEqual(stan);
      expect(dopiszOdznaki()).toEqual([]);
      await login('ola');
    }
    localStorage.clear(); // nowe urządzenie
    await login('ola');
    expect(dopiszXp()).toEqual(stan);
    expect(dopiszOdznaki()).toEqual([]);
    expect(stan.sciezka).toBe('lumi');
  });
  it('przerwany zestaw: XP za zrobione zadania, premia za ukończenie dopiero na końcu', async () => {
    await login('ola');
    const { keys } = todaySet();
    keys.slice(0, 3).forEach((k) => markDone(k, 1));
    expect(dopiszXp().xp).toBe(30);
    await login('ola');
    expect(Object.keys(todaySet().done)).toHaveLength(3);
    keys.slice(3).forEach((k) => markDone(k, 1));
    expect(dopiszXp()).toMatchObject({ wTygodniu: 1 });
    expect(xpZDnia()).toBe(72);
  });
  it('zestaw otwarty wczoraj i dokończony po północy nie psuje dzisiejszego', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 12, 23, 58) });
    await pokaz(createElement(Daily));
    const { keys } = todaySet();
    vi.setSystemTime(new Date(2027, 0, 13, 0, 3));
    const klik = (t: RegExp) => act(async () => { [...box.querySelectorAll('button')].filter((b) => t.test(b.textContent!.trim())).forEach((b) => b.click()); });
    for (let i = 0; i < 40 && !box.textContent!.includes('Na dziś gotowe'); i++) {
      await klik(/^Nie mam rozwiązania$/);
      for (const b of box.querySelectorAll<HTMLElement>('.opt, .pf-btns button')) await act(async () => { b.click(); });
      await klik(/^(Sprawdź|Dalej →|Zakończ|.*(rozumiem|zadanie|Teraz ja).*)$/i);
    }
    expect(box.textContent).toContain('Na dziś gotowe');
    const all = store.getDailyAll();
    expect(Object.keys(all['2027-01-12'].done).sort()).toEqual([...keys].sort());
    expect(all['2027-01-13']).toBeUndefined();
  });
});

describe('konta i zasady', () => {
  const wpisz = async (sel: string, v: string) => act(async () => {
    const i = box.querySelector<HTMLInputElement>(sel)!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, v);
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  it('rejestracja urwana przed zapisem profilu da się dokończyć tymi samymi danymi', async () => {
    odrzuca.klucz = 'users/';
    await expect(zarejestrujRodzica('a@b.pl', 'haslo1', 'Ewa')).rejects.toThrow();
    odrzuca.klucz = '';
    await expect(zarejestrujRodzica('a@b.pl', 'zlehaslo', 'Ewa')).rejects.toMatchObject({ code: 'auth/email-already-in-use' });
    await zarejestrujRodzica('a@b.pl', 'haslo1', 'Ewa');
    expect(baza.get('users/u-a@b.pl')).toMatchObject({ rola: 'rodzic', imie: 'Ewa', zasady: { wersja: expect.any(String) } });
    await expect(zarejestrujRodzica('a@b.pl', 'haslo1', 'Ktoś')).rejects.toMatchObject({ code: 'auth/email-already-in-use' });
    expect(baza.get('users/u-a@b.pl')).toMatchObject({ imie: 'Ewa' });
  });
  it('nieudane założenie konta dziecka nie blokuje jego adresu', async () => {
    baza.set('rodziny/mama', { dzieci: [] });
    const mama = { uid: 'mama', rola: 'rodzic', rodzinaId: 'mama', imie: 'Anna' } as const;
    odrzuca.klucz = 'users/';
    await expect(zalozKontoDziecka(mama, 'd@b.pl', 'haslo1', 'Ola')).rejects.toThrow();
    odrzuca.klucz = '';
    await zalozKontoDziecka(mama, 'd@b.pl', 'haslo1', 'Ola');
    expect(baza.get('rodziny/mama')!.dzieci).toEqual(['u-d@b.pl']);
  });
  it('logowanie na niedokończone konto mówi, co zrobić, zamiast wracać bez słowa', async () => {
    konta.set('x@b.pl', { uid: 'x', haslo: 'haslo1' });
    await pokaz(createElement(Logowanie), '/logowanie');
    await wpisz('input[type=email]', 'x@b.pl');
    await wpisz('input[type=password]', 'haslo1');
    await act(async () => { box.querySelector('form')!.requestSubmit(); await chwila(); });
    expect(box.querySelector('[role=alert]')!.textContent).toContain('nie zostało dokończone');
  });
  it('niezalogowany rodzic widzi, dlaczego trafił na logowanie', async () => {
    await pokaz(createElement(Logowanie), '/logowanie?po=rodzic');
    expect(box.textContent).toContain('Panel rodzica jest tylko dla zalogowanych');
  });
  it('zasady są dostępne przed rejestracją, a rejestracja wymaga zapoznania się z nimi', async () => {
    await pokaz(createElement(Logowanie), '/logowanie?nowe=1');
    const zgoda = box.querySelector<HTMLInputElement>('.zgoda input')!;
    expect(zgoda.required && !zgoda.checked).toBe(true);
    for (const a of ['/prywatnosc', '/regulamin']) expect(box.querySelector(`.zgoda a[href="${a}"]`)).toBeTruthy();
    zamknij();
    await pokaz(createElement(Landing));
    expect(box.querySelector('footer a[href="/prywatnosc"]')).toBeTruthy();
    for (const S of [Prywatnosc, Regulamin]) {
      zamknij();
      await pokaz(createElement(S));
      expect(box.textContent).toContain('Wersja robocza'); // do czasu danych administratora
    }
  });
});
