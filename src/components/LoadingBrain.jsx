export default function LoadingBrain({ text = 'Carregando...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem 1rem' }}>
      <div style={{ fontSize: '3rem', animation: 'spin 1.5s linear infinite', display: 'inline-block' }}>🧠</div>
      <p style={{ color: 'var(--muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem' }}>{text}</p>
    </div>
  );
}
