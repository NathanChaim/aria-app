const SIZES  = { sm: '1rem',  md: '1.35rem', lg: '1.7rem',  xl: '2.1rem' };
const GLOWS  = { sm: '#f97316', md: '#f97316', lg: '#a78bfa', xl: '#f59e0b' };

export default function StreakFlame({ streak }) {
  const size  = streak >= 30 ? 'xl' : streak >= 14 ? 'lg' : streak >= 7 ? 'md' : 'sm';
  const color = GLOWS[size];
  const animate = streak >= 7;

  return (
    <>
      {animate && (
        <style>{`@keyframes flameGlow-${size}{0%,100%{filter:drop-shadow(0 0 5px ${color})}50%{filter:drop-shadow(0 0 12px ${color})}}`}</style>
      )}
      <span style={{
        fontSize: SIZES[size],
        display: 'inline-block',
        lineHeight: 1,
        filter: animate ? undefined : `drop-shadow(0 0 3px ${color}44)`,
        animation: animate ? `flameGlow-${size} 1.4s ease-in-out infinite` : 'none',
      }}>
        🔥
      </span>
    </>
  );
}
