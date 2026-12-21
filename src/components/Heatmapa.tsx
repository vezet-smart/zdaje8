// Heatmapa aktywności z 30 dni w panelu rodzica (B-19). Każdy dzień ma tytuł z datą i minutami,
// bo sam kolor nie wystarcza. Legenda pokazuje progi.
import type { DzienHeat } from '../lib/heatmapa';

export function Heatmapa({ dni }: { dni: DzienHeat[] }) {
  const aktywne = dni.filter((d) => d.min > 0).length;
  return (
    <div style={{ marginBottom: 14 }}>
      <div className="heat-grid" role="img" aria-label={`Aktywność z ostatnich ${dni.length} dni: ${aktywne} z nich z nauką`}>
        {dni.map((d) => (
          <span key={d.key} className={`heat heat-${d.poziom}`} title={`${d.label}: ${d.min} min`} />
        ))}
      </div>
      <div className="heat-legend muted">
        <span><i className="heat heat-0" /> brak</span>
        <span><i className="heat heat-1" /> do 15 min</span>
        <span><i className="heat heat-2" /> 15–30 min</span>
        <span><i className="heat heat-3" /> ponad 30 min</span>
      </div>
    </div>
  );
}
