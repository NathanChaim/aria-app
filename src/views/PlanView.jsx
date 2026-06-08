import { useEffect, useRef } from 'react';
import LoadingBrain from '../components/LoadingBrain';
import { XP } from '../constants/xpTable';

const TASKS = [
  { id: 'leitura',   label: '📚 Leitura feita',     xp: XP.leitura   },
  { id: 'q20',       label: '❓ 20 questões',         xp: XP.q20       },
  { id: 'q50',       label: '📝 50 questões',         xp: XP.q50       },
  { id: 'q100',      label: '🎯 100 questões',        xp: XP.q100      },
  { id: 'revisao',   label: '🔄 Revisão feita',       xp: XP.revisao   },
  { id: 'caminhada', label: '🚶 Caminhada',            xp: XP.caminhada },
  { id: 'livro',     label: '📖 Peça do livro',       xp: XP.livro     },
  { id: 'dormir',    label: '😴 Dormi antes das 23h', xp: XP.dormir    },
];

export default function PlanView({
  todayData, loading, onGeneratePlan, onMarkDone, onNav, addXP, showToast,
}) {
  const checkin = todayData?.checkin;
  const plan    = todayData?.plan;
  const done    = todayData?.done || [];

  const hasGeneratedRef = useRef(false);

  useEffect(() => {
    if (checkin && !plan && !loading && !hasGeneratedRef.current) {
      hasGeneratedRef.current = true;
      onGeneratePlan();
    }
  }, [checkin, plan, loading]);

  const hour = new Date().getHours();
  const showFeedbackBtn = hour >= 19 || done.length >= 3;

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
    <div className="scroll-area animate-fadeIn" style={{ padding: '1.25rem 1rem 0' }}>
      {/* Plan text */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <pre className="plan-text">{plan}</pre>
      </div>

      {/* Mark as done */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
          ✅ MARCAR COMO FEITO
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {TASKS.map(task => {
            const isDone = done.includes(task.id);
            return (
              <button
                key={task.id}
                onClick={() => !isDone && onMarkDone(task.id, task.xp)}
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
                <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>+{task.xp} XP</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback button */}
      {showFeedbackBtn && (
        <button className="btn-secondary" style={{ marginBottom: '0.75rem' }} onClick={() => onNav('feedback')}>
          📝 Registrar meu dia (+5 XP)
        </button>
      )}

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
