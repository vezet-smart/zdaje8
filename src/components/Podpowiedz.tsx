import { Tex } from './Tex';

/** Pierwszy krok na życzenie, przed sprawdzeniem odpowiedzi (B-28). Jeden poziom, bez wyniku. */
export function Podpowiedz({ tekst, otwarta, onPokaz }: { tekst: string; otwarta: boolean; onPokaz: () => void }) {
  if (!otwarta) return <button type="button" className="btn btn-ghost" onClick={onPokaz}>Pokaż podpowiedź</button>;
  return (
    <div className="podpowiedz" role="status">
      <strong>Podpowiedź</strong>
      <Tex as="p">{tekst}</Tex>
    </div>
  );
}
