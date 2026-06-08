export default function XPBar({ levelInfo }) {
  const { lv, name, icon, progress, next, xpToNext, xp } = levelInfo;

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
          Nv.{lv} → Nv.{next ? next.lv : lv}
        </span>
        <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>
          {next ? `${xpToNext} XP` : 'MAX'}
        </span>
      </div>
      <div style={{
        width: '100%',
        height: '8px',
        background: 'var(--border)',
        borderRadius: '999px',
        overflow: 'hidden',
      }}>
        <div
          className="xp-bar-fill"
          style={{ height: '100%', borderRadius: '999px', width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
