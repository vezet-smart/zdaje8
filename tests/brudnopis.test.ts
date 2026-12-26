// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { TaskView } from '../src/components/TaskView';
import { PrzyciskBrudnopisu } from '../src/components/brudnopis/PrzyciskBrudnopisu';
import { isProbny, SHEETS } from '../src/data/sheets';
import { DZIALY, type Dzial } from '../src/data/types';
import { SZABLONY, zSzablonu } from '../src/lib/blizniaki';
import {
  czytajBrudnopis, KLAWISZE_DZIALU, literyZadania, kluczBrudnopisu, MAX_WPISOW, sprzatnijBrudnopisy, stronaLiter, usunBrudnopisy, WAZNOSC_DNI, wyrazeniaZTresci, zapiszBrudnopis,
} from '../src/lib/brudnopis';
import { wskazowka } from '../src/data/wskazowki';
import { findTask } from '../src/lib/daily';
import { ustawWlasciciela } from '../src/lib/zaleglosci';
import ProbaBrudnopisu, { ZADANIA_PROBY } from '../src/pages/ProbaBrudnopisu';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const zadanie = (k: string) => findTask(k)!.task;

async function pokaz(el: React.ReactElement) {
  const div = document.createElement('div');
  await act(async () => { createRoot(div).render(createElement(MemoryRouter, null, el)); });
  return div;
}

beforeEach(() => { localStorage.clear(); });

describe('zapis brudnopisu', () => {
  it('każde zadanie, sesja, uczeń i ziarno szablonu mają osobny brudnopis', () => {
    const s = SZABLONY[0];
    const klucze = [
      kluczBrudnopisu('2026-12-25', 'a'), kluczBrudnopisu('2026-12-25', 'b'), kluczBrudnopisu('2026-12-26', 'a'),
      kluczBrudnopisu('2026-12-25', zSzablonu(s, '1').id), kluczBrudnopisu('2026-12-25', zSzablonu(s, '2').id),
    ];
    ustawWlasciciela('uczen-2');
    klucze.push(kluczBrudnopisu('2026-12-25', 'a'));
    expect(new Set(klucze).size).toBe(6);
  });

  it('nie używa kluczy, które synchronizacja wysyła do chmury', () => {
    expect(kluczBrudnopisu('d', 'a').startsWith('zdaje8:')).toBe(false);
  });

  it('pamięta wiersze, a pusty brudnopis nie zostawia śladu', () => {
    zapiszBrudnopis(kluczBrudnopisu('d', 'a'), [{ tex: 'x=2' }, { tex: '\\frac34', podpis: 'zostało' }]);
    expect(czytajBrudnopis(kluczBrudnopisu('d', 'a'))).toEqual([{ tex: 'x=2' }, { tex: '\\frac34', podpis: 'zostało' }]);
    zapiszBrudnopis(kluczBrudnopisu('d', 'a'), [{ tex: '' }, { tex: '' }]);
    expect(localStorage.length).toBe(0);
  });

  it('sam podpis też jest treścią, a zapis z pierwszej wersji próby dalej się czyta', () => {
    const k = kluczBrudnopisu('d', 'a');
    zapiszBrudnopis(k, [{ tex: '', podpis: 'dane' }]);
    expect(czytajBrudnopis(k)).toEqual([{ tex: '', podpis: 'dane' }]);
    localStorage.setItem(k, JSON.stringify({ at: 1, wiersze: ['x=2'] }));
    expect(czytajBrudnopis(k)).toEqual([{ tex: 'x=2' }]);
  });

  it('uszkodzony wpis to pusty brudnopis', () => {
    localStorage.setItem(kluczBrudnopisu('d', 'a'), '{zle');
    expect(czytajBrudnopis(kluczBrudnopisu('d', 'a'))).toEqual([]);
  });

  it('sprząta stare i nadmiarowe wpisy, a nauki nie rusza', () => {
    const teraz = Date.parse('2027-01-20');
    localStorage.setItem('zdaje8:xp', '{}');
    zapiszBrudnopis(kluczBrudnopisu('d', 'stary'), [{ tex: '1' }], teraz - (WAZNOSC_DNI + 1) * 86_400_000);
    for (let i = 0; i < MAX_WPISOW + 5; i++) zapiszBrudnopis(kluczBrudnopisu('d', `n${i}`), [{ tex: '1' }], teraz - i);
    sprzatnijBrudnopisy(teraz);
    expect(localStorage.length).toBe(MAX_WPISOW + 1);
    expect(czytajBrudnopis(kluczBrudnopisu('d', 'n0'))).toEqual([{ tex: '1' }]);
    usunBrudnopisy();
    expect(Object.keys({ ...localStorage })).toEqual(['zdaje8:xp']);
  });
});

describe('klawisze i wstawianie', () => {
  it('klawisze kontekstowe ma każdy dział', () => {
    for (const d of Object.keys(DZIALY) as Dzial[]) expect(KLAWISZE_DZIALU[d]).toHaveLength(2);
  });

  it('wstawiane wyrażenie jest w treści zadania co do znaku', () => {
    for (const t of SHEETS.flatMap((s) => s.tasks)) {
      const tresc = [...t.intro, t.kind === 'choice' ? t.stem ?? '' : ''].join('\n');
      for (const w of wyrazeniaZTresci(t)) expect(tresc).toContain(w);
    }
  });

  it('godzina to nie działanie, więc treść zadania zostaje widoczna', () => {
    const zGodzina = SHEETS.flatMap((x) => x.tasks).filter((t) => /\$\d{1,2}(:|\{:\})\d{2}\$/.test(t.intro.join(' ')));
    expect(zGodzina.length).toBeGreaterThan(5);
    for (const t of zGodzina) expect(wyrazeniaZTresci(t).filter((w) => /^\d{1,2}(:|\{:\})\d{2}$/.test(w))).toEqual([]);
  });

  it('bierze działanie, a pomija same liczby i oznaczenia', () => {
    expect(wyrazeniaZTresci(zadanie('cke-2019-czerwiec#5'))).toEqual(['(x - 2)(4x - 3) - x(1 - x)']);
    expect(wyrazeniaZTresci(zadanie('cke-2020-lipiec#3'))).toEqual([]);
  });
});

describe('strona z literami', () => {
  const zadania = SHEETS.flatMap((s) => s.tasks).filter((t) => ['figury-plaskie', 'bryly'].includes(t.dzialy[0]));
  const znaki = (t: Task) => stronaLiter(t).map((k) => k.znak);

  it('każde zadanie z figur i brył ma pełny układ bez powtórzeń i wszystkie swoje litery', () => {
    for (const t of zadania) {
      expect(znaki(t), t.id).toHaveLength(19);
      expect(new Set(znaki(t)).size, t.id).toBe(19);
      expect(znaki(t), t.id).toEqual(expect.arrayContaining(literyZadania(t).map((k) => k.znak)));
      expect(znaki(t), t.id).toEqual(expect.arrayContaining(['P', 'a', 'b', 'd', 'h', 'r', 'P₁', '=', '·']));
    }
  });

  it('bierze litery z treści i rysunku, a nie ze zwykłych słów', () => {
    expect(literyZadania(zadanie('cke-2020-lipiec#17')).map((k) => k.znak)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });
});

describe('przycisk w zadaniu', () => {
  it('stoi po całej treści i przed odpowiedziami', async () => {
    const task = zadanie('cke-2020-czerwiec#6');
    const div = await pokaz(createElement(TaskView, { task, answer: undefined, onAnswer: () => undefined, reveal: false, brudnopis: createElement(PrzyciskBrudnopisu, { task, sesja: 'd' }) }));
    const html = div.innerHTML;
    expect(html.indexOf('Wartość wyrażenia')).toBeLessThan(html.indexOf('btn-brudnopis'));
    expect(html.indexOf('btn-brudnopis')).toBeLessThan(html.indexOf('role="radio"'));
    expect(html.split('Wartość wyrażenia')).toHaveLength(2);
  });

  it('po zapisaniu obliczeń zmienia napis i pokazuje ostatni wiersz', async () => {
    const task = zadanie('cke-2020-czerwiec#6');
    expect((await pokaz(createElement(PrzyciskBrudnopisu, { task, sesja: 'd' }))).textContent).toBe('Brudnopis');
    zapiszBrudnopis(kluczBrudnopisu('d', task.id), [{ tex: 'a+1' }, { tex: 'b+2', podpis: 'razem' }]);
    const tekst = (await pokaz(createElement(PrzyciskBrudnopisu, { task, sesja: 'd' }))).textContent!;
    expect(tekst).toContain('Edytuj brudnopis');
    expect(tekst).toContain('Pokaż wszystkie (2)');
    expect(tekst).toContain('razem: ');
    expect(tekst).not.toContain('a+1');
  });
});

it('strona próbna ma istniejące zadania zamknięte spoza arkuszy próbnych', () => {
  for (const { klucz } of ZADANIA_PROBY) {
    expect(zadanie(klucz).kind).toBe('choice');
    expect(isProbny(klucz.split('#')[0])).toBe(false);
  }
});

it('na stronie próbnej podpowiedź pokazuje się po kliknięciu i nie trafia do historii nauki', async () => {
  const div = await pokaz(createElement(ProbaBrudnopisu));
  const przycisk = [...div.querySelectorAll('button')].find((b) => b.textContent === 'Pokaż podpowiedź')!;
  const poczatek = wskazowka(zadanie(ZADANIA_PROBY[0].klucz))!.split('$')[0].trim();
  expect(poczatek.length).toBeGreaterThan(3);
  expect(div.textContent).not.toContain(poczatek);
  await act(async () => { przycisk.click(); });
  expect(div.textContent).toContain(poczatek);
  expect(localStorage.length).toBe(0);
  for (const { klucz } of ZADANIA_PROBY) expect(wskazowka(zadanie(klucz))).toBeTruthy();
});

it('brudnopis bez podanej podpowiedzi (arkusz) nie ma jej przycisku', async () => {
  const { readFileSync } = await import('node:fs');
  // Edytor potrzebuje prawdziwej przeglądarki, więc pilnujemy samego warunku i tego, że arkusz niczego nie przekazuje.
  expect(readFileSync('src/components/brudnopis/Brudnopis.tsx', 'utf8')).toContain('{podpowiedz && (');
  expect(readFileSync('src/pages/SheetSolve.tsx', 'utf8')).not.toMatch(/podpowiedz=|wskazowka\(/);
});

it('sam podpis bez obliczenia nie zostawia w podglądzie znaczników wzoru', async () => {
  const task = zadanie('cke-2024-czerwiec#14');
  for (const tex of ['', ' ', '\\$5', '\\frac{1}{\\placeholder{}}']) {
    zapiszBrudnopis(kluczBrudnopisu('d', task.id), [{ tex, podpis: 'jabłka' }]);
    const tekst = (await pokaz(createElement(PrzyciskBrudnopisu, { task, sesja: 'd' }))).querySelector('.brudnopis-podglad')!.textContent!;
    expect(tekst).toContain(tex.trim() ? 'jabłka:' : 'jabłka');
    expect(tekst).not.toContain('$');
  }
});

it('w polu MathLive palec może przewijać kartkę', async () => {
  const { readFileSync } = await import('node:fs');
  // Regresji nie widać w symulacji dotyku, tylko na prawdziwym telefonie, więc pilnujemy samego obejścia.
  expect(readFileSync('src/components/brudnopis/pole.ts', 'utf8')).toMatch(/\.ML__container.*touch-action: pan-x pan-y !important/);
});
