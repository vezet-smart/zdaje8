// Fala A generatorów (B-53). Każdy dopuszczalny wariant liczony jest drugi raz, wyłącznie z treści, którą widzi uczeń.
import { afterEach, describe, expect, it } from 'vitest';
import { isProbny, SHEETS } from '../src/data/sheets';
import { METRYKA } from '../src/data/metryka';
import { RODZINY } from '../src/data/rodziny';
import type { Losowanie, Szablon } from '../src/data/blizniaki/typy';
import type { ChoiceTask, Task } from '../src/data/types';
import { blizniak, cwiczoneSzablony, FALA_A, kluczSzablonu, POMIAROWE, SZABLONY_Z_LUK, zMiejsca, zSzablonu } from '../src/lib/blizniaki';
import { buildDaily, findTask, record, type TaskLog } from '../src/lib/daily';
import { GENERATORY } from '../src/lib/generatory';
import { opisTresci } from '../src/lib/opanowanie';
import { idTresci } from '../src/lib/proby';
import { zestawZTematu } from '../src/lib/tematy';

const wzory = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
const blisko = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));

/** Wartość wyrażenia z x. Osobny, prosty kalkulator, niezależny od kodu szablonów. */
function wart(t: string, x = 0): number {
  let s = t.replace(/\{,\}/g, '.').replace(/\\%/g, '').replace(/ : /g, '/').replace(/\\cdot/g, '*').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/x\^\{?2\}?/g, '(x*x)').replace(/[{}]/g, '').replace(/\s/g, '');
  s = s.replace(/([\dx)])(?=[x(])/g, '$1*').replace(/([x)])(?=\d)/g, '$1*');
  if (!/^[-+*/().\dx]+$/.test(s)) throw new Error(`Nie umiem policzyć: ${t}`);
  return new Function('x', `return ${s}`)(x) as number;
}
const PUNKTY = [-3.7, 0.6, 1.9, 5.3];
const rowneWyr = (a: string, f: (x: number) => number) => PUNKTY.every((x) => blisko(wart(a, x), f(x)));
const strony = (r: string) => r.split('=') as [string, string];
/** Rozwiązanie równania liniowego z samego zapisu. */
const pierw = (r: string) => { const [l, p] = strony(r); const f = (x: number) => wart(l, x) - wart(p, x); return -f(0) / (f(1) - f(0)); };
const liczby = (t: string) => wzory(t).filter((w) => /^-?\d+(\{,\}\d+)?(\\%)?$/.test(w)).map((w) => wart(w));
const szukaj = (warunek: (n: number) => boolean) => { const o = []; for (let n = 1; n <= 2000; n++) if (warunek(n)) o.push(n); expect(o).toHaveLength(1); return o[0]; };

/** Równanie ułożone od nowa z historyjki w odpowiedzi. x to wielkość nazwana w treści. */
function zHistoryjki(i: string, o: string): string {
  const n = wzory(o);
  if (/^Iga/.test(i)) {
    const [a, b] = o.split(/, a | i na /).map((c) => { const [ile, zl] = wzory(c); return `${ile}x ${/brakuje/.test(c) ? '-' : '+'} ${zl}`; });
    return `${a} = ${b}`;
  }
  if (/^Bilet normalny/.test(i)) {
    const [p, q] = wzory(i), u = /razy więcej/.test(o) ? `${n[0]}x` : /mniej/.test(o) ? `(x - ${n[0]})` : `(x + ${n[0]})`;
    if (/wszystkich biletów było/.test(o)) return `x + ${u} = ${n[1]}`;
    return `${/za same ulgowe/.test(o) ? '' : `${p}x + `}${q}*${u} = ${n[1]}`;
  }
  const druga = /razy więcej/.test(o) ? `${n[0]}x` : /razy mniej/.test(o) ? `\\frac{x}{${n[0]}}` : `(x + ${n[0]})`;
  return `${/razem mają/.test(o) ? 'x + ' : ''}${druga} = ${n[1]}`;
}

/** Jedyna poprawna liczba albo sprawdzenie opcji: wszystko z treści zadania. */
function prawdziwa(t: ChoiceTask, opcja: string): boolean {
  const i = t.intro.join(' '), q = t.stem!, o = wzory(opcja)[0] ?? '', wi = wzory(i), wq = wzory(q), n = liczby(i);
  const liczba = (v: number) => blisko(wart(o), v);
  // nawiasy
  if (/^Wyrażenie .*(postać|postaci|jest równe)$/.test(q)) return rowneWyr(o, (x) => wart(wq[0], x));
  if (/^Jeden bok prostokąta/.test(i) || /^Boki prostokąta/.test(i)) return rowneWyr(o, (x) => wart(wi[0], x) * wart(wi[1], x));
  if (/^Wyrażenie .* pomnożono/.test(i)) return PUNKTY.every((x) => blisko(wart(o) * wart(wi[0], x), wart(wi[1], x)));
  if (/^Od wyrażenia/.test(i)) return rowneWyr(o, (x) => wart(wi[0], x) - wart(wi[1], x));
  if (/^Współczynnik przy/.test(q)) return liczba((wart(wi[0], 1) - wart(wi[0], -1)) / 2);
  // równania
  if (/^Rozwiązaniem równania/.test(q)) return liczba(pierw(wq[0]));
  if (/^Wyrażenia .* taką samą wartość/.test(q)) return liczba(pierw(`${wq[0]}=${wq[1]}`));
  if (/^Suma .* jest równa/.test(q)) return liczba(pierw(`${wq[0]}=${wq[1]}`));
  if (/^Po opuszczeniu nawiasu/.test(q)) return blisko(pierw(o), pierw(wq[0]));
  if (/^Po pomnożeniu obu stron/.test(q)) { const [a, b] = [strony(o), strony(wq[0])]; return [0, 1].every((s) => rowneWyr(a[s], (x) => wart(wq[1]) * wart(b[s], x))); }
  if (/^W tym rozwiązaniu$/.test(q)) {
    const r = t.intro.slice(1).map((w) => pierw(wzory(w)[0]));
    const zle = r.findIndex((x, k) => k > 0 && !blisko(x, r[k - 1]));
    return zle < 0 ? /^nie ma błędu/.test(opcja) : opcja.includes(`(${zle}) do (${zle + 1})`);
  }
  if (/^Trójkąt równoramienny/.test(i)) { const r = wart(wi[1], pierw(`${wi[1]}=${wi[2]}`)); expect(2 * r).toBeGreaterThan(n[0]); return liczba(/^Obwód/.test(q) ? 2 * r + n[0] : r); }
  if (/^Dwa przeciwległe boki/.test(i)) { const L = wart(wi[0], pierw(`${wi[0]}=${wi[1]}`)); return liczba(/^Pole/.test(q) ? L * n[0] : 2 * (L + n[0])); }
  if (/^Boki trójkąta/.test(i)) {
    const x = pierw(`${wi[0]}+${wi[1]}+${wi[2]}=${wi[3]}`);
    const b = wi.slice(0, 3).map((e) => wart(e, x)).sort((p, r) => p - r);
    expect(b[0] > 0 && b[0] + b[1] > b[2]).toBe(true);
    return liczba(b[2]);
  }
  if (/opisuje sytuację, w której$/.test(q)) return blisko(pierw(zHistoryjki(i, opcja)), pierw(wq[0]));
  // równania z treści: szukamy liczb całkowitych, które spełniają warunki
  const sprawdz = (v: number) => (/opisuje równanie$/.test(q) ? blisko(wart(strony(o)[0], v), wart(strony(o)[1], v)) : liczba(v));
  if (/^Ala, Bartek i Celina/.test(i)) return sprawdz(szukaj((x) => x + (x + n[1]) + n[2] * x === n[0]));
  if (/razy więcej .* niż .*Razem mają/.test(i) || /mają razem .* ma o /.test(i)) {
    const raz = /razy więcej/.test(i), [k, S] = raz ? n : [n[1], n[0]];
    const A = i.match(raz ? /^(\p{L}+) ma/u : /(?:^|\. )(\p{L}+) ma o/u)![1];
    const mniej = szukaj((x) => (raz ? x * k : x + k) + x === S);
    return sprawdz(new RegExp(`ma ${A}(,|$)`).test(q) ? S - mniej : mniej);
  }
  if (/^Bilet normalny/.test(i)) return sprawdz(szukaj((u) => u < n[2] && u * n[1] + (n[2] - u) * n[0] === n[3]));
  if (/^Kasa /.test(i)) return sprawdz(szukaj((x) => x * n[0] + (x + n[3]) * n[1] === n[2]) + (/liczbę biletów ulgowych/.test(q) ? n[3] : 0));
  if (/zapłacono razem/.test(i)) return sprawdz(szukaj((c) => n[0] * c + n[1] * (c + n[3]) === n[2]));
  if (/wypożyczalnia pobiera/.test(i)) return sprawdz(szukaj((h) => n[0] + n[1] * h === n[2] + n[3] * h));
  if (/^Iga ma/.test(i)) { const c = szukaj((x) => n[0] * x - n[1] === n[2] * x + n[3]); return sprawdz(/^Kwota/.test(q) ? n[0] * c - n[1] : c); }
  if (/^W sali/.test(i)) { const r = szukaj((x) => n[0] * x + n[1] === n[2] * x - n[3]); return sprawdz(/osób/.test(q) ? n[0] * r + n[1] : r); }
  // procenty
  const wDol = /[Oo]bniż/;
  if (/^Aby jednym działaniem/.test(q)) return liczba(1 + (wDol.test(q) ? -1 : 1) * liczby(q)[0] / 100);
  if (/^Po obniżce/.test(i)) return liczba(szukaj((c) => blisko(c - (c * n[0]) / 100, n[1])));
  if (/podrożał o .* teraz kosztuje/.test(i)) return liczba(szukaj((c) => blisko(c + (c * n[0]) / 100, n[1])));
  if (/większa od liczby/.test(i)) return liczba(szukaj((c) => blisko((c * n[0]) / 100, n[1])));
  if (/wzrosła z|spadła z|obniżono z/.test(i)) return liczba((Math.abs(n[1] - n[0]) / n[0]) * 100);
  if (/bibliotekę odwiedziło|wypożyczono|wycieczkę/.test(i)) return liczba(((n[0] - n[1]) / n[1]) * 100);
  const zmiany = [...i.matchAll(/([Oo]bniż|[Pp]odni|[Pp]odroż|jeszcze o)[^$]*\$(\d+)\\%\$/g)].map((m) => (/bniż/.test(m[1]) || m[1] === 'jeszcze o' ? -1 : 1) * Number(m[2]));
  if (zmiany.length) {
    const po = zmiany.reduce((c, z) => c * (1 + z / 100), 1);
    if (/spadła łącznie/.test(q)) { expect(zmiany).toHaveLength(2); return liczba((1 - po) * 100); }
    if (/stanowi$/.test(q)) return liczba(po * 100);
    return liczba(n[0] * po);
  }
  throw new Error(`Test nie zna tego zadania: ${i} ${q}`);
}
const dobre = (t: ChoiceTask) => t.options.filter((o) => prawdziwa(t, o.text)).map((o) => o.label);

/** Każdy wariant z przestrzeni szablonu, w dwóch losowych ubraniach (słowa, sposób pytania, kolejność odpowiedzi). */
const uzyteczne = (s: Szablon) => s.przestrzen!().filter((f) => { const z = f(() => 0.5); return new Set(z.zle.map((x) => x.v).filter((v) => Math.abs(v - z.dobra.v) > 1e-9)).size >= 3; });
const wszystkie = (s: Szablon) => uzyteczne(s).flatMap((f) => ['a', 'b'].map((z) => zSzablonu({ ...s, losuj: f }, z)));

describe.each(FALA_A.map((s) => [s.id, s] as const))('wszystkie warianty: %s', (_id, s) => {
  const zadania = wszystkie(s);
  it('dokładnie jedna odpowiedź jest prawdziwa i jest w kluczu', () => {
    for (const t of zadania) expect(dobre(t), `${t.intro.join(' ')} ${t.stem} ${t.options.map((o) => o.text).join(' ; ')}`).toEqual([t.answer]);
  }, 60_000);
  it('równości z liczbami w wyjaśnieniach i opisach błędów są prawdziwe', () => {
    let ile = 0;
    for (const t of zadania) for (const x of [...t.explanation, ...Object.values(t.bledy!)]) for (const w of wzory(x)) {
      if (!w.includes('=')) continue;
      const cz = w.replace(/(\d+(?:\{,\}\d+)?)\\%/g, '($1/100)').split('=');
      if (cz.some((c) => !c.trim())) throw new Error(w);
      for (let i = 1; i < cz.length; i++) if (!cz[i - 1].includes('x') && !cz[i].includes('x')) { ile++; expect(blisko(wart(cz[i - 1]), wart(cz[i])), `${w} (${t.stem})`).toBe(true); }
    }
    if (!s.id.startsWith('model-')) return expect(ile).toBeGreaterThan(20);
    // Układanie równań: każde pełne równanie z x w wyjaśnieniu ma to samo rozwiązanie co równanie poprawne.
    for (const t of zadania) {
      const wzor = [t.options.find((o) => o.label === t.answer)!.text, t.stem!].flatMap(wzory).find((w) => w.includes('='))!;
      for (const w of t.explanation.flatMap(wzory)) if (w.includes('=')) expect(blisko(pierw(w), pierw(wzor)), `${w} ${wzor}`).toBe(true);
    }
  }, 60_000);
  it('tekst jest czysty: bez podwójnych znaków, pustych miejsc i ujemnych cen, odpowiedzi się różnią', () => {
    for (const t of zadania) {
      const calosc = [...t.intro, t.stem!, t.podpowiedz!, ...t.explanation, ...Object.values(t.bledy!), ...t.options.map((o) => o.text)];
      for (const x of calosc) { expect(x).not.toMatch(/NaN|undefined|Infinity|\+ -|- -|--|\b1x|\b0x| {2}|\\cdot -/); expect(x.split('$').length % 2).toBe(1); }
      expect(new Set(t.options.map((o) => o.text)).size).toBe(4);
      expect(t.podpowiedz).not.toContain(t.options.find((o) => o.label === t.answer)!.text);
      if (/zł/.test(t.options[0].text)) for (const o of t.options) expect(wart(wzory(o.text)[0]), `${t.stem} ${o.text}`).toBeGreaterThan(0);
    }
  });
  it('rzeczowniki po liczbach mają dobrą odmianę („na 3 sztuki”, „na 7 sztuk”, „dla 1 osoby”)', () => {
    const forma = (n: number, f: string[]) => (n === 1 ? f[0] : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? f[1] : f[2]);
    const REGULY: [RegExp, string[]][] = [
      [/\b(?:[Nn]a|[Zz]a) \$(\d+)\$ (sztuk\p{L}*)/gu, ['sztukę', 'sztuki', 'sztuk']],
      [/= (\d+)\$ (sztuk\p{L}*)/gu, ['sztukę', 'sztuki', 'sztuk']],
      [/kosztuj\p{L}+ \$(\d+)\$ (sztuk\p{L}*)/gu, ['sztuka', 'sztuki', 'sztuk']],
      [/(?:kupieniu|zakupie|cena) \$(\d+)\$ (sztuk\p{L}*)/gu, ['sztuki', 'sztuk', 'sztuk']],
      [/\bdla \$(\d+)\$ (os\p{L}+)/gu, ['osoby', 'osób', 'osób']],
      [/\$(\d+)\$ (?:z nich )?((?:jest|są) woln\p{L}+)/gu, ['jest wolne', 'są wolne', 'jest wolnych']],
      [/zostaje \$(\d+)\$ (woln\p{L}+ miejsc\p{L}*)/gu, ['wolne miejsce', 'wolne miejsca', 'wolnych miejsc']],
    ];
    for (const t of zadania) for (const x of [...t.intro, t.stem!, t.podpowiedz!, ...t.explanation, ...Object.values(t.bledy!), ...t.options.map((o) => o.text)])
      for (const [r, f] of REGULY) for (const w of x.matchAll(r)) expect(w[2], x).toBe(forma(Number(w[1]), f));
  });
  it('ma co najmniej 30 różnych zestawów danych, 3 sposoby pytania i 4 typowe błędy', () => {
    expect(new Set(zadania.map((t) => t.rdzen)).size).toBeGreaterThanOrEqual(30);
    const wzorzec = (x: string) => x.replace(/\$[^$]+\$/g, '#').replace(/„[^”]*”/g, '#');
    expect(new Set(s.przestrzen!().map((f) => f(() => 0.5)).map((z: Losowanie) => `${z.rdzen!.split('|')[0]} ${wzorzec(z.stem)}`)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(zadania.flatMap((t) => Object.values(t.bledy!).map(wzorzec))).size).toBeGreaterThanOrEqual(4);
  });
  it('treść rozpoznajemy po danych, a nie po ziarnie, słowach i kolejności odpowiedzi', () => {
    const [f] = uzyteczne(s);
    const id = (t: ChoiceTask) => idTresci({ key: kluczSzablonu(s, 7), task: t, sheet: { id: `szablon-${s.id}` } } as never);
    const ziarna = Array.from({ length: 12 }, (_, i) => zSzablonu({ ...s, losuj: f }, `z${i}`));
    expect(new Set(ziarna.map((t) => JSON.stringify([t.intro, t.stem, t.options]))).size).toBeGreaterThan(1);
    expect(new Set(ziarna.map(id)).size).toBe(1);
  });
  it('ma rodzinę z metryki, a zastępowane zadania CKE sprawdzają tę samą rodzinę', () => {
    for (const k of s.dla) expect(METRYKA[k].familyId, k).toBe(s.rodzina);
    if (s.cwiczebny) expect(s.dla.every((k) => METRYKA[k].niejednoznaczne)).toBe(true); // ćwiczebny zastępuje tylko zadanie tego samego rodzaju
    else expect(s.dla.every((k) => !METRYKA[k].niejednoznaczne)).toBe(true);
    expect(['nawiasy', 'rownania', 'rownania-tresc', 'zmiana-procent']).toContain(RODZINY[s.rodzina].skillId);
  });
});

describe('zabezpieczenia', () => {
  it('celowo zepsuty szablon zostaje wykryty', () => {
    for (const s of FALA_A) {
      const f = uzyteczne(s)[0];
      const zly = zSzablonu({ ...s, losuj: (los) => { const z = f(los); return { ...z, dobra: z.zle[0], zle: [{ ...z.dobra, why: 'x' }, ...z.zle.slice(1)] }; } }, 'a');
      expect(dobre(zly), s.id).not.toEqual([zly.answer]);
    }
  });
  it('żaden wariant nie powtarza zadania z arkusza próbnego', () => {
    const probne = SHEETS.filter((a) => isProbny(a.id)).flatMap((a) => a.tasks).filter((t) => ['wyrazenia-rownania', 'procenty-proporcje'].includes(t.dzialy[0]));
    const tekst = (t: Task) => [...t.intro, (t as ChoiceTask).stem ?? '', t.kind === 'pair' ? t.pairs.map((p) => p.text).join(' ') : ''].join(' ');
    const wyrazenia = new Set(probne.flatMap((t) => wzory(tekst(t))).filter((w) => /[a-z]/.test(w.replace(/\\[a-z]+/g, '')) && w.length > 6));
    const zestaw = (n: number[]) => [...n].sort((a, b) => a - b).join();
    const liczbyProbnych = new Set(probne.map((t) => liczby(tekst(t))).filter((n) => n.length >= 3).map(zestaw));
    expect(wyrazenia.size).toBeGreaterThan(3);
    expect(liczbyProbnych.size).toBeGreaterThan(3);
    for (const s of FALA_A) for (const t of wszystkie(s)) {
      for (const w of wzory(tekst(t))) expect(wyrazenia.has(w.replace(/^\{(.*)\}$/, '$1')), w).toBe(false);
      const n = liczby(tekst(t));
      if (n.length >= 3) expect(liczbyProbnych.has(zestaw(n)), tekst(t)).toBe(false);
    }
  }, 60_000);
});

const DZIS = '2027-01-11';
const klucze = new Set(FALA_A.map((s) => kluczSzablonu(s)));
const opts = { zLuk: true };
const poKole = (): TaskLog => SZABLONY_Z_LUK.reduce((l, s) => record(l, kluczSzablonu(s), 1, '2026-12-01'), {} as TaskLog);
const findTematy = () => zestawZTematu('wyrazenia-rownania', 'rownania-tresc', {}, '2026-12-01', [], undefined, 99);
const wZestawie = (log: TaskLog, date = DZIS, o: object = opts) => buildDaily(log, date, undefined, o).keys.filter((k) => klucze.has(k) && !(log[k]?.box < 3 && log[k].due <= date));
const USTAWIENIA = { ...GENERATORY };

describe('układanie równań osobno od zadań tekstowych z liczbą (metryka 5)', () => {
  const zTresci = FALA_A.filter((s) => RODZINY[s.rodzina].skillId === 'rownania-tresc');
  const [pomiar, cwiczenia] = [zTresci.filter((s) => !s.cwiczebny), zTresci.filter((s) => s.cwiczebny)];
  it('zadanie pomiarowe pyta o cały model: równanie do historyjki albo historyjkę do równania, nigdy o liczbę, samo x ani jedno wyrażenie', () => {
    expect(pomiar).toHaveLength(3);
    for (const s of pomiar) for (const t of wszystkie(s)) {
      const rownania = t.options.every((o) => /^\$[^$]*=[^$]*\$$/.test(o.text) && o.text.includes('x'));
      const historyjki = /^Równanie \$[^$]*x[^$]*=[^$]*\$ opisuje sytuację, w której$/.test(t.stem!);
      expect(rownania || historyjki, t.stem).toBe(true);
      if (rownania) expect(t.stem).toMatch(/^Jeżeli przez \$x\$ oznaczymy .*, to sytuację opisuje równanie$/);
      // Odpowiedzi różnią się też po przekształceniu, więc nie da się wybrać „innej niż reszta” bez czytania treści.
      if (rownania) expect(new Set(t.options.map((o) => pierw(wzory(o.text)[0]).toFixed(6))).size).toBe(4);
    }
  });
  it('zadanie ćwiczebne pyta o liczbę, nie jest dowodem i nie wchodzi na miejsce w zestawie dnia', () => {
    expect(cwiczenia).toHaveLength(3);
    for (const s of cwiczenia) {
      for (const t of wszystkie(s)) for (const o of t.options) expect(o.text).toMatch(/^\$-?\d+\$( zł)?$/);
      expect(POMIAROWE).not.toContain(s);
      expect(opisTresci(`szablon-${s.id}:x`)!.niejednoznaczne).toBe(true);
    }
    for (const s of pomiar) expect(opisTresci(`szablon-${s.id}:x`)!.niejednoznaczne).toBeUndefined();
  });
  it('zadania ćwiczebne uczą dalej: są w temacie i w powtórkach zadań CKE, a limitu nie zużywają', () => {
    let log = poKole();
    for (const p of findTematy()) log = record(log, p, 1, '2026-12-01');
    const temat = zestawZTematu('wyrazenia-rownania', 'rownania-tresc', log, DZIS);
    expect(temat.some((k) => cwiczenia.some((s) => k.includes(`szablon-${s.id}#`)))).toBe(true);
    expect(temat.some((k) => pomiar.some((s) => k.includes(`szablon-${s.id}#`)))).toBe(true);
    for (const k of ['cke-2020-marzec#6', 'cke-2022-czerwiec#2']) expect(blizniak(k, DZIS)!.sheet.id).toBe('szablon-suma-czesci');
    const l = poKole();
    for (const s of POMIAROWE) if (!pomiar.includes(s)) l[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 8, correct: 8 };
    for (const s of cwiczenia) l[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 20, correct: 20 };
    expect(pomiar.map((s) => kluczSzablonu(s))).toContain(zMiejsca(l, DZIS, () => true)!.key);
  });
});

describe('miejsce w zestawie dnia', () => {
  afterEach(() => { Object.assign(GENERATORY, USTAWIENIA); });
  it('domyślnie: włączone, limit 8', () => expect(USTAWIENIA).toEqual({ falaA: true, falaB: true, falaC: true, miejsce: true, limit: 8 }));
  it('koło ma pierwszeństwo, a potem wchodzi dokładnie jedno zadanie', () => {
    const start = buildDaily({}, DZIS, undefined, opts).keys;
    expect(start.filter((k) => k.startsWith('szablon-'))).toEqual([kluczSzablonu(SZABLONY_Z_LUK[0])]);
    const set = buildDaily(poKole(), DZIS, undefined, opts).keys;
    expect(set).toHaveLength(6);
    expect(set.filter((k) => klucze.has(k))).toHaveLength(1);
  });
  it('umiejętności i szablony idą po kolei, niezależnie od wyników', () => {
    const przebieg = (score: number) => {
      let log = poKole();
      const o: string[] = [];
      for (let i = 0; i < 8; i++) { const d = `2027-01-${String(11 + i).padStart(2, '0')}`; const k = zMiejsca(log, d, () => true)!.key; o.push(k); log = record(log, k, score, d); }
      return o;
    };
    const dobrze = przebieg(1);
    expect(przebieg(0)).toEqual(dobrze);
    expect(new Set(dobrze).size).toBe(8);
    const um = (k: string) => RODZINY[FALA_A.find((s) => kluczSzablonu(s) === k)!.rodzina].skillId;
    expect(new Set(dobrze.slice(0, 4).map(um)).size).toBe(4);
  });
  it('po osiągnięciu limitu umiejętność oddaje miejsce, a limit da się zmienić', () => {
    const naw = FALA_A.filter((s) => RODZINY[s.rodzina].skillId === 'nawiasy').map((s) => kluczSzablonu(s));
    const log = poKole();
    for (const s of FALA_A) log[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 8, correct: 8 };
    expect(zMiejsca(log, DZIS, () => true)).toBeUndefined();
    expect(wZestawie(log)).toEqual([]);
    naw.forEach((k, i) => { log[k] = { ...log[k], seen: [3, 2, 2][i] }; }); // razem 7
    expect(naw).toContain(zMiejsca(log, DZIS, () => true)!.key);
    log[naw[0]] = { ...log[naw[0]], seen: 4, correct: 0 }; // razem 8, także ze złymi odpowiedziami
    expect(zMiejsca(log, DZIS, () => true)).toBeUndefined();
    GENERATORY.limit = 10;
    expect(naw).toContain(zMiejsca(log, DZIS, () => true)!.key);
  });
  it('szablon z błędem czeka na powtórkę, a ten sam szablon nie wraca tego samego dnia', () => {
    const naw = FALA_A.filter((s) => RODZINY[s.rodzina].skillId === 'nawiasy').map((s) => kluczSzablonu(s));
    let log = poKole();
    for (const s of FALA_A) if (!naw.includes(kluczSzablonu(s))) log[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 8, correct: 8 };
    log = record(log, naw[0], 0, '2027-01-09');
    log = record(log, naw[1], 1, DZIS);
    expect(zMiejsca(log, DZIS, () => true)!.key).toBe(naw[2]);
  });
  it('powtórki są pierwsze, a gdy nic nie pasuje do układu, zestaw układa się jak dotąd', () => {
    expect(zMiejsca(poKole(), DZIS, () => false)).toBeUndefined();
    let log = poKole();
    for (const k of ['cke-2024-maj#9', 'cke-2019-czerwiec#5', 'cke-2022-czerwiec#4', 'cke-2023-maj#6', 'cke-2022-czerwiec#9', 'cke-2025-czerwiec#8']) log = record(log, k, 0, '2026-12-20');
    const dzial = (k: string) => findTask(k)!.task.dzialy[0];
    const set = buildDaily(log, DZIS, undefined, opts).keys;
    const powtorki = set.filter((k) => log[k] && log[k].box < 3), nowe = wZestawie(log);
    expect(set).toHaveLength(6);
    expect(powtorki).toHaveLength(3);
    expect(nowe).toHaveLength(1);
    // Dział, który ma już dwie powtórki, nie dostaje jeszcze zadania z miejsca.
    expect(powtorki.filter((k) => dzial(k) === dzial(nowe[0])).length).toBeLessThan(2);
  });
  it('w finiszu i w pokazie nie ma nowych zadań z miejsca', () => {
    expect(wZestawie(poKole(), DZIS, { zLuk: false, bezNowych: true })).toEqual([]);
    expect(wZestawie(poKole(), DZIS, {})).toEqual([]);
  });
  it('miejsce i szablony wyłącza się osobno, a historia dalej się odczytuje', () => {
    const k = kluczSzablonu(FALA_A[0]), cke = FALA_A.find((s) => s.dla.length)!.dla[0];
    const log = record(poKole(), k, 0, '2026-12-20');
    GENERATORY.miejsce = false;
    expect(wZestawie(log)).toEqual([]);
    expect(buildDaily(log, DZIS, undefined, opts).keys).toContain(k); // powtórka zostaje
    expect(blizniak(cke, DZIS)).toBeDefined();
    Object.assign(GENERATORY, USTAWIENIA, { falaA: false });
    expect(buildDaily(log, DZIS, undefined, opts).keys.some((x) => klucze.has(x))).toBe(false);
    expect(blizniak(cke, DZIS)).toBeUndefined();
    expect(cwiczoneSzablony(log).some((p) => klucze.has(p.key))).toBe(false);
    expect(zestawZTematu('wyrazenia-rownania', 'nawiasy', log, DZIS).some((x) => x.startsWith('szablon-'))).toBe(false);
    expect((findTask(kluczSzablonu(FALA_A[0], 123))!.task as ChoiceTask).stem).toBeTruthy();
  });
});
