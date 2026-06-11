import { useMemo } from 'react';
import { getDominioLabel, getPrioritizedTopics, getCriticalTopics, calcWeightedScore } from '../utils/priorityUtils';
import { DOMINIO_CONFIG } from '../constants/dxpsiTopics';

const URGENCY_ICONS = { critico: '🔴', fraco: '🟠', instavel: '🟡', solido: '🟢', dominado: '🟢' };

export default function DxPsiAnalysisView({ dxpsiReports, onNav }) {
  const latest  = dxpsiReports?.[0] || null;
  const previous = dxpsiReports?.[1] || null;

  const prioritized = useMemo(() => latest ? getPrioritizedTopics(latest.topics) : [], [latest]);
  const critical    = useMemo(() => latest ? getCriticalTopics(latest.topics, 5) : [], [latest]);
  const weightedScore = useMemo(() => latest ? calcWeightedScore(latest.topics) : null, [latest]);
  const scoreNum = weightedScore ? parseFloat(weightedScore) : null;
  const scoreColor = scoreNum == null ? 'var(--muted)' : scoreNum >= 70 ? 'var(--green)' : scoreNum >= 50 ? 'var(--amber)' : 'var(--red)';

  const evolutions = useMemo(() => {
    if (!latest || !previous) return [];
    return latest.topics
      .map(t => {
        const prev = previous.topics.find(p => p.topic === t.topic);
        return prev ? { topic: t.topic, delta: t.dominio - prev.dominio, current: t.dominio } : null;
      })
      .filter(Boolean)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, 8);
  }, [latest, previous]);

  if (!latest) {
    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Nenhum relatório ainda</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Insira seu primeiro relatório DxPsi para ver a análise de prioridades.
        </p>
        <button className="btn-primary" onClick={() => onNav('dxpsi-report')}>
          📊 Inserir Relatório
        </button>
      </div>
    );
  }

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={() => onNav('progress')} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}>←</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>📈 Análise de Domínio</h2>
      </div>

      {/* Weighted score */}
      <div className="card" style={{ marginBottom: '1rem', textAlign: 'center' }}>
        <div className="mono" style={{ fontSize: '2.5rem', fontWeight: 700, color: scoreColor }}>{weightedScore}%</div>
        <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Score Ponderado Geral</div>
        <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: '0.4rem' }}>
          Meta para aprovação: ≥70% ·{' '}
          <span style={{ color: scoreColor, fontWeight: 700 }}>
            {scoreNum >= 70 ? '✅ Dentro da zona!' : `Faltam ${(70 - scoreNum).toFixed(1)} pontos`}
          </span>
        </div>
      </div>

      {/* Top 5 critical */}
      {critical.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            🔴 TOP 5 PARA FOCAR AGORA
          </h3>
          {critical.map((t, i) => {
            const key = getDominioLabel(t.dominio);
            const cfg = DOMINIO_CONFIG[key];
            return (
              <div key={t.topic} className="card" style={{ marginBottom: '0.5rem', borderColor: cfg.color + '55' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                      <span>{URGENCY_ICONS[key]}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.topic}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>ABP {t.prevalencia}%</span>
                      <span style={{ fontSize: '0.7rem', color: cfg.color, fontWeight: 700 }}>Domínio {t.dominio}%</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.3rem' }}>
                      Ação: {t.dominio < 40 ? '20 questões hoje (+5 XP)' : '10 questões esta semana (+5 XP)'}
                    </div>
                  </div>
                  <div className="mono" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                    {t.priorityScore?.toFixed(2)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Evolution */}
      {evolutions.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            📊 EVOLUÇÃO VS. SEMANA ANTERIOR
          </h3>
          {evolutions.map(e => (
            <div key={e.topic} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text)', flex: 1 }}>{e.topic}</span>
              <span style={{ color: e.delta > 0 ? 'var(--green)' : 'var(--red)', fontWeight: 700, flexShrink: 0, marginLeft: '0.5rem' }}>
                {e.delta > 0 ? '⬆️' : '⬇️'} {e.delta > 0 ? '+' : ''}{e.delta}pp
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Full priority map */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
          MAPA COMPLETO DE PRIORIDADES
        </h3>
        {prioritized.map(t => {
          const key = getDominioLabel(t.dominio);
          const cfg = DOMINIO_CONFIG[key];
          return (
            <div key={t.topic} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.8rem' }}>
              <span style={{ flexShrink: 0 }}>{URGENCY_ICONS[key]}</span>
              <span style={{ flex: 1, color: 'var(--text)', lineHeight: 1.3 }}>{t.topic}</span>
              <span style={{ color: 'var(--muted)', flexShrink: 0 }}>{t.prevalencia}%</span>
              <span style={{ color: cfg.color, fontWeight: 700, flexShrink: 0, minWidth: '3rem', textAlign: 'right' }}>{t.dominio}%</span>
              <span className="mono" style={{ color: 'var(--primary)', flexShrink: 0, minWidth: '3rem', textAlign: 'right', fontSize: '0.75rem' }}>
                {t.priorityScore?.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      <button className="btn-primary" style={{ marginBottom: '1rem' }} onClick={() => onNav('dxpsi-report')}>
        + Inserir Novo Relatório
      </button>
    </div>
  );
}
