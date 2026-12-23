import { useState } from 'react';
import type { OpenTask } from '../data/types';
import { getSheet } from '../data/sheets';
import type { GradeResult } from '../lib/aiClient';
import { GradeView } from './questions/Open';
import { Tex } from './Tex';

export const OCENIANE = { arkusz: 'cke-2023-maj', numer: 16 };

/** Wymyślone rozwiązanie z typowym błędem: dobre równanie, ale odpowiedź na inne pytanie. */
const KARTKA = ['x – bilet do kina', '4(x + 64) + 5x = 400', '9x + 256 = 400', '9x = 144', 'x = 16', 'Odp. Bilet kosztuje 16 zł.'];

/** Przygotowana ocena w tym samym formacie, w jakim oddaje ją serwer. Nic tu nie wywołuje AI. */
export const OCENA: GradeResult = {
  points: 1,
  maxPoints: 2,
  transcription: KARTKA.join('\n'),
  criteria: [
    { description: 'Poprawne równanie z jedną niewiadomą (1 pkt)', met: true, comment: '' },
    { description: 'Pełne rozwiązanie z wynikiem 80 zł (2 pkt)', met: false, comment: '16 zł to cena biletu do kina, a pytanie jest o teatr' },
  ],
  feedback: 'Równanie i obliczenia są dobre. Na końcu wróć do pytania: bilet do teatru kosztuje x + 64, czyli 16 + 64 = 80 zł.',
  unreadable: false,
  provider: 'przyklad',
  demo: false,
};

export function PrzykladOceny() {
  const [ocenione, setOcenione] = useState(false);
  const task = getSheet(OCENIANE.arkusz)!.tasks.find((t) => t.number === OCENIANE.numer) as OpenTask;
  return (
    <figure className="card ocena-przyklad">
      <figcaption><span className="muted">Przykład, zadanie CKE z maja 2023:</span> {task.intro.map((p) => <Tex key={p}>{p}</Tex>)} Ile kosztuje bilet do teatru?</figcaption>
      <div className="kartka" aria-label="Rozwiązanie ucznia na kartce">
        {KARTKA.map((w, i) => <span key={w} className={ocenione && i === KARTKA.length - 1 ? 'zle' : undefined}>{w}</span>)}
      </div>
      {ocenione
        ? <GradeView result={OCENA} task={task} />
        : <button className="btn btn-ghost" onClick={() => setOcenione(true)}>Pokaż przykładową ocenę</button>}
    </figure>
  );
}
