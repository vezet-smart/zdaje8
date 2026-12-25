// Rysunki szablonów fali C (B-53). Każdy liczony z danych: szerokość najwyżej 310 px, napisy 15 px, żeby na telefonie nic nie malało.
// Figury płaskie i diagramy zachowują proporcje, bryły są poglądowe. Opis (alt) ma wszystkie dane z rysunku i nie zdradza wyniku.
// Rysunek odtwarza się z numeru zadania w historii ucznia, więc po wdrożeniu nie zmieniamy tu tego, co widać.
import { GREEN, INK, SOFT, angleArc, poly, rightAngle, seg, txt } from '../rysunki';
import type { Figure } from '../types';

export type P = [number, number];
type Rys = Figure & { width: number };
const LINIA = '#d9d4cc', KR = 'stroke-dasharray="5 4"';
const r1 = (x: number) => Math.round(x * 10) / 10;
const svg = (w: number, h: number, g: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r1(w)} ${r1(h)}" font-family="DM Sans, sans-serif">${g}</svg>`;
const T = (x: number, y: number, t: string | number, a = 'middle', extra = '') => txt(r1(x), r1(y), String(t), `text-anchor="${a}" ${extra}`);
/** Napis wewnątrz bryły: biała obwódka, żeby linie go nie przecinały. */
const W0 = 'paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round"';
const I = (x: number, y: number, t: string, a = 'middle') => T(x, y, t, a, 'font-style="italic"');
const sr = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const L = (a: P, b: P, e = '') => seg(a.map(r1) as P, b.map(r1) as P, e);
/** Podpis odcinka, odsunięty o d na zewnątrz (od punktu c). */
function przy(a: P, b: P, c: P, t: string | number, d = 14) {
  const [x, y] = sr(a, b); let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
  if ((x - c[0]) * nx + (y - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
  const s = String(t).length * 4.2;
  return T(x + nx * (d + Math.abs(nx) * (s - 4)), y + ny * d + 5, t);
}
const srodek = (p: P[]): P => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];

// ---------- figury płaskie ----------
export function prostokat(a: number, b: number, c: number): Rys {
  const k = Math.min(230 / a, 170 / b), w = a * k, h = b * k, x = 34, y = 12;
  const A: P = [x, y + h], B: P = [x + w, y + h], C: P = [x + w, y], D: P = [x, y];
  return { width: r1(w + 68), src: svg(w + 68, h + 40, poly([A, B, C, D]) + L(A, C) + rightAngle(B, A, C) + T(x + w / 2, y + h + 20, a) + przy(A, C, B, c, 13)),
    alt: `Prostokąt. Poziomy bok ma ${a}, a przekątna ${c}.` };
}
export function trapez(g: number, d: number, h: number): Rys {
  const k = Math.min(200 / d, 170 / h), x = 40, y = 26;
  const A: P = [x, y + h * k], B: P = [x + d * k, y + h * k], C: P = [x + g * k, y], D: P = [x, y];
  return { width: r1(d * k + 80), src: svg(d * k + 80, h * k + 52, poly([A, B, C, D]) + rightAngle(A, D, B) + rightAngle(D, A, C) + T((D[0] + C[0]) / 2, y - 9, g) + T((A[0] + B[0]) / 2, A[1] + 20, d) + T(x - 10, y + (h * k) / 2 + 5, h, 'end')),
    alt: `Trapez prostokątny. Krótsza podstawa ${g}, dłuższa podstawa ${d}, ramię prostopadłe do podstaw ${h}.` };
}
export function rownoramienny(p: number, r: number, wys: boolean): Rys {
  const h = Math.sqrt(r * r - (p * p) / 4), k = Math.min(210 / p, 150 / h), x = 42, y = 14;
  const A: P = [x, y + h * k], B: P = [x + p * k, y + h * k], C: P = [x + (p * k) / 2, y], M = sr(A, B);
  return { width: r1(p * k + 84), src: svg(p * k + 84, h * k + 42, poly([A, B, C]) + (wys ? L(C, M, KR) + rightAngle(M, C, B) : '') + T(M[0], A[1] + 20, p) + przy(A, C, B, r) + przy(B, C, A, r)),
    alt: `Trójkąt równoramienny o podstawie ${p} i ramionach ${r}.${wys ? ' Linią przerywaną zaznaczono wysokość opuszczoną na podstawę.' : ''}` };
}
export function cieciwa(r: number, c: number): Rys {
  const R = 85, k = R / r, d = Math.sqrt(r * r - (c * c) / 4) * k, S: P = [105, 98];
  const A: P = [S[0] - (c * k) / 2, S[1] + d], B: P = [S[0] + (c * k) / 2, S[1] + d];
  // Podpisy końców cięciwy stoją na przedłużeniu promienia, żeby nie leżały na okręgu.
  const poza = (p: P): P => [S[0] + (p[0] - S[0]) * 1.15, S[1] + (p[1] - S[1]) * 1.15 + 5];
  return { width: 210, src: svg(210, 206, `<circle cx="${S[0]}" cy="${S[1]}" r="${R}" fill="${SOFT}" stroke="${INK}" stroke-width="1.8"/>` + L(A, B) + L(S, A) + `<circle cx="${S[0]}" cy="${S[1]}" r="3" fill="${INK}"/>` + I(S[0] + 6, S[1] - 8, 'S', 'start') + I(poza(A)[0], poza(A)[1], 'A') + I(poza(B)[0], poza(B)[1], 'B') + przy(S, A, B, r, 12)),
    alt: `Okrąg o środku S. Cięciwa AB nie przechodzi przez środek. Promień SA ma długość ${r}.` };
}
/** Co podpisać: bok, przekątna pozioma, przekątna pionowa. */
export function romb(d1: number, d2: number, o: { bok?: number; d1?: number; d2?: number }): Rys {
  const k = Math.min(220 / d1, 170 / d2), w = d1 * k, h = d2 * k, x = 24, y = 24;
  const A: P = [x, y + h / 2], B: P = [x + w / 2, y + h], C: P = [x + w, y + h / 2], D: P = [x + w / 2, y], S: P = [x + w / 2, y + h / 2];
  // Długość przekątnej podana poza rombem, na linii wymiarowej: podpis przy połówce mógłby oznaczać połowę.
  const strz = (a: P, b: P) => L(a, b, 'stroke-width="1"') + [a, b].map((q) => (a[1] === b[1] ? L([q[0], q[1] - 4], [q[0], q[1] + 4], 'stroke-width="1"') : L([q[0] - 4, q[1]], [q[0] + 4, q[1]], 'stroke-width="1"'))).join('');
  const W = x + w + (o.d2 ? 52 : 24), H = y + h + (o.d1 ? 40 : 14);
  return { width: r1(W), src: svg(W, H, poly([A, B, C, D]) + L(A, C, KR) + L(B, D, KR) + rightAngle(S, D, C) + (o.bok ? przy(A, D, S, o.bok) : '') + (o.d1 ? strz([x, y + h + 14], [x + w, y + h + 14]) + T(S[0], y + h + 33, o.d1) : '') + (o.d2 ? strz([x + w + 14, y], [x + w + 14, y + h]) + T(x + w + 22, S[1] + 5, o.d2, 'start') : '')),
    alt: `Romb z zaznaczonymi przekątnymi.${o.bok ? ` Bok ma długość ${o.bok}.` : ''}${o.d1 ? ` Dłuższa przekątna ma długość ${o.d1}.` : ''}${o.d2 ? ` Krótsza przekątna ma długość ${o.d2}.` : ''}` };
}

// ---------- diagramy ----------
export interface Seria { nazwa: string; v: number[] }
export function slupki(o: { os: string; nazwy: string[]; serie: Seria[]; krok: number; opis: number; max: number }): Rys {
  const l = 40, W = 310, n = o.nazwy.length, dw = o.serie.length > 1, t = dw ? 58 : 36, h = 150, w = W - l - 6, pole = w / n, bw = dw ? 24 : Math.min(34, pole * 0.55);
  const Y = (v: number) => t + h - (v / o.max) * h, F = ['#4f7d3a', 'url(#kr)'];
  let g = dw ? `<defs><pattern id="kr" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="2"/></pattern></defs>` : '';
  g += T(4, 16, o.os, 'start', 'font-size="15"');
  if (dw) o.serie.forEach((s, i) => { const x = 40 + i * 135; g += `<rect x="${x}" y="28" width="14" height="14" fill="${F[i]}" stroke="${INK}"/>` + T(x + 20, 40, s.nazwa, 'start', 'font-size="15"'); });
  for (let v = 0; v <= o.max; v += o.krok) g += `<line x1="${l}" y1="${r1(Y(v))}" x2="${W - 4}" y2="${r1(Y(v))}" stroke="${v ? LINIA : INK}"/>` + (v % o.opis === 0 ? T(l - 6, Y(v) + 5, v, 'end', 'font-size="15"') : '');
  o.nazwy.forEach((nz, i) => {
    const cx = l + pole * (i + 0.5);
    o.serie.forEach((s, j) => { const x = cx - (bw * o.serie.length) / 2 + j * bw; g += `<rect data-v="${s.v[i]}" x="${r1(x)}" y="${r1(Y(s.v[i]))}" width="${bw}" height="${r1((s.v[i] / o.max) * h)}" fill="${F[j]}" stroke="${INK}"/>`; });
    nz.split('|').forEach((c, j) => { g += T(cx, t + h + 18 + j * 16, c, 'middle', 'font-size="15"'); });
  });
  const wiersze = Math.max(...o.nazwy.map((x) => x.split('|').length));
  return { width: W, src: svg(W, t + h + 10 + wiersze * 16, g), alt: `Diagram słupkowy. ${o.os}. ${o.nazwy.map((x, i) => `${x.replace('|', ' ')}: ${o.serie.map((s) => (dw ? `${s.nazwa} ` : '') + s.v[i]).join(', ')}`).join('; ')}.` };
}
export function kolowy(d: [string, number][]): Rys {
  const R = 78, S: P = [155, 118], K = ['#cfe3c0', '#FCF1DA', '#E9E4DC', '#f4c9c5', '#fff'];
  let kat = -Math.PI / 2, g = '';
  d.forEach(([n, p], i) => {
    const a = kat, b = (kat += (p / 100) * 2 * Math.PI), m = (a + b) / 2;
    const q = (t: number, r: number): P => [r1(S[0] + r * Math.cos(t)), r1(S[1] + r * Math.sin(t))];
    g += `<path data-p="${p}" d="M ${S.join(' ')} L ${q(a, R).join(' ')} A ${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${q(b, R).join(' ')} Z" fill="${K[i]}" stroke="${INK}" stroke-width="1.5"/>`;
    const [x, y] = q(m, R + 12), k = Math.cos(m), an = k > 0.25 ? 'start' : k < -0.25 ? 'end' : 'middle', dy = Math.sin(m) < -0.6 ? -16 : Math.sin(m) > 0.6 ? 10 : -4;
    g += T(x, y + dy, n, an, 'font-size="15"') + T(x, y + dy + 16, `${p}%`, an);
  });
  return { width: 310, src: svg(310, 236, g), alt: `Diagram kołowy: ${d.map(([n, p]) => `${n} ${p}%`).join(', ')}.` };
}

// ---------- bryły ----------
/** Bryła z podstawą b i górą przesuniętą o `gora` albo wierzchołkiem. Krawędzie zasłonięte są przerywane. */
function bryla(b: P[], gora: P | null, szczyt: P | null) {
  const n = b.length, c = srodek(b), widoczna = b.map((p, i) => {
    const q = b[(i + 1) % n]; let nx = q[1] - p[1], ny = p[0] - q[0]; const m = sr(p, q); if ((m[0] - c[0]) * nx + (m[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return 0.4 * nx + ny > 0;
  });
  const g = gora && b.map((p): P => [p[0] + gora[0], p[1] + gora[1]]);
  let ukr = '', wid = '';
  const dod = (a: P, d: P, w: boolean) => { if (w) wid += L(a, d); else ukr += L(a, d, KR + ' stroke-width="1.1"'); };
  b.forEach((p, i) => { dod(p, b[(i + 1) % n], widoczna[i]); dod(p, szczyt ?? g![i], widoczna[i] || widoczna[(i + n - 1) % n]); if (g) dod(g[i], g[(i + 1) % n], true); });
  return ukr + wid;
}
const czworo = (x: number, y: number, a: number, b: number): P[] => [[x, y], [x + a, y], [x + a + b * 0.62, y - b * 0.42], [x + b * 0.62, y - b * 0.42]];
/** a: przód, b: głębokość, c: wysokość. */
export function prostopadloscian(a: number, b: number, c: number, j = ''): Rys {
  const d = (x: number) => String(x).replace('.', ',') + j;
  const k = Math.min(166 / a, 130 / c, 104 / b, (282 - 8 * d(c).length - 6 * d(b).length) / (a + 0.62 * b)), A = a * k, B = b * k, C = c * k, lx = 14 + d(c).length * 8, y = 16 + C + B * 0.42;
  const p = czworo(lx, y, A, B);
  return { width: r1(p[2][0] + 14 + d(b).length * 6), src: svg(p[2][0] + 14 + d(b).length * 6, y + 26, bryla(p, [0, -C], null) + T(lx + A / 2, y + 20, d(a)) + T(lx - 8, y - C / 2 + 5, d(c), 'end') + T(sr(p[1], p[2])[0] + 8, sr(p[1], p[2])[1] + 14, d(b), 'start')),
    alt: `Prostopadłościan o krawędziach ${d(a)}, ${d(b)} i ${d(c)}; pionowa krawędź ma ${d(c)}.` };
}
/** Graniastosłup leżący: z przodu trójkąt o boku a i wysokości h, długość bryły H. */
export function graniastoslupT(a: number, h: number, H: number, bezH = false): Rys {
  const k = Math.min(130 / a, 110 / h), A: P = [16, 170], B: P = [16 + a * k, 170], S: P = [16 + a * k * 0.38, 170 - h * k], v: P = [112, -42];
  const pr = (q: P): P => [q[0] + v[0], q[1] + v[1]], F: P = [S[0], 170];
  const y0 = pr(S)[1] - 14; const M = (q: P): P => [q[0], q[1] - y0]; const [a1, b1, s1, f1] = [A, B, S, F].map(M), [a2, b2, s2] = [A, B, S].map(pr).map(M);
  const W = b2[0] + 16, m = sr(b1, b2);
  return { width: r1(W), src: svg(W, a1[1] + 28, L(a1, a2, KR) + L(a2, b2, KR) + L(a2, s2, KR) + poly([a1, b1, s1], SOFT) + L(b1, b2) + L(s1, s2) + L(b2, s2) + L(s1, f1, KR) + rightAngle(f1, s1, b1, 9) + T(sr(a1, b1)[0], a1[1] + 20, a) + T(f1[0] + 6, sr(s1, f1)[1] + 12, h, 'start') + (bezH ? '' : T(m[0] + 8, m[1] + 16, H, 'start'))),
    alt: `Graniastosłup prosty trójkątny leżący na ścianie bocznej. Bok podstawy ma ${a}, wysokość podstawy opuszczona na ten bok ma ${h}${bezH ? '' : `, wysokość graniastosłupa ma ${H}`}.` };
}
/** Graniastosłup leżący z trójkątem prostokątnym o przyprostokątnych a (poziomo) i b (pionowo). */
/** Z podanym c podpisany jest też najdłuższy bok podstawy, w środku trójkąta, z dala od linii przerywanych. */
export function graniastoslupP(a: number, b: number, H: number, c?: number): Rys {
  const k = Math.min(150 / a, 110 / b), z = Math.min(1, H / a) * 90 + 25, v: P = [z * 0.9, -z * 0.36], x = 34, y = 14 - v[1] + b * k;
  const A: P = [x, y], B: P = [x + a * k, y], S: P = [x, y - b * k], pr = (q: P): P => [q[0] + v[0], q[1] + v[1]], m = sr(B, pr(B));
  const W = pr(B)[0] + 22;
  return { width: r1(W), src: svg(W, y + 28, L(A, pr(A), KR) + L(pr(A), pr(B), KR) + L(pr(A), pr(S), KR) + poly([A, B, S], SOFT) + rightAngle(A, B, S) + L(B, pr(B)) + L(S, pr(S)) + L(pr(B), pr(S)) + T(x + (a * k) / 2, y + 20, a) + T(x - 8, y - (b * k) / 2 + 5, b, 'end') + T(m[0] + 7, m[1] + 16, H, 'start') + (c ? przy(B, S, pr(B), c, 13) : '')),
    alt: `Graniastosłup prosty. Podstawą jest trójkąt prostokątny o przyprostokątnych ${a} i ${b}${c ? ` oraz przeciwprostokątnej ${c}` : ''}. Wysokość graniastosłupa ma ${H}.` };
}
const wielokat = (n: number, cx: number, cy: number, r: number, obr: number): P[] => Array.from({ length: n }, (_, i): P => [cx + r * Math.cos(obr + (2 * Math.PI * i) / n), cy + 0.36 * r * Math.sin(obr + (2 * Math.PI * i) / n)]);
export function graniastoslupN(n: number, H: number, nazwa: string, bok?: number): Rys {
  const r = 70, b = wielokat(n, 90, 178, r, Math.PI / 2 - Math.PI / n), p = [...b].sort((x, y) => y[0] - x[0])[0];
  const dol = [...b].sort((x, y) => y[1] - x[1]).slice(0, 2) as P[], h = 130;
  return { width: 200, src: svg(200, 226, bryla(b, [0, -h], null) + (H ? T(p[0] + 9, p[1] - h / 2 + 5, H, 'start') : '') + (bok ? T(sr(dol[0], dol[1])[0], Math.max(dol[0][1], dol[1][1]) + 18, bok) : '')),
    alt: `Graniastosłup prosty ${nazwa}.${H ? ` Wysokość (krawędź boczna) ma ${H}.` : ''}${bok ? ` Krawędź podstawy ma ${bok}.` : ''}` };
}
export function ostroslup(a: number, o: { H?: number; hs?: number; kr?: number; skala?: number; bezA?: boolean; bezHs?: boolean }): Rys {
  const h = o.skala ?? 130, x = 30, y = h + 46, p = czworo(x, y, 150, 105), c = srodek(p), S: P = [c[0], c[1] - h], M = sr(p[0], p[1]);
  let g = bryla(p, null, S);
  if (!o.bezA) g += T(M[0], y + 20, a);
  if (o.H !== undefined) g += L(S, c, KR) + rightAngle(c, S, sr(p[1], p[2]), 9) + (o.H ? T(c[0] + 6, c[1] - h * 0.3, o.H, 'start', W0) : '');
  if (o.hs !== undefined) g += L(S, M, 'stroke="#C92E25"') + rightAngle(M, S, p[1], 9) + T(S[0] + (M[0] - S[0]) * 0.78 + 6, S[1] + (M[1] - S[1]) * 0.78 + 8, o.hs, 'start', W0);
  if (o.bezHs) g += L(S, M, 'stroke="#C92E25"') + rightAngle(M, S, p[1], 9) + T(S[0] + (M[0] - S[0]) * 0.78 + 6, S[1] + (M[1] - S[1]) * 0.78 + 8, 'h', 'start', W0 + ' font-style="italic"');
  if (o.kr !== undefined) g += przy(p[0], S, c, o.kr);
  return { width: 264, src: svg(264, y + 28, g), alt: `Ostrosłup prawidłowy czworokątny.${o.bezA ? '' : ` Krawędź podstawy ma ${a}.`}${o.H ? ` Wysokość ostrosłupa ma ${o.H}.` : ''}${o.hs ? ` Wysokość ściany bocznej ma ${o.hs}.` : ''}${o.kr ? ` Krawędź boczna ma ${o.kr}.` : ''}${o.bezHs ? ' Literą h oznaczono wysokość ściany bocznej.' : ''}` };
}
/** Graniastosłup i ostrosłup o jednakowych podstawach, obok siebie, wysokości w tej samej skali. */
export function dwieBryly(Hg: number, Ho: number): Rys {
  const k = 130 / Math.max(Hg, Ho), y = 192, a = czworo(34, y, 72, 62), b = czworo(172, y, 88, 62), c = srodek(b), S: P = [c[0], c[1] - Ho * k];
  const g = bryla(a, [0, -Hg * k], null) + T(26, y - (Hg * k) / 2 + 5, Hg, 'end') + bryla(b, null, S) + L(S, c, KR) + rightAngle(c, S, sr(b[1], b[2]), 8) + T(c[0] + 6, c[1] - Ho * k * 0.34, Ho, 'start', W0);
  return { width: 304, src: svg(304, y + 12, g), alt: `Graniastosłup o wysokości ${Hg} i ostrosłup o wysokości ${Ho}. Obie bryły mają jednakowe kwadratowe podstawy.` };
}
/** Siatka graniastosłupa: przyprostokątne a (bok środkowego prostokąta) i b, wysokość H. */
export function siatkaGran(a: number, b: number, H: number, zC = false): Rys {
  const c = Math.hypot(a, b), k = Math.min(274 / (a + b + c), 240 / (H + 2 * b)), x = 6, y = 8 + b * k, xs = [x, x + b * k, x + (a + b) * k, x + (a + b + c) * k], y2 = y + H * k;
  const A: P = [xs[1], y], B: P = [xs[2], y], C: P = [xs[1], y - b * k], D: P = [xs[1], y2], E: P = [xs[2], y2], F: P = [xs[1], y2 + b * k];
  let g = [0, 1, 2].map((i) => poly([[xs[i], y], [xs[i + 1], y], [xs[i + 1], y2], [xs[i], y2]], '#fff')).join('');
  g += poly([A, B, C]) + poly([D, E, F]) + rightAngle(A, B, C) + rightAngle(D, E, F) + T(xs[1] - 7, y - (b * k) / 2 + 5, b, 'end') + T((xs[1] + xs[2]) / 2, y + 19, a) + (zC ? przy(C, B, A, r1(c), 14) : '') + T(xs[3] + 7, (y + y2) / 2 + 5, H, 'start');
  return { width: r1(xs[3] + 26), src: svg(xs[3] + 26, y2 + b * k + 8, g), alt: `Siatka graniastosłupa prostego: trzy prostokąty o wysokości ${H} obok siebie i dwa trójkąty prostokątne przy środkowym prostokącie. Przyprostokątne trójkątów mają ${b} i ${a}; bok długości ${a} jest wspólny ze środkowym prostokątem.${zC ? ` Przeciwprostokątna ma ${r1(c)}.` : ''}` };
}
/** Dwa prostokąty z siatki prostopadłościanu, ze wspólnym bokiem a. */
export function fragment(a: number, b: number, c: number): Rys {
  const k = Math.min(210 / a, 170 / (b + c)), x = 12, y = 10, w = a * k;
  return { width: r1(w + 48), src: svg(w + 48, (b + c) * k + 40, poly([[x, y], [x + w, y], [x + w, y + c * k], [x, y + c * k]], '#fff') + poly([[x, y + c * k], [x + w, y + c * k], [x + w, y + (b + c) * k], [x, y + (b + c) * k]]) + T(x + w + 9, y + (c * k) / 2 + 5, c, 'start') + T(x + w + 9, y + (c + b / 2) * k + 5, b, 'start') + T(x + w / 2, y + (b + c) * k + 20, a)),
    alt: `Fragment siatki: dwa prostokąty ze wspólnym bokiem długości ${a}. Drugi bok jednego ma ${b}, a drugiego ${c}.` };
}
export type Pole = [number, number];
/** Siatka sześcianu z pól [kolumna, wiersz]. `krawedzie`: podpisane boki [pole, strona, znak]. */
export function siatkaSz(pola: Pole[], znaki: string[], krawedzie: [number, 'g' | 'd' | 'l' | 'p', string][] = []): Rys {
  const kol = Math.max(...pola.map((p) => p[0])) + 1, wie = Math.max(...pola.map((p) => p[1])) + 1, m = krawedzie.length ? 26 : 8, u = Math.min(54, Math.floor((310 - 2 * m) / kol));
  let g = pola.map(([x, y], i) => poly([[m + x * u, m + y * u], [m + x * u + u, m + y * u], [m + x * u + u, m + y * u + u], [m + x * u, m + y * u + u]], krawedzie.length ? SOFT : '#fff') + (znaki[i] ? T(m + x * u + u / 2, m + y * u + u / 2 + 7, znaki[i], 'middle', 'font-size="20"') : '')).join('');
  for (const [i, s, z] of krawedzie) {
    const x = m + pola[i][0] * u, y = m + pola[i][1] * u, [a, b]: [P, P] = s === 'g' ? [[x, y], [x + u, y]] : s === 'd' ? [[x, y + u], [x + u, y + u]] : s === 'l' ? [[x, y], [x, y + u]] : [[x + u, y], [x + u, y + u]];
    const [dx, dy] = s === 'g' ? [0, -7] : s === 'd' ? [0, 18] : s === 'l' ? [-12, 5] : [12, 5];
    if (a[1] === b[1]) { a[0] += 6; b[0] -= 6; } else { a[1] += 6; b[1] -= 6; }
    g += L(a, b, `stroke-width="${z === 'k' ? 5 : 3.5}"`) + T(sr(a, b)[0] + dx, sr(a, b)[1] + dy, z, 'middle', z === 'k' ? 'font-style="italic" font-size="17"' : '');
  }
  const opis = Array.from({ length: wie }, (_, w) => `wiersz ${w + 1}: ${pola.map((p, i) => [p, i] as const).filter(([p]) => p[1] === w).sort((a, b) => a[0][0] - b[0][0]).map(([p, i]) => `kolumna ${p[0] + 1}${znaki[i] ? ` – ${znaki[i]}` : ''}`).join(', ')}`).join('; ');
  const S = { g: 'górny', d: 'dolny', l: 'lewy', p: 'prawy' };
  return { width: kol * u + 2 * m, src: svg(kol * u + 2 * m, wie * u + 2 * m, g), alt: `Siatka sześcianu z sześciu kwadratów. ${opis}.${krawedzie.length ? ` Zaznaczone boki: ${krawedzie.map(([i, s, z]) => `${z} – ${S[s]} bok kwadratu w wierszu ${pola[i][1] + 1}, kolumnie ${pola[i][0] + 1}`).join('; ')}.` : ''}` };
}
/** Figury na kratce, obok siebie, podpisane I–IV. Punkty w jednostkach kratki. */
export function figury(f: { p: P[]; opis: string }[]): Rys {
  const n = f.length, kol = n === 1 ? 1 : 2, u = n === 1 ? 26 : 17, bok = 6, w = bok * u, gap = n === 1 ? 0 : 26; let g = '';
  f.forEach(({ p }, i) => {
    const x0 = 8 + (i % kol) * (w + gap), y0 = 8 + Math.floor(i / kol) * (w + 30);
    for (let j = 0; j <= bok; j++) g += `<line x1="${x0 + j * u}" y1="${y0}" x2="${x0 + j * u}" y2="${y0 + w}" stroke="${LINIA}"/><line x1="${x0}" y1="${y0 + j * u}" x2="${x0 + w}" y2="${y0 + j * u}" stroke="${LINIA}"/>`;
    g += poly(p.map(([x, y]): P => [x0 + x * u, y0 + y * u]), GREEN) + (n > 1 ? T(x0 + w / 2, y0 + w + 19, ['I', 'II', 'III', 'IV'][i]) : '');
  });
  const W = kol * w + (kol - 1) * gap + 16, H = n === 1 ? w + 16 : Math.ceil(n / kol) * (w + 30) + 4;
  return { width: W, src: svg(W, H, g), alt: f.map((q, i) => `${n > 1 ? `${['I', 'II', 'III', 'IV'][i]}: ` : ''}${q.opis}`).join('; ') + '.' };
}
/** Trójkąt o kątach przy A i B; |AB| = szer. Zwraca wierzchołki po obrocie. */
export function trojkat(ka: number, kb: number, bok: number, obr: number, lustro = false): P[] {
  const a = (ka * Math.PI) / 180, b = (kb * Math.PI) / 180, l = (bok * Math.sin(b)) / Math.sin(a + b), p: P[] = [[0, 0], [bok, 0], [l * Math.cos(a), -l * Math.sin(a)]];
  const o = (obr * Math.PI) / 180;
  return p.map(([x, y]): P => { const X = lustro ? -x : x; return [X * Math.cos(o) - y * Math.sin(o), X * Math.sin(o) + y * Math.cos(o)]; });
}
export interface Tr { p: P[]; katy: [string, string, string]; wierz?: [string, string, string]; boki?: [string?, string?, string?]; podpis?: string }
/** Trójkąty w siatce kol × wiersze. Boki: [AB, BC, CA]. */
export function trojkaty(t: Tr[], kol: number, wys: number, alt: string): Rys {
  const W = 310, w = W / kol; let g = '';
  t.forEach((q, i) => {
    const xs = q.p.map((a) => a[0]), ys = q.p.map((a) => a[1]), dx = w * (i % kol) + w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2, gora = wys * Math.floor(i / kol), dy = gora + (wys - (q.podpis ? 42 : 0)) / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
    const p = q.p.map(([x, y]): P => [x + dx, y + dy]), c = srodek(p);
    g += poly(p.map((a) => a.map(r1) as P));
    p.forEach((v, j) => {
      const a = p[(j + 1) % 3], b = p[(j + 2) % 3];
      if (q.katy[j]) g += angleArc(v, a, b, 13);
      const n = (z: P) => { const l = Math.hypot(z[0] - v[0], z[1] - v[1]); return [(z[0] - v[0]) / l, (z[1] - v[1]) / l]; }; const [A, B] = [n(a), n(b)]; let mx = A[0] + B[0], my = A[1] + B[1]; const l = Math.hypot(mx, my), kat = Math.acos(A[0] * B[0] + A[1] * B[1]);
      const od = Math.max(25, 12.5 / Math.sin(kat / 2) + 4); if (q.katy[j]) g += T(v[0] + (mx / l) * od, v[1] + (my / l) * od + 5, q.katy[j], 'middle', 'font-size="15"');
      if (q.wierz) { const z = Math.hypot(v[0] - c[0], v[1] - c[1]); g += I(v[0] + ((v[0] - c[0]) / z) * 13, v[1] + ((v[1] - c[1]) / z) * 13 + 5, q.wierz[j]); }
      if (q.boki?.[j]) g += przy(p[j], p[(j + 1) % 3], c, q.boki[j]!, 12);
    });
    if (q.podpis) g += T(w * (i % kol) + w / 2, gora + wys - 6, q.podpis);
  });
  return { width: W, src: svg(W, wys * Math.ceil(t.length / kol), g), alt };
}
