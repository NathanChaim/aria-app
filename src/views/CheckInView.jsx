import { useState } from 'react';
import { calcDayType } from '../utils/agendaUtils';

const STEPS = [
  {
    key: 'sleep', title: 'Como foi seu sono?', type: 'scale',
    options: [
      { val: 1, emoji: '😫', label: 'Péssimo' },
      { val: 2, emoji: '😔', label: 'Ruim'    },
      { val: 3, emoji: '😐', label: 'Regular' },
      { val: 4, emoji: '🙂', label: 'Bom'     },
      { val: 5, emoji: '😄', label: 'Ótimo'   },
    ],
  },
  {
    key: 'energy', title: 'Qual sua energia agora?', type: 'scale',
    options: [
      { val: 1, emoji: '💀', label: 'Zero'  },
      { val: 2, emoji: '😪', label: 'Baixo' },
      { val: 3, emoji: '😑', label: 'Médio' },
      { val: 4, emoji: '💪', label: 'Bom'   },
      { val: 5, emoji: '🚀', label: 'Alto'  },
    ],
  },
  {
    key: 'dayType', title: 'Como é seu dia hoje?', type: 'choice',
    options: [
      { val: '🔴 Dia Cheio', emoji: '🔴', label: 'Dia Cheio', desc: 'Trabalho, plantão, agenda cheia' },
      { val: '🟡 Dia Médio', emoji: '🟡', label: 'Dia Médio', desc: 'Meio período ou parcial'         },
      { val: '🟢 Dia Leve',  emoji: '🟢', label: 'Dia Leve',  desc: 'Dia livre ou de folga'           },
    ],
  },
  {
    key: 'schedule', title: 'Sua agenda de hoje?', type: 'text',
    placeholder: 'Ex: Rodízio até 17h, consultório às 18h...',
  },
  {
    key: 'life', title: 'Tarefas de vida hoje?', type: 'text',
    placeholder: 'Ex: Pagar conta, ligar para mãe... (opcional)',
    optional: true,
  },
  {
    key: 'studyMethod', title: 'Método de estudo hoje?', type: 'choice',
    options: [
      { val: 'pomodoro',  emoji: '🍅', label: 'Pomodoro',   desc: '25 min foco + 5 min pausa'   },
      { val: 'ultradian', emoji: '🌊', label: 'Ultradian',  desc: '90 min foco + 20 min pausa ← recomendado' },
      { val: 'deepwork',  emoji: '💼', label: 'Deep Work',  desc: '52 min foco + 17 min pausa'  },
      { val: 'livre',     emoji: '🔓', label: 'Livre',      desc: 'Sem timer, no seu ritmo'     },
    ],
  },
];

const DAY_TYPE_MAP = {
  cheio: '🔴 Dia Cheio',
  medio: '🟡 Dia Médio',
  leve:  '🟢 Dia Leve',
};

export default function CheckInView({ onComplete, agendaToday = [] }) {
  const [step,    setStep]    = useState(0);
  const [answers, setAnswers] = useState({});
  const [textVal, setTextVal] = useState('');

  const current = STEPS[step];

  // Agenda-derived suggestion for dayType step
  const agendaSuggestion = agendaToday.length > 0 && current.key === 'dayType' ? (() => {
    const { type, label } = calcDayType(agendaToday);
    const events = [...agendaToday].sort((a, b) => a.startTime.localeCompare(b.startTime));
    const summary = events.map(e => `${e.title} ${e.startTime}–${e.endTime}`).join(' · ');
    return { val: DAY_TYPE_MAP[type], label, summary };
  })() : null;

  const advance = (val) => {
    const updated = { ...answers, [current.key]: val };
    setAnswers(updated);
    setTextVal('');
    if (step < STEPS.length - 1) {
      setTimeout(() => setStep(s => s + 1), current.type === 'scale' || current.type === 'choice' ? 350 : 0);
    } else {
      onComplete(updated);
    }
  };

  const handleTextNext = (skip = false) => {
    advance(skip ? '' : textVal);
  };

  const isLastStep = step === STEPS.length - 1;

  return (
    <div className="scroll-area animate-fadeIn" style={{ padding: '1.5rem 1rem 0' }}>
      {/* Progress bar */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '2rem' }}>
        {STEPS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: '4px', borderRadius: '999px', background: i <= step ? 'var(--primary)' : 'var(--border)', transition: 'background 0.3s' }} />
        ))}
      </div>

      {/* Back button */}
      {step > 0 && (
        <button onClick={() => { setStep(s => s - 1); setTextVal(''); }} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1rem', padding: 0 }}>
          ← Voltar
        </button>
      )}

      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.3 }}>
        {current.title}
      </h2>

      {/* Agenda suggestion banner — only on dayType step */}
      {current.key === 'dayType' && agendaSuggestion && (
        <div style={{ background: '#1e1b4b', border: '1px solid #4338ca', borderRadius: '0.75rem', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.82rem' }}>
          <div style={{ fontWeight: 700, color: '#818cf8', marginBottom: '0.25rem' }}>📅 Baseado na sua agenda:</div>
          <div style={{ color: '#c7d2fe', marginBottom: '0.25rem' }}>{agendaSuggestion.label}</div>
          <div style={{ color: '#818cf8', fontSize: '0.72rem', opacity: 0.8 }}>{agendaSuggestion.summary}</div>
          <button
            onClick={() => advance(agendaSuggestion.val)}
            style={{ marginTop: '0.625rem', background: '#4338ca', border: 'none', borderRadius: '0.5rem', color: '#fff', padding: '0.4rem 0.875rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.82rem' }}
          >
            Confirmar sugestão
          </button>
        </div>
      )}

      {/* Scale / Choice options */}
      {(current.type === 'scale' || current.type === 'choice') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {current.options.map(opt => {
            const isHighlighted = current.key === 'dayType' && agendaSuggestion?.val === opt.val;
            const isRecommended = current.key === 'studyMethod' && opt.val === 'ultradian';
            return (
              <button
                key={opt.val}
                onClick={() => advance(opt.val)}
                style={{
                  background: isHighlighted || isRecommended ? 'var(--card2)' : 'var(--card)',
                  border: `1px solid ${isHighlighted ? '#4338ca' : isRecommended ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: '0.875rem', padding: '0.875rem 1.25rem',
                  display: 'flex', alignItems: 'center', gap: '0.875rem',
                  cursor: 'pointer', transition: 'border-color 0.2s', textAlign: 'left',
                }}
              >
                <span style={{ fontSize: '1.75rem' }}>{opt.emoji}</span>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '1rem' }}>
                    {opt.label}
                    {isRecommended && <span style={{ marginLeft: '0.4rem', fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 800 }}>RECOMENDADO</span>}
                  </div>
                  {opt.desc && <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: '0.1rem' }}>{opt.desc}</div>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Text input */}
      {current.type === 'text' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <textarea
            value={textVal}
            onChange={e => setTextVal(e.target.value)}
            placeholder={current.placeholder}
            rows={3}
            style={{ resize: 'none' }}
            autoFocus
          />
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {isLastStep ? (
              <>
                <button className="btn-primary" onClick={() => handleTextNext(false)}>Gerar Meu Plano 🚀</button>
                <button className="btn-secondary" style={{ flex: '0 0 auto', width: 'auto', padding: '0.75rem 1rem' }} onClick={() => handleTextNext(true)}>Pular</button>
              </>
            ) : (
              <>
                <button className="btn-primary" onClick={() => handleTextNext(false)}>Próximo →</button>
                <button className="btn-secondary" style={{ flex: '0 0 auto', width: 'auto', padding: '0.75rem 1rem' }} onClick={() => handleTextNext(true)}>Pular</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
