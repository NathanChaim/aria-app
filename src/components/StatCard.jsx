export default function StatCard({ label, value, sub, onClick, color }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: '0.75rem',
        padding: '0.75rem 0.5rem',
        textAlign: 'center',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'opacity 0.2s',
      }}
    >
      <div
        className="mono"
        style={{ fontSize: '1.4rem', fontWeight: 700, color: color || 'var(--primary)', lineHeight: 1 }}
      >
        {value}
      </div>
      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.25rem', fontWeight: 500 }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: '0.65rem', color: 'var(--dim)', marginTop: '0.15rem' }}>{sub}</div>
      )}
    </div>
  );
}
