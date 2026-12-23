import { useCallback, useEffect, useState } from 'react';
import { ograniczRuch, useWidoczny } from '../lib/widoczny';
import { SCIEZKI } from '../lib/z8';
import { Forma, grafika, Z8 } from './Z8';

const FORM = 5;
/** Cała ewolucja trwa poniżej 5 s, więc nie wymaga przycisku pauzy. */
export const KROK_MS = 1200;

/** Grafiki kolejnych form pobieramy dopiero, gdy ktoś tu dotrze. Wolna sieć nie blokuje startu dłużej niż 2,5 s. */
function pobierzFormy() {
  const obrazki = SCIEZKI.flatMap((s) => [2, 3, 4, 5].map((n) => {
    const { src, srcSet, sizes } = grafika(`${s.id}-${n}`, 150);
    const img = new Image();
    Object.assign(img, { sizes, srcset: srcSet, src });
    return img.decode?.().catch(() => undefined);
  }));
  return Promise.race([Promise.all(obrazki), new Promise((r) => setTimeout(r, 2500))]);
}

/** Z8 na stronie startowej (B-40): robot startowy i trzy ścieżki, które raz przechodzą od formy 1 do 5. */
export function DrzewoZ8() {
  const [ref, widoczny] = useWidoczny<HTMLUListElement>();
  const [poziom, setPoziom] = useState(1);
  const [gra, setGra] = useState(false);

  const pokaz = useCallback(() => {
    setPoziom(1);
    void pobierzFormy().then(() => setGra(true));
  }, []);

  useEffect(() => { if (widoczny && !ograniczRuch()) pokaz(); }, [widoczny, pokaz]);
  useEffect(() => {
    if (!gra) return;
    if (poziom === FORM) return setGra(false);
    const t = setTimeout(() => setPoziom(poziom + 1), poziom === 1 ? 300 : KROK_MS);
    return () => clearTimeout(t);
  }, [gra, poziom]);

  return (
    <div className="drzewo">
      <div className="drzewo-start">
        <Z8 mina="radosc" size={132} ruch={widoczny ? 'podskok' : undefined} />
        <strong>Z8 na start</strong>
      </div>
      <ul ref={ref}>
        {SCIEZKI.map((x) => (
          <li key={x.id}>
            <span className="ewolucja">
              {poziom > 1 && <span key={`s${poziom}`} className="ewolucja-stara"><Forma sciezka={x.id} poziom={poziom - 1} size={150} /></span>}
              <span key={`n${poziom}`} className={poziom > 1 ? 'ewolucja-nowa' : undefined}>
                <Forma sciezka={x.id} poziom={poziom} size={150} mina={poziom === FORM ? 'komplet' : 'spokojny'} loading="lazy" />
              </span>
              {poziom > 1 && <span key={`b${poziom}`} className="ewolucja-blysk" />}
            </span>
            <h3>{x.nazwa}</h3>
            <span>{x.opis}</span>
          </li>
        ))}
      </ul>
      <div className="drzewo-formy">
        <span>Forma {poziom} z {FORM}</span>
        <button type="button" className="linklike" disabled={gra} onClick={pokaz}>{poziom === FORM ? 'Zobacz jeszcze raz' : 'Zobacz ewolucję'}</button>
      </div>
    </div>
  );
}
