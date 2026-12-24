// @vitest-environment jsdom
// Strona techniczna pomiaru (etap 3): kto co widzi. Dostęp do danych sprawdza tests/pomiarDostep.test.ts na emulatorze.
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DaneUcznia } from '../src/lib/pomiarDane';

const { fb, wczytaj } = vi.hoisted(() => ({ fb: { auth: { currentUser: null as { uid: string } | null }, db: {}, app: {} }, wczytaj: vi.fn() }));
vi.mock('../src/lib/firebase', () => fb);
vi.mock('../src/lib/pomiarDane', () => ({ wczytajDoPomiaru: wczytaj }));
import Pomiar from '../src/pages/Pomiar';

const pokaz = async () => {
  const box = document.body.appendChild(document.createElement('div'));
  await act(async () => createRoot(box).render(createElement(MemoryRouter, null, createElement(Pomiar))));
  return box;
};
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  document.body.innerHTML = '';
  wczytaj.mockReset();
  fb.auth.currentUser = { uid: 'admin' };
});

describe('strona pomiaru', () => {
  it('bez logowania nie pyta bazy', async () => {
    fb.auth.currentUser = null;
    expect((await pokaz()).textContent).toContain('To konto nie ma dostępu');
    expect(wczytaj).not.toHaveBeenCalled();
  });
  it('bez wpisu na liście i po odmowie serwera nie ma danych', async () => {
    wczytaj.mockResolvedValueOnce(null);
    expect((await pokaz()).textContent).toContain('To konto nie ma dostępu');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    wczytaj.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'permission-denied' }));
    expect((await pokaz()).textContent).toContain('To konto nie ma dostępu');
  });
  it('pokazuje 30 umiejętności, szczegóły i kopiuje dane', async () => {
    const dane: DaneUcznia = { opis: 'Rodzina 1, dziecko 1', podejscia: [], zdarzenia: [{ k: 'odp', at: '2026-12-24T10:00:00.000Z', key: 'cke-2025-maj#3', score: 1, tresc: 'cke-2025-maj#3', proba: 'nowe' }] };
    wczytaj.mockResolvedValueOnce([dane]);
    const box = await pokaz();
    expect(box.querySelectorAll('tbody tr')).toHaveLength(30);
    const klik = (t: string) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent!.startsWith(t))!.click());
    await klik('Podzielność');
    for (const t of ['za-malo-danych', '1 z 1', 'Arkusz CKE', 'Kandydat osiągalny', 'Trudność i jej źródło']) expect(box.textContent).toContain(t);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await klik('Kopiuj dane');
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^uczen;.*\n1;podzielnosc;/));
    expect(box.textContent).toContain('Skopiowane: 1 dowodów, 1 uczniów.');
  });
});
