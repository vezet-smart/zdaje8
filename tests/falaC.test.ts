// Fala C generatorów (B-53), z rysunkami. Każdy wariant liczony jest drugi raz z tego, co widzi uczeń: z treści i z gotowego rysunku SVG,
// inną drogą niż w szablonie. Słupki, wycinki, boki i kąty są mierzone na rysunku, a siatka sześcianu składana przez toczenie kostki.
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { isProbny, SHEETS } from '../src/data/sheets';
import { METRYKA } from '../src/data/metryka';
import { RODZINY } from '../src/data/rodziny';
import type { Losowanie, Szablon } from '../src/data/blizniaki/typy';
import type { ChoiceTask, Task } from '../src/data/types';
import { blizniak, cwiczoneSzablony, czynneSzablony, FALA_C, kluczSzablonu, POMIAROWE, SZABLONY_Z_LUK, zMiejsca, zSzablonu } from '../src/lib/blizniaki';
import { allTasks, buildDaily, findTask, record, type TaskLog } from '../src/lib/daily';
import { GENERATORY } from '../src/lib/generatory';
import { idTresci } from '../src/lib/proby';
import { zestawZTematu } from '../src/lib/tematy';

const UMIEJETNOSCI = ['pitagoras', 'diagramy', 'objetosc', 'pole-powierzchni', 'siatki', 'wlasnosci'];
const wzory = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
const blisko = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const licz = (w: string) => Number(w.replace(/\\,|\\%|°|%/g, '').replace(/\{,\}|,/g, '.'));
const liczby = (t: string) => wzory(t).flatMap((w) => [...w.matchAll(/\d+(?:\\,\d{3})*(?:\{,\}\d+)?/g)].map((m) => licz(m[0])));
/** Wartość działania na samych liczbach, z pierwiastkiem, potęgą i ułamkiem. */
function wart(t: string): number {
  let s = t.replace(/\\,|\\%/g, '').replace(/\{,\}/g, '.').replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g, 'Math.sqrt($1)').replace(/\^\{(\d+)\}/g, '**$1').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/ : /g, '/').replace(/\\cdot/g, '*').replace(/\s/g, '');
  if (!/^[-+*/().\d]+$/.test(s.replace(/Math\.sqrt/g, ''))) throw new Error(`Nie umiem policzyć: ${t}`);
  s = s.replace(/^-/, '0-');
  return new Function(`return ${s}`)() as number;
}

// ---------- czytanie rysunku ----------
type P = [number, number];
interface Napis { x: number; y: number; t: string }
const napisy = (svg: string): Napis[] => [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), t: m[3] }));
const wielokaty = (svg: string): P[][] => [...svg.matchAll(/<polygon points="([^"]+)"/g)].map((m) => m[1].split(' ').map((p) => p.split(',').map(Number) as P));
const odcinki = (svg: string) => [...svg.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"([^>]*)>/g)].map((m) => ({ a: [Number(m[1]), Number(m[2])] as P, b: [Number(m[3]), Number(m[4])] as P, e: m[5] }));
const dl = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pole = (p: P[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
const obw = (p: P[]) => p.reduce((s, q, i) => s + dl(q, p[(i + 1) % p.length]), 0);
const numer = (n: Napis) => /^\d+(,\d+)?( m)?$/.test(n.t);
/** Podpis najbliżej środka odcinka. */
const podpis = (svg: string, a: P, b: P, filtr = numer) => napisy(svg).filter(filtr).sort((p, q) => dl([p.x, p.y - 5], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) - dl([q.x, q.y - 5], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]))[0];
const liczbyRys = (svg: string) => napisy(svg).filter(numer).map((n) => licz(n.t.replace(' m', '')));

/** Wartości słupków zmierzone względem podpisanej osi. */
function slupki(svg: string): Record<string, number[]> {
  const os = napisy(svg).filter((n) => /^\d+$/.test(n.t) && n.x < 40), [n0, n1] = [os.find((n) => n.t === '0')!, os.sort((a, b) => a.y - b.y)[0]];
  const wart1 = (y: number) => ((n0.y - 5 - y) / (n0.y - n1.y)) * Number(n1.t);
  const r = [...svg.matchAll(/<rect data-v="\d+" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => ({ x: Number(m[1]) + Number(m[3]) / 2, v: wart1(Number(m[2])), dol: wart1(Number(m[2]) + Number(m[4])) }));
  const nazwy = napisy(svg).filter((n) => n.y > n0.y + 5), o: Record<string, number[]> = {};
  for (const s of r) {
    expect(Math.abs(s.dol)).toBeLessThan(0.02 * Number(n1.t)); // słupek stoi na osi
    expect(Math.abs(s.v - Math.round(s.v))).toBeLessThan(0.12);
    (o[nazwy.sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0].t] ??= []).push(Math.round(s.v));
  }
  return o;
}
/** Udziały zmierzone z kątów wycinków; podpis musi leżeć przy swoim wycinku i zgadzać się z kątem. */
function wycinki(svg: string): Record<string, number> {
  const S: P = [155, 118], n = napisy(svg), o: Record<string, number> = {};
  for (const m of svg.matchAll(/<path data-p="\d+" d="M [\d. ]+ L ([\d.]+) ([\d.]+) A [\d.]+ [\d.]+ 0 \d 1 ([\d.]+) ([\d.]+) Z"/g)) {
    const kat = (x: number, y: number) => Math.atan2(y - S[1], x - S[0]);
    const a = kat(Number(m[1]), Number(m[2])); let b = kat(Number(m[3]), Number(m[4])); if (b <= a) b += 2 * Math.PI;
    const sr = (a + b) / 2, q: P = [S[0] + 95 * Math.cos(sr), S[1] + 95 * Math.sin(sr)];
    const pr = n.filter((x) => x.t.endsWith('%')).sort((x, y) => dl([x.x, x.y - 13], q) - dl([y.x, y.y - 13], q))[0], nazwa = n.find((x) => x.x === pr.x && blisko(x.y, pr.y - 16, 0.01))!;
    expect(Math.abs(((b - a) / (2 * Math.PI)) * 100 - licz(pr.t))).toBeLessThan(0.7);
    o[nazwa.t] = licz(pr.t);
  }
  expect(Object.values(o).reduce((x, y) => x + y, 0)).toBe(100);
  return o;
}
/** Toczy kostkę po siatce i zapisuje, które narożniki kostki odbiły się na każdym polu (nw, ne, se, sw). */
function odbicia(pola: P[]): string[][] {
  const st = new Map<number, string[]>([[0, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']]]); // spód nw ne se sw, góra nw ne se sw
  for (const i of st.keys()) pola.forEach(([x, y], k) => {
    const [a, b, c, d, e, f, g, h] = st.get(i)!, dx = x - pola[i][0], dy = y - pola[i][1];
    if (st.has(k)) return;
    if (dx === 1 && !dy) st.set(k, [b, f, g, c, a, e, h, d]);
    if (dx === -1 && !dy) st.set(k, [e, a, d, h, f, b, c, g]);
    if (dy === 1 && !dx) st.set(k, [d, c, g, h, a, b, f, e]);
    if (dy === -1 && !dx) st.set(k, [e, f, b, a, h, g, c, d]);
  });
  const s = pola.map((_, i) => st.get(i)!.slice(0, 4));
  expect(new Set(s.map((x) => [...x].sort().join(''))).size).toBe(6); // każda ściana kostki odbita raz
  return s;
}
function siatka(svg: string) {
  const w = wielokaty(svg), u = w[0][1][0] - w[0][0][0], x0 = Math.min(...w.map((p) => p[0][0])), y0 = Math.min(...w.map((p) => p[0][1]));
  expect(w).toHaveLength(6);
  const pola = w.map((p): P => [Math.round((p[0][0] - x0) / u), Math.round((p[0][1] - y0) / u)]), odb = odbicia(pola);
  const znak = w.map((p) => napisy(svg).find((n) => Math.abs(n.x - p[0][0] - u / 2) < 3 && Math.abs(n.y - p[0][1] - u / 2 - 7) < 3)?.t);
  const naprz = (i: number) => odb.findIndex((o) => o.every((v) => !odb[i].includes(v)));
  const bok = (z: string) => {
    const kr = odcinki(svg).filter((l) => /stroke-width="(5|3\.5)"/.test(l.e)).find((l) => podpis(svg, l.a, l.b, () => true).t === z)!, m: P = [(kr.a[0] + kr.b[0]) / 2, (kr.a[1] + kr.b[1]) / 2];
    const t: string[] = []; // para narożników kostki na tym boku
    w.forEach((p, i) => [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b]) => { if (dl([(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2], m) < 1) t.push([odb[i][a], odb[i][b]].sort().join('')); }));
    expect(t).toHaveLength(1); // bok leży na brzegu
    return t[0];
  };
  return { znak, naprz, bok };
}
/** Podpisy kątów do wierzchołków: najkrótsza łączna odległość. Trzeci kąt może być niepodpisany. */
const przypisz = (p: P[], n: Napis[]) => {
  expect([2, 3]).toContain(n.length);
  const koszt = (o: number[]) => o.reduce((s, i, j) => s + (n[i] ? dl([n[i].x, n[i].y - 5], p[j]) : 0), 0);
  return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].sort((a, b) => koszt(a) - koszt(b))[0].map((i) => n[i]?.t ?? '');
};
/** Kąty trójkątów zmierzone na rysunku, z podpisami przy wierzchołkach i bokach. */
function trojkaty(svg: string) {
  return wielokaty(svg).map((p) => {
    const kat = (i: number) => { const [v, a, b] = [p[i], p[(i + 1) % 3], p[(i + 2) % 3]]; return (Math.acos(((a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1])) / (dl(v, a) * dl(v, b))) * 180) / Math.PI; };
    const wsr = (n: Napis) => { let w = false; for (let i = 0, j = 2; i < 3; j = i++) if (p[i][1] > n.y - 5 !== p[j][1] > n.y - 5 && n.x < ((p[j][0] - p[i][0]) * (n.y - 5 - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w; };
    const n = napisy(svg), blisko3 = (v: P, f: (x: Napis) => boolean) => n.filter(f).sort((a, b) => dl([a.x, a.y - 5], v) - dl([b.x, b.y - 5], v))[0];
    return { p, miara: [0, 1, 2].map(kat), kat: przypisz(p, n.filter((x) => wsr(x) && /°|[αβγ]/.test(x.t))), wierz: p.map((v) => blisko3(v, (x) => /^[A-Z]$/.test(x.t) && !wsr(x))?.t), bok: (i: number, j: number) => podpis(svg, p[i], p[j]) };
  });
}
const OSIE = new Map<string, number>();
/** Liczba osi: odbicie figury względem prostych przez środek ciężkości, co pół stopnia. Punkt poza figurą o ponad 2 px znaczy, że to nie oś. */
function osie(p: P[]): number {
  const klucz = p.map(([x, y]) => [x - p[0][0], y - p[0][1]].map((v) => v.toFixed(0))).join(';');
  if (OSIE.has(klucz)) return OSIE.get(klucz)!;
  let A = 0, cx = 0, cy = 0;
  p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], k = x * v - u * y; A += k; cx += (x + u) * k; cy += (y + v) * k; });
  cx /= 3 * A; cy /= 3 * A;
  const w = ([x, y]: P) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
  const odBrzegu = ([x, y]: P) => Math.min(...p.map(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); }));
  const [x0, x1, y0, y1] = [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))], pkt: P[] = [];
  for (let i = 0; i < 48; i++) for (let j = 0; j < 48; j++) { const q: P = [x0 + ((i + 0.513) / 48) * (x1 - x0), y0 + ((j + 0.487) / 48) * (y1 - y0)]; if (w(q)) pkt.push(q); }
  const os = Array.from({ length: 360 }, (_, k) => { const f = (k * Math.PI) / 180, c = Math.cos(f), s = Math.sin(f); return pkt.every(([x, y]) => { const q: P = [cx + (x - cx) * c + (y - cy) * s, cy + (x - cx) * s - (y - cy) * c]; return w(q) || odBrzegu(q) < 2; }); });
  const n = os.filter((v, k) => v && !os[(k + 359) % 360]).length; // sąsiednie kierunki to ta sama oś
  OSIE.set(klucz, n);
  return n;
}

const KTORY = ['I', 'II', 'III', 'IV'];
const KATOW: Record<string, number> = { trójkąt: 3, czworokąt: 4, pięciokąt: 5, sześciokąt: 6, siedmiokąt: 7, ośmiokąt: 8, dziewięciokąt: 9, dziesięciokąt: 10, jedenastokąt: 11, dwunastokąt: 12, trzynastokąt: 13, czternastokąt: 14 };
/** Czy odpowiedź jest prawdziwa: tylko z treści i z rysunku. */
function prawdziwa(t: ChoiceTask, o: string): boolean {
  const i = t.intro.join(' '), q = t.stem!, n = liczby(i), x = wzory(o)[0]?.startsWith('\\sqrt') ? wart(wzory(o)[0]) : liczby(o)[0], svg = t.figure?.src ?? '', w = svg ? wielokaty(svg) : [], r = svg ? liczbyRys(svg) : [];
  // --- figury płaskie: rysunek jest w skali, więc wynik da się też zmierzyć
  if (/przedstawiono prostokąt\.|długość jednego z boków i długość przekątnej/.test(i)) {
    const [A, B, C] = w[0], a = licz(podpis(svg, A, B).t), c = Math.max(...r), b = Math.sqrt(c * c - a * a), k = dl(A, B) / a;
    expect(blisko(dl(A, C) / k, c, 0.02) && blisko(dl(B, C) / k, b, 0.02)).toBe(true);
    return blisko(x, /Obwód/.test(q) ? 2 * (a + b) : a * b);
  }
  if (/trapez prostokątny/.test(i)) {
    const [A, B, C, E] = w[0], [d, g, h] = [podpis(svg, A, B), podpis(svg, E, C), podpis(svg, A, E)].map((y) => licz(y.t)), k = dl(A, B) / d;
    expect(blisko(dl(C, E) / k, g, 0.02) && blisko(dl(A, E) / k, h, 0.02)).toBe(true);
    return blisko(x * x, (d - g) ** 2 + h * h) && blisko(x, dl(B, C) / k, 0.02);
  }
  if (/trójkąt równoramienny|kształt trójkąta równoramiennego/.test(i)) {
    const [A, B, C] = w[0], b = licz(podpis(svg, A, B).t), ram = licz(podpis(svg, B, C).t), h = Math.sqrt(ram * ram - (b * b) / 4), k = dl(A, B) / b;
    expect([dl(B, C) / k, dl(A, C) / k].every((y) => blisko(y, ram, 0.02)) && podpis(svg, A, C).t === String(ram)).toBe(true);
    return blisko(x, /wysokość/.test(q) ? h : (b * h) / 2);
  }
  if (/^W okręgu/.test(i)) {
    const [AB, SA] = odcinki(svg), R = r[0], k = dl(SA.a, SA.b) / R;
    expect(blisko(dl(AB.a, AB.b) / k, n[0], 0.02)).toBe(true);
    return blisko(x * x + (n[0] / 2) ** 2, R * R) && blisko(x, Math.abs(AB.a[1] - SA.a[1]) / k, 0.03);
  }
  if (/romb|rombu/.test(i)) {
    const [A, B, C, E] = w[0], k1 = dl(A, C), k2 = dl(B, E), zew = odcinki(svg).filter((l) => /stroke-width="1"/.test(l.e) && dl(l.a, l.b) > 20).map((l) => ({ poz: l.a[1] === l.b[1], v: licz(podpis(svg, l.a, l.b).t), d: dl(l.a, l.b) }));
    const d1 = zew.find((z) => z.poz)?.v, d2 = zew.find((z) => !z.poz)?.v, bok = /bok/.test(i) ? licz(podpis(svg, A, E).t) : Math.hypot(d1! / 2, d2! / 2);
    const D1 = d1 ?? 2 * Math.sqrt(bok ** 2 - (d2! / 2) ** 2), D2 = d2 ?? 2 * Math.sqrt(bok ** 2 - (d1! / 2) ** 2);
    expect(blisko(k1 / k2, D1 / D2, 0.02) && D1 > D2).toBe(true);
    return blisko(x, /Pole/.test(q) ? (D1 * D2) / 2 : /Obwód/.test(q) ? 4 * bok : /Dłuższa/.test(q) ? D1 : D2) && !(/Dłuższa/.test(q) && d1) && !(/Krótsza/.test(q) && d2);
  }
  // --- diagramy
  if (/data-v=/.test(svg)) {
    const s = slupki(svg), D = ['pn.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.', 'nd.'], OD = ['poniedziałku', 'wtorku', 'środy', 'czwartku', 'piątku', 'soboty'], DO = ['poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'], v = (d: string) => s[d][0];
    let m = q.match(/^Od (\S+) do (\S+) /);
    if (m) return D.slice(OD.indexOf(m[1]), OD.indexOf(m[2]) + 1).reduce((a, d) => a + v(d), 0) === x;
    m = q.match(/^Klasa (\S+) .* niż klasa (\S+) o$/);
    if (m) return v(m[1]) - v(m[2]) === x;
    if (/^Po kiermaszu/.test(q)) { expect(napisy(svg).filter((y) => /przygotowane|sprzedane/.test(y.t)).map((y) => y.t)).toEqual(['przygotowane', 'sprzedane']); return Object.values(s).reduce((a, [p, sp]) => a + p - sp, 0) === x; }
    if (/wzrosła najbardziej z$/.test(q)) { const [a, b] = o.split(' na '), g = OD.indexOf(a); expect(DO.indexOf(b)).toBe(g + 1); const wz = D.slice(0, 5).map((d, j) => v(D[j + 1]) - v(d)); return wz.every((y, j) => j === g || y < wz[g]); }
    if (/^Liczba dni/.test(q)) return D.filter((d) => v(d) > liczby(q)[0]).length === x;
    m = o.match(/^Ewa i Ola .* więcej .* niż Jan\.$/); if (m) return v('Ewa') + v('Ola') > v('Jan');
    m = o.match(/^Jan i Igor .* mniej .* niż Ewa i Ola\.$/); if (m) return v('Jan') + v('Igor') < v('Ewa') + v('Ola');
    m = o.match(/^Igor przeczytał najwięcej/); if (m) return ['Ola', 'Jan', 'Ewa'].every((y) => v(y) < v('Igor'));
    m = o.match(/^Jan przeczytał o .* więcej niż Igor\.$/); if (m) return v('Jan') - v('Igor') === x;
    m = o.match(/^(\S+) przeczytał(?:a)? mniej książek niż (\S+)\.$/); if (m) return v(m[1]) < v(m[2]);
  }
  if (/data-p=/.test(svg)) {
    const s = wycinki(svg);
    if (/^Dokładnie połowę/.test(q)) return o.split(' i ').reduce((a, y) => a + s[y], 0) === 50;
    let m = q.match(/inne niż (\S+) i (\S+) stanowią/); if (m) return 100 - s[m[1]] - s[m[2]] === x;
    const g = (y: string) => s[y.toLowerCase()];
    m = o.match(/^(\S+) i jeziora zajmują razem ponad połowę/) ?? o.match(/^(Las) zajmuje ponad połowę/); if (m) return g(m[1]) + (o.includes(' i jeziora') ? g('jeziora') : 0) > 50;
    m = o.match(/^Las zajmuje .* niż pola i jeziora razem/); if (m) return g('las') > g('pola') + g('jeziora');
    m = o.match(/^Łąki i jeziora .* niż pola/); if (m) return g('łąki') + g('jeziora') > g('pola');
    m = o.match(/^Pola zajmują większą .* niż las/); if (m) return g('pola') > g('las');
  }
  // --- objętość
  if (/pojemności\.$/.test(i)) { const [a, b] = [n[0], n[1]]; return blisko(x, (r.reduce((y, z) => y * z, 1) * a) / b); }
  if (/sześciennymi kostkami/.test(i)) return blisko(x * n[0] ** 3, r.reduce((y, z) => y * z, 1)) && r.every((y) => y % n[0] === 0);
  if (/^Akwarium/.test(i)) { const [, B, C] = [0, 0, 0], poz = napisy(svg).filter(numer).sort((a, b) => b.y - a.y); void B; void C; const pion = napisy(svg).filter(numer).sort((a, b) => a.x - b.x)[0]; const dno = poz.filter((y) => y !== pion).map((y) => licz(y.t)); return blisko(dno[0] * dno[1] * x, n[0]) && x < licz(pion.t); }
  if (/^Podstawą graniastosłupa prostego jest trójkąt\./.test(i)) { const [a, h, H] = r; return blisko(2 * x, a * h * H); }
  if (/^Namiot ma kształt graniastosłupa/.test(i)) { const [a, h] = r; expect(r).toHaveLength(2); return blisko(a * h * x, 2 * n[0]); }
  if (/jest (pięcio|sześcio)kąt\./.test(i)) return blisko(r[0] * x, n[0]);
  if (/^Dwa naczynia/.test(i)) { const [G, O] = napisy(svg).sort((a, b) => a.x - b.x).map((y) => licz(y.t)); return blisko(x * O, 3 * G); }
  if (/^Objętość tego ostrosłupa/.test(q)) { const [a, H] = r; return blisko(3 * x, a * a * H); }
  if (/ma kształt ostrosłupa prawidłowego.*Objętość/.test(i)) { expect(r).toHaveLength(1); return blisko(r[0] ** 2 * x, 3 * n[0]); }
  // --- pole powierzchni
  if (/przedstawiono prostopadłościan\./.test(i)) { const [a, b, c] = r; return blisko(x, (a + b + c) ** 2 - a * a - b * b - c * c); }
  if (/bez górnej ściany/.test(i)) { const pion = napisy(svg).filter(numer).sort((a, b) => a.x - b.x)[0], [a, b] = napisy(svg).filter((y) => y !== pion && numer(y) && y.x !== pion.x).map((y) => licz(y.t)), h = licz(pion.t); return blisko(x, a * b + 2 * h * (a + b)); }
  if (/^Pole powierzchni całkowitej sześcianu/.test(i)) return blisko(6 * x * x, n[0]);
  if (/trójkąt prostokątny\. Długości/.test(i)) {
    const [a, b, H, c] = r, roznica = /większe od pola jego powierzchni bocznej/.test(q), P = a * b;
    if (roznica) { expect(r).toHaveLength(3); return blisko(x, P); }
    // Trzeci bok jest podany na rysunku, przy najdłuższym boku trójkąta, i pasuje do trójkąta prostokątnego.
    expect([r.length, licz(podpis(svg, w[0][1], w[0][2]).t), a * a + b * b]).toEqual([4, c, c * c]);
    return blisko(x, P + H * (a + b + c));
  }
  if (/siatkę graniastosłupa prostego/.test(i)) {
    // Pole zmierzone wprost z siatki: trzy prostokąty i dwa trójkąty, w skali wysokości.
    expect(w.map((y) => y.length)).toEqual([4, 4, 4, 3, 3]);
    const H = licz(napisy(svg).filter(numer).sort((a, b) => b.x - a.x)[0].t), k = dl(w[0][1], w[0][2]) / H, P = w.reduce((s, y) => s + pole(y), 0) / (k * k);
    expect([dl(w[3][0], w[3][1]), dl(w[3][1], w[3][2]), dl(w[3][2], w[3][0])].map((y) => Math.round(y / k)).sort().join()).toBe(r.filter((_, j) => j !== r.indexOf(H, r.length - 1)).sort().join());
    return blisko(x, P, 0.004) && Number.isInteger(x);
  }
  if (/ostrosłup prawidłowy czworokątny.*wysokość ściany bocznej podano/.test(i)) { const [a, h] = r; return blisko(x, a * a + 4 * 0.5 * a * h); }
  if (/powierzchni bocznej ostrosłupa/.test(i)) { const [a, h] = r; return blisko(x, 4 * 0.5 * a * h); }
  if (/literą \$h\$/.test(i)) { expect(napisy(svg).some((y) => y.t === 'h')).toBe(true); return blisko(4 * 0.5 * r[0] * x, liczby(i.split('równe')[1])[0]); }
  // --- siatki i krawędzie: ze wzoru Eulera i z liczby boków podstawy
  if (/^Pewien (graniastosłup|ostrosłup)/.test(i)) {
    const g = /graniastosłup/.test(i), W = (b: number) => (g ? 2 * b : b + 1), S = (b: number) => (g ? b + 2 : b + 1), K = (b: number) => W(b) + S(b) - 2;
    const co = /wierzcho/.test(i) ? W : /krawęd/.test(i) ? K : S, b = Array.from({ length: 30 }, (_, y) => y + 3).filter((y) => co(y) === n[0]);
    expect(b).toHaveLength(1);
    return /Podstawą/.test(q) ? KATOW[o] === b[0] : x === (/krawęd/.test(o) ? K : S)(b[0]);
  }
  if (/krawędzi tego ostrosłupa/.test(q)) return x === [r[0], r[0], r[0], r[0], r[1], r[1], r[1], r[1]].reduce((a, b) => a + b);
  if (/graniastosłup prawidłowy trójkątny/.test(i)) return r[0] * 6 + x * 3 === n[0];
  if (/fragment siatki prostopadłościanu/.test(i)) {
    const [g, d] = w, [a, b, c] = [podpis(svg, d[2], d[3]), podpis(svg, d[1], d[2]), podpis(svg, g[1], g[2])].map((y) => licz(y.t)), k = dl(d[2], d[3]) / a;
    expect(blisko(dl(d[1], d[2]) / k, b, 0.02) && blisko(dl(g[1], g[2]) / k, c, 0.02) && dl(g[2], d[1]) < 1).toBe(true);
    return x === 4 * a + 4 * b + 4 * c;
  }
  if (/siatkę sześcianu\. Ściany/.test(i)) { const s = siatka(svg); return s.znak[s.naprz(s.znak.indexOf(wzory(q)[0]))] === wzory(o)[0]; }
  if (/siatkę sześcianu\. Jeden bok/.test(i)) { const s = siatka(svg); return s.bok('k') === s.bok(wzory(o)[0]); }
  if (/sześciennej kostki/.test(i)) { const s = siatka(svg), a = liczby(q)[0]; return a + Number(s.znak[s.naprz(s.znak.indexOf(String(a)))]) === x; }
  // --- własności
  if (/^Trójkąta nie da się/.test(q)) { const [a, b, c] = liczby(o).sort((y, z) => y - z); return a + b <= c; }
  if (/^Dwa boki trójkąta/.test(i)) { const [a, b] = n, m = Array.from({ length: 60 }, (_, y) => y + 1).filter((c) => a + b > c && a + c > b && b + c > a); return x === (/co najwyżej/.test(q) ? Math.max(...m) : m.length); }
  if (/na kratce/.test(i)) {
    if (/^Liczba osi/.test(q)) return osie(w[0]) === x;
    const j = KTORY.indexOf(o), p = napisy(svg).find((y) => y.t === o)!, f = w.find((y) => Math.abs(y.reduce((s, z) => s + z[0], 0) / y.length - p.x) < 40 && Math.min(...y.map((z) => z[1])) < p.y && p.y - Math.max(...y.map((z) => z[1])) < 70)!;
    expect([w.length, w.indexOf(f)]).toEqual([4, j]);
    return osie(f) === (/Dokładnie dwie/.test(q) ? 2 : 0);
  }
  if (/przystają|cztery inne trójkąty/.test(i)) {
    const T = trojkaty(svg);
    if (/^Do trójkąta/.test(q)) {
      const y = T[KTORY.indexOf(o)], [s, a, b] = [n[0], n[1], n[2]];
      expect(y.kat[2]).toBe(''); // podpisane są kąty na końcach podpisanego boku
      y.kat.slice(0, 2).forEach((k, j) => expect(Math.abs(licz(k) - y.miara[j])).toBeLessThan(1.5));
      return licz(y.bok(0, 1).t) === s && [licz(y.kat[0]), licz(y.kat[1])].sort().join() === [a, b].sort().join();
    }
    const [A, B] = T; // równe litery to równe kąty, różne litery to różne kąty
    A.kat.forEach((k, j) => { expect(Math.abs(A.miara[j] - B.miara[B.kat.indexOf(k)])).toBeLessThan(1.5); expect(A.miara.filter((m) => Math.abs(m - A.miara[j]) < 2)).toHaveLength(1); });
    const katy = (tr: (typeof T)[number], b: string) => [...b].map((v) => tr.kat[tr.wierz.indexOf(v)]).sort().join('');
    if (/^Bokowi/.test(q)) return [...wzory(o)[0]].every((v) => B.wierz.includes(v)) && katy(A, wzory(q)[0]) === katy(B, wzory(o)[0]);
    const cel = katy(B, wzory(q)[0]), j = [[0, 1], [1, 2], [0, 2]].find(([a, b]) => [A.kat[a], A.kat[b]].sort().join('') === cel)!;
    const s = dl(A.p[0], A.p[1]) / licz(A.bok(0, 1).t);
    for (const [a, b] of [[1, 2], [0, 2]]) expect(blisko(dl(A.p[a], A.p[b]) / s, licz(A.bok(a, b).t), 0.03)).toBe(true);
    return licz(A.bok(j[0], j[1]).t) === x;
  }
  throw new Error(`Test nie zna tego zadania: ${i} ${q} ${o}`);
}
const dobre = (t: ChoiceTask) => t.options.filter((o) => prawdziwa(t, o.text)).map((o) => o.label);
const teksty = (t: ChoiceTask) => [...t.intro, t.stem!, t.podpowiedz!, ...t.explanation, ...Object.values(t.bledy!), ...t.options.map((o) => o.text)];
const wszystkie = (s: Szablon) => s.przestrzen!().flatMap((f) => ['a', 'b', 'c'].map((z) => zSzablonu({ ...s, losuj: f }, z)));
const opisz = (t: ChoiceTask) => `${t.intro.join(' ')} ${t.stem} ${t.options.map((o) => o.text).join(' ; ')} [${t.figure?.alt ?? 'bez rysunku'}]`;

describe.each(FALA_C.map((s) => [s.id, s] as const))('wszystkie warianty: %s', (_id, s) => {
  const zadania = wszystkie(s);
  it('dokładnie jedna odpowiedź jest prawdziwa i jest w kluczu, licząc z treści i rysunku', () => {
    for (const t of zadania) expect(dobre(t), opisz(t)).toEqual([t.answer]);
  }, 120_000);
  it('równości w wyjaśnieniach i opisach błędów są prawdziwe', () => {
    for (const t of zadania) for (const x of [...t.explanation, ...Object.values(t.bledy!)]) for (const w of wzory(x)) {
      if (!w.includes('=')) continue;
      const c = w.split('=').map(wart);
      for (let k = 1; k < c.length; k++) expect(blisko(c[k - 1], c[k]), `${w} (${t.stem})`).toBe(true);
    }
  }, 60_000);
  it('podpowiedź i opis rysunku nie zdradzają wyniku, a każda zła odpowiedź ma opis', () => {
    for (const t of zadania) {
      const dobra = t.options.find((o) => o.label === t.answer)!.text;
      if (/\d/.test(dobra)) expect(t.podpowiedz!.includes(dobra), `${t.podpowiedz} ${dobra}`).toBe(false);
      expect(Object.keys(t.bledy!)).toHaveLength(3);
      if (!t.figure) continue;
      const naRysunku = napisy(t.figure.src).map((n) => n.t), wynik = wzory(dobra)[0]?.replace(/\\,/g, '').replace('{,}', ',').replace('\\%', '');
      // Każdy napis z rysunku jest w opisie, a wynik, którego nie ma na rysunku, nie pada w opisie.
      for (const x of naRysunku) if (!/^\d+$/.test(x) || !/data-v=/.test(t.figure.src)) expect(t.figure.alt.replace(/, /g, ' ').includes(x), `${x} | ${t.figure.alt}`).toBe(true);
      if (wynik && /^[\d,]+$/.test(wynik) && !naRysunku.some((x) => x.replace(/ m|%|°/, '') === wynik) && !/data-v=|siatkę sze|na kratce/.test(t.figure.src + t.intro)) expect(new RegExp(`(?<![\\d,])${wynik}(?![\\d,])`).test(t.figure.alt), `${wynik} | ${t.figure.alt}`).toBe(false);
      expect(t.figure.alt).not.toMatch(/oś symetrii|osi symetrii|naprzeciw|przystaj/);
    }
  });
  it('tekst jest czysty, a odpowiedzi się różnią', () => {
    for (const t of zadania) {
      for (const x of [...teksty(t), t.figure?.alt ?? '']) { expect(x).not.toMatch(/NaN|undefined|Infinity|--| {2}|\$\$| \.|\$0\$|\$-/); expect(x.split('$').length % 2).toBe(1); expect(x).not.toMatch(/\d{5}/); }
      expect(new Set(t.options.map((o) => o.text)).size).toBe(4);
    }
  });
  it('rzeczowniki po liczbach mają dobrą odmianę', () => {
    const forma = (x: number, f: string[]) => (!Number.isInteger(x) ? 'x' : x === 1 ? f[0] : x % 10 >= 2 && x % 10 <= 4 && !(x % 100 >= 12 && x % 100 <= 14) ? f[1] : f[2]);
    const REGULY: [RegExp, string[]][] = [
      [/\$([^$]+)\$ (książ\p{L}+)/gu, ['książkę', 'książki', 'książek']], [/\$([^$]+)\$ (bilet\p{L}*)/gu, ['bilet', 'bilety', 'biletów']], [/\$([^$]+)\$ (obiad\p{L}*)/gu, ['obiad', 'obiady', 'obiadów']],
      [/\$([^$]+)\$ (kanap\p{L}+)/gu, ['kanapka', 'kanapki', 'kanapek']], [/\$([^$]+)\$ (ciast\p{L}+)/gu, ['ciastko', 'ciastka', 'ciastek']], [/\$([^$]+)\$ (kost\p{L}+)/gu, ['kostka', 'kostki', 'kostek']],
      [/\$([^$]+)\$ (krawęd\p{L}+)/gu, ['krawędź', 'krawędzie', 'krawędzi']], [/\$([^$]+)\$ (ścian\p{L}*)/gu, ['ścianę', 'ściany', 'ścian']], [/\$([^$]+)\$ (wierzch\p{L}+)/gu, ['wierzchołek', 'wierzchołki', 'wierzchołków']],
      [/\$([^$]+)\$ (bok(?:i|ów)?)(?!\p{L})/gu, ['bok', 'boki', 'boków']], [/\$([^$]+)\$ (oś|osie|osi)(?!\p{L})/gu, ['oś', 'osie', 'osi']],
    ];
    for (const t of zadania) for (const x of teksty(t)) for (const [r, f] of REGULY) for (const w of x.matchAll(r)) {
      const l = w[1].split('=').pop()!.trim();
      if (/^\d+$/.test(l)) expect(w[2], x).toBe(forma(Number(l), f));
    }
  });
  it('ma co najmniej 30 różnych zestawów danych, 3 sposoby pytania i 4 typowe błędy', () => {
    expect(new Set(zadania.map((t) => t.rdzen)).size).toBeGreaterThanOrEqual(30);
    const wzorzec = (x: string) => x.replace(/\$[^$]+\$/g, '#');
    expect(new Set(s.przestrzen!().map((f) => f(() => 0.5)).map((z: Losowanie) => wzorzec(`${z.intro![0]}|${z.stem}`))).size).toBeGreaterThanOrEqual(3);
    expect(new Set(zadania.flatMap((t) => Object.values(t.bledy!).map(wzorzec))).size).toBeGreaterThanOrEqual(4);
  });
  it('treść rozpoznajemy po danych, a żaden wariant nie udaje zadania CKE', () => {
    const [f] = s.przestrzen!();
    const id = (t: ChoiceTask) => idTresci({ key: kluczSzablonu(s, 7), task: t, sheet: { id: `szablon-${s.id}` } } as never);
    expect(new Set(Array.from({ length: 12 }, (_, i) => id(zSzablonu({ ...s, losuj: f }, `z${i}`)))).size).toBe(1);
    expect(zadania.map(id).filter((x) => !x.startsWith('szablon-'))).toEqual([]);
  });
  it('rysunek mieści się na telefonie: szerokość do 310, wysokość do 275, napisy co najmniej 15', () => {
    for (const t of zadania) if (t.figure) {
      const [w, h] = t.figure.src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!.slice(1).map(Number);
      expect(w, t.figure.alt).toBeLessThanOrEqual(310); expect(h, t.figure.alt).toBeLessThanOrEqual(275); expect(t.figure.width).toBeCloseTo(w, 0);
      for (const m of t.figure.src.matchAll(/font-size="([\d.]+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(15);
    }
  });
  it('ma rodzinę z metryki, a zastępowane zadania CKE sprawdzają tę samą rodzinę, są zamknięte i spoza próbnych', () => {
    expect(UMIEJETNOSCI).toContain(RODZINY[s.rodzina].skillId);
    for (const k of s.dla) {
      const p = allTasks().find((x) => x.key === k)!;
      expect([METRYKA[k].familyId, METRYKA[k].niejednoznaczne, p.task.kind === 'open', isProbny(p.sheet.id), p.task.dzialy[0]], k).toEqual([s.rodzina, undefined, false, false, s.dzial]);
    }
  });
});

describe('zabezpieczenia', () => {
  it('jest 18 szablonów, po 3 na umiejętność, 16 z rysunkiem i 15 zastępowanych zadań CKE', () => {
    expect(UMIEJETNOSCI.map((u) => FALA_C.filter((s) => RODZINY[s.rodzina].skillId === u).length)).toEqual([3, 3, 3, 3, 3, 3]);
    expect(FALA_C.filter((s) => wszystkie(s).some((t) => t.figure))).toHaveLength(16);
    expect(FALA_C.flatMap((s) => s.dla)).toHaveLength(15);
    expect(FALA_C.filter((s) => !s.dla.length).map((s) => s.id).sort()).toEqual(['nierownosc-trojkata', 'objetosc-graniastoslupa', 'objetosc-ostroslupa', 'osie-symetrii', 'pole-graniastoslupa', 'pole-ostroslupa', 'slupkowy-wnioski']);
  });
  it('celowo zepsuty klucz zostaje wykryty', () => {
    for (const s of FALA_C) for (const f of s.przestrzen!().slice(0, 3)) {
      const zly = zSzablonu({ ...s, losuj: (los) => { const z = f(los); return { ...z, dobra: z.zle[0], zle: [{ ...z.dobra, why: 'x' }, ...z.zle.slice(1)] }; } }, 'a');
      expect(dobre(zly), s.id).not.toEqual([zly.answer]);
    }
  });
  it('celowo zepsuty rysunek zostaje wykryty: zamienione podpisy, zły słupek, zły wycinek, przesunięta ściana', () => {
    const wykryte = (t: ChoiceTask) => { try { return dobre(t).join() !== t.answer; } catch { return true; } };
    const psuj = (id: string, nr: RegExp, f: (svg: string, t: ChoiceTask) => string) => {
      const z = wszystkie(FALA_C.find((s) => s.id === id)!).filter((t) => nr.test(`${t.intro.join(' ')} ${t.stem}`)).slice(0, 30);
      expect(z.length, id).toBeGreaterThan(0);
      for (const t of z) { const src = f(t.figure!.src, t); expect(src).not.toBe(t.figure!.src); expect(wykryte({ ...t, figure: { ...t.figure!, src } }), `${id}: ${opisz(t)}`).toBe(true); }
    };
    const zamien = (svg: string) => { const n = napisy(svg).filter(numer), a = n[0].t, b = n.find((x) => x.t !== a)!.t; return svg.replace(/>([\d,]+)<\/text>/g, (m, x) => (x === a ? `>${b}</text>` : x === b ? `>${a}</text>` : m)); };
    psuj('pitagoras-bok-figury', /trapez/, zamien);
    psuj('pitagoras-rownoramienny', /Zaznaczona wysokość/, zamien);
    psuj('slupkowy-odczyt', /Od poniedziałku/, (v) => v.replace(/(<rect data-v="\d+" x="[\d.]+" y=")([\d.]+)(" width="[\d.]+" height=")([\d.]+)/, (_, a, y, c, h) => `${a}${Number(y) - 15}${c}${Number(h) + 15}`));
    psuj('kolowy-wnioski', /./, (v) => { const [a, b] = napisy(v).filter((x) => x.t.endsWith('%')); return v.replace(`>${a.t}<`, '>#<').replace(`>${b.t}<`, `>${a.t}<`).replace('>#<', `>${b.t}<`); });
    psuj('suma-krawedzi', /fragment siatki/, zamien);
    psuj('przystawanie-trojkatow', /Bokowi/, (v) => { const i = v.lastIndexOf('>α<'), w = v.slice(0, i) + '>#<' + v.slice(i + 3), j = w.lastIndexOf('>β<'); return (w.slice(0, j) + '>α<' + w.slice(j + 3)).replace('>#<', '>β<'); });
    // Dwie litery zamienione na siatce: ściana naprzeciwko jest inna.
    psuj('skladanie-szescianu', /Ściany oznaczono literami/, (v, t) => { const [a, b] = [t.answer, t.answer === 'A' ? 'B' : 'A'].map((l) => wzory(t.options.find((o) => o.label === l)!.text)[0]); return v.replace(/>([A-F])<\/text>/g, (_, x) => `>${x === a ? b : x === b ? a : x}</text>`); });
  });
  it('żaden wariant nie powtarza zadania z arkusza próbnego ani jego pomysłu', () => {
    const probne = SHEETS.filter((a) => isProbny(a.id)).flatMap((a) => a.tasks.map((t) => ({ k: `${a.id}#${t.number}`, t })));
    const tekst = (t: Task) => [...t.intro, (t as ChoiceTask).stem ?? '', t.kind === 'pair' ? t.pairs.map((p) => p.text).join(' ') : '', t.kind === 'truefalse' ? '' : ''].join(' ');
    const zestaw = (t: Task) => [...new Set([...liczby(tekst(t)), ...[...(t.figure?.alt ?? '').matchAll(/\d+(?:,\d+)?/g)].map((m) => licz(m[0]))])].sort((a, b) => a - b).join();
    const zakazane = new Map(probne.filter(({ k }) => UMIEJETNOSCI.includes(METRYKA[k].skillId)).map(({ k, t }) => [zestaw(t), k]));
    for (const k of [...zakazane.keys()]) if (!k.includes(',')) zakazane.delete(k); // jedna liczba to jeszcze nie to samo zadanie
    expect(zakazane.size).toBeGreaterThanOrEqual(12);
    for (const s of FALA_C) for (const t of wszystkie(s)) {
      if (/siatkę sześci|na kratce/.test(t.intro[0])) continue; // liczby w opisie to tylko położenie kwadratów i kratek
      expect(zakazane.get(zestaw(t)), opisz(t)).toBeUndefined();
      expect(tekst(t)).not.toMatch(/równoległobok|równoboczn|patycz|metal|zysk|kwarta|ile razy mniejsz|jeden na drugim|obwód tej siatki|podstawą .* trapez/i);
      if (/powierzchni bocznej/.test(t.stem!) && RODZINY[s.rodzina].skillId === 'pole-powierzchni') expect(t.stem).toMatch(/większe od/);
    }
  }, 60_000);
  it('diagramy nie pytają o procent z liczby ani o to, jaki to procent: takie zadania sprawdzają procenty', () => {
    for (const s of FALA_C.filter((x) => RODZINY[x.rodzina].skillId === 'diagramy')) for (const t of wszystkie(s)) {
      if (/data-p=/.test(t.figure!.src)) expect(liczby(t.intro.join(' '))).toEqual([]); // bez liczby osób przy kołowym
      else expect(t.options.some((o) => o.text.includes('%'))).toBe(false);
    }
  });
  it('figury I–IV stoją w odpowiedziach po kolei, a w starych szablonach nic się nie zmienia', () => {
    for (const id of ['osie-symetrii', 'przystawanie-trojkatow']) for (const t of wszystkie(FALA_C.find((s) => s.id === id)!)) if (t.options[0].text === 'I' || t.options.some((o) => o.text === 'IV')) expect(t.options.map((o) => o.text)).toEqual(KTORY);
    // Dobra odpowiedź nie stoi zawsze w tym samym miejscu.
    for (const s of FALA_C) expect(new Set(Array.from({ length: 80 }, (_, i) => zSzablonu(s, String(i)).answer)).size, s.id).toBe(4);
  });
});

describe('fala C w aplikacji', () => {
  const USTAWIENIA = { ...GENERATORY };
  afterEach(() => { Object.assign(GENERATORY, USTAWIENIA); });
  const DZIS = '2027-01-11', klucze = new Set(FALA_C.map((s) => kluczSzablonu(s)));
  const poKole = (): TaskLog => SZABLONY_Z_LUK.reduce((l, s) => record(l, kluczSzablonu(s), 1, '2026-12-01'), {} as TaskLog);
  it('nie wchodzi na miejsce w zestawie dnia ani do tematów bez zadań CKE', () => {
    for (const s of FALA_C) { expect(POMIAROWE).not.toContain(s); expect(SZABLONY_Z_LUK).not.toContain(s); }
    const log = poKole();
    for (const s of POMIAROWE) log[kluczSzablonu(s)] = { box: 3, due: '2027-03-01', last: '2027-01-08', seen: 8, correct: 8 };
    expect(zMiejsca(log, DZIS, () => true)).toBeUndefined();
    for (let i = 0; i < 40; i++) {
      const d = new Date(Date.UTC(2027, 0, 11 + i)).toISOString().slice(0, 10);
      expect(buildDaily(log, d, undefined, { zLuk: true }).keys.some((k) => klucze.has(k))).toBe(false);
    }
  });
  it('powtórka zadania CKE dostaje nowe liczby z tej samej rodziny, zapisane pod kluczem zadania CKE', () => {
    for (const s of FALA_C) for (const k of s.dla) {
      const p = blizniak(k, DZIS)!;
      expect([p.key, p.sheet.id]).toEqual([k, `szablon-${s.id}`]);
    }
    // Te zadania wymagają procentu albo Pitagorasa, więc wracają bez zmian.
    for (const k of ['cke-2022-czerwiec#1', 'cke-2024-maj#1', 'cke-2019-czerwiec#2', 'cke-2023-czerwiec#15', 'cke-2021-czerwiec#15']) expect(blizniak(k, DZIS)).toBeUndefined();
  });
  it('„Poćwicz wybrany dział”: po zadaniach CKE są szablony z tematu', () => {
    for (const u of UMIEJETNOSCI) {
      const d = FALA_C.find((s) => RODZINY[s.rodzina].skillId === u)!.dzial;
      let log: TaskLog = {};
      for (const k of zestawZTematu(d, u, {}, '2026-12-01', [], undefined, 99)) log = record(log, k, 1, '2026-12-01');
      const z = zestawZTematu(d, u, log, DZIS);
      expect(z, u).toHaveLength(5);
      expect(new Set(z.map((k) => k.split('#')[0])).size, u).toBe(3);
      expect(z.every((k) => klucze.has(`${k.split('#')[0]}#0`))).toBe(true);
    }
  });
  it('ma osobny wyłącznik, który nie rusza fal A i B, a historia dalej się odczytuje razem z rysunkiem', () => {
    const k = kluczSzablonu(FALA_C[0]), log = record(poKole(), k, 0, '2026-12-20'), wszystko = czynneSzablony().length;
    expect(buildDaily(log, DZIS, undefined, { zLuk: true }).keys).toContain(k);
    GENERATORY.falaC = false;
    expect(czynneSzablony()).toHaveLength(wszystko - 18);
    expect(buildDaily(log, DZIS, undefined, { zLuk: true }).keys).not.toContain(k);
    expect(cwiczoneSzablony(log).some((p) => klucze.has(p.key))).toBe(false);
    for (const s of FALA_C) for (const x of s.dla) expect(blizniak(x, DZIS)).toBeUndefined();
    expect((findTask(kluczSzablonu(FALA_C[0], 123))!.task as ChoiceTask).figure!.src).toMatch(/^<svg/);
    expect(blizniak('cke-2023-maj#1', DZIS)).toBeDefined();
  });
});

// Historia ucznia pamięta tylko numer wariantu. Po wdrożeniu ten sam numer musi dać to samo zadanie i te same dane na rysunku.
// Nie zgadza się? Poprawka to nowy szablon, a nie nowy odcisk (przed pierwszym wdrożeniem fali C odcisk wolno zmienić).
describe('wzorzec szablonów i rysunków', () => {
  it('pierwszych 100 wariantów każdego szablonu się nie zmienia', () => {
    const odcisk = (s: Szablon) => createHash('sha256').update(JSON.stringify(Array.from({ length: 100 }, (_, i) => {
      const t = findTask(kluczSzablonu(s, i + 1))!.task as ChoiceTask;
      return [t.intro, t.stem, t.options, t.answer, t.figure?.alt ?? ''];
    }))).digest('hex').slice(0, 12);
    expect(Object.fromEntries(FALA_C.map((s) => [s.id, odcisk(s)]))).toMatchInlineSnapshot(`
      {
        "kolowy-wnioski": "acb42cc69e0f",
        "krawedzie-i-sciany": "000f01e91fe8",
        "nierownosc-trojkata": "02fe63a7d3d6",
        "objetosc-graniastoslupa": "8bdac4f73964",
        "objetosc-ostroslupa": "a48c43a92bb8",
        "objetosc-prostopadloscianu": "5ed712ab2b35",
        "osie-symetrii": "2d44f8703af7",
        "pitagoras-bok-figury": "35e0116b79af",
        "pitagoras-romb": "e0a38b3e0879",
        "pitagoras-rownoramienny": "a5b4adb51197",
        "pole-graniastoslupa": "57e60beea0dc",
        "pole-ostroslupa": "3cea79d24bb7",
        "pole-prostopadloscianu": "550d038813d3",
        "przystawanie-trojkatow": "04788f478070",
        "skladanie-szescianu": "b3e3e08b5037",
        "slupkowy-odczyt": "ababe600f34f",
        "slupkowy-wnioski": "c8ffd03ebfd6",
        "suma-krawedzi": "6dc90468e0d1",
      }
    `);
  });
});
