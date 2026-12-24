// Kalibracja reguły „9 z 10” (Learning Engine 2.0, etap 3).
//   npx tsx scripts/kalibracja.ts symulator [uczniów na profil]   krok A: znamy prawdziwą umiejętność, więc widać błędy reguły
//   npx tsx scripts/kalibracja.ts pilotaz eksport.csv             krok B: czy stan przewiduje następne niezależne zadanie
import { readFileSync } from 'node:fs';
import { METRYKA, WERSJA_METRYKI } from '../src/data/metryka.ts';
import type { Dowod, Prog } from '../src/lib/opanowanie.ts';
import { obserwacje, podsumuj, zCsv } from './pilotaz.ts';

const pr = (x: number | null, n = 0) => (x === null || Number.isNaN(x) ? '–' : `${(100 * x).toFixed(n)}%`);
const tabela = (naglowek: string[], w: (string | number)[][]) => console.log([naglowek, naglowek.map(() => '---'), ...w].map((r) => `| ${r.join(' | ')} |`).join('\n') + '\n');

if (process.argv[2] === 'pilotaz') {
  const w = zCsv(readFileSync(process.argv[3], 'utf8'));
  const o = obserwacje(w);
  const uczniow = new Set(o.map((x) => x.uczen)).size;
  console.log(`Metryka w wersji ${w[0]?.metryka ?? '–'}.${w.length && w[0].metryka !== WERSJA_METRYKI ? ` UWAGA: w kodzie jest już wersja ${WERSJA_METRYKI}, zrób eksport jeszcze raz.` : ''}`);
  console.log(`Dowodów ${w.length}, obserwacji ${o.length}, uczniów ${uczniow}.${o.length < 100 || uczniow < 10 ? ' Za mało na pilotaż (100 obserwacji od 10 uczniów).' : ' Kalibracja pilotażowa: może odrzucić próg, nie potwierdzi go.'}\n`);
  const wiersz = (opis: string, x: typeof o) => { const s = podsumuj(x); return [opis, s.n, s.uczniow, pr(s.odsetek), s.przedzial ? `${pr(s.przedzial[0])}–${pr(s.przedzial[1])}` : '–', pr(s.najwiecejOdJednego)]; };
  const stany = ['kandydat', 'w-trakcie', 'za-malo-danych'] as const;
  tabela(['Stan przed zadaniem', 'Obserwacje', 'Uczniowie', 'Dobre następne zadanie', 'Przedział 95%', 'Najwięcej od jednego ucznia'], [
    ...stany.map((s) => wiersz(s, o.filter((x) => x.stanPrzed === s))),
    ...stany.slice(0, 2).flatMap((s) => [1, 2, 3].map((t) => wiersz(`${s}, poziom ${t}`, o.filter((x) => x.stanPrzed === s && x.trudnosc === t)))),
    ...stany.slice(0, 2).flatMap((s) => ['cke', 'wlasne', 'generowane'].map((t) => wiersz(`${s}, ${t}`, o.filter((x) => x.stanPrzed === s && x.pochodzenie === t)))),
  ]);
} else {
  // ---------- krok A ----------
  const PD = Date;
  let TERAZ = 0;
  (globalThis as { Date: unknown }).Date = class extends PD { constructor(...a: unknown[]) { if (a.length) super(...(a as [string])); else super(TERAZ); } static now() { return TERAZ; } };
  (globalThis as { localStorage: unknown }).localStorage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };
  const { otworzPiaskownice, store } = await import('../src/lib/store.ts');
  const { currentPlan, markDone, recordSheet, todaySet } = await import('../src/lib/practice.ts');
  const { findTask, pickExample } = await import('../src/lib/daily.ts');
  const { blizniak, jestSzablonem, zLuki } = await import('../src/lib/blizniaki.ts');
  const { arkuszNaWeekend } = await import('../src/lib/plan.ts');
  const { buildAttempt } = await import('../src/lib/attempt.ts');
  const { addDays, diffDays } = await import('../src/lib/daty.ts');
  const { seeded } = await import('../src/lib/los.ts');
  const { idTresci, widzianeWArkuszu, zapiszPomoc } = await import('../src/lib/proby.ts');
  const { dowodyZHistorii, dzienPl, opisTresci, PROG, przebieg, UMIEJETNOSCI } = await import('../src/lib/opanowanie.ts');

  type Rnd = () => number;
  const gaus = (r: Rnd) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const lg = (x: number) => 1 / (1 + Math.exp(-x));
  const PROFILE = [0.3, 0.5, 0.65, 0.8, 0.9];
  const POZIOM = { 1: -0.8, 2: 0, 3: 0.9 } as const;
  /** Trudność treści: poziom z metryki i własny rozrzut. */
  const trud = (tresc: string) => POZIOM[opisTresci(tresc)!.trudnosc] + 0.4 * gaus(seeded(`t|${tresc.split(':')[0]}`));
  const ZADANIA = Map.groupBy(Object.keys(METRYKA), (k) => METRYKA[k].skillId);
  /** Prawdziwa umiejętność: szansa na zadanie z tej umiejętności, gdy uczeń nie zgaduje. */
  const umie = (skill: string, th: number) => { const z = ZADANIA.get(skill)!; return z.reduce((a, k) => a + lg(th - trud(k)), 0) / z.length; };

  interface Slad { dowody: Map<string, Dowod[]>; /** Umiejętność po każdym tygodniu. */ prawda: Map<string, number[]> }
  const START = '2026-12-21', DNI = 140;

  /** Uczeń na prawdziwym silniku: 5 zestawów w tygodniu, arkusze w soboty, 25% zgadnięć w zadaniach zamkniętych, powolna nauka. */
  function uczen(profil: number, nr: number): Slad {
    const r = seeded(`k|${profil}|${nr}`);
    const th = new Map(UMIEJETNOSCI.map(({ id }) => [id, Math.log(profil / (1 - profil)) + 0.7 * gaus(r)]));
    const prawda = new Map<string, number[]>(UMIEJETNOSCI.map(({ id }) => [id, []]));
    const pamiec = new Set<string>();
    otworzPiaskownice([]);
    const odpowiedz = (tresc: string, otwarte: boolean, pomoc = 0) => {
      const s = opisTresci(tresc)!.skillId;
      let q = lg(th.get(s)! - trud(tresc) + pomoc);
      if (!otwarte) q += (1 - q) * 0.25;
      if (pamiec.has(tresc)) q += (1 - q) * 0.5;
      pamiec.add(tresc);
      const ok = r() < q;
      th.set(s, th.get(s)! + (ok ? 0.03 : 0.045));
      return ok;
    };
    for (let i = 0; i < DNI; i++) {
      const d = addDays(START, i);
      TERAZ = PD.parse(`${d}T16:00:00Z`);
      const dzien = new PD(`${d}T12:00:00Z`).getUTCDay();
      if (dzien === 6) {
        const plan = currentPlan(d);
        const s = plan.polecanyArkusz?.powod === 'probny' ? plan.polecanyArkusz.sheet : arkuszNaWeekend(plan, store.getAttempts()[0]?.finishedAt);
        if (s) {
          const odp = Object.fromEntries(s.tasks.map((t) => {
            const ok = odpowiedz(`${s.id}#${t.number}`, t.kind === 'open');
            return [t.number, t.kind === 'open' ? { text: 'x', awarded: ok ? t.points : 0, source: 'ai' as const }
              : t.kind === 'choice' ? (ok ? t.answer : t.options.find((o) => o.label !== t.answer)!.label)
                : t.kind === 'truefalse' ? t.statements.map((x, j) => (ok || j ? x.answer : x.answer === 'P' ? 'F' : 'P'))
                  : t.pairs.map((x, j) => (ok || j ? x.answer : x.options.find((o) => o.label !== x.answer)!.label))];
          }));
          store.addAttempt({ ...buildAttempt(s, odp as never, 6000, true), widziane: widzianeWArkuszu(s.id) });
          recordSheet(s, odp as never, d);
        }
      } else if (dzien !== 0) {
        const log = store.getTaskLog();
        const zestaw = todaySet(d);
        for (const k of zestaw.keys) {
          const p = findTask(k)!, s = log[k];
          const wariant = jestSzablonem(k) || (s && s.box < 3) ? blizniak(k, d) : undefined;
          const zPrzykladem = s?.box === 1 || (zLuki(k) && !s);
          const przyklad = zPrzykladem ? (wariant ? p : pickExample(p, log, zestaw.keys)) : undefined;
          TERAZ += 180_000;
          if (przyklad) zapiszPomoc(k, { przyklad });
          TERAZ += 1000;
          const zadanie = wariant ?? p;
          const ok = odpowiedz(idTresci(zadanie), p.task.kind === 'open', przyklad ? 0.5 : 0);
          markDone(k, ok ? 1 : 0, d, zLuki(k) && !s, { zadanie, ...(p.task.kind === 'open' && { ocena: 'ai' as const }) });
        }
      }
      if (i % 7 === 6) for (const { id } of UMIEJETNOSCI) prawda.get(id)!.push(umie(id, th.get(id)!));
    }
    return { dowody: Map.groupBy(dowodyZHistorii(store.getEvents(), store.getAttempts()), (x) => x.skillId), prawda };
  }

  /** Jak po etapie 4: zadań nie brakuje, 30 dowodów w 15 dni, 3 rodziny. Odpowiada na pytanie o samą regułę, bez braków banku. */
  function bezLimitu(profil: number, nr: number): Slad {
    const r = seeded(`b|${profil}|${nr}`);
    const dowody = new Map<string, Dowod[]>(), prawda = new Map<string, number[]>();
    for (const { id } of UMIEJETNOSCI) {
      const th = Math.log(profil / (1 - profil)) + 0.7 * gaus(r);
      dowody.set(id, Array.from({ length: 30 }, (_, i) => {
        const trudnosc = (1 + Math.floor(r() * 3)) as 1 | 2 | 3;
        const q = lg(th - POZIOM[trudnosc] - 0.4 * gaus(r));
        const at = new PD(PD.parse(`${START}T16:00:00Z`) + Math.floor(i / 2) * 3 * 86_400_000 + i * 60_000).toISOString();
        return { at, dzien: dzienPl(at), familyId: `r${Math.floor(r() * 3)}`, dobrze: r() < q + (1 - q) * 0.25, trudnosc } as unknown as Dowod;
      }));
      prawda.set(id, Array.from({ length: 20 }, () => ([1, 2, 3] as const).reduce((a, t) => a + lg(th - POZIOM[t]), 0) / 3));
    }
    return { dowody, prawda };
  }

  const WARIANTY: [string, Prog][] = [
    ['8 z 10, utrata przy 6', { ...PROG, dobre: 8, utrata: 6 }], ['8 z 10, utrata przy 7', { ...PROG, dobre: 8, utrata: 7 }],
    ['9 z 10, utrata przy 6', { ...PROG, utrata: 6 }], ['**9 z 10, utrata przy 7**', PROG], ['9 z 10, utrata przy 8', { ...PROG, utrata: 8 }],
    ['10 z 10, utrata przy 8', { ...PROG, dobre: 10, utrata: 8 }], ['10 z 12, utrata przy 8', { ...PROG, okno: 12, dobre: 10, utrata: 8 }], ['11 z 12, utrata przy 9', { ...PROG, okno: 12, dobre: 11, utrata: 9 }],
    ['14 z 15, utrata przy 12', { ...PROG, okno: 15, dobre: 14, utrata: 12 }], ['18 z 20, utrata przy 16', { ...PROG, okno: 20, dobre: 18, utrata: 16 }], ['19 z 20, utrata przy 17', { ...PROG, okno: 20, dobre: 19, utrata: 17 }],
  ];
  const pasmo = (okno: Dowod[]) => { const s = okno.reduce((a, d) => a + d.trudnosc, 0) / okno.length; return s < 1.75 ? 'łatwiejsze' : s <= 2.25 ? 'średnie' : 'trudniejsze'; };

  function ocen(slady: Slad[], prog: Prog) {
    const k = { kandydaci: 0, fp: 0, szara: 0, umiejacy: 0, fn: 0, umiejacy10: 0, fn10: 0, zDanymi: 0, wszystkie: 0, uzyskania: 0, fpUzyskanie: 0 };
    const wg: Record<string, { n: number; fp: number; umie: number; fn: number }> = {};
    for (const s of slady) for (const { id } of UMIEJETNOSCI) {
      const d = s.dowody.get(id) ?? [], p = s.prawda.get(id)!, umieNaKoniec = p.at(-1)!;
      k.wszystkie++;
      const st = przebieg(d, prog);
      st.forEach((x, i) => {
        if (x.kandydatOd !== d[i].at) return;
        k.uzyskania++;
        const tydzien = Math.min(p.length - 1, Math.max(0, Math.floor(diffDays(START, d[i].dzien) / 7)));
        if (p[tydzien] < 0.75) k.fpUzyskanie++;
      });
      if (d.length < prog.okno) continue;
      k.zDanymi++;
      const kandydat = st.at(-1)!.stan === 'kandydat';
      const g = (wg[pasmo(d.slice(-prog.okno))] ??= { n: 0, fp: 0, umie: 0, fn: 0 });
      if (kandydat) { k.kandydaci++; g.n++; if (umieNaKoniec < 0.75) { k.fp++; g.fp++; } else if (umieNaKoniec < 0.85) k.szara++; }
      if (umieNaKoniec >= 0.85) {
        k.umiejacy10++; g.umie++;
        if (!kandydat) { k.fn10++; g.fn++; }
        if (d.length >= 20) { k.umiejacy++; if (!kandydat) k.fn++; }
      }
    }
    return { ...k, wg };
  }
  const n = Number(process.argv[3] ?? 20);
  console.log(`Metryka w wersji ${WERSJA_METRYKI}.\n`);
  for (const [tytul, f] of [['Prawdziwy silnik i dzisiejszy bank', uczen], ['Bank bez limitu: 30 dowodów na umiejętność', bezLimitu]] as const) {
    const slady = PROFILE.flatMap((p) => Array.from({ length: n }, (_, i) => f(p, i)));
    console.log(`## ${tytul} (${slady.length} uczniów)\n`);
    const w = WARIANTY.map(([opis, prog]) => ({ opis, x: ocen(slady, prog) }));
    tabela(['Reguła', 'Umiejętności z pełnym oknem', 'Kandydaci', 'False positives (umie < 75%)', 'Strefa szara', 'FP w chwili uzyskania', 'False negatives, ≥ 20 dowodów', 'False negatives, pełne okno'], w.map(({ opis, x }) => [
      opis, pr(x.zDanymi / x.wszystkie), x.kandydaci, pr(x.fp / x.kandydaci), pr(x.szara / x.kandydaci), pr(x.fpUzyskanie / x.uzyskania), `${pr(x.fn / x.umiejacy)} z ${x.umiejacy}`, `${pr(x.fn10 / x.umiejacy10)} z ${x.umiejacy10}`]));
    console.log('Według średniej trudności ostatnich zadań:\n');
    tabela(['Reguła', ...['łatwiejsze', 'średnie', 'trudniejsze'].flatMap((g) => [`FP ${g}`, `FN ${g}`])], w.map(({ opis, x }) => [opis, ...['łatwiejsze', 'średnie', 'trudniejsze'].flatMap((g) => { const z = x.wg[g]; return z ? [`${pr(z.fp / z.n)} z ${z.n}`, `${pr(z.fn / z.umie)} z ${z.umie}`] : ['–', '–']; })]));
  }
}
