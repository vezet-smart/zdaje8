// Fala B generatorów (B-53). Każdy dopuszczalny wariant liczony jest drugi raz, wyłącznie z treści, którą widzi uczeń,
// inną drogą niż w szablonie: przez podstawienie odpowiedzi do warunków zadania albo prawdziwy kalendarz.
import { afterEach, describe, expect, it } from 'vitest';
import { isProbny, SHEETS } from '../src/data/sheets';
import { METRYKA } from '../src/data/metryka';
import { RODZINY } from '../src/data/rodziny';
import type { Losowanie, Szablon } from '../src/data/blizniaki/typy';
import type { ChoiceTask, Task } from '../src/data/types';
import { blizniak, cwiczoneSzablony, czynneSzablony, FALA_B, kluczSzablonu, POMIAROWE, SZABLONY_Z_LUK, zMiejsca, zSzablonu } from '../src/lib/blizniaki';
import { allTasks, buildDaily, findTask, record, type TaskLog } from '../src/lib/daily';
import { GENERATORY } from '../src/lib/generatory';
import { idTresci } from '../src/lib/proby';
import { zestawZTematu } from '../src/lib/tematy';

const wzory = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
const blisko = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const licz = (w: string) => Number(w.replace(/\\,/g, '').replace(/\{,\}/g, '.'));
/** Wszystkie liczby z tekstu po kolei, bez wykładnika w m². */
const liczby = (t: string) => wzory(t.replace(/m\$\^2\$/g, 'm2')).flatMap((w) => [...w.replace(/\\frac\{\\text\{[a-z]+\}\}\{\\text\{[a-z]+\}\}/g, '').matchAll(/\d+(?:\\,\d{3})*(?:\{,\}\d+)?/g)].map((m) => licz(m[0])));
/** Wartość działania na samych liczbach. */
function wart(t: string): number {
  const s = t.replace(/\\,/g, '').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/ : /g, '/').replace(/\\cdot/g, '*').replace(/\s/g, '');
  if (!/^[-+*/().\d]+$/.test(s)) throw new Error(`Nie umiem policzyć: ${t}`);
  return new Function(`return ${s}`)() as number;
}
const JEDN: Record<string, number> = { 'km/h': 1000 / 3600, 'm/s': 1, 'm/min': 1 / 60, 'km/min': 1000 / 60, 'cm/s': 0.01, 'cm/min': 0.01 / 60 };
/** Wszystkie prędkości z tekstu, w metrach na sekundę. */
const predkosci = (t: string) => [...t.matchAll(/\$([\d{},\\]+?)\\ \\frac\{\\text\{(\w+)\}\}\{\\text\{(\w+)\}\}\$/g)].map((m) => licz(m[1]) * JEDN[`${m[2]}/${m[3]}`]);
const DLUGOSC: Record<string, number> = { mm: 0.001, cm: 0.01, m: 1, km: 1000 };
const dlugosci = (t: string) => [...t.matchAll(/\$([^$]+)\$ (mm|cm|km|m)(?![\p{L}$])/gu)].map((m) => licz(m[1]) * DLUGOSC[m[2]]);
/** Czas w sekundach: „1 godzinę i 15 minut”, „36 s”, „2,4 godziny”. */
const czas = (t: string) => (/pierwszą godzinę/.test(t) ? 3600 : 0) + [...t.matchAll(/\$([^$]+)\$ (godzin\p{L}*|minut\p{L}*|sekund\p{L}*|s)(?!\p{L})/gu)].reduce((s, m) => s + licz(m[1]) * (m[2].startsWith('g') ? 3600 : m[2].startsWith('m') ? 60 : 1), 0);
const zegar = (t: string) => [...t.matchAll(/\$(\d+)\{:\}(\d\d)\$/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));
const M = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
/** Prawdziwa data w roku `rok`, w dniach od początku epoki. */
const daty = (t: string, rok: number) => [...t.matchAll(/\$(\d+)\$ (\p{L}+)/gu)].filter((m) => M.includes(m[2])).map((m) => {
  const d = new Date(Date.UTC(rok, M.indexOf(m[2]), Number(m[1])));
  expect(d.getUTCDate()).toBe(Number(m[1])); // taki dzień istnieje
  return d.getTime() / 86400000;
});
const DNI = [/niedziel/, /poniedział/, /wtor/, /środ/, /czwart/, /piąt/, /sobot/];
const dzien = (t: string) => { const o = DNI.findIndex((r) => r.test(t)); expect(o).toBeGreaterThanOrEqual(0); return o; };

/** Czy odpowiedź jest prawdziwa: wszystko z treści zadania. */
function prawdziwa(t: ChoiceTask, o: string): boolean {
  const i = t.intro.join(' '), q = t.stem!, n = liczby(i), x = liczby(o)[0];
  // proporcje
  if (/rozcięto na trzy części/.test(i)) { const [S, ...r] = n; return blisko(x / Math.max(...r), (S - x) / (r.reduce((a, b) => a + b, 0) - Math.max(...r))); }
  if (/podzielili między siebie/.test(i)) { const [N, a, b] = n; const wiekszy = (N + x) / 2, mniejszy = (N - x) / 2; return blisko(wiekszy * a, mniejszy * b); }
  if (/mieszając/.test(i)) { const [a, b, X] = n; return blisko((x - X) * a, X * b); }
  if (/zużyto/.test(i)) return blisko(n[1] / n[0], x / liczby(q)[0]);
  if (/potrzeba .* g mąki/.test(i)) return blisko(n[1] / n[0], liczby(q)[0] / x);
  if (/wprost proporcjonalna do (jego|jej) długości/.test(i)) { const k = licz(i.match(/masę \$([\d{},]+)M\$/)![1]); return blisko(x / n[0], k); }
  if (/w skali/.test(i + q)) {
    const skala = (z: string) => { const w = wzory(z).find((y) => /^1 : /.test(y)); return w && licz(w.slice(4)); };
    const s = skala(i) ?? skala(o)!, d = [...dlugosci(i), ...dlugosci(o)];
    expect(d).toHaveLength(2);
    const [teren, papier] = d.sort((a, b) => b - a);
    return (/terenie/.test(q) ? dlugosci(o)[0] > dlugosci(i)[0] : /planie/.test(q) ? dlugosci(o)[0] < dlugosci(i)[0] : true) && blisko(teren / papier, s);
  }
  // zamiana jednostek prędkości
  if (/dron/.test(i)) { const v = predkosci(i); expect(v).toHaveLength(4); return v.every((y) => y <= v[['I', 'II', 'III', 'IV'].indexOf(o.split(' ')[1])] + 1e-9); }
  if (/większa od prędkości/.test(q)) {
    const [a, b] = predkosci(i), kto = i.match(/^(\p{L}{3})/u)![1].toLowerCase();
    const [w, m] = q.slice(9).toLowerCase().startsWith(kto === 'żół' ? 'żół' : kto) ? [a, b] : [b, a];
    expect(w).toBeGreaterThan(m);
    return /razy$/.test(o) ? blisko(w / m, x) : blisko(w - m, predkosci(o)[0]);
  }
  // pociąg
  if (/^Pociąg .*(tunel|most)/.test(i) && /początek pociągu/.test(i + q)) {
    const v = predkosci(i)[0], znane = dlugosci(i).reduce((a, b) => a + b, 0);
    return blisko(v * (czas(i) || czas(o)), znane + (dlugosci(o)[0] ?? 0));
  }
  // prędkość, droga, czas
  if (/^Z większą prędkością jechał/.test(q)) {
    const [A, B] = i.split(', a ').map((c) => ({ kto: c.split(' przejechał')[0].toLowerCase(), v: dlugosci(c)[0] / czas(c.split('. Oba')[0]) }));
    const [w, m] = A.v > B.v ? [A, B] : [B, A];
    return o.startsWith(`${w.kto},`) && blisko(w.v - m.v, predkosci(o)[0]);
  }
  if (/^Do celu zostało/.test(q)) return blisko(dlugosci(i)[0] - dlugosci(o)[0], predkosci(i)[0] * czas(i));
  if (/ze stałą prędkością/.test(i)) return blisko((predkosci(i)[0] ?? predkosci(o)[0]) * (czas(i) || czas(o)), dlugosci(i)[0] ?? dlugosci(o)[0]);
  // jednostki
  if (/^Ten .* trwał$/.test(q)) return blisko(czas(i), czas(o));
  if (/^Od (listwy|deski|wstążki)/.test(i)) { const [L, a, b] = dlugosci(i); return blisko(L, a + b + dlugosci(o)[0]); }
  if (/ma masę .* t, a /.test(i)) return blisko(n[0] * 1000 * 1000, n[1] * x);
  // zegar
  if (/^Zakończył się o godzinie/.test(q)) return zegar(o)[0] - zegar(i)[0] === czas(i) / 60;
  if (/^Rozpoczęła się o godzinie/.test(q)) return zegar(i)[0] - zegar(o)[0] === czas(i) / 60;
  if (/jedna przerwa/.test(i)) { const [a, b] = zegar(i); return b - a === (czas(i) + czas(o)) / 60; }
  // kalendarz: rok zwykły i przestępny dają to samo
  const wLatach = (f: (rok: number) => boolean) => { const r = [2026, 2027, 2028, 2029].map(f); expect(new Set(r).size).toBe(1); return r[0]; };
  if (/^Dzisiaj jest/.test(i)) { const start = Date.UTC(2026, 2, 1) + dzien(i) * 86400000; expect(new Date(start).getUTCDay()).toBe(dzien(i)); return new Date(start + liczby(q)[0] * 86400000).getUTCDay() === dzien(o); }
  if (/dokładnie .* dni później/.test(i)) return wLatach((rok) => daty(o, rok)[0] - daty(i, rok)[0] === n[1]);
  if (/^W pewnym roku/.test(i)) return wLatach((rok) => (((daty(q, rok)[0] - daty(i, rok)[0]) % 7) + 7) % 7 === (dzien(o) - dzien(i.split('wypada')[1]) + 7) % 7);
  throw new Error(`Test nie zna tego zadania: ${i} ${q}`);
}
const dobre = (t: ChoiceTask) => t.options.filter((o) => prawdziwa(t, o.text)).map((o) => o.label);
const teksty = (t: ChoiceTask) => [...t.intro, t.stem!, t.podpowiedz!, ...t.explanation, ...Object.values(t.bledy!), ...t.options.map((o) => o.text)];
const wszystkie = (s: Szablon) => s.przestrzen!().flatMap((f) => ['a', 'b', 'c'].map((z) => zSzablonu({ ...s, losuj: f }, z)));

describe.each(FALA_B.map((s) => [s.id, s] as const))('wszystkie warianty: %s', (_id, s) => {
  const zadania = wszystkie(s);
  it('dokładnie jedna odpowiedź jest prawdziwa i jest w kluczu', () => {
    for (const t of zadania) expect(dobre(t), `${t.intro.join(' ')} ${t.stem} ${t.options.map((o) => o.text).join(' ; ')}`).toEqual([t.answer]);
  }, 60_000);
  it('równości w wyjaśnieniach i opisach błędów są prawdziwe', () => {
    let ile = 0;
    for (const t of zadania) for (const x of [...t.explanation, ...Object.values(t.bledy!)]) for (const w of wzory(x)) {
      if (!w.includes('=')) continue;
      const c = w.split('=').map(wart);
      for (let k = 1; k < c.length; k++) { ile++; expect(blisko(c[k - 1], c[k]), `${w} (${t.stem})`).toBe(true); }
    }
    expect(ile).toBeGreaterThan(20);
  }, 60_000);
  it('opis błędu nie podaje fałszu o dobrej odpowiedzi, a podpowiedź jej nie zdradza', () => {
    for (const t of zadania) {
      const dobra = t.options.find((o) => o.label === t.answer)!.text;
      expect(t.podpowiedz!.includes(dobra), `${t.podpowiedz} ${dobra}`).toBe(false);
      expect(Object.keys(t.bledy!)).toHaveLength(3);
    }
  });
  it('tekst jest czysty, a odpowiedzi się różnią i nie ma zer ani liczb ujemnych', () => {
    for (const t of zadania) {
      for (const x of teksty(t)) { expect(x).not.toMatch(/NaN|undefined|Infinity|--| {2}|\$\$| \.|\$0\$/); expect(x.split('$').length % 2).toBe(1); expect(x).not.toMatch(/\d{5}/); }
      expect(new Set(t.options.map((o) => o.text)).size).toBe(4);
      for (const o of t.options) if (/ razy$/.test(o.text)) expect(licz(wzory(o.text)[0]), o.text).toBeGreaterThan(1); // „większa 0,8 razy” nie ma sensu
      for (const o of t.options) expect(o.text).not.toMatch(/\$-|\$ [a-z]+ i \$0/);
    }
  });
  it('rzeczowniki po liczbach mają dobrą odmianę', () => {
    const forma = (x: number, f: string[]) => (!Number.isInteger(x) ? f[3] : x === 1 ? f[0] : x % 10 >= 2 && x % 10 <= 4 && !(x % 100 >= 12 && x % 100 <= 14) ? f[1] : f[2]);
    // Po „w czasie”, „po” i podobnych stoi inny przypadek, więc sprawdzamy same formy po liczbie: kto? co? i kogo? co?
    const REGULY: [RegExp, string[]][] = [
      [/\$([^$]+)\$ (godzin(?:ę|y|a|)?)(?!\p{L})/gu, ['godzin[ęa]', 'godziny', 'godzin', 'godziny']],
      [/(?<!w czasie )\$([^$]+)\$ (minut(?:ę|y|a|))(?!\p{L})/gu, ['minut[ęa]', 'minuty', 'minut', 'minuty']],
      [/\$([^$]+)\$ (sekund(?:ę|y|a|))(?!\p{L})/gu, ['sekund[ęa]', 'sekundy', 'sekund', 'sekundy']],
      [/\$([^$]+)\$ (litr(?:y|ów|a|))(?!\p{L})/gu, ['litr', 'litry', 'litrów', 'litra']],
      [/\$([^$]+)\$ (babecz\p{L}+)/gu, ['babeczkę', 'babeczki', 'babeczek', 'x']],
      [/\$([^$]+)\$ (buł\p{L}+)/gu, ['bułkę', 'bułki', 'bułek', 'x']],
      [/\$([^$]+)\$ (ciast\p{L}+)/gu, ['ciastko', 'ciastka', 'ciastek', 'x']],
      [/siebie \$([^$]+)\$ (\p{L}+)/gu, ['(naklejkę|kartę|monetę)', '(naklejki|karty|monety)', '(naklejek|kart|monet)', 'x']],
      [/\$([^$]+)\$ (metr(?:y|ów|a|)) na/gu, ['metr', 'metry', 'metrów', 'metra']],
      [/\$([^$]+)\$ (dzień|dni)(?!\p{L})/gu, ['dzień', 'dni', 'dni', 'dnia']],
    ];
    for (const t of zadania) for (const [k, x] of teksty(t).entries()) for (const [r, f] of REGULY) for (const w of x.matchAll(r)) {
      if (k === 0 && /^Do upieczenia/.test(x)) continue; // „do upieczenia 12 bułek”: dopełniacz
      const liczba = w[1].split('=').pop()!;
      if (/[:{}]\d|frac|\\cdot/.test(liczba.replace(/\{,\}/g, '')) ) continue;
      expect(w[2], x).toMatch(new RegExp(`^${forma(licz(liczba), f)}$`));
    }
  });
  it('ma co najmniej 30 różnych zestawów danych, 3 sposoby pytania i 4 typowe błędy', () => {
    expect(new Set(zadania.map((t) => t.rdzen)).size).toBeGreaterThanOrEqual(30);
    const wzorzec = (x: string) => x.replace(/\$[^$]+\$/g, '#');
    const pytania = new Set(s.przestrzen!().map((f) => f(() => 0.5)).map((z: Losowanie) => wzorzec(z.stem)));
    expect(pytania.size).toBeGreaterThanOrEqual(3);
    expect(new Set(zadania.flatMap((t) => Object.values(t.bledy!).map(wzorzec))).size).toBeGreaterThanOrEqual(4);
  });
  it('treść rozpoznajemy po danych, a żaden wariant nie udaje zadania CKE', () => {
    const [f] = s.przestrzen!();
    const id = (t: ChoiceTask) => idTresci({ key: kluczSzablonu(s, 7), task: t, sheet: { id: `szablon-${s.id}` } } as never);
    expect(new Set(Array.from({ length: 12 }, (_, i) => id(zSzablonu({ ...s, losuj: f }, `z${i}`)))).size).toBe(1);
    expect(zadania.map(id).filter((x) => !x.startsWith('szablon-'))).toEqual([]);
  });
  it('ma rodzinę z metryki, a zastępowane zadania CKE sprawdzają tę samą rodzinę, są zamknięte i spoza próbnych', () => {
    expect(s.dla.length).toBeGreaterThan(0);
    expect(['proporcje', 'predkosc', 'czas-jednostki']).toContain(RODZINY[s.rodzina].skillId);
    for (const k of s.dla) {
      const p = allTasks().find((x) => x.key === k)!;
      expect([METRYKA[k].familyId, METRYKA[k].niejednoznaczne, p.task.kind === 'open', isProbny(p.sheet.id)], k).toEqual([s.rodzina, undefined, false, false]);
    }
  });
});

describe('zabezpieczenia', () => {
  it('jest 10 szablonów: 3 proporcje, 3 prędkość, 4 czas i jednostki', () => {
    const ile = (u: string) => FALA_B.filter((s) => RODZINY[s.rodzina].skillId === u).length;
    expect([FALA_B.length, ile('proporcje'), ile('predkosc'), ile('czas-jednostki')]).toEqual([10, 3, 3, 4]);
  });
  it('celowo zepsuty szablon zostaje wykryty', () => {
    for (const s of FALA_B) {
      const f = s.przestrzen!()[0];
      const zly = zSzablonu({ ...s, losuj: (los) => { const z = f(los); return { ...z, dobra: z.zle[0], zle: [{ ...z.dobra, why: 'x' }, ...z.zle.slice(1)] }; } }, 'a');
      expect(dobre(zly), s.id).not.toEqual([zly.answer]);
    }
  });
  it('żaden wariant nie powtarza zadania z arkusza próbnego ani jego schematu', () => {
    const probne = SHEETS.filter((a) => isProbny(a.id)).flatMap((a) => a.tasks.map((t) => ({ k: `${a.id}#${t.number}`, t })));
    const tekst = (t: Task) => [...t.intro, (t as ChoiceTask).stem ?? '', t.kind === 'pair' ? t.pairs.map((p) => p.text).join(' ') : ''].join(' ');
    const zestaw = (n: number[]) => [...new Set(n)].sort((a, b) => a - b).join();
    const zakazane = new Set(probne.filter(({ k }) => ['proporcje', 'predkosc', 'czas-jednostki'].includes(METRYKA[k].skillId)).map(({ t }) => zestaw(liczby(tekst(t)))));
    expect(zakazane.size).toBeGreaterThan(5);
    for (const s of FALA_B) for (const t of wszystkie(s)) {
      expect(zakazane.has(zestaw(liczby(tekst(t)))), tekst(t)).toBe(false);
      expect(tekst(t)).not.toMatch(/pole powierzchni|z taką samą prędkością|wykres|nagrod/i);
      if (RODZINY[s.rodzina].skillId === 'predkosc') expect(tekst(t)).not.toMatch(/\{:\}|o godzinie/); // godziny należą do zegara
    }
  }, 60_000);
  it('zamiana jednostek prędkości podaje gotowe prędkości, a zadania o prędkości każą coś policzyć z drogi i czasu', () => {
    const jp = FALA_B.find((s) => s.id === 'jednostki-predkosci')!;
    for (const t of wszystkie(jp)) { expect(predkosci(t.intro.join(' ')).length).toBeGreaterThanOrEqual(2); expect(dlugosci(t.intro.join(' '))).toEqual([]); }
    for (const s of FALA_B.filter((x) => RODZINY[x.rodzina].skillId === 'predkosc')) for (const t of wszystkie(s)) expect(predkosci(t.intro.join(' ')).length).toBeLessThanOrEqual(1);
  });
});

describe('fala B w aplikacji', () => {
  const USTAWIENIA = { ...GENERATORY };
  afterEach(() => { Object.assign(GENERATORY, USTAWIENIA); });
  const DZIS = '2027-01-11', klucze = new Set(FALA_B.map((s) => kluczSzablonu(s)));
  const poKole = (): TaskLog => SZABLONY_Z_LUK.reduce((l, s) => record(l, kluczSzablonu(s), 1, '2026-12-01'), {} as TaskLog);
  it('nie wchodzi na miejsce w zestawie dnia, także gdy fala A wykorzystała limit', () => {
    for (const s of FALA_B) expect(POMIAROWE).not.toContain(s);
    const log = poKole();
    for (const s of POMIAROWE) log[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 8, correct: 8 };
    expect(zMiejsca(log, DZIS, () => true)).toBeUndefined();
    for (let i = 0; i < 40; i++) {
      const d = new Date(Date.UTC(2027, 0, 11 + i)).toISOString().slice(0, 10);
      expect(buildDaily(log, d, undefined, { zLuk: true }).keys.some((k) => klucze.has(k))).toBe(false);
    }
  });
  it('powtórka zadania CKE dostaje nowe liczby z tej samej rodziny, zapisane pod kluczem zadania CKE', () => {
    for (const s of FALA_B) for (const k of s.dla) {
      const p = blizniak(k, DZIS)!;
      expect([p.key, p.sheet.id]).toEqual([k, `szablon-${s.id}`]);
    }
    expect(blizniak('cke-2018-grudzien#6', DZIS)!.sheet.id).toBe('szablon-jednostki-predkosci');
  });
  it('„Poćwicz wybrany dział”: po zadaniach CKE są szablony z tematu', () => {
    for (const [d, t, ile] of [['procenty-proporcje', 'proporcje', 3], ['procenty-proporcje', 'predkosc', 3], ['liczby', 'czas-jednostki', 4]] as const) {
      let log: TaskLog = {};
      for (const k of zestawZTematu(d, t, {}, '2026-12-01', [], undefined, 99)) log = record(log, k, 1, '2026-12-01');
      const z = zestawZTematu(d, t, log, DZIS);
      expect(z).toHaveLength(5);
      expect(new Set(z.map((k) => k.split('#')[0])).size).toBe(ile);
      expect(z.every((k) => klucze.has(`${k.split('#')[0]}#0`))).toBe(true);
    }
  });
  it('ma osobny wyłącznik, który nie rusza fali A, a historia dalej się odczytuje', () => {
    const k = kluczSzablonu(FALA_B[0]), log = record(poKole(), k, 0, '2026-12-20'), wszystko = czynneSzablony().length;
    expect(buildDaily(log, DZIS, undefined, { zLuk: true }).keys).toContain(k);
    GENERATORY.falaB = false;
    expect(czynneSzablony()).toHaveLength(wszystko - 10);
    expect(buildDaily(log, DZIS, undefined, { zLuk: true }).keys).not.toContain(k);
    expect(cwiczoneSzablony(log).some((p) => klucze.has(p.key))).toBe(false);
    for (const s of FALA_B) for (const x of s.dla) expect(blizniak(x, DZIS)).toBeUndefined();
    expect(zMiejsca(poKole(), DZIS, () => true)).toBeDefined();
    expect((findTask(kluczSzablonu(FALA_B[0], 123))!.task as ChoiceTask).stem).toBeTruthy();
    Object.assign(GENERATORY, USTAWIENIA, { falaA: false });
    expect(blizniak(FALA_B[0].dla[0], DZIS)).toBeDefined();
  });
});
