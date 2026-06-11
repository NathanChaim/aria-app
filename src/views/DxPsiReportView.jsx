import { useState } from 'react';
import { DXPSI_TOPICS_DEFAULT, DOMINIO_CONFIG } from '../constants/dxpsiTopics';
import { getDominioLabel, calcPriority } from '../utils/priorityUtils';
import { generateTopicReviews } from '../utils/topicReviewGenerator';
import { todayStr, formatShortDate } from '../utils/dateUtils';

const SINAL_OPTIONS = ['sem dados', 'muito fraco', 'fraco', 'moderado', 'forte'];
const SINAL_SCORES = { 'sem dados': 0, 'muito fraco': 1, 'fraco': 2, 'moderado': 3, 'forte': 4 };

function DominioBadge({ val }) {
  if (!val && val !== 0) return null;
  const key = getDominioLabel(Number(val));
  const cfg = DOMINIO_CONFIG[key];
  return (
    <span style={{
      background: `${cfg.color}22`,
      color: cfg.color,
      border: `1px solid ${cfg.color}66`,
      borderRadius: '999px',
      padding: '0.1rem 0.5rem',
      fontSize: '0.7rem',
      fontWeight: 700,
    }}>
      {cfg.label} {val}%
    </span>
  );
}

export default function DxPsiReportView({ dxpsiReports, onSave, onNav, addXP, showToast }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() =>
    DXPSI_TOPICS_DEFAULT.map(t => ({
      topic: t.topic,
      prevalencia: t.prevalencia,
      dominio: '',
      sinal: 'moderado',
      sinalScore: 3,
      tentativas: '',
      ultimaPratica: '',
    }))
  );
  const [notas, setNotas] = useState('');

  const setField = (i, key, val) => {
    setForm(f => f.map((item, idx) => {
      if (idx !== i) return item;
      const updated = { ...item, [key]: val };
      if (key === 'sinal') updated.sinalScore = SINAL_SCORES[val] ?? 3;
      return updated;
    }));
  };

  const handleSave = () => {
    const topics = form
      .filter(t => t.dominio !== '')
      .map(t => ({
        topic: t.topic,
        prevalencia: t.prevalencia,
        dominio: Number(t.dominio),
        dominioLabel: getDominioLabel(Number(t.dominio)),
        sinal: t.sinal,
        sinalScore: t.sinalScore,
        tentativas: t.tentativas ? Number(t.tentativas) : null,
        ultimaPratica: t.ultimaPratica ? Number(t.ultimaPratica) : 0,
        acertos: null,
      }));

    if (topics.length === 0) {
      showToast('Preencha pelo menos um tópico', 'error');
      return;
    }

    const report = {
      id: todayStr(),
      date: todayStr(),
      topics,
      totalQuestoes: null,
      mediaGeral: topics.length
        ? Math.round(topics.reduce((s, t) => s + t.dominio, 0) / topics.length)
        : 0,
      notas,
    };

    const topicRevs = generateTopicReviews(report);
    onSave(report, topicRevs);
    addXP(15, 'Relatório DxPsi inserido');
    showToast('+15 XP — Relatório processado! Plano atualizado.', 'xp');
    setOpen(false);
    onNav('dxpsi-analysis');
  };

  const latest = dxpsiReports?.[0];

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={() => onNav('progress')} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}>←</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, flex: 1 }}>📊 Relatório DxPsi</h2>
        {latest && <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Último: {formatShortDate(latest.date)}</span>}
      </div>

      {!open && (
        <>
          <div className="card" style={{ marginBottom: '1rem', background: 'rgba(34,211,238,0.05)', borderColor: 'rgba(34,211,238,0.3)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 }}>
              Abra o DxPsi → veja seu Mapa de Domínio → insira os dados de cada tópico aqui. Faça isso 1x por semana. A ARIA usa esses dados para priorizar o que você mais precisa estudar.
            </p>
          </div>
          <button className="btn-primary" style={{ marginBottom: '1rem' }} onClick={() => setOpen(true)}>
            + Inserir Relatório da Semana
          </button>
        </>
      )}

      {open && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '1rem', letterSpacing: '0.05em' }}>
            MAPA DE DOMÍNIO
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {form.map((item, i) => (
              <div key={item.topic} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, flex: 1, lineHeight: 1.3 }}>{item.topic}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem', flexShrink: 0 }}>
                    <span style={{ background: 'var(--card2)', color: 'var(--muted)', fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '999px' }}>
                      ABP {item.prevalencia}%
                    </span>
                    <DominioBadge val={item.dominio} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>Domínio % *</label>
                    <input
                      type="number" min="0" max="100"
                      value={item.dominio}
                      onChange={e => setField(i, 'dominio', e.target.value)}
                      placeholder="0–100"
                      style={{ padding: '0.4rem 0.625rem', fontSize: '0.875rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>Sinal *</label>
                    <select value={item.sinal} onChange={e => setField(i, 'sinal', e.target.value)} style={{ padding: '0.4rem 0.625rem', fontSize: '0.85rem' }}>
                      {SINAL_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>Tentativas</label>
                    <input type="number" min="0" value={item.tentativas} onChange={e => setField(i, 'tentativas', e.target.value)} placeholder="opcional" style={{ padding: '0.4rem 0.625rem', fontSize: '0.875rem' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>Última prática (dias)</label>
                    <input type="number" min="0" value={item.ultimaPratica} onChange={e => setField(i, 'ultimaPratica', e.target.value)} placeholder="dias atrás" style={{ padding: '0.4rem 0.625rem', fontSize: '0.875rem' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'block', marginBottom: '0.4rem' }}>Notas da semana (opcional)</label>
            <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2} placeholder="Ex: Semana pesada, fiz mais farmacologia..." />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button className="btn-primary" onClick={handleSave}>Salvar e Analisar</button>
            <button className="btn-secondary" style={{ width: 'auto', padding: '0.75rem 1rem' }} onClick={() => setOpen(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {/* Previous reports */}
      {dxpsiReports?.length > 0 && (
        <div>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            RELATÓRIOS ANTERIORES
          </h3>
          {dxpsiReports.map(rep => {
            const top3 = [...(rep.topics || [])].sort((a, b) => a.dominio - b.dominio).slice(0, 3);
            return (
              <div key={rep.id} className="card" style={{ marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{formatShortDate(rep.date)}</span>
                  <span className="mono" style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{rep.mediaGeral}% média</span>
                </div>
                {top3.map(t => (
                  <div key={t.topic} style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.2rem' }}>
                    🔴 {t.topic} — {t.dominio}%
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
