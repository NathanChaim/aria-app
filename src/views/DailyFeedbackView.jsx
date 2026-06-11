import { useState } from 'react';
import { todayStr } from '../utils/dateUtils';
import { updateRhythm } from '../utils/rhythmUtils';

const ACTIVITIES = [
  { id: 'leitura',   label: '📚 Leitura'   },
  { id: 'q20',       label: '❓ 20 questões' },
  { id: 'q50',       label: '📝 50 questões' },
  { id: 'q100',      label: '🎯 100 questões'},
  { id: 'revisao',   label: '🔄 Revisão'    },
  { id: 'caminhada', label: '🚶 Caminhada'  },
  { id: 'livro',     label: '📖 Livro'      },
];

const ENERGY_OPTIONS = [
  { val: 1, emoji: '💀', label: 'Zero'  },
  { val: 2, emoji: '😪', label: 'Baixo' },
  { val: 3, emoji: '😑', label: 'Médio' },
  { val: 4, emoji: '💪', label: 'Bom'   },
  { val: 5, emoji: '🚀', label: 'Alto'  },
];

export default function DailyFeedbackView({ todayData, rhythm, onSave, onBack, addXP, showToast }) {
  const doneTasks = todayData?.done || [];
  const [feito, setFeito] = useState(doneTasks);
  const [tempoReal, setTempoReal] = useState({});
  const [impedimento, setImpedimento] = useState('');
  const [energiaFinal, setEnergiaFinal] = useState(null);
  const [nota, setNota] = useState('');

  const toggleFeito = (id) => {
    setFeito(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);
  };

  const setTempo = (id, val) => {
    setTempoReal(t => ({ ...t, [id]: val }));
  };

  const handleSave = () => {
    const feedback = { feito, tempoReal, impedimento, energiaFinal, nota };
    const newRhythm = updateRhythm(rhythm, feedback);
    onSave(feedback, newRhythm);
    addXP(5, 'Feedback do dia registrado');
    showToast('+5 XP — Feedback registrado! ARIA está aprendendo.', 'xp');
    onBack();
  };

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}>←</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>📝 Como foi seu dia?</h2>
      </div>

      {/* Q1: What did you do */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem' }}>
          O que você conseguiu fazer?
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {ACTIVITIES.map(act => (
            <label key={act.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '0.5rem', background: feito.includes(act.id) ? 'var(--green-bg)' : 'transparent', border: `1px solid ${feito.includes(act.id) ? 'var(--green)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
              <input type="checkbox" checked={feito.includes(act.id)} onChange={() => toggleFeito(act.id)} style={{ width: 'auto', padding: 0, border: 'none', background: 'none', accentColor: 'var(--green)' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: feito.includes(act.id) ? 700 : 400, color: feito.includes(act.id) ? 'var(--green)' : 'var(--text)' }}>
                {act.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Q2: Time per activity */}
      {feito.filter(id => id !== 'caminhada' && id !== 'livro').length > 0 && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem' }}>
            Quanto tempo levou? (minutos)
          </h3>
          {feito.filter(id => id !== 'caminhada' && id !== 'livro').map(id => {
            const act = ACTIVITIES.find(a => a.id === id);
            if (!act) return null;
            return (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span style={{ flex: 1, fontSize: '0.85rem' }}>{act.label}</span>
                <input
                  type="number" min="0" max="999"
                  value={tempoReal[id] || ''}
                  onChange={e => setTempo(id, Number(e.target.value))}
                  placeholder="min"
                  style={{ width: '80px', padding: '0.4rem 0.625rem', fontSize: '0.875rem' }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Q3: Impediment */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem' }}>
          Teve algum impedimento? <span style={{ fontWeight: 400, fontSize: '0.8rem' }}>(opcional)</span>
        </h3>
        <input
          value={impedimento}
          onChange={e => setImpedimento(e.target.value)}
          placeholder="Ex: Consultório atrasou 1h..."
        />
      </div>

      {/* Q4: Final energy */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Energia ao final do dia?
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
          {ENERGY_OPTIONS.map(opt => (
            <button
              key={opt.val}
              onClick={() => setEnergiaFinal(opt.val)}
              style={{
                background: energiaFinal === opt.val ? 'var(--primary)' : 'var(--card2)',
                border: `1px solid ${energiaFinal === opt.val ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: '0.625rem',
                padding: '0.5rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.2rem',
                flex: 1,
                transition: 'all 0.2s',
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>{opt.emoji}</span>
              <span style={{ fontSize: '0.6rem', color: energiaFinal === opt.val ? '#fff' : 'var(--muted)', fontWeight: 600 }}>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem' }}>
          Nota do dia <span style={{ fontWeight: 400, fontSize: '0.8rem' }}>(opcional)</span>
        </h3>
        <textarea
          value={nota}
          onChange={e => setNota(e.target.value)}
          rows={2}
          placeholder="Como foi no geral?"
        />
      </div>

      <button className="btn-primary" onClick={handleSave} style={{ marginBottom: '0.5rem' }}>
        Salvar Feedback (+5 XP)
      </button>
    </div>
  );
}
