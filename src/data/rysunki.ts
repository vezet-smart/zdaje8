// Wspólne funkcje do rysunków SVG w arkuszach (rysowane od nowa, w palecie serwisu).

export const INK = '#1D1B19';
export const SOFT = '#E9E4DC';
export const RED = '#E0362C';
export const GREEN = '#cfe3c0';
const GRID = '#d9d4cc';

/** Tekst SVG. `extra` to dodatkowe atrybuty, np. 'font-style="italic"'. */
export function txt(x: number, y: number, t: string, extra = ''): string {
  const fs = /font-size/.test(extra) ? '' : 'font-size="15" ';
  const fill = /fill=/.test(extra) ? '' : `fill="${INK}" `;
  return `<text x="${x}" y="${y}" ${fs}${fill}${extra}>${t}</text>`;
}

/** Kratka: `cols` × `rows` pól o boku `u`, zaczynając od (x0, y0). */
export function grid(x0: number, y0: number, cols: number, rows: number, u: number): string {
  let g = '';
  for (let i = 0; i <= cols; i++) g += `<line x1="${x0 + i * u}" y1="${y0}" x2="${x0 + i * u}" y2="${y0 + rows * u}" stroke="${GRID}"/>`;
  for (let j = 0; j <= rows; j++) g += `<line x1="${x0}" y1="${y0 + j * u}" x2="${x0 + cols * u}" y2="${y0 + j * u}" stroke="${GRID}"/>`;
  return g;
}

/** Odcinek. */
export function seg(a: [number, number], b: [number, number], extra = ''): string {
  const sw = /stroke-width/.test(extra) ? '' : 'stroke-width="1.6" ';
  const st = /stroke=/.test(extra) ? '' : `stroke="${INK}" `;
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}${sw}${extra}/>`;
}

/** Wielokąt. */
export function poly(pts: [number, number][], fill = SOFT, extra = ''): string {
  const st = /stroke=/.test(extra) ? '' : `stroke="${INK}" `;
  const sw = /stroke-width/.test(extra) ? '' : 'stroke-width="1.8" ';
  return `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" ${st}${sw}stroke-linejoin="round" ${extra}/>`;
}

/** Znak kąta prostego w wierzchołku v, między kierunkami do punktów a i b. */
export function rightAngle(v: [number, number], a: [number, number], b: [number, number], s = 10): string {
  const n = (p: [number, number]) => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  const [ax, ay] = n(a), [bx, by] = n(b);
  const p1 = [v[0] + ax * s, v[1] + ay * s], p2 = [v[0] + (ax + bx) * s, v[1] + (ay + by) * s], p3 = [v[0] + bx * s, v[1] + by * s];
  return `<polyline points="${p1.join(',')} ${p2.join(',')} ${p3.join(',')}" fill="none" stroke="${INK}" stroke-width="1.1"/>`;
}

/** Łuk kąta w wierzchołku v od kierunku a do kierunku b (krótszą drogą) i opcjonalny podpis. */
export function angleArc(v: [number, number], a: [number, number], b: [number, number], r = 22, label = '', lr = 0): string {
  const ang = (p: [number, number]) => Math.atan2(p[1] - v[1], p[0] - v[0]);
  let t1 = ang(a), t2 = ang(b);
  let d = t2 - t1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  t2 = t1 + d;
  const P = (t: number, rr: number) => [v[0] + rr * Math.cos(t), v[1] + rr * Math.sin(t)].map((x) => x.toFixed(1));
  let s = `<path d="M ${P(t1, r).join(' ')} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${P(t2, r).join(' ')}" fill="none" stroke="${INK}" stroke-width="1.1"/>`;
  if (label) { const [lx, ly] = P(t1 + d / 2, lr || r + 14); s += `<text x="${lx}" y="${Number(ly) + 5}" text-anchor="middle" font-size="13" fill="${INK}">${label}</text>`; }
  return s;
}

/**
 * Oś liczbowa. Kreski co 1 od `from` do `to` (gdy `allTicks`), punkty z literami nad osią,
 * podpisane kreski (ticks) z liczbami pod osią. `grid` dodaje kratkę pod spodem.
 */
export function numberLine(o: {
  from: number; to: number; unit: number;
  points?: [number, string][]; ticks?: [number, string][]; allTicks?: boolean; grid?: boolean; below?: boolean;
}): string {
  const pad = 20, y = 46, w = (o.to - o.from) * o.unit + 2 * pad + 14;
  const X = (v: number) => pad + (v - o.from) * o.unit;
  let g = o.grid ? grid(X(o.from) - o.unit, y - 2 * o.unit, o.to - o.from + 2, 4, o.unit) : '';
  g += `<line x1="${pad - 12}" y1="${y}" x2="${w - 6}" y2="${y}" stroke="${INK}" stroke-width="1.5"/><polygon points="${w - 2},${y} ${w - 12},${y - 5} ${w - 12},${y + 5}" fill="${INK}"/>`;
  if (o.allTicks) for (let v = o.from; v <= o.to; v++) g += `<line x1="${X(v)}" y1="${y - 6}" x2="${X(v)}" y2="${y + 6}" stroke="${INK}" stroke-width="1.3"/>`;
  for (const [v, t] of o.ticks ?? []) g += `<line x1="${X(v)}" y1="${y - 7}" x2="${X(v)}" y2="${y + 7}" stroke="${INK}" stroke-width="1.6"/><text x="${X(v)}" y="${y + 24}" text-anchor="middle" font-size="14" fill="${INK}">${t}</text>`;
  for (const [v, t] of o.points ?? []) g += `<circle cx="${X(v)}" cy="${y}" r="3.5" fill="${INK}"/><text x="${X(v)}" y="${o.below ? y + 24 : y - 12}" text-anchor="middle" font-size="15" font-style="italic" fill="${INK}">${t}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${y + 40}" font-family="DM Sans, sans-serif">${g}</svg>`;
}

/** Pionowy diagram słupkowy z poziomymi liniami siatki. */
export function barChartV(o: { labels: string[]; values: number[]; max: number; step?: number; yLabel?: string; xLabel?: string; color?: string }): string {
  const left = 70, top = 34, h = 150, bw = 26, gap = 56;
  const w = o.labels.length * gap + 20, step = o.step ?? 1;
  const Y = (v: number) => top + h - (v / o.max) * h;
  let g = '';
  for (let v = 0; v <= o.max; v += step) g += `<line x1="${left}" y1="${Y(v)}" x2="${left + w}" y2="${Y(v)}" stroke="${v === 0 ? INK : GRID}"/><text x="${left - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${INK}">${v}</text>`;
  o.labels.forEach((l, i) => {
    const cx = left + 20 + i * gap + bw / 2;
    g += `<rect x="${cx - bw / 2}" y="${Y(o.values[i])}" width="${bw}" height="${(o.values[i] / o.max) * h}" fill="${o.color ?? '#4f7d3a'}" stroke="${INK}"/>`;
    g += `<text x="${cx}" y="${top + h + 18}" text-anchor="middle" font-size="12" fill="${INK}">${l}</text>`;
  });
  if (o.yLabel) g += `<text x="6" y="14" font-size="11" fill="${INK}">${o.yLabel}</text>`;
  if (o.xLabel) g += `<text x="${left + w / 2}" y="${top + h + 38}" text-anchor="middle" font-size="12" fill="${INK}">${o.xLabel}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${left + w + 10} ${top + h + 48}" font-family="DM Sans, sans-serif">${g}</svg>`;
}

/** Układ współrzędnych z kratką; X(k), Y(k) przeliczają jednostki na piksele. */
export function axes(o: { xmin: number; xmax: number; ymin: number; ymax: number; u?: number }) {
  const u = o.u ?? 22, pad = 14;
  const X = (k: number) => pad + (k - o.xmin) * u;
  const Y = (k: number) => pad + (o.ymax - k) * u;
  let g = grid(X(o.xmin), Y(o.ymax), o.xmax - o.xmin, o.ymax - o.ymin, u);
  g += `<line x1="${X(o.xmin)}" y1="${Y(0)}" x2="${X(o.xmax) + 8}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<line x1="${X(0)}" y1="${Y(o.ymin)}" x2="${X(0)}" y2="${Y(o.ymax) - 8}" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<text x="${X(o.xmax) + 2}" y="${Y(0) + 17}" font-style="italic" font-size="14" fill="${INK}">x</text><text x="${X(0) - 14}" y="${Y(o.ymax) + 2}" font-style="italic" font-size="14" fill="${INK}">y</text>`;
  g += `<text x="${X(0) - 11}" y="${Y(0) + 15}" font-size="12" fill="${INK}">0</text><text x="${X(1) - 3}" y="${Y(0) + 15}" font-size="12" fill="${INK}">1</text><text x="${X(0) - 11}" y="${Y(1) + 4}" font-size="12" fill="${INK}">1</text>`;
  const W = X(o.xmax) + pad + 10, H = Y(o.ymin) + pad;
  const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="DM Sans, sans-serif">${g}${inner}</svg>`;
  return { X, Y, u, wrap };
}

/** Punkt z podpisem kursywą (dx, dy – przesunięcie podpisu). */
export function dot(x: number, y: number, name = '', dx = 6, dy = -6, color = INK): string {
  return `<circle cx="${x}" cy="${y}" r="3.3" fill="${color}"/>${name ? `<text x="${x + dx}" y="${y + dy}" font-size="15" font-style="italic" fill="${INK}">${name}</text>` : ''}`;
}
