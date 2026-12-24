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
import { PROFILE, PUNKTY_MAX } from '../src/data/profile';
import { dailyStats } from '../src/lib/practice';
import { buildReport } from '../src/lib/report';
import { dayKey, store } from '../src/lib/store';
import { progi, SCIEZKI } from '../src/lib/xp';
import Landing, { ile } from '../src/pages/Landing';

afterEach(() => ustawPrzyklad(null));
const html = () => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Landing)));

describe('strona startowa', () => {
  it('profile Tomka i Oli zgadzają się z ich przykładowymi panelami', () => {
    for (const p of PROFILE) {
      ustawPrzyklad(p.kid);
      const wyniki = store.getWyniki();
      expect(wyniki.map((a) => a.total).reverse()).toEqual(p.wyniki);
      expect(wyniki.every((a) => a.max === PUNKTY_MAX)).toBe(true);
      const arkusze = wyniki.map((a) => dayKey(new Date(a.finishedAt)));
      expect(dailyStats().list.map((d) => (arkusze.includes(d.date) ? 'arkusz' : d.complete ? 'zestaw' : null))).toEqual(p.dni);
      // Same arkusze: mapa działów z ćwiczeń zależy od dnia, a tekst na stronie jest stały.
      const slaby = najslabszyDzial(wyniki, {})!;
      expect({ dzial: slaby.label.toLowerCase(), stracone: slaby.stracone, arkusze: slaby.arkusze }).toEqual({ dzial: p.dzial, stracone: p.stracone, arkusze: 3 });
      const ostatni = getSheet(wyniki[0].sheetId)!;
      const bledy = buildReport(ostatni, wyniki[0].answers!, SHEETS).issues.filter((x) => x.task.dzialy[0] === slaby.dzial && x.kind !== 'brak');
      expect(bledy[0].task.number).toBe(p.zadanie);
      expect(ostatni.name).toContain(p.arkusz);
    }
  });
  it('odpowiada na wątpliwości i nie obiecuje wyniku', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    const faq = new Map([...dom.querySelectorAll('.faq details')].map((d) => [d.querySelector('summary')!.textContent, d.querySelector('p')!.textContent!]));
    expect(faq.size).toBe(12);
    expect(faq.get('Czy Zdaje8 gwarantuje lepszy wynik egzaminu?')).toMatch(/^Nie,/);
    expect(faq.get('Czy Zdaje8 zastąpi korepetycje?')).toContain('nie uczy tematu od zera');
    expect(faq.get('Co jeśli matematyka sprawia mojemu dziecku trudność?')).toContain('mniej zadań otwartych');
    // „Teraz za nic” przestaje być prawdą, gdy ruszą płatności.
    expect(faq.get('Arkusze CKE są darmowe. Za co płacę?')!.startsWith('Teraz za nic')).toBe(!OFERTA.platnosci);
    expect(dom.querySelector('#poznaj-z8')!.textContent).toContain('uczyć się regularnie');
  });
  it('sekcja o badaniach: 8 filarów w 3 grupach, zwinięta, z linkami i bez obietnic wyniku', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    const sekcja = dom.querySelector('.method')!;
    expect(sekcja.querySelector('details')!.open).toBe(false);
    expect(sekcja.querySelector('summary')!.textContent).toContain('Poznaj 8 filarów naszej metody i badania, na których się opieramy');
    expect([...sekcja.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Metody nauki', 'Motywacja', 'Monitorowanie postępów i wsparcie rodzica']);
    expect([...sekcja.querySelectorAll('.method-grid')].map((g) => g.children.length)).toEqual([6, 1, 1]);
    const linki = [...sekcja.querySelectorAll('a')];
    expect(linki).toHaveLength(15);
    expect(linki.every((a) => /^https:\/\/(doi\.org\/10\.|ideas\.repec\.org\/|www\.aft\.org\/)/.test(a.getAttribute('href')!) && a.rel === 'noreferrer')).toBe(true);
    expect(sekcja.textContent).toContain('a nie samego Zdaje8');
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
  it('mówi, czym jest Z8 i co znaczy XP, a główne przyciski mają jeden napis', () => {
    const dom = new DOMParser().parseFromString(html(), 'text/html');
    expect(dom.querySelector('.hero')!.textContent).toMatch(/towarzysz nauki.*punkty doświadczenia/s);
    expect([...dom.querySelectorAll('.faq summary')].map((x) => x.textContent)).toEqual(expect.arrayContaining(['Czym jest Z8?', 'Co oznaczają XP, odznaki i kryształy?']));
    expect(dom.querySelector('.price-card.glowna')!.textContent).toContain('Z8');
    expect(new Set([...dom.querySelectorAll('.btn-primary')].map((x) => x.textContent))).toEqual(new Set(['Zacznij za darmo']));
    const oferta = dom.querySelector('.hero-oferta')!;
    expect(oferta.textContent!.replace(/\u00a0/g, ' ')).toMatch(/Teraz za darmo.*planowana cena.*Bez abonamentu, dwoje dzieci w cenie/s);
    expect(oferta.querySelector('a')!.getAttribute('href')).toBe('/arkusze');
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
  it('sekcje są w ustalonej kolejności', () => {
    const naglowki = [...new DOMParser().parseFromString(html(), 'text/html').querySelectorAll('h2')].map((x) => x.textContent);
    expect(naglowki).toEqual(['Wypróbuj Zdaje8', 'Plan do egzaminu, dzień po dniu', 'Panel rodzica: widzisz postępy i wiesz, jak pomóc', 'Wiedza rośnie. Z8 razem z nią.',
      'Ocena zadań z kartki wkrótce', 'Na czym opieramy naukę', 'Cena', 'Pytania', 'Zrób pierwszy krok do egzaminu']);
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
    expect(demo.textContent).not.toContain('Zacznij za darmo');
    klik(odp);
    klik('Sprawdź odpowiedź');
    for (const t of ['Wyjaśnienie', xp, stan, 'Zacznij za darmo']) expect(demo.textContent).toContain(t);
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

  it('panel rodzica przełącza się między Tomkiem i Olą i prowadzi do właściwego pełnego panelu', async () => {
    const { box, koniec } = await otworz();
    const panel = box.querySelector('#dla-rodzica')!;
    const link = () => [...panel.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    for (const t of ['12 / 30 pkt', '+6 pkt', '1 z 5', 'Plan jeszcze niewykonany', '25 pkt', 'zadania 12 z arkusza czerwiec 2026', 'charakter demonstracyjny']) expect(panel.textContent).toContain(t);
    expect(link()).toEqual([['Zobacz pełny panel Tomka →', '/przyklad?u=tomek']]);
    expect([panel.querySelectorAll('.dni7 .zestaw').length, panel.querySelectorAll('.dni7 .arkusz').length]).toEqual([1, 1]);
    const przycisk = [...panel.querySelectorAll('button')].find((b) => b.textContent === 'Ola')!;
    act(() => przycisk.click());
    expect(przycisk.getAttribute('aria-pressed')).toBe('true');
    for (const t of ['28 / 30 pkt', '+7 pkt', '5 z 5', 'Plan wykonany', '10 pkt', 'zadania 18']) expect(panel.textContent).toContain(t);
    expect(link()).toEqual([['Zobacz pełny panel Oli →', '/przyklad?u=ola']]);
    expect([...panel.querySelectorAll<HTMLElement>('.slup i')].map((x) => Math.round(parseFloat(x.style.height)))).toEqual([70, 83, 93]);
    koniec();
  });

  it('oba zadania są spoza egzaminów próbnych', () => {
    expect(zadanie.kind).toBe('choice');
    expect([DEMO.arkusz, OCENIANE.arkusz].some(isProbny)).toBe(false);
  });
});

describe('animacje Z8 na stronie startowej (B-40)', () => {
  const formy = (box: Element) => [...box.querySelectorAll('.drzewo li')].map((li) => [...li.querySelectorAll('[data-forma]')].at(-1)!.getAttribute('data-forma'));
  let odslon = (_jest: boolean) => {};
  const otworz = (ogranicz: boolean) => {
    vi.useFakeTimers();
    const wejscia: ((jest: boolean) => void)[] = [];
    vi.stubGlobal('IntersectionObserver', class {
      constructor(f: (w: { isIntersecting: boolean }[]) => void) { wejscia.push((jest) => f([{ isIntersecting: jest }])); }
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal('matchMedia', () => ({ matches: ogranicz }));
    odslon = (jest) => wejscia.forEach((f) => f(jest));
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    act(() => root.render(createElement(MemoryRouter, null, createElement(Landing))));
    return { box, koniec: () => { act(() => root.unmount()); box.remove(); } };
  };
  const minelo = async (ms: number) => { for (let t = 0; t < ms; t += 100) await act(async () => { await vi.advanceTimersByTimeAsync(100); }); };
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('roboty stoją, a po kliknięciu przechodzą od formy 1 do 5, też przy „ogranicz ruch”', async () => {
    for (const ogranicz of [false, true]) {
      const { box, koniec } = otworz(ogranicz);
      act(() => odslon(true));
      await minelo(8000);
      expect(formy(box)).toEqual(['orbit-1', 'lumi-1', 'neo-1']);
      const przycisk = box.querySelector<HTMLButtonElement>('.drzewo-formy button')!;
      act(() => przycisk.click());
      await minelo(2500 + 4 * KROK_MS + 500);
      expect(formy(box)).toEqual(['orbit-5', 'lumi-5', 'neo-5']);
      expect(przycisk.textContent).toBe('Zobacz jeszcze raz');
      act(() => przycisk.click());
      expect(formy(box)).toEqual(['orbit-1', 'lumi-1', 'neo-1']);
      koniec();
    }
  });
  it('poza ekranem ewolucja czeka i rusza dalej po powrocie', async () => {
    const { box, koniec } = otworz(false);
    act(() => odslon(true));
    act(() => box.querySelector<HTMLButtonElement>('.drzewo-formy button')!.click());
    await minelo(2500 + 400 + KROK_MS);
    const teraz = formy(box);
    act(() => odslon(false));
    await minelo(10_000);
    expect(formy(box)).toEqual(teraz);
    act(() => odslon(true));
    await minelo(5 * KROK_MS);
    expect(formy(box)[0]).toBe('orbit-5');
    koniec();
  });
});
