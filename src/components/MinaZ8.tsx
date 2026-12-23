/** Miny robota Z8 (B-30, B-35). Nie ma smutnej miny za błędy. */
export type Mina = 'spokojny' | 'radosc' | 'komplet' | 'odpoczynek';

/** Ekran twarzy na grafice formy: lewo, góra, szerokość, wysokość w % obrazka. Grafiki form są bez twarzy, minę rysuje kod. */
const EKRAN: Record<string, [number, number, number, number]> = {
  'orbit-1': [30.5, 21.9, 40.6, 28.9],
  'orbit-2': [29.7, 15.2, 40.2, 29.3],
  'orbit-3': [30.5, 13.7, 38.7, 29.7],
  'orbit-4': [32.8, 10.2, 34.4, 26.6],
  'orbit-5': [34.0, 9.4, 32.0, 25.0],
  'lumi-1': [35.5, 23.4, 30.1, 23.4],
  'lumi-2': [36.3, 20.7, 28.5, 21.5],
  'lumi-3': [37.1, 19.1, 25.8, 19.9],
  'lumi-4': [38.7, 18.4, 23.0, 18.0],
  'lumi-5': [39.8, 16.4, 20.7, 16.0],
  'neo-1': [32.4, 10.2, 37.9, 30.1],
  'neo-2': [34.4, 9.0, 33.2, 25.8],
  'neo-3': [35.2, 7.8, 30.1, 23.8],
  'neo-4': [37.1, 7.0, 27.0, 21.5],
  'neo-5': [37.1, 7.0, 26.6, 21.1],
};

const GWIAZDKI = 'M29 20l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1zM71 20l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z';

const RYSUNEK = {
  spokojny: <><ellipse className="pelne" cx="29" cy="43" rx="9" ry="14" /><ellipse className="pelne" cx="71" cy="43" rx="9" ry="14" /><path d="M40 64q10 9 20 0" /></>,
  radosc: <path d="M17 46q12-19 24 0M59 46q12-19 24 0M36 58h28q-2 17-14 17t-14-17z" />,
  komplet: <><path className="pelne" d={GWIAZDKI} /><path d="M35 59h30q-2 17-15 17t-15-17z" /></>,
  odpoczynek: <path d="M17 40q12 15 24 0M59 40q12 15 24 0M42 62q8 7 16 0" />,
};

export function MinaZ8({ forma, mina }: { forma: string; mina: Mina }) {
  const [left, top, width, height] = EKRAN[forma];
  return (
    <svg className="z8-mina" viewBox="0 0 100 86" preserveAspectRatio="none" aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}>
      {RYSUNEK[mina]}
    </svg>
  );
}
