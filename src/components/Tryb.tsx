import { createContext, useContext } from 'react';

/**
 * Demo ucznia (B-45): te same ekrany co w aplikacji, ale pod /demo, na danych przykładowych w pamięci.
 * Ekrany pytają o tryb tylko po to, żeby linki zostały w demo i żeby nie było linków do części, których w nim nie ma.
 */
export const TrybDemo = createContext(false);
export const useDemo = () => useContext(TrybDemo);

const W_DEMO: Record<string, string> = { '/uczen': '/demo', '/dzis': '/demo/zestaw', '/z8': '/demo/z8', '/postepy': '/demo/postepy' };

/** Adres ekranu ucznia w bieżącym trybie. */
export function useAdres(): (adres: string) => string {
  const demo = useDemo();
  return (adres) => (demo ? W_DEMO[adres] ?? '/demo' : adres);
}
