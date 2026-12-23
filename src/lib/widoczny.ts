import { useEffect, useRef, useState } from 'react';

/** Prawda od chwili, gdy element pierwszy raz wejdzie na ekran. Bez IntersectionObserver zostaje fałsz, czyli bez animacji. */
export function useWidoczny<T extends Element>(prog = 0.5) {
  const ref = useRef<T>(null);
  const [widoczny, setWidoczny] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || widoczny || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver((w) => { if (w.some((x) => x.isIntersecting)) setWidoczny(true); }, { threshold: prog });
    o.observe(el);
    return () => o.disconnect();
  }, [widoczny, prog]);
  return [ref, widoczny] as const;
}

/** Czy element jest teraz na ekranie. Bez IntersectionObserver: tak. */
export function useNaEkranie<T extends Element>() {
  const ref = useRef<T>(null);
  const [jest, setJest] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver((w) => setJest(w[w.length - 1].isIntersecting), { threshold: 0.1 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, jest] as const;
}
