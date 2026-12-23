import { Link } from 'react-router-dom';
import komplet from '../assets/z8/komplet.webp';
import odpoczynek from '../assets/z8/odpoczynek.webp';
import radosc from '../assets/z8/radosc.webp';
import spokojny from '../assets/z8/spokojny.webp';
import { nazwaZ8, opisXp, type Sciezka, type Z8Teraz } from '../lib/xp';

const MINY = { spokojny, radosc, komplet, odpoczynek };
const FORMY = import.meta.glob<string>('../assets/z8/*-[1-5].webp', { eager: true, import: 'default' });

/** Forma 1–5 na ścieżce (B-31). Też tylko ozdoba. */
export function Forma({ sciezka, poziom, size }: { sciezka: Sciezka; poziom: number; size: number }) {
  return <img className="z8" src={FORMY[`../assets/z8/${sciezka}-${poziom}.webp`]} alt="" width={size} height={size} data-forma={`${sciezka}-${poziom}`} />;
}

/**
 * Robot Z8 (B-30). Tylko ozdoba: nic nie mówi, więc czytnik ekranu go pomija. Nie ma smutnej miny za błędy.
 * Miny ma tylko Origin. Po ewolucji zawsze widać formę ze ścieżki.
 */
export function Z8({ mina, stan, size = 72 }: { mina: keyof typeof MINY; stan?: Z8Teraz; size?: number }) {
  if (stan?.sciezka && stan.poziom) return <Forma sciezka={stan.sciezka} poziom={stan.poziom} size={size} />;
  return <img className="z8" src={MINY[mina]} alt="" width={size} height={size} data-mina={mina} />;
}

export function PasekXp({ stan }: { stan: Z8Teraz }) {
  return <span className="xp-pasek" aria-hidden="true"><span style={{ width: `${Math.round(stan.postep * 100)}%` }} /></span>;
}

/** Jasny pasek na Starcie: nie może konkurować z „Zaczynam”. Cały prowadzi do „Mój Z8”. */
export function PasekZ8({ stan, mina }: { stan: Z8Teraz; mina: keyof typeof MINY }) {
  return (
    <Link className="z8-pasek" to="/z8">
      <Z8 mina={mina} stan={stan} size={56} />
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

/** Po zestawie albo arkuszu: ile XP i czy Z8 ma nową formę. */
export function NoweXp({ xp, przed, stan }: { xp: number; przed: number; stan: Z8Teraz }) {
  const ewolucja = stan.poziom > przed;
  if (!xp && !ewolucja) return null;
  return (
    <p className="nowa-odznaka">
      {xp > 0 && <strong>+{xp} XP</strong>}
      {ewolucja && !stan.doWyboru && <>{xp > 0 && '. '}Z8 ma nową formę!</>}
      {ewolucja && stan.doWyboru && <>{xp > 0 && '. '}Z8 może się zmienić. <Link to="/z8">Wybierz ścieżkę</Link></>}
    </p>
  );
}
