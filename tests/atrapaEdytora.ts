// Edytor (MathLive) wymaga prawdziwej przeglądarki. W testach ekranów zastępuje go lista gotowych wierszy.
import { createElement } from 'react';
import type { WierszObliczen } from '../src/lib/brudnopis';

export const doWpisania: { wiersze: WierszObliczen[] } = { wiersze: [] };
export default function AtrapaEdytora({ poczatek, onZmiana, onZamknij }: { poczatek: WierszObliczen[]; onZmiana: (w: WierszObliczen[]) => void; onZamknij: () => void }) {
  return createElement('div', { role: 'dialog', 'data-poczatek': JSON.stringify(poczatek) },
    createElement('button', { onClick: () => onZmiana(doWpisania.wiersze) }, 'atrapa: wpisz'),
    createElement('button', { onClick: onZamknij }, 'atrapa: zapisz i wróć'));
}
