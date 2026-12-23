import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import komplet from '../assets/z8/komplet.webp';
import odpoczynek from '../assets/z8/odpoczynek.webp';
import radosc from '../assets/z8/radosc.webp';
import spokojny from '../assets/z8/spokojny.webp';
import { nazwaZ8, opisXp, type Sciezka, type Z8Teraz } from '../lib/xp';

const MINY = { spokojny, radosc, komplet, odpoczynek };
const FORMY = import.meta.glob<string>('../assets/z8/*-[1-5].webp', { eager: true, import: 'default' });

/** Forma 1–5 na ścieżce (B-31). Też tylko ozdoba. */
export function Forma({ sciezka, poziom, size, loading }: { sciezka: Sciezka; poziom: number; size: number; loading?: 'lazy' }) {
  return <img className="z8" src={FORMY[`../assets/z8/${sciezka}-${poziom}.webp`]} alt="" loading={loading} width={size} height={size} data-forma={`${sciezka}-${poziom}`} />;
}

/**
 * Robot Z8 (B-30). Tylko ozdoba: nic nie mówi, więc czytnik ekranu go pomija. Nie ma smutnej miny za błędy.
 * Miny ma tylko Origin. Po ewolucji zawsze widać formę ze ścieżki.
 */
export function Z8({ mina, stan, size = 72, ruch }: { mina: keyof typeof MINY; stan?: Z8Teraz; size?: number; ruch?: Ruch }) {
  const robot = stan?.sciezka && stan.poziom
    ? <Forma sciezka={stan.sciezka} poziom={stan.poziom} size={size} />
    : <img className="z8" src={MINY[mina]} alt="" width={size} height={size} data-mina={mina} />;
  return ruch ? <span className={`z8-ruch ${ruch}`}>{robot}</span> : robot;
}

/** Ruch tylko po skończonej pracy, w „Mój Z8” i raz dziennie na Starcie (B-32). Przy „ogranicz ruch” robot stoi. */
type Ruch = 'podskok' | 'podskok-wysoki' | 'unosi' | 'czesc';

/** Zmiana formy: stara postać znika w błysku, zostaje nowa. Odtwarza się raz, przy pokazaniu. */
export function Ewolucja({ z, na, size }: { z: Z8Teraz; na: Z8Teraz; size: number }) {
  return (
    <span className="ewolucja" style={{ width: size, height: size }}>
      <span className="ewolucja-stara"><Z8 mina="spokojny" stan={z} size={size} /></span>
      <span className="ewolucja-nowa"><Z8 mina="radosc" stan={na} size={size} /></span>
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
export function PasekZ8({ stan, mina, ruch }: { stan: Z8Teraz; mina: keyof typeof MINY; ruch?: Ruch }) {
  return (
    <Link className="z8-pasek" to="/z8">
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

/** Po zestawie albo arkuszu: ile XP i czy Z8 ma nową formę. `swiezo`: zdobyte przed chwilą, więc pasek się dopełnia. */
export function NoweXp({ xp, przed, stan, swiezo = false }: { xp: number; przed: number; stan: Z8Teraz; swiezo?: boolean }) {
  const ewolucja = stan.poziom > przed;
  if (!xp && !ewolucja) return null;
  // Po przekroczeniu progu pasek liczy się do następnego, więc rośnie od zera.
  const od = ewolucja || stan.nastepny === undefined ? 0 : (stan.xp - xp) / stan.nastepny;
  return (
    <div className="nowe-xp">
    <p className="nowa-odznaka">
      {xp > 0 && <strong>+{xp} XP</strong>}
      {ewolucja && !stan.doWyboru && <>{xp > 0 && '. '}Z8 ma nową formę!</>}
      {ewolucja && stan.doWyboru && <>{xp > 0 && '. '}Z8 może się zmienić. <Link to="/z8">Wybierz ścieżkę</Link></>}
    </p>
    <PasekXp stan={stan} od={swiezo ? od : undefined} />
    <p className="nowe-xp-ile">{opisXp(stan)}</p>
    </div>
  );
}
