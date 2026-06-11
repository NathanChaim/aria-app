import { ACHIEVEMENTS } from '../constants/achievements';
import { formatShortDate } from '../utils/dateUtils';

export default function AchievementsView({ achs, onBack }) {
  const unlockedIds = new Set(achs.map(a => a.id));

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}>←</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, flex: 1 }}>🏆 Conquistas</h2>
        <span className="mono" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          {achs.length}/{ACHIEVEMENTS.length}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        {ACHIEVEMENTS.map(ach => {
          const unlocked = unlockedIds.has(ach.id);
          const data = achs.find(a => a.id === ach.id);
          return (
            <div
              key={ach.id}
              style={{
                background: 'var(--card)',
                border: `1px solid ${unlocked ? 'var(--primary)' : 'var(--dim)'}`,
                borderRadius: '1rem',
                padding: '1rem',
                opacity: unlocked ? 1 : 0.4,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>{ach.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: unlocked ? 'var(--text)' : 'var(--muted)', lineHeight: 1.2 }}>
                {ach.name}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: '0.3rem', lineHeight: 1.3 }}>
                {ach.desc}
              </div>
              {unlocked && data?.at && (
                <div style={{ fontSize: '0.65rem', color: 'var(--primary)', marginTop: '0.4rem' }}>
                  {formatShortDate(data.at)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
