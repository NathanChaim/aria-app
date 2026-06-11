import { useState, useCallback } from 'react';
import {
  CATEGORY_CONFIG, getMondayOfWeek, getWeekDays, toDateStr,
  formatDayLabel, isToday, calcDayType, weekHasEvents, newEventId, copyWeekEvents,
} from '../utils/agendaUtils';
import TodoView from './TodoView';

const RECURRENCE_OPTIONS = [
  { val: 'none',      label: 'Não repete'     },
  { val: 'weekly',    label: 'Toda semana'    },
  { val: 'biweekly',  label: 'Toda quinzena'  },
  { val: 'monthly',   label: 'Todo mês'       },
];

const EMPTY_EVENT = {
  title: '', startTime: '07:00', endTime: '09:00',
  category: 'estudo', recurrence: 'none',
};

function DayTypeChip({ events }) {
  if (!events?.length) return null;
  const { label } = calcDayType(events);
  return (
    <span style={{ fontSize: '0.65rem', fontWeight: 700 }}>{label}</span>
  );
}

function EventChip({ event }) {
  const cfg = CATEGORY_CONFIG[event.category] || CATEGORY_CONFIG.outro;
  return (
    <div style={{
      background: cfg.color + '22',
      border: `1px solid ${cfg.color}55`,
      borderLeft: `3px solid ${cfg.color}`,
      borderRadius: '0.3rem',
      padding: '0.2rem 0.4rem',
      fontSize: '0.7rem',
      lineHeight: 1.3,
      marginBottom: '0.2rem',
    }}>
      <div style={{ fontWeight: 700, color: cfg.color }}>{event.startTime}–{event.endTime}</div>
      <div style={{ color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {event.title}
      </div>
    </div>
  );
}

function EventModal({ event, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(event || EMPTY_EVENT);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000a', zIndex: 100,
      display: 'flex', alignItems: 'flex-end',
    }} onClick={onClose}>
      <div
        style={{ background: 'var(--card)', borderRadius: '1.25rem 1.25rem 0 0', padding: '1.5rem 1rem', width: '100%', maxHeight: '90dvh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{event ? 'Editar Compromisso' : 'Novo Compromisso'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.3rem', cursor: 'pointer', lineHeight: 1 }}>✕</button>
        </div>

        <input
          value={form.title}
          onChange={e => set('title', e.target.value)}
          placeholder="Título do compromisso"
          style={{ marginBottom: '0.75rem', fontSize: '1rem' }}
          autoFocus
        />

        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <label style={{ flex: 1, fontSize: '0.8rem', color: 'var(--muted)' }}>
            Início
            <input type="time" value={form.startTime} onChange={e => set('startTime', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem' }} />
          </label>
          <label style={{ flex: 1, fontSize: '0.8rem', color: 'var(--muted)' }}>
            Fim
            <input type="time" value={form.endTime} onChange={e => set('endTime', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem' }} />
          </label>
        </div>

        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Categoria
          <select value={form.category} onChange={e => set('category', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.625rem', color: 'var(--text)', fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem' }}>
            {Object.entries(CATEGORY_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </label>

        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
          Recorrência
          <select value={form.recurrence} onChange={e => set('recurrence', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.625rem', color: 'var(--text)', fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem' }}>
            {RECURRENCE_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
          </select>
        </label>

        <button className="btn-primary" onClick={() => onSave(form)} disabled={!form.title.trim()}>
          {event ? 'Salvar' : 'Adicionar'}
        </button>
        {event && (
          <button
            onClick={() => onDelete(event.id)}
            style={{ width: '100%', marginTop: '0.5rem', background: 'none', border: '1px solid #ef4444', borderRadius: '0.75rem', color: '#ef4444', padding: '0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}
          >
            Remover
          </button>
        )}
      </div>
    </div>
  );
}

export default function AgendaView({ agenda, onUpdateAgenda, showToast, unlockAch, todoItems = [], setTodoItems, addXP }) {
  const [activeTab,     setActiveTab]     = useState('agenda');
  const [currentMonday, setCurrentMonday] = useState(() => getMondayOfWeek(new Date()));
  const [selectedDay,   setSelectedDay]   = useState(toDateStr(new Date()));
  const [modal,         setModal]         = useState(null); // null | 'add' | event object

  const weekDays   = getWeekDays(currentMonday);
  const todayStr_  = toDateStr(new Date());
  const hasEvents  = weekHasEvents(agenda, weekDays);

  const prevMonday = () => {
    const m = new Date(currentMonday);
    m.setDate(m.getDate() - 7);
    setCurrentMonday(m);
  };
  const nextMonday = () => {
    const m = new Date(currentMonday);
    m.setDate(m.getDate() + 7);
    setCurrentMonday(m);
  };
  const goToday = () => {
    setCurrentMonday(getMondayOfWeek(new Date()));
    setSelectedDay(todayStr_);
  };

  const handleCopyPrev = () => {
    const prev = new Date(currentMonday);
    prev.setDate(prev.getDate() - 7);
    const updated = copyWeekEvents(agenda, prev, currentMonday);
    onUpdateAgenda(updated);
    showToast('Semana anterior copiada!', 'info');
  };

  const handleSaveEvent = (form) => {
    const isEdit = modal && typeof modal === 'object' && modal.id;
    const events = agenda[selectedDay] || [];
    let updated;
    if (isEdit) {
      updated = events.map(e => e.id === modal.id ? { ...e, ...form } : e);
    } else {
      updated = [...events, { id: newEventId(), ...form }];
      // Unlock agenda achievement if first event
      if (!hasEvents) unlockAch?.('agenda_week');
    }
    onUpdateAgenda({ ...agenda, [selectedDay]: updated });
    setModal(null);
    showToast(isEdit ? 'Compromisso atualizado' : 'Compromisso adicionado', 'info');
  };

  const handleDeleteEvent = (eventId) => {
    const updated = (agenda[selectedDay] || []).filter(e => e.id !== eventId);
    onUpdateAgenda({ ...agenda, [selectedDay]: updated });
    setModal(null);
    showToast('Compromisso removido', 'info');
  };

  const selectedEvents = agenda[selectedDay] || [];
  const sortedEvents   = [...selectedEvents].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const dayType        = calcDayType(selectedEvents);

  // Format week header
  const formatWeekHeader = () => {
    const end = new Date(currentMonday);
    end.setDate(end.getDate() + 6);
    const opts = { day: '2-digit', month: '2-digit' };
    return `${currentMonday.toLocaleDateString('pt-BR', opts)} – ${end.toLocaleDateString('pt-BR', opts)}`;
  };

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem' }}>
        {[
          { id: 'agenda', label: '📅 Agenda' },
          { id: 'todo',   label: `📋 To-Do${todoItems.filter(t => !t.done).length > 0 ? ` (${todoItems.filter(t => !t.done).length})` : ''}` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: activeTab === tab.id ? 'var(--primary)' : 'var(--card)',
              border: `1px solid ${activeTab === tab.id ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: '0.625rem', padding: '0.45rem 1rem',
              color: activeTab === tab.id ? '#fff' : 'var(--muted)',
              fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.82rem',
              cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Todo sub-view */}
      {activeTab === 'todo' && (
        <TodoView
          todoItems={todoItems}
          setTodoItems={setTodoItems}
          addXP={addXP}
          showToast={showToast}
          unlockAch={unlockAch}
        />
      )}

      {activeTab !== 'agenda' ? null : <>
      {/* Week navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <button onClick={prevMonday} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.5rem', color: 'var(--text)', padding: '0.4rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>←</button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{formatWeekHeader()}</div>
        </div>
        <button onClick={nextMonday} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.5rem', color: 'var(--text)', padding: '0.4rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>→</button>
      </div>

      {/* Today + copy week buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button onClick={goToday} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.5rem', color: 'var(--muted)', padding: '0.35rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '0.8rem', fontWeight: 600 }}>
          📅 Hoje
        </button>
        {!hasEvents && (
          <button onClick={handleCopyPrev} style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.5rem', color: 'var(--cyan)', padding: '0.35rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '0.8rem', fontWeight: 600 }}>
            ↙ Copiar semana anterior
          </button>
        )}
      </div>

      {/* 7-day week strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.3rem', marginBottom: '1rem' }}>
        {weekDays.map(day => {
          const { short, date } = formatDayLabel(day);
          const events          = agenda[day] || [];
          const active          = day === selectedDay;
          const today           = isToday(day);
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                background: active ? 'var(--primary)' : today ? 'var(--card2)' : 'var(--card)',
                border:     `1px solid ${active ? 'var(--primary)' : today ? '#8b5cf688' : 'var(--border)'}`,
                borderRadius: '0.625rem',
                padding: '0.4rem 0.2rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '0.62rem', color: active ? '#fff' : 'var(--muted)', fontWeight: 700 }}>{short}</span>
              <span className="mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: active ? '#fff' : today ? '#a78bfa' : 'var(--text)' }}>{date}</span>
              {events.length > 0 && (
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: active ? '#fff' : calcDayType(events).type === 'cheio' ? '#ef4444' : calcDayType(events).type === 'medio' ? '#f59e0b' : '#22c55e' }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day panel */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>
              {new Date(selectedDay + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            {selectedEvents.length > 0 && (
              <DayTypeChip events={selectedEvents} />
            )}
          </div>
          <button
            onClick={() => setModal('add')}
            style={{ background: 'var(--primary)', border: 'none', borderRadius: '0.5rem', color: '#fff', padding: '0.4rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.85rem' }}
          >
            + Evento
          </button>
        </div>

        {sortedEvents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.25rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
            Nenhum compromisso · dia livre 🟢
          </div>
        ) : (
          <div>
            {sortedEvents.map(event => (
              <div
                key={event.id}
                onClick={() => setModal(event)}
                style={{ cursor: 'pointer' }}
              >
                <EventChip event={event} />
              </div>
            ))}
            <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'var(--card2)', borderRadius: '0.5rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
              {dayType.label} · ~{dayType.questoes} questões recomendadas
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <EventModal
          event={modal === 'add' ? null : modal}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          onClose={() => setModal(null)}
        />
      )}
      </>}
    </div>
  );
}
