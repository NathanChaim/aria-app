import { useState, useEffect } from 'react';

export default function XPFloat() {
  const [floats, setFloats] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      const { amount } = e.detail || {};
      if (!amount) return;
      const id = Date.now() + Math.random();
      const x = 20 + Math.random() * 60; // % from left
      const y = 30 + Math.random() * 30; // % from top
      setFloats(prev => [...prev.slice(-5), { id, amount, x, y }]);
      setTimeout(() => setFloats(prev => prev.filter(f => f.id !== id)), 1600);
    };
    window.addEventListener('xp-gain', handler);
    return () => window.removeEventListener('xp-gain', handler);
  }, []);

  return (
    <>
      <style>{`
        @keyframes xpFloat {
          0%   { transform:translateY(0);     opacity:1; }
          100% { transform:translateY(-52px); opacity:0; }
        }
      `}</style>
      {floats.map(f => (
        <div key={f.id} style={{
          position: 'fixed',
          left: `${f.x}%`,
          top:  `${f.y}%`,
          zIndex: 9998,
          pointerEvents: 'none',
          animation: 'xpFloat 1.5s ease-out forwards',
          fontFamily: 'Space Mono, monospace',
          fontWeight: 700,
          fontSize: '0.9rem',
          color: '#22d3ee',
          textShadow: '0 0 12px #22d3ee99',
          userSelect: 'none',
        }}>
          +{f.amount} XP
        </div>
      ))}
    </>
  );
}
