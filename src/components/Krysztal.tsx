import { ileKrysztalow } from '../lib/z8';

/** Niebieski kryształ (B-48). Kolory ze zmiennych w `index.css`, wielkość według tekstu obok. */
export function Krysztal() {
  return (
    <svg className="krysztal" viewBox="0 0 20 24" aria-hidden="true" focusable="false">
      <path className="k-srodek" d="M10 1 18 8 10 23 2 8Z" />
      <path className="k-jasny" d="M10 1 6.5 8H2Z" />
      <path className="k-blask" d="M10 1 13.5 8h-7Z" />
      <path className="k-ciemny" d="M13.5 8H18L10 23Z" />
      <path className="k-obrys" d="M10 1 18 8 10 23 2 8Z" />
    </svg>
  );
}

/** Grafika i liczba, np. „◆ 68”. Czytnik ekranu dostaje całe słowo: „68 kryształów”. */
export function IleKrysztalow({ n, znak = '' }: { n: number; znak?: string }) {
  const slowo = ileKrysztalow(n).slice(String(n).length);
  return <span className="ile-krysztalow"><Krysztal />{znak}{n}<span className="sr-only">{slowo}</span></span>;
}
