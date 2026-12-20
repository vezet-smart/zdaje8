import { DZIALY } from '../data/types';
import { allTasks, findTask } from '../lib/daily';
import type { Sesja } from '../lib/sesje';
import { shortDate } from '../lib/trend';
import { dayKey } from '../lib/store';

const hhmm = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const zadan = (n: number) => (n === 1 ? 'zadanie' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'zadania' : 'zadań');

/** Umiejętności przećwiczone w sesji (najczęstsze najpierw, najwyżej 3). */
function skillsOf(keys: string[]): { names: string[]; more: number } {
  const pool = allTasks();
  const count = new Map<string, number>();
  for (const k of keys) {
    const p = findTask(k, pool);
    if (!p) continue;
    const name = p.task.skill ?? DZIALY[p.task.dzialy[0]];
    count.set(name, (count.get(name) ?? 0) + 1);
  }
  const names = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  return { names: names.slice(0, 3), more: Math.max(0, names.length - 3) };
}

/**
 * Historia nauki dla rodzica: jedna pozycja na sesję, od najnowszej.
 * Liczy się to, co dziecko zrobiło, a nie jak długo aplikacja była otwarta.
 */
export function HistoriaSesji({ sessions, nameOf }: { sessions: Sesja[]; nameOf: (id: string, fallback: string) => string }) {
  const list = [...sessions].reverse().slice(0, 12);
  return (
    <ul className="history sesje">
      {list.map((s) => {
        const sk = skillsOf(s.keys);
        const day = shortDate(dayKey(new Date(s.start)));
        return (
          <li key={s.start} className={s.empty ? 'empty' : ''}>
            <div>
              <div className="muted" style={{ fontSize: 13 }}>{day}, {hhmm(s.start)}</div>
              {s.empty ? (
                <div>Otwarte {Math.max(1, s.openMin)} min · <strong>0 zadań</strong></div>
              ) : (
                <>
                  {s.tasks > 0 && <div><strong>{s.tasks} {zadan(s.tasks)}, {s.correct} dobrze</strong></div>}
                  {s.sheets.map((a, i) => (
                    <div key={i}><strong>Arkusz {nameOf(a.sheetId, a.sheetId)}: {a.total}/{a.max} pkt</strong> <span className="muted">({a.spentMin} min)</span></div>
                  ))}
                  {sk.names.length > 0 && (
                    <div className="muted" style={{ fontSize: 14 }}>{sk.names.join(', ')}{sk.more ? ` i ${sk.more} inne` : ''}</div>
                  )}
                </>
              )}
            </div>
            <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              <strong>{s.activeMin} min</strong>
              <div className="muted" style={{ fontSize: 13 }}>aktywnie</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

