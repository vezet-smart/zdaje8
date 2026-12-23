import { useEffect, useState } from 'react';
import { KOLORY, TLA, ileKrysztalow, kup, saldo, zaloz, type Rzecz } from '../lib/krysztaly';
import { store } from '../lib/store';
import type { Z8Teraz } from '../lib/xp';
import { useDemo } from './Tryb';
import { Z8 } from './Z8';

/**
 * Sekcja „Wygląd” w „Mój Z8” (B-34): kolory światła i tła za kryształy. Tylko tutaj, żeby sklep nie odciągał od nauki.
 * Zakup potwierdza drugie dotknięcie, tak jak oddanie arkusza: szybkie podwójne dotknięcie nie kupuje, pytanie znika po 5 s.
 */
export function WygladZ8({ stan, onZmiana }: { stan: Z8Teraz; onZmiana: () => void }) {
  const [pytanie, setPytanie] = useState<{ rzecz: Rzecz; o: number }>();
  useEffect(() => {
    if (!pytanie) return;
    const t = setTimeout(() => setPytanie(undefined), 5000);
    return () => clearTimeout(t);
  }, [pytanie]);
  const demo = useDemo(); // w demo widać, co można dostać, ale kryształów się nie wymienia
  const mam = store.getZakupy();
  const ile = saldo();

  const zmien = (f: () => void) => { f(); setPytanie(undefined); onZmiana(); };
  const przycisk = (r: { id: Rzecz; nazwa: string; cena: number } | undefined, zalozone: boolean, naloz: () => void, zwykle = '') => {
    if (zalozone) return <span className="sciezka-moja">Założone</span>;
    const nazwa = r?.nazwa ?? zwykle;
    if (!r || mam[r.id]) return <button className="btn btn-ghost" aria-label={`Załóż: ${nazwa}`} onClick={() => zmien(naloz)}>Załóż</button>;
    if (demo) return <span className="muted">{ileKrysztalow(r.cena)}</span>;
    if (ile < r.cena) return <span className="muted">{r.cena}, brakuje {r.cena - ile}</span>;
    const pyta = pytanie?.rzecz === r.id;
    return (
      <button
        className={pyta ? 'btn btn-dark' : 'btn btn-ghost'}
        aria-label={pyta ? `Na pewno kupić: ${nazwa}, ${ileKrysztalow(r.cena)}?` : `Kup: ${nazwa}, ${ileKrysztalow(r.cena)}`}
        onClick={() => {
          if (!pyta) setPytanie({ rzecz: r.id, o: Date.now() });
          else if (Date.now() - pytanie.o > 600) zmien(() => kup(r.id));
        }}
      >
        {pyta ? 'Na pewno?' : `Kup za ${r.cena}`}
      </button>
    );
  };

  return (
    <section className="card" id="wyglad">
      <h2>Wygląd</h2>
      <p>Masz <strong>{ileKrysztalow(ile)}</strong>. {demo ? 'We własnym planie wymienisz je na kolory i tła.' : 'Kupione rzeczy zostają na zawsze.'}</p>
      <h3>Kolor światła</h3>
      <div className="wyglad">
        {[undefined, ...KOLORY].map((k) => (
          <div key={k?.id ?? 'zolty'}>
            <Z8 mina="spokojny" stan={{ ...stan, kolor: k?.id }} size={84} />
            <strong>{k?.nazwa ?? 'Żółty'}</strong>
            {przycisk(k, stan.kolor === k?.id, () => zaloz({ kolor: k?.id }), 'Żółty')}
          </div>
        ))}
      </div>
      <h3>Tło w „Mój Z8”</h3>
      <div className="wyglad">
        {TLA.map((t) => (
          <div key={t.id}>
            <span className="scena mala" data-tlo={t.id}><Z8 mina="spokojny" stan={stan} size={72} /></span>
            <strong>{t.nazwa}</strong>
            {przycisk(t, stan.tlo === t.id, () => zaloz({ tlo: t.id }))}
          </div>
        ))}
      </div>
      {stan.tlo && <button className="link-btn" onClick={() => zmien(() => zaloz({ tlo: undefined }))}>Bez tła</button>}
    </section>
  );
}
