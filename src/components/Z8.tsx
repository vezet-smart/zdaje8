import komplet from '../assets/z8/komplet.webp';
import odpoczynek from '../assets/z8/odpoczynek.webp';
import radosc from '../assets/z8/radosc.webp';
import spokojny from '../assets/z8/spokojny.webp';

const MINY = { spokojny, radosc, komplet, odpoczynek };

/** Robot Z8 (B-30). Tylko ozdoba: nic nie mówi, więc czytnik ekranu go pomija. Nie ma smutnej miny za błędy. */
export function Z8({ mina, size = 72 }: { mina: keyof typeof MINY; size?: number }) {
  return <img className="z8" src={MINY[mina]} alt="" width={size} height={size} data-mina={mina} />;
}
