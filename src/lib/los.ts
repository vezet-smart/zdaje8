/** Prosty, powtarzalny los: to samo ziarno daje zawsze te same liczby. */
export type Los = () => number;

export function seeded(seed: string): Los {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Liczba całkowita od a do b włącznie. */
export const calk = (los: Los, a: number, b: number) => a + Math.floor(los() * (b - a + 1));
export const zListy = <T>(los: Los, xs: readonly T[]): T => xs[Math.floor(los() * xs.length)];

export function potasuj<T>(los: Los, xs: T[]): T[] {
  const o = [...xs];
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(los() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
}
