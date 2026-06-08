import { useEffect, useState } from 'react';

const GRADIENTS = {
  xp:   'linear-gradient(135deg, #5b21b6, #8b5cf6)',
  ach:  'linear-gradient(135deg, #92400e, #f59e0b)',
  info: 'linear-gradient(135deg, #1e3a5f, #3b82f6)',
  error:'linear-gradient(135deg, #7f1d1d, #ef4444)',
};

export default function Toast({ message, type = 'info', onDismiss }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, 3200);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div
      style={{
        position: 'fixed',
        top: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        background: GRADIENTS[type] || GRADIENTS.info,
        color: '#fff',
        padding: '0.75rem 1.25rem',
        borderRadius: '0.75rem',
        fontFamily: 'Outfit, sans-serif',
        fontWeight: 600,
        fontSize: '0.95rem',
        zIndex: 9999,
        maxWidth: '360px',
        width: 'calc(100% - 2rem)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        animation: visible
          ? 'slideDown 0.3s cubic-bezier(0.4,0,0.2,1) forwards'
          : 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s',
        textAlign: 'center',
      }}
    >
      {message}
    </div>
  );
}
