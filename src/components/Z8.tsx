import { useCallback, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import komplet from '../assets/z8/komplet.webp';
import odpoczynek from '../assets/z8/odpoczynek.webp';
import radosc from '../assets/z8/radosc.webp';
import spokojny from '../assets/z8/spokojny.webp';
import { MinaZ8, type Mina } from './MinaZ8';
import { useAdres } from './Tryb';
import { IleKrysztalow } from './Krysztal';
import { nazwaZ8, opisXp, type Kolor, type Sciezka, type Z8Teraz } from '../lib/z8';

const MINY: Record<Mina, string> = { spokojny, radosc, komplet, odpoczynek };
const FORMY = import.meta.glob<string>('../assets/z8/*-[1-5].webp', { eager: true, import: 'default' });
/** Te same grafiki w kolorach energii (B-34), z `scripts/koloruj-z8.py`. Tu są tylko adresy: telefon pobiera to, co widać. */
const KOLOROWE = import.meta.glob<string>('../assets/z8/{blekit,zielen,roz}/*.webp', { eager: true, import: 'default' });

/** Wszystkie grafiki także w 512 px (B-38), z `scripts/ostre-z8.py`. Małe mają 256 px (formy) i 192 px (robot startowy). */
const DUZE = import.meta.glob<string>('../assets/z8/duze/**/*.webp', { eager: true, import: 'default' });
/** Adresy obrazka: przeglądarka sama bierze mały albo duży, zależnie od rozmiaru i gęstości ekranu. */
export function grafika(nazwa: string, size: number, kolor?: Kolor) {
  const plik = kolor ? `${kolor}/${nazwa}.webp` : `${nazwa}.webp`;
  const mala = kolor ? KOLOROWE[`../assets/z8/${plik}`] : MINY[nazwa as Mina] ?? FORMY[`../assets/z8/${plik}`];
  return { src: mala, srcSet: `${mala} ${nazwa in MINY ? 192 : 256}w, ${DUZE[`../assets/z8/duze/${plik}`]} 512w`, sizes: `${size}px` };
}

/** Forma 1–5 na ścieżce (B-31). Też tylko ozdoba. Grafika nie ma twarzy, minę dokłada `MinaZ8` (B-35). */
export function Forma({ sciezka, poziom, size, mina = 'spokojny', kolor, loading }: { sciezka: Sciezka; poziom: number; size: number; mina?: Mina; kolor?: Kolor; loading?: 'lazy' }) {
  const forma = `${sciezka}-${poziom}`;
  // Obrazek pobierany leniwie dochodzi później niż mina z kodu, a sama twarz bez robota wygląda jak błąd.
  const [jest, setJest] = useState(loading !== 'lazy');
  const obrazek = useCallback((el: HTMLImageElement | null) => { if (el?.complete && el.naturalWidth) setJest(true); }, []);
  return (
    <span className="z8 z8-forma" style={{ width: size }} data-forma={forma} data-mina={mina} data-kolor={kolor}>
      <img {...grafika(forma, size, kolor)} alt="" ref={obrazek} onLoad={() => setJest(true)} loading={loading} width={size} height={size} />
      {jest && <MinaZ8 forma={forma} mina={mina} />}
    </span>
  );
}

/**
 * Robot Z8 (B-30). Tylko ozdoba: nic nie mówi, więc czytnik ekranu go pomija. Nie ma smutnej miny za błędy.
 * Po ewolucji ma te same miny co Origin, na formie ze ścieżki.
 */
export function Z8({ mina, stan, size = 72, ruch, loading }: { mina: Mina; stan?: Z8Teraz; size?: number; ruch?: Ruch; loading?: 'lazy' }) {
  const robot = stan?.sciezka && stan.poziom
    ? <Forma sciezka={stan.sciezka} poziom={stan.poziom} size={size} mina={mina} kolor={stan.kolor} />
    : <img className="z8" loading={loading} {...grafika(mina, size, stan?.kolor)} alt="" width={size} height={size} data-mina={mina} data-kolor={stan?.kolor} />;
  return ruch ? <span className={`z8-ruch ${ruch}`}>{robot}</span> : robot;
}

/** Ruch tylko po skończonej pracy, w „Mój Z8” i raz dziennie na Starcie (B-32). Przy „ogranicz ruch” robot stoi. */
type Ruch = 'podskok' | 'podskok-wysoki' | 'unosi' | 'czesc';

/** Zmiana formy: stara postać znika w błysku, zostaje nowa. Odtwarza się raz, przy pokazaniu. */
export function Ewolucja({ z, na, size, mina = 'radosc' }: { z: Z8Teraz; na: Z8Teraz; size: number; mina?: Mina }) {
  return (
    <span className="ewolucja" style={{ width: size, height: size }}>
      <span className="ewolucja-stara"><Z8 mina="spokojny" stan={z} size={size} /></span>
      <span className="ewolucja-nowa"><Z8 mina={mina} stan={na} size={size} /></span>
      <span className="ewolucja-blysk" />
    </span>
  );
}

/** `od`: ułamek, od którego pasek się dopełnia (po zdobyciu XP). Bez niego stoi. */
export function PasekXp({ stan, od }: { stan: Z8Teraz; od?: number }) {
  const w = Math.round(stan.postep * 100);
  const styl = { width: `${w}%`, ...(od === undefined ? {} : { '--od': w ? Math.min(1, od / stan.postep) : 1 }) } as CSSProperties;
  return <span className="xp-pasek" aria-hidden="true"><span className={od === undefined ? undefined : 'rosnie'} style={styl} /></span>;
}

/** Jasny pasek na Starcie: nie może konkurować z „Zaczynam”. Cały prowadzi do „Mój Z8”. */
export function PasekZ8({ stan, mina, ruch }: { stan: Z8Teraz; mina: Mina; ruch?: Ruch }) {
  const adres = useAdres();
  return (
    <Link className="z8-pasek" to={adres('/z8')}>
      <Z8 mina={mina} stan={stan} size={56} ruch={ruch} />
      <span className="z8-pasek-tresc">
        <span className="z8-pasek-opis">
          <strong>{stan.doWyboru ? 'Wybierz ścieżkę Z8' : nazwaZ8(stan)}</strong>
          <span className="muted">{opisXp(stan)}</span>
        </span>
        <PasekXp stan={stan} />
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/** Po zestawie, ćwiczeniu albo arkuszu: ile XP i kryształów i czy Z8 ma nową formę. `swiezo`: zdobyte przed chwilą, więc pasek się dopełnia. */
export function NoweXp({ xp, krysztaly = 0, przed, stan, swiezo = false }: { xp: number; krysztaly?: number; przed: number; stan: Z8Teraz; swiezo?: boolean }) {
  const adres = useAdres();
  const ewolucja = stan.poziom > przed;
  if (!xp && !krysztaly && !ewolucja) return null;
  // Po przekroczeniu progu pasek liczy się do następnego, więc rośnie od zera.
  const od = ewolucja || stan.nastepny === undefined ? 0 : Math.min(1, (stan.xp - xp) / stan.nastepny);
  const nagrody = (xp > 0 || krysztaly > 0) && <>{xp > 0 && `+${xp} XP`}{xp > 0 && krysztaly > 0 && ' · '}{krysztaly > 0 && <IleKrysztalow n={krysztaly} znak="+" />}</>;
  return (
    <div className="nowe-xp">
    <p className="nowa-odznaka">
      {nagrody && <strong>{nagrody}</strong>}
      {ewolucja && !stan.doWyboru && <>{nagrody && '. '}Z8 ma nową formę!</>}
      {ewolucja && stan.doWyboru && <>{nagrody && '. '}Z8 może się zmienić. <Link to={adres('/z8')}>Wybierz ścieżkę</Link></>}
    </p>
    <PasekXp stan={stan} od={swiezo ? od : undefined} />
    <p className="nowe-xp-ile">{opisXp(stan)}</p>
    </div>
  );
}
