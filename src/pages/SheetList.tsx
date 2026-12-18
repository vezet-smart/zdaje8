import { Link } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { SHEETS, isComplete } from '../data/sheets';
import { store } from '../lib/store';

export default function SheetList() {
  const attempts = store.getAttempts();
  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '28px 16px 60px' }}>
        <h1 style={{ fontSize: 32 }}>Arkusze CKE</h1>
        <p className="muted">Pełne arkusze z zegarem, jak na egzaminie. Zadania zamknięte sprawdzają się same, otwarte ocenia AI, a punkty zatwierdza rodzic.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
          {SHEETS.map((s) => {
            const best = attempts.filter((a) => a.sheetId === s.id).sort((a, b) => b.total - a.total)[0];
            const inProgress = store.getProgress(s.id);
            const complete = isComplete(s);
            return (
              <Link
                key={s.id}
                to={`/arkusze/${s.id}`}
                className="card"
                style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'var(--ink)' }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{s.name}</div>
                  <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                    {s.tasks.length} zadań · {s.maxPoints} pkt · {s.durationMin} min
                    {!complete && ' · wersja robocza, część zadań w przygotowaniu'}
                  </div>
                </div>
                {inProgress ? (
                  <span className="pill badge-mid">w trakcie</span>
                ) : best ? (
                  <span className="pill" style={{ background: 'var(--paper)' }}>najlepszy: {best.total}/{best.max}</span>
                ) : null}
                <span aria-hidden="true" style={{ fontSize: 22 }}>→</span>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
