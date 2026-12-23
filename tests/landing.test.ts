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
import { progi, SCIEZKI } from '../src/lib/xp';
import Landing, { ile, WYCINEK } from '../src/pages/Landing';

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
    expect(html()).toContain(`${ile(SHEETS.length, 'arkusze', 'arkuszy')} CKE`);
    expect([12, 22, 25, 442].map((n) => ile(n, 'arkusze', 'arkuszy'))).toEqual(['12 arkuszy', '22 arkusze', '25 arkuszy', '442 arkusze']);
    expect([...new Set(SHEETS.map((s) => s.durationMin))].sort()).toEqual([100, 125]);
  });
  it('nie obiecuje tygodnia próbnego, a ocenę zdjęć opisuje jako przyszłą', () => {
    expect(html()).not.toMatch(/tydzień (za darmo|próbny)/i);
    expect(html()).toContain('wkrótce');
  });
  it('Z8 (B-36): trzy ścieżki z aplikacji, kryształy tylko na wygląd i nie za pieniądze', () => {
    for (const s of SCIEZKI) expect(html()).toContain(`${s.nazwa}</h3><span>${s.opis}`);
    expect(html()).toContain('kolory i tła za kryształy');
    expect(html()).toContain('kryształów nie można kupić za pieniądze');
    expect(html()).not.toMatch(/garaż/i);
  });
  it('przykładowe XP wynikają z mechaniki: 4 zestawy po 4/6, piąty w połowie i pierwszy próg', () => {
    expect(html()).toContain(`246 z ${progi()[0]} XP`);
  });
  it('mówi, czym jest Z8 i co znaczy XP, a „za darmo” nie stoi przy pakiecie za 49 zł', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    expect(dom.querySelector('.hero')!.textContent).toMatch(/towarzysz nauki.*punkty doświadczenia/s);
    expect([...dom.querySelectorAll('.faq summary')].map((x) => x.textContent)).toEqual(expect.arrayContaining(['Czym jest Z8?', 'Co oznaczają XP, odznaki i kryształy?']));
    expect(dom.querySelector('.price-card.glowna')!.textContent).toContain('Z8');
    expect(dom.querySelector('.price-card.glowna .btn')!.textContent).toBe('Załóż konto');
  });
  it('panel rodzica na stronie nie pokazuje XP, a linki do sekcji mają dokąd prowadzić', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    expect(dom.querySelector('#dla-rodzica')!.textContent! + dom.querySelector('.panel-podglad')!.textContent).not.toMatch(/XP|Z8/);
    const kotwice = [...dom.querySelectorAll('a[href^="#"]')];
    expect(kotwice.length).toBe(5);
    for (const a of kotwice) expect(dom.querySelector(a.getAttribute('href')!)).not.toBeNull();
    expect(dom.querySelectorAll('h1').length).toBe(1);
  });
});
