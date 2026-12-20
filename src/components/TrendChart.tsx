import { useEffect, useRef, useState } from 'react';
import type { Attempt } from '../lib/store';
import { buildTrend, daysLeftLabel, shortDate } from '../lib/trend';

const MIES_D = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const examLabel = (iso: string) => {
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate()} ${MIES_D[d.getMonth()]}`;
};

/**
 * Wyniki arkuszy na osi czasu: od pierwszego arkusza do dnia egzaminu.
 * Każdy arkusz to osobny punkt (arkusze z jednego dnia są lekko rozsunięte).
 * Dotknięcie punktu pokazuje nazwę arkusza, datę i punkty.
 */
export function TrendChart({ attempts, examDate, nameOf }: { attempts: Attempt[]; examDate: string; nameOf: (id: string, fallback: string) => string }) {
  const tr = buildTrend(attempts, examDate);
  const [sel, setSel] = useState<string | null>(null);
  // Szerokość rysunku = szerokość karty, żeby napisy na telefonie nie robiły się maleńkie.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 210, padL = 38, padR = 22, top = 34, bottom = 30;
  const X = (t: number, shift = 0) => padL + t * (W - padL - padR) + shift * 12;
  const Y = (p: number) => top + (1 - p) * (H - top - bottom);
  const pts = tr.points.map((p) => ({ ...p, x: X(p.t, p.shift), y: Y(p.pct) }));
  const chosen = pts.find((p) => p.id === sel) ?? pts[pts.length - 1];

  // Etykiety procentów tylko tam, gdzie się mieszczą; ostatni punkt zawsze.
  const labeled = new Set<string>();
  let prevX = Infinity;
  for (let i = pts.length - 1; i >= 0; i--) {
    if (prevX - pts[i].x >= 30) { labeled.add(pts[i].id); prevX = pts[i].x; }
  }

  const exX = X(tr.exam);
  const desc = pts.length
    ? `Wyniki ${pts.length} arkuszy od ${shortDate(pts[0].date)}: ${pts.map((p) => Math.round(p.pct * 100) + '%').join(', ')}. Egzamin ${examLabel(examDate)}.`
    : `Brak arkuszy. Egzamin ${examLabel(examDate)}.`;

  return (
    <div ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        {[0, 0.5, 1].map((g) => (
          <g key={g}>
            <line x1={padL} x2={W - padR} y1={Y(g)} y2={Y(g)} stroke="#E4DFD8" />
            <text x={2} y={Y(g) + 4} fontSize="11" fill="#6B655E">{g * 100}%</text>
          </g>
        ))}
        {tr.months.map((m) => (
          <text key={m.label + m.t} x={X(m.t)} y={H - 8} fontSize="11" fill="#6B655E" textAnchor={m.t === 0 ? 'start' : 'middle'}>{m.label}</text>
        ))}
        {tr.today !== null && Math.abs(X(tr.today) - exX) > 24 && (
          <g>
            <line x1={X(tr.today)} x2={X(tr.today)} y1={top} y2={H - bottom} stroke="#B9B2A8" strokeWidth="1" />
            <text x={X(tr.today) + 4} y={H - bottom - 5} fontSize="11" fill="#6B655E">dziś</text>
          </g>
        )}
        <g>
          <line x1={exX} x2={exX} y1={top - 6} y2={H - bottom} stroke="#1D1B19" strokeWidth="2" strokeDasharray="5 4" />
          <text x={exX} y={top - 22} fontSize="12" fontWeight="700" fill="#1D1B19" textAnchor="end">Egzamin {examLabel(examDate)}</text>
          {tr.daysLeft !== null && (
            <text x={exX} y={top - 9} fontSize="11" fill="#B02A22" fontWeight="700" textAnchor="end">{daysLeftLabel(tr.daysLeft)}</text>
          )}
        </g>
        {pts.length > 1 && (
          <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')} fill="none" stroke="#E0362C" strokeWidth="3" strokeLinejoin="round" />
        )}
        {pts.map((p) => (
          <g
            key={p.id}
            role="button"
            tabIndex={0}
            aria-label={`${shortDate(p.date)}, ${nameOf(p.sheetId, p.sheetName)}: ${p.total}/${p.max} pkt`}
            onClick={() => setSel(p.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(p.id); } }}
            style={{ cursor: 'pointer', outline: 'none' }}
          >
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={chosen?.id === p.id ? 7 : 5} fill="#E0362C" stroke="#fff" strokeWidth={chosen?.id === p.id ? 2 : 0} />
            {labeled.has(p.id) && (
              <text x={p.x} y={p.y - 11} fontSize="12" fontWeight="700" textAnchor="middle" fill="#1D1B19">{Math.round(p.pct * 100)}%</text>
            )}
          </g>
        ))}
      </svg>
      {chosen ? (
        <p style={{ margin: '4px 0 0', fontSize: 14 }}>
          <strong>{shortDate(chosen.date)}</strong> · {nameOf(chosen.sheetId, chosen.sheetName)} · <strong>{chosen.total}/{chosen.max} pkt</strong> ({Math.round(chosen.pct * 100)}%)
          {pts.length > 1 && <span className="muted"> · dotknij punktu, żeby zobaczyć inny arkusz</span>}
        </p>
      ) : (
        <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>Rozwiąż pierwszy arkusz, a jego wynik pojawi się na osi.</p>
      )}
    </div>
  );
}
