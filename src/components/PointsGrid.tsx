/** Kratki punktów: pewne / blisko / brakuje. Na ciemnym tle pewne są białe, na jasnym grafitowe. */
export function PointsGrid({
  sure,
  near,
  max,
  dark = false,
}: {
  sure: number;
  near: number;
  max: number;
  dark?: boolean;
}) {
  const sureColor = dark ? '#FFFFFF' : 'var(--ink)';
  const emptyBorder = dark ? '#6B655E' : '#C9C2B8';
  const cells = Array.from({ length: max }, (_, i) => {
    if (i < sure) return { background: sureColor, borderColor: sureColor };
    if (i < sure + near) return { background: 'var(--mustard)', borderColor: 'var(--mustard)' };
    return { background: 'transparent', borderColor: emptyBorder };
  });
  const missing = max - sure - near;
  return (
    <div>
      <div
        className="pts-grid"
        role="img"
        aria-label={`${sure} punktów pewnych, ${near} blisko, ${missing} brakuje, na ${max}`}
      >
        {cells.map((s, i) => (
          <span key={i} style={s} />
        ))}
      </div>
      <div className="legend" style={{ color: dark ? '#E8E3DB' : 'var(--text-2)' }}>
        <span><i style={{ background: sureColor }} />pewne {sure}</span>
        <span><i style={{ background: 'var(--mustard)' }} />blisko {near}</span>
        <span><i style={{ border: `2px solid ${emptyBorder}` }} />brakuje {missing}</span>
      </div>
    </div>
  );
}
