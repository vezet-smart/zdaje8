import { useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { RODZAJ, katalogWgLat } from '../data/katalog';
import { getSheet, isComplete, isProbny } from '../data/sheets';
import { store } from '../lib/store';
import { OCENA_AI } from '../lib/aiClient';

export default function SheetList() {
  const attempts = store.getWyniki();
  const lata = katalogWgLat();
  // Wejście ze środka strony startowej ma pokazać początek listy.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '28px 16px 60px' }}>
        <h1 style={{ fontSize: 32 }}>Arkusze CKE</h1>
        <p className="muted">Pełne arkusze z zegarem, jak na egzaminie. Zadania zamknięte sprawdzają się same, {OCENA_AI ? 'otwarte ocenia AI według kryteriów CKE.' : 'a punkty za otwarte na razie wpisuje się ręcznie.'}</p>
        {lata.map(({ rok, sesje }) => (
          <section key={rok} style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 22, margin: '0 0 10px' }}>{rok}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sesje.map((k) => {
                const s = getSheet(k.id);
                const tytul = `${k.miesiac[0].toUpperCase()}${k.miesiac.slice(1)} ${k.rok}`;
                if (!s)
                  return (
                    <div key={k.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: 0.55 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 18 }}>{tytul}</div>
                        <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{RODZAJ[k.rodzaj]}</div>
                      </div>
                      <span className="pill" style={{ background: 'var(--paper)' }}>w przygotowaniu</span>
                    </div>
                  );
                const best = attempts.filter((a) => a.sheetId === s.id).sort((a, b) => b.total - a.total)[0];
                const inProgress = store.getProgress(s.id);
                return (
                  <Link
                    key={k.id}
                    to={`/arkusze/${s.id}`}
                    className="card"
                    style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'var(--ink)' }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 18 }}>{tytul}</div>
                      <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                        {RODZAJ[k.rodzaj]} · {s.tasks.length} zadań · {s.maxPoints} pkt · {s.durationMin} min
                        {!isComplete(s) && ' · wersja robocza'}
                      </div>
                    </div>
                    {inProgress ? (
                      <span className="pill badge-mid">{inProgress.oddane ? 'czeka na ocenę' : 'w trakcie'}</span>
                    ) : best ? (
                      <span className="pill" style={{ background: 'var(--paper)' }}>najlepszy: {best.total}/{best.max}</span>
                    ) : isProbny(s.id) ? (
                      <span className="pill badge-mid" title="Ten arkusz jest w planie jako egzamin próbny">egzamin próbny</span>
                    ) : null}
                    <span aria-hidden="true" style={{ fontSize: 22 }}>→</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
