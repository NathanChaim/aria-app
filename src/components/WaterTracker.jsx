export default function WaterTracker({ data, onAdd }) {
  const ml   = data?.ml || 0;
  const goal = data?.goal || 3000;
  const pct  = Math.min((ml / goal) * 100, 100);
  const color = pct >= 100 ? '#10b981' : pct >= 60 ? '#22d3ee' : '#3b82f6';

  const fmt = (v) => v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}L` : `${v}ml`;

  return (
    <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)' }}>
          💧 HIDRATAÇÃO
        </div>
        <span className="mono" style={{ fontSize: '0.8rem', color, fontWeight: 700 }}>
          {fmt(ml)} / {fmt(goal)}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: '6px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden', marginBottom: '0.75rem' }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(90deg, #3b82f6, ${color})`,
          borderRadius: '999px',
          transition: 'width 0.4s ease',
        }} />
      </div>

      {/* Quick-add buttons */}
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        {[250, 500, 750].map(qty => (
          <button
            key={qty}
            onClick={() => onAdd(qty)}
            style={{
              flex: 1,
              background: 'var(--card2)',
              border: `1px solid ${color}44`,
              borderRadius: '0.5rem',
              color,
              padding: '0.35rem',
              cursor: 'pointer',
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              fontWeight: 700,
              transition: 'background 0.15s',
            }}
          >
            +{qty}ml
          </button>
        ))}
      </div>

      {pct >= 100 && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: '#10b981', fontWeight: 600, textAlign: 'center' }}>
          ✅ Meta atingida! Excelente hidratação.
        </div>
      )}
    </div>
  );
}
