import { useEffect, useRef, useState } from 'react';
import LoadingBrain from '../components/LoadingBrain';
import { XP } from '../constants/xpTable';
import { getStreakMultiplier, getMultiplierLabel } from '../utils/comboUtils';

const TASKS = [
  { id: 'leitura',   label: '📚 Leitura feita',       xp: XP.leitura_sessao  },
  { id: 'q20',       label: '❓ 20 questões',           xp: XP.q20             },
  { id: 'q50',       label: '📝 50 questões',           xp: XP.q50             },
  { id: 'q100',      label: '🎯 100 questões',          xp: XP.q100            },
  { id: 'revisao',   label: '🔄 Revisão feita',         xp: XP.revisao         },
  { id: 'caminhada', label: '🚶 Caminhada',              xp: XP.caminhada       },
  { id: 'livro',     label: '📖 Peça do livro',         xp: XP.livro           },
  { id: 'dormir',    label: '😴 Dormi antes das 23h',   xp: XP.dormir          },
  { id: 'pomodoro',  label: '🍅 Sessão Pomodoro',       xp: XP.pomodoro_completo },
];

export default function PlanView({
  todayData, loading, onGeneratePlan, onMarkDone, onNav, addXP, showToast, profile,
}) {
  const checkin = todayData?.checkin;
  const plan    = todayData?.plan;
  const done    = todayData?.done || [];

  const hasGeneratedRef  = useRef(false);
  const lastDoneCountRef = useRef(done.length);
  const [combo,    setCombo]    = useState(0);
  const [comboMsg, setComboMsg] = useState(null);

  const streak     = profile?.streak || 0;
  const multiplier = getStreakMultiplier(streak);
  const multLabel  = getMultiplierLabel(streak);

  useEffect(() => {
    if (checkin && !plan && !loading && !hasGeneratedRef.current) {
      hasGeneratedRef.current = true;
      onGeneratePlan();
    }
  }, [checkin, plan, loading]);

  // Track combo when new tasks marked done
  useEffect(() => {
    if (done.length > lastDoneCountRef.current) {
      const newCombo = done.length - lastDoneCountRef.current + combo;
      lastDoneCountRef.current = done.length;

      if (done.length >= 5 && combo < 5) {
        setCombo(5);
        addXP?.(XP.combo_5, 'Combo x5! 💥');
        setComboMsg('💥 Combo x5! +30 XP bônus!');
        setTimeout(() => setComboMsg(null), 3000);
      } else if (done.length >= 3 && combo < 3) {
        setCombo(3);
        addXP?.(XP.combo_3, 'Combo x3! 🔥');
        setComboMsg('🔥 Combo x3! +15 XP bônus!');
        setTimeout(() => setComboMsg(null), 3000);
      }
    }
  }, [done.length]);

  if (!checkin) {
    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>☀️</div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Faça seu check-in primeiro</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          ARIA precisa saber como você está para gerar seu plano do dia.
        </p>
        <button className="btn-primary" onClick={() => onNav('checkin')}>
          ☀️ Fazer Check-in (+5 XP)
        </button>
      </div>
    );
  }

  if (loading) {
    return <LoadingBrain text="ARIA está planejando seu dia..." />;
  }

  if (!plan) {
    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Pronto para seu plano?</h2>
        <button className="btn-primary" onClick={onGeneratePlan}>
          Gerar Plano do Dia 🚀
        </button>
      </div>
    );
  }

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>

      {/* Combo toast */}
      {comboMsg && (
        <div style={{
          position: 'fixed', top: '1rem', left: '50%', transform: 'translateX(-50%)',
          background: '#451a03', border: '1px solid #f59e0b', borderRadius: '0.75rem',
          padding: '0.625rem 1.25rem', zIndex: 200, fontWeight: 700, color: '#fbbf24',
          fontSize: '0.9rem', whiteSpace: 'nowrap',
        }}>
          {comboMsg}
        </div>
      )}

      {/* Multiplier badge */}
      {multLabel && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: '#451a03', border: '1px solid #92400e',
          borderRadius: '0.5rem', padding: '0.35rem 0.75rem',
          marginBottom: '0.75rem', fontSize: '0.78rem', color: '#fbbf24', fontWeight: 700,
        }}>
          {multLabel} — todo XP é multiplicado
        </div>
      )}

      {/* Plan text */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <pre className="plan-text">{plan}</pre>
      </div>

      {/* Study Timer button */}
      <button
        onClick={() => onNav('study-timer')}
        style={{
          width: '100%', background: 'linear-gradient(135deg, #1e3a5f, #1a0533)',
          border: '1px solid #3b82f6', borderRadius: '0.75rem',
          padding: '0.75rem', marginBottom: '1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
          cursor: 'pointer', color: '#93c5fd', fontFamily: 'Outfit, sans-serif',
          fontWeight: 700, fontSize: '0.88rem',
        }}
      >
        ⏱ Iniciar Sessão de Estudo
      </button>

      {/* Mark as done */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
          ✅ MARCAR COMO FEITO
          {done.length >= 3 && (
            <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#f59e0b' }}>
              🔥 {done.length} feitas
            </span>
          )}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {TASKS.map(task => {
            const isDone  = done.includes(task.id);
            const xpShown = Math.round(task.xp * multiplier);
            return (
              <button
                key={task.id}
                onClick={() => !isDone && onMarkDone(task.id, xpShown)}
                style={{
                  background: isDone ? 'var(--green-bg)' : 'var(--card)',
                  border: `1px solid ${isDone ? 'var(--green)' : 'var(--border)'}`,
                  borderRadius: '0.75rem',
                  padding: '0.75rem 0.5rem',
                  cursor: isDone ? 'default' : 'pointer',
                  color: isDone ? 'var(--green)' : 'var(--text)',
                  fontFamily: 'Outfit, sans-serif',
                  fontSize: '0.8rem',
                  fontWeight: isDone ? 700 : 500,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.25rem',
                  transition: 'all 0.2s',
                  textAlign: 'center',
                }}
              >
                <span>{isDone ? '✓ ' : ''}{task.label}</span>
                <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                  +{xpShown} XP{multiplier > 1 ? ' ×' + multiplier.toFixed(2).replace('.00','') : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback button — ALWAYS visible */}
      <button
        className="btn-secondary"
        style={{ marginBottom: '0.75rem' }}
        onClick={() => onNav('feedback')}
      >
        📝 Como foi meu dia? (+5 XP)
      </button>

      {/* Regenerate */}
      <button
        onClick={onGeneratePlan}
        style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.8rem', width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }}
      >
        🔄 Regenerar plano
      </button>
    </div>
  );
}
