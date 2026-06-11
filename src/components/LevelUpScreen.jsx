import { useEffect } from 'react';

export default function LevelUpScreen({ level, name, icon, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'radial-gradient(ellipse at center, #1a0533 0%, #0d0d1a 70%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '1rem',
      }}
    >
      <style>{`
        @keyframes lvlPulse {
          0%,100% { transform:scale(1);   filter:drop-shadow(0 0 18px #a78bfa88); }
          50%      { transform:scale(1.18); filter:drop-shadow(0 0 38px #a78bfacc); }
        }
        @keyframes lvlIn {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes lvlParticle {
          0%   { transform:translate(0,0) scale(1); opacity:.9; }
          100% { transform:translate(var(--tx,0),var(--ty,-60px)) scale(0); opacity:0; }
        }
        .lvl-particle {
          position:absolute; width:6px; height:6px; border-radius:50%;
          animation:lvlParticle 2s ease-out infinite;
        }
      `}</style>

      {[...Array(12)].map((_, i) => (
        <div key={i} className="lvl-particle" style={{
          background: i % 3 === 0 ? '#a78bfa' : i % 3 === 1 ? '#22d3ee' : '#f59e0b',
          top: `${40 + Math.sin(i * 30 * Math.PI / 180) * 25}%`,
          left: `${50 + Math.cos(i * 30 * Math.PI / 180) * 30}%`,
          '--tx': `${(Math.random() - 0.5) * 80}px`,
          '--ty': `${-40 - Math.random() * 60}px`,
          animationDelay: `${(i * 0.15) % 2}s`,
          animationDuration: `${1.5 + (i % 3) * 0.4}s`,
        }} />
      ))}

      <div style={{ fontSize: '5rem', animation: 'lvlPulse 1.3s ease-in-out infinite', lineHeight: 1 }}>
        {icon}
      </div>

      <div style={{ textAlign: 'center', animation: 'lvlIn 0.5s ease both' }}>
        <div style={{
          fontSize: '0.75rem', letterSpacing: '0.25em', color: '#a78bfa',
          fontWeight: 800, marginBottom: '0.5rem', textTransform: 'uppercase',
        }}>
          Nível {level} Alcançado!
        </div>
        <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#e9d5ff', lineHeight: 1.2 }}>
          {name}
        </div>
      </div>

      <div style={{
        marginTop: '1rem', fontSize: '0.72rem', color: '#6d28d9',
        animation: 'lvlIn 0.5s 0.5s ease both', opacity: 0,
      }}>
        Toque para continuar
      </div>
    </div>
  );
}
