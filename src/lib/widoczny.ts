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

export const ograniczRuch = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
