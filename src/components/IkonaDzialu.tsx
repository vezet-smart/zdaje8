import type { ReactNode } from 'react';
import type { Dzial } from '../data/types';

// Ikony 7 działów (B-08): grafitowy kafelek, biały symbol, jeden musztardowy akcent.
// Bez zieleni i czerwieni, bo te kolory na mapie oznaczają wynik. Kolory z index.css (.ikona-dzialu).
const SYMBOLE: Record<Dzial, ReactNode> = {
  liczby: (
    <g transform="translate(32 32) scale(1.14) translate(-32 -32)">
      <path className="kreska" d="M20 15v10M15 20h10M39 20h10M16.5 39.5l7 7M23.5 39.5l-7 7" />
      <path className="kreska akcent" d="M39 43h10" />
      <circle className="pole akcent" cx="44" cy="36.5" r="2.4" />
      <circle className="pole akcent" cx="44" cy="49.5" r="2.4" />
    </g>
  ),
  'potegi-pierwiastki': (
    <>
      <path className="kreska" d="M12 35l5-2.5 7 15.5 8-32h20" />
      <path className="kreska akcent" d="M36 30l12 16M48 30l-12 16" />
    </>
  ),
  'wyrazenia-rownania': (
    <g transform="translate(32 32) scale(.86) translate(-32 -32)">
      <path className="kreska" d="M32 14v36M23 50h18M15 21h34" />
      <path className="kreska" strokeWidth="3" d="M15 21l-5 14h10zM49 21l-5 14h10z" />
      <path className="pole akcent" d="M7 34h16v1a8 8 0 0 1-16 0zM41 34h16v1a8 8 0 0 1-16 0z" />
    </g>
  ),
  'procenty-proporcje': (
    <>
      <path className="kreska" strokeWidth="4.5" d="M45 16L19 48" />
      <circle className="kreska" strokeWidth="4.5" cx="21" cy="22" r="6.5" />
      <circle className="kreska akcent" strokeWidth="4.5" cx="43" cy="42" r="6.5" />
    </>
  ),
  'figury-plaskie': (
    <>
      <circle className="pole akcent" cx="41" cy="24" r="10.5" />
      <path className="odstep" d="M15 15v34h34z" />
      <path className="kreska" d="M15 15v34h34zM15 41h8v8" />
    </>
  ),
  bryly: (
    <>
      <path className="pole akcent" d="M32 13l17 9.5-17 9.5-17-9.5z" />
      <path className="kreska" d="M32 13l17 9.5v19L32 51l-17-9.5v-19zM15 22.5l17 9.5 17-9.5M32 32v19" />
    </>
  ),
  'dane-prawdopodobienstwo': (
    <>
      <rect className="pole" x="14" y="34" width="9" height="16" rx="2.5" />
      <rect className="pole akcent" x="27.5" y="14" width="9" height="36" rx="2.5" />
      <rect className="pole" x="41" y="25" width="9" height="25" rx="2.5" />
    </>
  ),
};

/** Ikona działu. Ozdobna: nazwa działu zawsze stoi obok jako tekst. */
export function IkonaDzialu({ dzial }: { dzial: Dzial }) {
  return (
    <svg className="ikona-dzialu" viewBox="0 0 64 64" width="40" height="40" strokeWidth="4" aria-hidden="true" focusable="false">
      <rect className="tlo" width="64" height="64" rx="15" />
      {SYMBOLE[dzial]}
    </svg>
  );
}
