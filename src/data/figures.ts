// Rysunki do zadań, narysowane na nowo jako SVG (ostre na każdym ekranie, lekkie, w palecie serwisu).
// Kolory: kreska grafitowa, wypełnienie jasne. Wszystkie wymiary jak w arkuszu CKE.

const INK = '#1D1B19';
const FILL = '#E9E4DC';
const BAR = '#2F6B47';

/** Poziomy diagram słupkowy (np. maj 2025, zad. 1). */
export function barChartH(rows: { label: string; value: number }[], max: number, step: number, axisLabel: string): string {
  const left = 90, top = 12, rowH = 40, w = 360;
  const h = rows.length * rowH;
  const sx = (v: number) => left + (v / max) * w;
  let s = `<svg viewBox="0 0 ${left + w + 20} ${top + h + 58}" xmlns="http://www.w3.org/2000/svg" font-family="DM Sans, sans-serif" font-size="14">`;
  for (let v = 0; v <= max; v += step / 2) {
    const major = v % step === 0;
    s += `<line x1="${sx(v)}" y1="${top}" x2="${sx(v)}" y2="${top + h}" stroke="${major ? '#B5AEA4' : '#DCD6CD'}" stroke-width="1"/>`;
    if (major) s += `<text x="${sx(v)}" y="${top + h + 20}" text-anchor="middle" fill="${INK}">${v}</text>`;
  }
  rows.forEach((r, i) => {
    const y = top + i * rowH + 12;
    s += `<text x="${left - 10}" y="${y + 12}" text-anchor="end" fill="${INK}">${r.label}</text>`;
    s += `<rect x="${left}" y="${y}" width="${sx(r.value) - left}" height="16" fill="${BAR}" stroke="${INK}" stroke-width="1"/>`;
  });
  s += `<rect x="${left}" y="${top}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  s += `<text x="${left + w / 2}" y="${top + h + 44}" text-anchor="middle" fill="${INK}">${axisLabel}</text></svg>`;
  return s;
}

/** Wielokąt z opisanymi bokami. points w układzie SVG, labels: [indeks boku, tekst, dx, dy]. */
export function polygon(
  points: [number, number][],
  labels: [number, string, number, number][],
  viewBox: string,
  fill = FILL,
): string {
  const pts = points.map((p) => p.join(',')).join(' ');
  let s = `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" font-family="Times New Roman, serif" font-style="italic" font-size="18">`;
  s += `<polygon points="${pts}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  for (const [i, t, dx, dy] of labels) {
    const a = points[i], b = points[(i + 1) % points.length];
    const mx = (a[0] + b[0]) / 2 + dx, my = (a[1] + b[1]) / 2 + dy;
    s += `<text x="${mx}" y="${my}" text-anchor="middle" fill="${INK}">${t}</text>`;
  }
  return s + '</svg>';
}
