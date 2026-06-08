import { useMemo } from 'react';
import XPBar from '../components/XPBar';
import StatCard from '../components/StatCard';
import { formatDatePTBR } from '../utils/dateUtils';
import { daysToABP } from '../utils/levelUtils';
import { calcWeightedScore } from '../utils/priorityUtils';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia ☀️';
  if (h < 18) return 'Boa tarde 🌤';
  return 'Boa noite 🌙';
};

export default function HomeView({ profile, progress, levelInfo, queue, todayData, achs, dxpsiReports, rhythm, onNav }) {
  const days = daysToABP();
  const todayKey = useMemo(() => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }, []);

  const hasCheckin = !!todayData?.checkin;
  const hasPlan    = !!todayData?.plan;

  const pendingReviews = useMemo(() =>
    (queue || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()).length,
  [queue]);

  const totalPages = (progress?.tratado?.pages || 0) + (progress?.kaplan?.pages || 0) + (progress?.dsm?.pages || 0);

  const latestDxPsi = dxpsiReports?.[0] || null;
  const weightedScore = latestDxPsi ? calcWeightedScore(latestDxPsi.topics) : null;
  const scoreNum = weightedScore ? parseFloat(weightedScore) : null;
  const scoreColor = scoreNum == null ? 'var(--muted)' : scoreNum >= 70 ? 'var(--green)' : scoreNum >= 50 ? 'var(--amber)' : 'var(--red)';

  const dxpsiAlert = latestDxPsi
    ? Math.ceil((new Date() - new Date(latestDxPsi.date)) / 86400000) > 8
    : false;

  const feedbackCount = rhythm?.amostra_dias || 0;
  const showRhythmTip = feedbackCount >= 5;

  const dateLabel = formatDatePTBR(new Date()).replace(/^\w/, c => c.toUpperCase());

  return (
    <div className="scroll-area animate-fadeIn" style={{ padding: '1.25rem 1rem 0' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{dateLabel}</p>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.1rem 0 0' }}>{greeting()}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>ARIA — Assistente Pessoal</p>
      </div>

      {/* XP Card */}
      <div className="card card-glow" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '2.5rem' }}>{levelInfo.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>{levelInfo.name}</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                {profile.xp} XP
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
              <span style={{ fontSize: '0.85rem', color: profile.streak >= 3 ? '#f59e0b' : 'var(--muted)' }}>
                🔥 {profile.streak} dias
              </span>
              <span style={{ color: 'var(--dim)', fontSize: '0.8rem' }}>· Nível {levelInfo.lv}</span>
            </div>
          </div>
        </div>
        <XPBar levelInfo={levelInfo} />
      </div>

      {/* ABP Countdown */}
      <div style={{
        background: 'linear-gradient(135deg, #1a0533, #2d1065)',
        border: '1px solid #4c1d95',
        borderRadius: '1rem',
        padding: '1rem',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div className="mono" style={{ fontSize: '2.5rem', fontWeight: 700, color: '#a78bfa', lineHeight: 1 }}>
            {days}
          </div>
          <div style={{ color: '#c4b5fd', fontSize: '0.8rem', marginTop: '0.25rem' }}>
            dias restantes · 15/10/2026
          </div>
          {weightedScore && (
            <div style={{ marginTop: '0.4rem', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--muted)' }}>Score: </span>
              <span className="mono" style={{ color: scoreColor, fontWeight: 700 }}>{weightedScore}%</span>
              <span style={{ color: 'var(--muted)' }}> → Meta: 70%</span>
            </div>
          )}
        </div>
        <span style={{ fontSize: '2.5rem' }}>🎯</span>
      </div>

      {/* Status chips */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <Chip done={hasCheckin} label={hasCheckin ? 'Check-in ✓' : 'Check-in pendente'} />
        <Chip done={hasPlan}    label={hasPlan    ? 'Plano gerado ✓' : 'Plano pendente'} />
        {pendingReviews > 0 && (
          <Chip done={false} label={`${pendingReviews} revisões pendentes`} color="#f59e0b" />
        )}
        {dxpsiAlert && (
          <Chip done={false} label="📊 Atualizar DxPsi" color="#f59e0b" onClick={() => onNav('progress')} />
        )}
      </div>

      {/* CTA */}
      <div style={{ marginBottom: '1rem' }}>
        {!hasCheckin ? (
          <button className="btn-primary" onClick={() => onNav('checkin')}>
            ☀️ Fazer Check-in (+5 XP)
          </button>
        ) : !hasPlan ? (
          <button className="btn-primary" onClick={() => onNav('plan')}>
            📋 Gerar Plano do Dia
          </button>
        ) : (
          <button className="btn-secondary" onClick={() => onNav('plan')}>
            📋 Ver Plano do Dia
          </button>
        )}
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
        <StatCard label="Tratado" value={progress?.tratado?.pages || 0} sub="págs" />
        <StatCard label="Kaplan"  value={progress?.kaplan?.pages  || 0} sub="págs" />
        <StatCard label="Total"   value={totalPages} sub="págs" color="var(--cyan)" />
        <StatCard label="Conquistas" value={achs.length} onClick={() => onNav('achievements')} color="var(--amber)" />
      </div>

      {/* Rhythm tip */}
      {showRhythmTip && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
          ⏱ ARIA aprendeu seu ritmo: leitura ~{rhythm.leitura_media_min || 80}min, questões ~{rhythm.q20_media_min || 68}min
        </div>
      )}

      {/* Pending reviews alert */}
      {pendingReviews > 0 && (
        <div
          onClick={() => onNav('progress')}
          style={{
            background: 'var(--amber-bg)',
            border: '1px solid var(--amber)',
            borderRadius: '0.75rem',
            padding: '0.875rem 1rem',
            marginBottom: '1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '1.5rem' }}>⚡</span>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--amber)', fontSize: '0.9rem' }}>
              {pendingReviews} revisão{pendingReviews > 1 ? 'ões' : ''} pendente{pendingReviews > 1 ? 's' : ''}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Toque para revisar agora</div>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ done, label, color, onClick }) {
  const c = color || (done ? 'var(--green)' : 'var(--muted)');
  return (
    <div
      onClick={onClick}
      style={{
        background: done ? 'var(--green-bg)' : 'var(--card)',
        border: `1px solid ${c}`,
        borderRadius: '999px',
        padding: '0.25rem 0.75rem',
        fontSize: '0.75rem',
        color: c,
        fontWeight: 600,
        cursor: onClick ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
}
