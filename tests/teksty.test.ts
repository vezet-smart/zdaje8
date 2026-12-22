// Teksty nie zależą od płci dziecka (design-system, B-24): bez form „rozwiązałeś”, „wpisałem”.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const pliki = ['src', 'api'].flatMap((d) => (readdirSync(d, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f)).map((f) => join(d, f)));
const FORMA = /(?<!\p{L})\p{L}{2,}(?:[aiyąęeu]ł(?:eś|aś)|(?:[ayąi]ł(?:em|am)))(?!\p{L})/gu;
const WYJATKI = new Set(['przedziałem', 'działem', 'udziałem', 'podziałem', 'materiałem', 'kapitałem', 'trójkątem']);

it('w aplikacji nie ma form zależnych od płci', () => {
  expect(pliki.length).toBeGreaterThan(50);
  const zle = pliki.flatMap((p) => (readFileSync(p, 'utf8').match(FORMA) ?? []).filter((s) => !WYJATKI.has(s.toLowerCase())).map((s) => `${p}: ${s}`));
  expect(zle).toEqual([]);
});
