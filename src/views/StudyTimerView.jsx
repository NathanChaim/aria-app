import { useState, useEffect, useRef, useCallback } from 'react';
import { XP } from '../constants/xpTable';

const METHODS = [
  {
    id: 'pomodoro',
    label: '🍅 Pomodoro',
    desc: '25 min foco + 5 min pausa',
    focusMin: 25,
    breakMin: 5,
    xp: XP.pomodoro_completo,
    color: '#ef4444',
  },
  {
    id: 'ultradian',
    label: '🌊 Ultradian',
    desc: '90 min foco + 20 min pausa',
    focusMin: 90,
    breakMin: 20,
    xp: XP.sessao_ultradian,
    color: '#3b82f6',
    recommended: true,
  },
  {
    id: 'deepwork',
    label: '💼 Deep Work',
    desc: '52 min foco + 17 min pausa',
    focusMin: 52,
    breakMin: 17,
    xp: XP.sessao_deep_work,
    color: '#8b5cf6',
  },
  {
    id: 'livre',
    label: '🔓 Livre',
    desc: 'Sem timer, no seu ritmo',
    focusMin: null,
    breakMin: null,
    xp: 5,
    color: '#6b7280',
  },
];

const fmt = (secs) => {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function StudyTimerView({ onBack, addXP, showToast, defaultMethod }) {
  const [phase,    setPhase]    = useState('select'); // select | focus | break | done
  const [method,   setMethod]   = useState(METHODS.find(m => m.id === defaultMethod) || METHODS[0]);
  const [topic,    setTopic]    = useState('');
  const [secs,     setSecs]     = useState(0);
  const [running,  setRunning]  = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);

  const startFocus = useCallback(() => {
    if (!method.focusMin) {
      setPhase('focus');
      setRunning(true);
      return;
    }
    setSecs(method.focusMin * 60);
    setPhase('focus');
    setRunning(true);
  }, [method]);

  const startBreak = useCallback(() => {
    setSecs(method.breakMin ? method.breakMin * 60 : 0);
    setPhase('break');
    setRunning(true);
  }, [method]);

  const handleComplete = useCallback(() => {
    setRunning(false);
    const newCount = sessions + 1;
    setSessions(newCount);
    addXP?.(method.xp, `${method.label} completo!`);

    // Vibration API
    if ('vibrate' in navigator) navigator.vibrate([300, 100, 300]);

    setPhase('done');
  }, [method, sessions, addXP]);

  // Countdown tick
  useEffect(() => {
    if (running && secs > 0 && method.focusMin) {
      intervalRef.current = setInterval(() => {
        setSecs(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            handleComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, method.focusMin]);

  // Livre mode: count up
  const livreSecs = useRef(0);
  useEffect(() => {
    if (method.id === 'livre' && running) {
      intervalRef.current = setInterval(() => {
        livreSecs.current++;
        setSecs(livreSecs.current);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, method.id]);

  const togglePause = () => setRunning(r => !r);

  const pct = method.focusMin
    ? Math.round(((method.focusMin * 60 - secs) / (method.focusMin * 60)) * 100)
    : 0;

  // ── SELECT SCREEN ──
  if (phase === 'select') {
    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '1.5rem 1rem 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.2rem', lineHeight: 1, padding: 0 }}>←</button>
          <h2 style={{ fontWeight: 700, fontSize: '1.2rem' }}>⏱ Sessão de Estudo</h2>
        </div>

        <div style={{ marginBottom: '1.25rem', fontSize: '0.85rem', color: 'var(--muted)' }}>Escolha seu método de estudo:</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {METHODS.map(m => (
            <button
              key={m.id}
              onClick={() => setMethod(m)}
              style={{
                background: method.id === m.id ? `${m.color}22` : 'var(--card)',
                border: `1px solid ${method.id === m.id ? m.color : 'var(--border)'}`,
                borderRadius: '0.875rem', padding: '1rem 1.25rem',
                display: 'flex', alignItems: 'center', gap: '0.875rem',
                cursor: 'pointer', textAlign: 'left',
              }}
            >
              <span style={{ fontSize: '1.75rem' }}>{m.label.split(' ')[0]}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: method.id === m.id ? m.color : 'var(--text)', fontSize: '0.95rem' }}>
                  {m.label.slice(2)}
                  {m.recommended && <span style={{ marginLeft: '0.4rem', fontSize: '0.62rem', color: 'var(--primary)', fontWeight: 800, background: '#2e1065', padding: '0.1rem 0.35rem', borderRadius: '999px' }}>RECOMENDADO</span>}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.1rem' }}>{m.desc}</div>
                <div style={{ fontSize: '0.72rem', color: '#a78bfa', marginTop: '0.15rem' }}>+{m.xp} XP por sessão</div>
              </div>
            </button>
          ))}
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'block', marginBottom: '0.4rem' }}>Tópico que você vai estudar (opcional)</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Ex: Transtornos Depressivos"
          />
        </div>

        <button className="btn-primary" onClick={startFocus}>
          Iniciar Sessão {method.label.split(' ')[0]}
        </button>
      </div>
    );
  }

  // ── TIMER SCREEN ──
  if (phase === 'focus' || phase === 'break') {
    const isFocus    = phase === 'focus';
    const phaseColor = isFocus ? method.color : '#22c55e';
    const displayTime = method.id === 'livre' ? fmt(secs) : fmt(secs);
    const circumference = 2 * Math.PI * 90;
    const dashOffset    = circumference - (pct / 100) * circumference;

    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>←</button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: phaseColor, fontSize: '0.85rem' }}>
              {isFocus ? '🎯 FOCO' : '☕ PAUSA'}
            </div>
            {topic && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.1rem' }}>{topic}</div>}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Sessão {sessions + 1}</div>
        </div>

        {/* Circular timer */}
        <div style={{ position: 'relative', width: 200, height: 200, marginBottom: '2rem' }}>
          <svg width="200" height="200" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="100" cy="100" r="90" fill="none" stroke="var(--border)" strokeWidth="8" />
            {method.focusMin && (
              <circle
                cx="100" cy="100" r="90" fill="none"
                stroke={phaseColor} strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            )}
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div className="mono" style={{ fontSize: '2.8rem', fontWeight: 700, color: phaseColor, lineHeight: 1 }}>
              {displayTime}
            </div>
            {method.focusMin && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>{pct}%</div>}
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button
            onClick={togglePause}
            style={{
              background: running ? '#1e3a5f' : '#052e16',
              border: `1px solid ${running ? '#3b82f6' : '#22c55e'}`,
              borderRadius: '999px', padding: '0.875rem 2rem',
              color: running ? '#93c5fd' : '#4ade80',
              fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
            }}
          >
            {running ? '⏸ Pausar' : '▶ Continuar'}
          </button>
          {method.id === 'livre' && (
            <button
              onClick={handleComplete}
              style={{
                background: '#052e16', border: '1px solid #22c55e',
                borderRadius: '999px', padding: '0.875rem 1.5rem',
                color: '#4ade80', fontFamily: 'Outfit, sans-serif',
                fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
              }}
            >
              ✓ Concluir
            </button>
          )}
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center' }}>
          {method.label} · +{method.xp} XP ao completar
        </div>
      </div>
    );
  }

  // ── DONE SCREEN ──
  if (phase === 'done') {
    return (
      <div className="scroll-area animate-fadeIn" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎯</div>
        <h2 style={{ fontWeight: 700, fontSize: '1.3rem', marginBottom: '0.5rem' }}>Sessão completa!</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          {method.label} · +{method.xp} XP ganhos
        </p>
        {sessions > 1 && (
          <div style={{ background: 'var(--card)', borderRadius: '0.75rem', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
            🔥 {sessions} sessões completadas hoje!
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            onClick={startBreak}
            style={{
              background: '#052e16', border: '1px solid #22c55e', borderRadius: '0.75rem',
              padding: '0.875rem', color: '#4ade80', fontFamily: 'Outfit, sans-serif',
              fontWeight: 700, cursor: 'pointer',
            }}
          >
            ☕ Fazer pausa ({method.breakMin}min)
          </button>
          <button
            onClick={startFocus}
            style={{
              background: `${method.color}22`, border: `1px solid ${method.color}`,
              borderRadius: '0.75rem', padding: '0.875rem', color: method.color,
              fontFamily: 'Outfit, sans-serif', fontWeight: 700, cursor: 'pointer',
            }}
          >
            🔁 Nova sessão
          </button>
          <button className="btn-secondary" onClick={onBack}>
            ✓ Encerrar
          </button>
        </div>
      </div>
    );
  }

  return null;
}
