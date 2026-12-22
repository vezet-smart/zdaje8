// @vitest-environment jsdom
// Strona startowa (B-27) pokazuje to, co naprawdę jest w aplikacji.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { SHEETS } from '../src/data/sheets';
import { ustawPrzyklad } from '../src/lib/demoData';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { store } from '../src/lib/store';
import { opisWynikow } from '../src/lib/wynikiOpis';
import Landing, { WYCINEK } from '../src/pages/Landing';

afterEach(() => ustawPrzyklad(null));
const html = () => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Landing)));

describe('strona startowa', () => {
  it('wycinek panelu ma te same liczby co przykładowy panel Tomka', () => {
    ustawPrzyklad('tomek');
    const opis = opisWynikow(store.getWyniki())!;
    const slaby = najslabszyDzial(store.getWyniki(), store.getTaskLog())!;
    expect(opis.slupki.map((s) => Number(s.label))).toEqual(WYCINEK.wyniki);
    expect(opis.tytul).toBe(`Wyniki rosną: ${WYCINEK.roznica}`);
    expect({ d: slaby.label.toLowerCase(), p: slaby.stracone, a: slaby.arkusze }).toEqual({ d: WYCINEK.dzial, p: WYCINEK.stracone, a: 3 });
  });
  it('liczba arkuszy i czas zgadzają się z danymi', () => {
    expect(html()).toContain(`${SHEETS.length} arkuszy CKE`);
    expect([...new Set(SHEETS.map((s) => s.durationMin))].sort()).toEqual([100, 125]);
  });
  it('nie obiecuje tygodnia próbnego, a ocenę zdjęć opisuje jako przyszłą', () => {
    expect(html()).not.toMatch(/tydzień (za darmo|próbny)/i);
    expect(html()).toContain('wkrótce');
  });
});
