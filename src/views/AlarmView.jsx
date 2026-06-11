import { useState, useEffect } from 'react';
import { alarmService } from '../utils/alarmService';

const DAYS_LABEL = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function AlarmModal({ alarm, onSave, onClose }) {
  const [time,    setTime]    = useState(alarm?.time    || '07:00');
  const [label,   setLabel]   = useState(alarm?.label   || '');
  const [days,    setDays]    = useState(alarm?.days    || [1,2,3,4,5]);
  const [vibrate, setVibrate] = useState(alarm?.vibrate !== false);

  const toggleDay = (d) =>
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());

  const handleSave = () => {
    if (!label.trim()) return;
    onSave({ id: alarm?.id || Date.now().toString(), time, label: label.trim(), days, vibrate, active: true });
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'#000b', zIndex:100, display:'flex', alignItems:'flex-end' }} onClick={onClose}>
      <div style={{ background:'var(--card)', borderRadius:'1.25rem 1.25rem 0 0', padding:'1.5rem 1rem', width:'100%', maxHeight:'90dvh', overflowY:'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <h3 style={{ fontWeight:700, fontSize:'1.1rem' }}>⏰ {alarm ? 'Editar Alarme' : 'Novo Alarme'}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--muted)', fontSize:'1.3rem', cursor:'pointer' }}>✕</button>
        </div>

        <label style={{ display:'block', fontSize:'0.8rem', color:'var(--muted)', marginBottom:'1rem' }}>
          Horário
          <input type="time" value={time} onChange={e => setTime(e.target.value)}
            style={{ display:'block', marginTop:'0.3rem', fontSize:'1.5rem', fontFamily:'Space Mono, monospace', fontWeight:700, color:'var(--primary)', textAlign:'center', background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.5rem', padding:'0.625rem', width:'100%' }} />
        </label>

        <label style={{ display:'block', fontSize:'0.8rem', color:'var(--muted)', marginBottom:'1rem' }}>
          Descrição
          <input type="text" value={label} onChange={e => setLabel(e.target.value)} placeholder="Ex: Começar leitura"
            style={{ display:'block', marginTop:'0.3rem' }} />
        </label>

        <div style={{ marginBottom:'1rem' }}>
          <div style={{ fontSize:'0.8rem', color:'var(--muted)', marginBottom:'0.4rem' }}>Dias da semana</div>
          <div style={{ display:'flex', gap:'0.3rem' }}>
            {DAYS_LABEL.map((d, i) => (
              <button key={i} onClick={() => toggleDay(i)} style={{
                flex:1, padding:'0.4rem 0', borderRadius:'0.4rem', cursor:'pointer', fontFamily:'Outfit, sans-serif', fontSize:'0.65rem', fontWeight:700,
                background: days.includes(i) ? 'var(--primary)' : 'var(--card2)',
                border: `1px solid ${days.includes(i) ? 'var(--primary)' : 'var(--border)'}`,
                color: days.includes(i) ? '#fff' : 'var(--muted)',
              }}>{d}</button>
            ))}
          </div>
          <button onClick={() => setDays(days.length === 7 ? [] : [0,1,2,3,4,5,6])}
            style={{ marginTop:'0.4rem', background:'none', border:'none', color:'var(--primary)', fontSize:'0.75rem', cursor:'pointer', padding:0 }}>
            {days.length === 7 ? 'Desmarcar todos' : 'Todo dia'}
          </button>
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <span style={{ fontSize:'0.85rem', color:'var(--muted)' }}>📳 Vibrar</span>
          <button onClick={() => setVibrate(v => !v)} style={{
            width:'3rem', height:'1.6rem', borderRadius:'999px', border:'none', cursor:'pointer', position:'relative',
            background: vibrate ? 'var(--primary)' : 'var(--border)',
            transition:'background 0.2s',
          }}>
            <span style={{
              position:'absolute', top:'0.2rem', left: vibrate ? '1.45rem' : '0.2rem',
              width:'1.2rem', height:'1.2rem', borderRadius:'50%', background:'#fff', transition:'left 0.2s',
            }} />
          </button>
        </div>

        <button className="btn-primary" onClick={handleSave} disabled={!label.trim()}>
          Salvar Alarme
        </button>
      </div>
    </div>
  );
}

export default function AlarmView({ alarms, onSaveAlarm, onDeleteAlarm, onToggleAlarm, showToast, unlockAch, onBack }) {
  const [showModal,   setShowModal]   = useState(false);
  const [editingAlarm, setEditingAlarm] = useState(null);
  const [permGranted, setPermGranted] = useState(Notification.permission === 'granted');

  useEffect(() => {
    alarmService.startChecking(() => alarms);
    return () => {};
  }, [alarms]);

  const handleRequestPerm = async () => {
    const granted = await alarmService.requestPermission();
    setPermGranted(granted);
    if (!granted) showToast('Permissão de notificação negada', 'error');
  };

  const handleSave = (alarm) => {
    onSaveAlarm(alarm);
    setShowModal(false);
    setEditingAlarm(null);
    unlockAch?.('alarm_used');
    showToast('Alarme salvo!', 'info');
  };

  const formatDays = (days) => {
    if (!days || days.length === 0) return 'Uma vez';
    if (days.length === 7) return 'Todo dia';
    if (JSON.stringify(days) === JSON.stringify([1,2,3,4,5])) return 'Seg–Sex';
    return days.map(d => DAYS_LABEL[d]).join(' ');
  };

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop:'1.25rem', paddingLeft:'1rem', paddingRight:'1rem' }}>
      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.25rem' }}>
        <button onClick={onBack} style={{ background:'none', border:'none', color:'#a78bfa', cursor:'pointer', fontSize:'0.9rem', fontFamily:'inherit', display:'flex', alignItems:'center', gap:'0.25rem', padding:'0.25rem' }}>
          ← Voltar
        </button>
        <span style={{ fontWeight:700, color:'var(--text)', fontSize:'1rem', flex:1 }}>⏰ Despertador</span>
        <button className="btn-primary" style={{ width:'auto', padding:'0.625rem 1rem' }} onClick={() => { setEditingAlarm(null); setShowModal(true); }}>
          + Novo
        </button>
      </div>

      {!permGranted && (
        <div style={{ background:'#431407', border:'1px solid #92400e', borderRadius:'0.75rem', padding:'0.875rem', marginBottom:'1rem' }}>
          <div style={{ fontSize:'0.82rem', color:'#fcd34d', marginBottom:'0.5rem' }}>
            ⚠️ Permissão de notificação necessária para alarmes
          </div>
          <button onClick={handleRequestPerm} style={{ background:'#f59e0b', border:'none', borderRadius:'0.5rem', color:'#000', padding:'0.4rem 0.875rem', cursor:'pointer', fontFamily:'Outfit, sans-serif', fontWeight:700, fontSize:'0.82rem' }}>
            Permitir Notificações
          </button>
        </div>
      )}

      <div style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.75rem', padding:'0.75rem', marginBottom:'1rem', fontSize:'0.75rem', color:'var(--muted)' }}>
        💡 Para alarmes com a tela desligada, mantenha o app aberto em uma aba.
      </div>

      {alarms.length === 0 ? (
        <div style={{ textAlign:'center', padding:'3rem 0', color:'var(--muted)' }}>
          <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>⏰</div>
          <p style={{ fontSize:'0.9rem' }}>Nenhum alarme criado.<br />Toque em "+ Novo" para adicionar.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
          {[...alarms].sort((a, b) => a.time.localeCompare(b.time)).map(alarm => (
            <div key={alarm.id} className="card" style={{ padding:'0.875rem', opacity: alarm.active ? 1 : 0.5 }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'baseline', gap:'0.5rem' }}>
                    <span className="mono" style={{ fontSize:'1.6rem', fontWeight:700, color: alarm.active ? 'var(--primary)' : 'var(--muted)', lineHeight:1 }}>
                      {alarm.time}
                    </span>
                  </div>
                  <div style={{ fontSize:'0.82rem', fontWeight:600, marginTop:'0.2rem' }}>{alarm.label}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--muted)', marginTop:'0.1rem' }}>{formatDays(alarm.days)}</div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'0.4rem' }}>
                  {/* Toggle */}
                  <button onClick={() => onToggleAlarm(alarm.id)} style={{
                    width:'2.8rem', height:'1.5rem', borderRadius:'999px', border:'none', cursor:'pointer', position:'relative',
                    background: alarm.active ? 'var(--primary)' : 'var(--border)', transition:'background 0.2s',
                  }}>
                    <span style={{
                      position:'absolute', top:'0.15rem', left: alarm.active ? '1.35rem' : '0.15rem',
                      width:'1.2rem', height:'1.2rem', borderRadius:'50%', background:'#fff', transition:'left 0.2s',
                    }} />
                  </button>
                  <div style={{ display:'flex', gap:'0.3rem' }}>
                    <button onClick={() => { setEditingAlarm(alarm); setShowModal(true); }} style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.4rem', color:'var(--cyan)', padding:'0.3rem 0.5rem', cursor:'pointer', fontSize:'0.8rem' }}>✏️</button>
                    <button onClick={() => onDeleteAlarm(alarm.id)} style={{ background:'var(--card2)', border:'1px solid #ef444444', borderRadius:'0.4rem', color:'#ef4444', padding:'0.3rem 0.5rem', cursor:'pointer', fontSize:'0.8rem' }}>🗑</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AlarmModal
          alarm={editingAlarm}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingAlarm(null); }}
        />
      )}
    </div>
  );
}
