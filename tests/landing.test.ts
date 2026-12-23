// @vitest-environment jsdom
// Strona startowa (B-27) pokazuje to, co naprawdę jest w aplikacji.
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KROK_MS } from '../src/components/DrzewoZ8';
import { OCENA } from '../src/components/PrzykladOceny';
import { BAZA, DEMO, DEMO_ZADANIE, OCENIANE, OCENIANE_ZADANIE } from '../src/data/demo';
import { WRONG_WHY } from '../src/data/bledy';
import { napisStart, OFERTA, zl } from '../src/data/oferta';
import { getSheet, isProbny, SHEETS } from '../src/data/sheets';
import { ustawPrzyklad } from '../src/lib/demoData';
import { najslabszyDzial } from '../src/lib/najslabszy';
import { activityMinutes, dailyStats } from '../src/lib/practice';
import { store } from '../src/lib/store';
import { opisWynikow } from '../src/lib/wynikiOpis';
import { progi, SCIEZKI } from '../src/lib/xp';
import Landing, { ile, PROFILE, WYCINEK } from '../src/pages/Landing';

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
    const tydzien = dailyStats();
    const minuty = activityMinutes();
    expect({ zestawy: tydzien.completeDays, dni: tydzien.list.map((d) => Math.round(minuty[d.date] ?? 0) > 0) }).toEqual(WYCINEK.tydzien);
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
    expect(dom.querySelector('#dla-rodzica')!.textContent).not.toMatch(/XP|Z8/);
    const kotwice = [...dom.querySelectorAll('a[href^="#"]')];
    expect(kotwice.length).toBe(6);
    for (const a of kotwice) expect(dom.querySelector(a.getAttribute('href')!)).not.toBeNull();
    expect(dom.querySelectorAll('h1').length).toBe(1);
  });
  it('ceny są tylko w oferta.ts, a strona nie obiecuje okresu próbnego, którego nie ma', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    const cennik = dom.querySelector('#cena')!.textContent!;
    for (const kwota of [OFERTA.egzamin.cena, OFERTA.egzamin.potem, OFERTA.okres.cena]) expect(cennik).toContain(zl(kwota));
    expect(cennik).toContain('Ceny mogą się jeszcze zmienić');
    expect([zl(39.99), zl(49)]).toEqual(['39,99\u00a0zł', '49\u00a0zł']);
    expect(OFERTA.probny.dziala).toBe(false);
    expect(html()).not.toMatch(/14 dni/);
    expect(napisStart({ ...OFERTA, probny: { dni: 14, dziala: true } })).toBe('Wypróbuj 14 dni za darmo');
  });
  it('profile Tomka i Oli mają wyniki ze swoich paneli i po jednym linku do nich', () => {
    for (const p of PROFILE) {
      ustawPrzyklad(p.kid);
      expect(store.getWyniki().map((a) => a.total).reverse()).toEqual(p.wyniki);
      expect(store.getWyniki().every((a) => a.max === 30)).toBe(true);
    }
    ustawPrzyklad(null);
    const karty = [...new DOMParser().parseFromString(html(), 'text/html').querySelectorAll('.profile article')];
    expect(karty.map((k) => k.querySelector('strong')!.textContent)).toEqual(['6 → 9 → 12 pkt', '21 → 25 → 28 pkt']);
    expect(karty.map((k) => [...k.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]))).toEqual([
      [['Zobacz panel Tomka →', '/przyklad?u=tomek']], [['Zobacz panel Oli →', '/przyklad?u=ola']]]);
    expect(html()).toContain('Ola i Tomek to przykładowi uczniowie. Prezentowane wyniki mają charakter demonstracyjny.');
  });
  it('sekcje są w ustalonej kolejności', () => {
    const naglowki = [...new DOMParser().parseFromString(html(), 'text/html').querySelectorAll('h2')].map((x) => x.textContent);
    expect(naglowki).toEqual(['Wypróbuj Zdaje8', 'Plan do egzaminu, dzień po dniu', 'Wiedza rośnie. Z8 razem z nią.', 'Ocena zadań z kartki wkrótce',
      'Panel rodzica odpowiada na trzy pytania', 'Różne punkty startowe. Jeden cel — jak najlepszy wynik.', 'Na czym opieramy naukę', 'Cena', 'Pytania', 'Zrób pierwszy krok do egzaminu']);
  });
});

describe('demo na stronie startowej (B-39)', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const otworz = async () => {
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    act(() => root.render(createElement(MemoryRouter, null, createElement(Landing))));
    await act(async () => { await vi.dynamicImportSettled(); });
    const klik = (tekst: string) => act(() => {
      [...box.querySelectorAll('button')].find((b) => b.textContent!.includes(tekst))!.click();
    });
    return { box, klik, koniec: () => { act(() => root.unmount()); box.remove(); } };
  };
  const zadanie = getSheet(DEMO.arkusz)!.tasks.find((t) => t.number === DEMO.numer)!;

  it.each([['1875', '+10 XP', '256 z 400 XP', 'radosc'], ['1800', '+2 XP', '248 z 400 XP', 'spokojny']])('odpowiedź %s: %s, bez zapisu i bez sieci', async (odp, xp, stan, mina) => {
    const siec = globalThis.fetch;
    let zapytania = 0;
    globalThis.fetch = (() => { zapytania++; return Promise.reject(new Error('sieć')); }) as typeof fetch;
    const przed = JSON.stringify({ ...localStorage });
    const { box, klik, koniec } = await otworz();
    const demo = box.querySelector('#wyprobuj')!;
    expect(demo.textContent).not.toContain('Wyjaśnienie');
    expect(demo.textContent).not.toContain('Rozpocznij własną ścieżkę');
    klik(odp);
    klik('Sprawdź odpowiedź');
    for (const t of ['Wyjaśnienie', xp, stan, 'Rozpocznij własną ścieżkę']) expect(demo.textContent).toContain(t);
    expect(demo.textContent!.includes('Skąd ten błąd')).toBe(odp === '1800');
    expect(demo.querySelector('.demo-wynik [data-mina]')!.getAttribute('data-mina')).toBe(mina);
    expect(JSON.stringify({ ...localStorage })).toBe(przed);
    expect(zapytania).toBe(0);
    koniec();
    globalThis.fetch = siec;
  });

  it('przykład oceny pokazuje się po kliknięciu, a jego punkty zgadzają się z zadaniem CKE', async () => {
    const { box, klik, koniec } = await otworz();
    const ocena = box.querySelector('.ocena')!;
    expect(ocena.textContent).toContain('wkrótce');
    expect(ocena.textContent).not.toContain('1/2 pkt');
    klik('Pokaż przykładową ocenę');
    expect(ocena.textContent).toContain('1/2 pkt');
    expect(ocena.textContent).toContain('16 + 64 = 80 zł');
    const t = getSheet(OCENIANE.arkusz)!.tasks.find((x) => x.number === OCENIANE.numer)!;
    expect(t.points).toBe(OCENA.maxPoints);
    expect(t.kind === 'open' && t.finalAnswer).toBe('80 zł');
    koniec();
  });

  it('kopie zadań i liczby na stronie są takie same jak w banku arkuszy', () => {
    const { bledy, ...reszta } = DEMO_ZADANIE;
    expect(reszta).toEqual(zadanie);
    expect(bledy).toEqual(WRONG_WHY[zadanie.id]);
    expect(OCENIANE_ZADANIE).toEqual(getSheet(OCENIANE.arkusz)!.tasks.find((t) => t.number === OCENIANE.numer));
    expect(DEMO.nazwa).toBe(getSheet(DEMO.arkusz)!.name.replace(/^E/, 'e'));
    const lata = SHEETS.map((s) => Number(s.date.slice(0, 4)));
    expect(BAZA).toEqual({ arkusze: SHEETS.length, zadania: SHEETS.reduce((n, s) => n + s.tasks.length, 0), od: Math.min(...lata), do: Math.max(...lata) });
  });

  it('oba zadania są spoza egzaminów próbnych', () => {
    expect(zadanie.kind).toBe('choice');
    expect([DEMO.arkusz, OCENIANE.arkusz].some(isProbny)).toBe(false);
  });
});

describe('animacje Z8 na stronie startowej (B-40)', () => {
  const formy = (box: Element) => [...box.querySelectorAll('.drzewo li')].map((li) => [...li.querySelectorAll('[data-forma]')].at(-1)!.getAttribute('data-forma'));
  let odslon = () => {};
  const otworz = (ogranicz: boolean) => {
    vi.useFakeTimers();
    const wejscia: (() => void)[] = [];
    vi.stubGlobal('IntersectionObserver', class {
      constructor(f: (w: { isIntersecting: boolean }[]) => void) { wejscia.push(() => f([{ isIntersecting: true }])); }
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal('matchMedia', () => ({ matches: ogranicz }));
    odslon = () => wejscia.forEach((f) => f());
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    act(() => root.render(createElement(MemoryRouter, null, createElement(Landing))));
    return { box, koniec: () => { act(() => root.unmount()); box.remove(); } };
  };
  const minelo = async (ms: number) => { for (let t = 0; t < ms; t += 100) await act(async () => { await vi.advanceTimersByTimeAsync(100); }); };
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('ewolucja rusza dopiero na ekranie, kończy się na formie 5 i da się ją powtórzyć', async () => {
    const { box, koniec } = otworz(false);
    await minelo(8000);
    expect(formy(box)).toEqual(['orbit-1', 'lumi-1', 'neo-1']);
    act(() => odslon());
    await minelo(2500 + 4 * KROK_MS + 500);
    expect(formy(box)).toEqual(['orbit-5', 'lumi-5', 'neo-5']);
    await minelo(5000);
    expect(box.querySelector('.drzewo-formy')!.textContent).toBe('Forma 5 z 5Zobacz jeszcze raz');
    act(() => box.querySelector<HTMLButtonElement>('.drzewo-formy button')!.click());
    expect(formy(box)).toEqual(['orbit-1', 'lumi-1', 'neo-1']);
    koniec();
  });
  it('przy „ogranicz ruch” nic nie rusza samo, ale przycisk działa', async () => {
    const { box, koniec } = otworz(true);
    act(() => odslon());
    await minelo(8000);
    expect(formy(box)).toEqual(['orbit-1', 'lumi-1', 'neo-1']);
    act(() => box.querySelector<HTMLButtonElement>('.drzewo-formy button')!.click());
    await minelo(8000);
    expect(formy(box)[0]).toBe('orbit-5');
    koniec();
  });
  it('od pojawienia się pierwszej zmiany do końca mija mniej niż 5 s', () => {
    expect(300 + 3 * KROK_MS + 1000).toBeLessThan(5000);
  });
});
