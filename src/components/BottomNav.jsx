const TABS = [
  { id: 'home',     icon: '🏠', label: 'Início'  },
  { id: 'agenda',   icon: '📅', label: 'Agenda'  },
  { id: 'plan',     icon: '📋', label: 'Plano'   },
  { id: 'progress', icon: '📊', label: 'Estudo'  },
  { id: 'book',     icon: '📄', label: 'Resumos' },
  { id: 'chat',     icon: '💬', label: 'ARIA'    },
  { id: 'settings', icon: '⚙️', label: 'Config'  },
];

export default function BottomNav({ view, onNav, hasCheckin, pendingReviews }) {
  if (['chat', 'study-timer', 'alarm', 'performance'].includes(view)) return null;

  return (
    <nav className="bottom-nav">
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '0.5rem 0' }}>
        {TABS.map(tab => {
          const active = view === tab.id;
          const badge =
            (tab.id === 'plan'     && !hasCheckin)        ? '!' :
            (tab.id === 'progress' && pendingReviews > 0) ? pendingReviews :
            null;

          return (
            <button
              key={tab.id}
              onClick={() => onNav(tab.id)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '2px', padding: '0.25rem 0.3rem', position: 'relative',
                minWidth: 0,
              }}
            >
              <span style={{
                fontSize: '1.15rem',
                opacity: active ? 1 : 0.4,
                transform: active ? 'scale(1.1)' : 'scale(1)',
                transition: 'all 0.2s', display: 'block',
              }}>
                {tab.icon}
              </span>
              <span style={{
                fontSize: '0.52rem', fontWeight: 600,
                color: active ? '#a78bfa' : 'var(--dim)',
                transition: 'color 0.2s', whiteSpace: 'nowrap',
              }}>
                {tab.label}
              </span>
              {badge !== null && (
                <span style={{
                  position: 'absolute', top: 0, right: '0.15rem',
                  background: '#ef4444', color: '#fff',
                  fontSize: '0.55rem', fontWeight: 700,
                  borderRadius: '999px', minWidth: '0.9rem', height: '0.9rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '0 0.15rem',
                }}>
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
