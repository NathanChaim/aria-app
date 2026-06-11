import { useState } from 'react';
import { XP } from '../constants/xpTable';

const QUADRANTS = [
  { id: 'Q1', label: 'FAZER AGORA',  sub: 'Urgente + Importante',    color: '#ef4444', bg: '#450a0a', emoji: '🔴' },
  { id: 'Q2', label: 'AGENDAR',      sub: 'Importante + Não urgente', color: '#22c55e', bg: '#052e16', emoji: '🟢' },
  { id: 'Q3', label: 'DELEGAR',      sub: 'Urgente + Não importante', color: '#f59e0b', bg: '#451a03', emoji: '🟡' },
  { id: 'Q4', label: 'ELIMINAR',     sub: 'Não urgente + Não import.',color: '#6b7280', bg: '#1f2937', emoji: '⬜' },
];

const XP_BY_QUADRANT = {
  Q1: XP.todo_concluida_q1,
  Q2: XP.todo_concluida_q2,
  Q3: XP.todo_concluida_q3,
  Q4: XP.todo_concluida_q4,
};

const CATEGORIES = ['Estudo', 'Trabalho', 'Pessoal', 'Doméstico', 'Saúde', 'Outro'];

function AddTodoModal({ onSave, onClose }) {
  const [form, setForm] = useState({ title: '', quadrant: 'Q1', dueDate: '', category: 'Pessoal' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000b', zIndex: 100, display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div style={{ background: 'var(--card)', borderRadius: '1.25rem 1.25rem 0 0', padding: '1.5rem 1rem', width: '100%', maxHeight: '90dvh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Nova Tarefa</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.3rem', cursor: 'pointer', lineHeight: 1 }}>✕</button>
        </div>

        <input
          value={form.title}
          onChange={e => set('title', e.target.value)}
          placeholder="Título da tarefa"
          autoFocus
          style={{ marginBottom: '0.75rem' }}
        />

        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Quadrante
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginTop: '0.3rem' }}>
            {QUADRANTS.map(q => (
              <button
                key={q.id}
                onClick={() => set('quadrant', q.id)}
                style={{
                  background: form.quadrant === q.id ? q.bg : 'var(--card2)',
                  border: `1px solid ${form.quadrant === q.id ? q.color : 'var(--border)'}`,
                  borderRadius: '0.5rem', padding: '0.5rem',
                  cursor: 'pointer', textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1rem' }}>{q.emoji}</div>
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: form.quadrant === q.id ? q.color : 'var(--muted)' }}>{q.id}</div>
                <div style={{ fontSize: '0.6rem', color: 'var(--dim)' }}>{q.label}</div>
              </button>
            ))}
          </div>
        </label>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <label style={{ flex: 1, fontSize: '0.8rem', color: 'var(--muted)' }}>
            Prazo (opcional)
            <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem' }} />
          </label>
          <label style={{ flex: 1, fontSize: '0.8rem', color: 'var(--muted)' }}>
            Categoria
            <select value={form.category} onChange={e => set('category', e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.25rem', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.6rem', color: 'var(--text)', fontFamily: 'Outfit, sans-serif' }}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <button
          className="btn-primary"
          onClick={() => onSave(form)}
          disabled={!form.title.trim()}
        >
          Adicionar (+{XP_BY_QUADRANT[form.quadrant]} XP ao concluir)
        </button>
      </div>
    </div>
  );
}

export default function TodoView({ todoItems = [], setTodoItems, addXP, showToast, unlockAch }) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter,  setFilter]  = useState('active'); // active | done

  const handleAdd = (form) => {
    const newItem = {
      id:          `todo-${Date.now()}`,
      title:       form.title,
      quadrant:    form.quadrant,
      dueDate:     form.dueDate || null,
      category:    form.category,
      done:        false,
      createdAt:   new Date().toISOString().slice(0, 10),
      completedAt: null,
      xpGained:    0,
    };
    setTodoItems(prev => [...prev, newItem]);
    setShowAdd(false);
    showToast('Tarefa adicionada!', 'info');
  };

  const handleComplete = (id) => {
    setTodoItems(prev => prev.map(t => {
      if (t.id !== id || t.done) return t;
      const xp = XP_BY_QUADRANT[t.quadrant] || 2;
      addXP(xp, `Tarefa: ${t.title}`);
      // Check achievements
      const doneCnt = prev.filter(x => x.done).length + 1;
      if (doneCnt >= 10) unlockAch?.('todo_10');
      if (doneCnt >= 50) unlockAch?.('todo_50');
      return { ...t, done: true, completedAt: new Date().toISOString().slice(0, 10), xpGained: xp };
    }));
  };

  const handleDelete = (id) => {
    setTodoItems(prev => prev.filter(t => t.id !== id));
  };

  const active = todoItems.filter(t => !t.done);
  const done   = todoItems.filter(t => t.done);

  // Group active by quadrant
  const byQuadrant = QUADRANTS.map(q => ({
    ...q,
    items: active.filter(t => t.quadrant === q.id),
  }));

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={() => setFilter('active')} style={{ background: filter === 'active' ? 'var(--primary)' : 'var(--card)', border: `1px solid ${filter === 'active' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '0.5rem', padding: '0.3rem 0.75rem', color: filter === 'active' ? '#fff' : 'var(--muted)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem' }}>
            Ativas ({active.length})
          </button>
          <button onClick={() => setFilter('done')} style={{ background: filter === 'done' ? 'var(--primary)' : 'var(--card)', border: `1px solid ${filter === 'done' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '0.5rem', padding: '0.3rem 0.75rem', color: filter === 'done' ? '#fff' : 'var(--muted)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem' }}>
            Feitas ({done.length})
          </button>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{ background: 'var(--primary)', border: 'none', borderRadius: '0.5rem', color: '#fff', padding: '0.4rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.85rem' }}
        >
          + Tarefa
        </button>
      </div>

      {/* Active tasks — Eisenhower matrix */}
      {filter === 'active' && (
        <div>
          {active.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
              <p style={{ fontSize: '0.85rem' }}>Sem tarefas pendentes!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {byQuadrant.filter(q => q.items.length > 0).map(q => (
                <div key={q.id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                    <span>{q.emoji}</span>
                    <span style={{ fontWeight: 800, fontSize: '0.72rem', color: q.color, letterSpacing: '0.06em' }}>{q.label}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--dim)' }}>{q.sub}</span>
                    <span style={{ fontSize: '0.65rem', color: q.color, marginLeft: 'auto', background: q.bg, border: `1px solid ${q.color}`, borderRadius: '999px', padding: '0.05rem 0.35rem', fontWeight: 700 }}>+{XP_BY_QUADRANT[q.id]} XP</span>
                  </div>
                  {q.items.map(item => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.625rem',
                        padding: '0.625rem 0.75rem', background: q.bg,
                        border: `1px solid ${q.color}44`, borderRadius: '0.625rem',
                        marginBottom: '0.4rem',
                      }}
                    >
                      <button
                        onClick={() => handleComplete(item.id)}
                        style={{
                          width: '1.25rem', height: '1.25rem', borderRadius: '50%',
                          border: `2px solid ${q.color}`, background: 'transparent',
                          cursor: 'pointer', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.title}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>
                          {item.category}
                          {item.dueDate && <span style={{ color: new Date(item.dueDate) < new Date() ? '#ef4444' : 'var(--muted)', marginLeft: '0.4rem' }}>· {item.dueDate}</span>}
                        </div>
                      </div>
                      <button onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.85rem', padding: '0.2rem', lineHeight: 1, flexShrink: 0 }}>✕</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Done tasks */}
      {filter === 'done' && (
        <div>
          {done.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.85rem' }}>Nenhuma tarefa concluída ainda.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {[...done].reverse().map(item => {
                const q = QUADRANTS.find(x => x.id === item.quadrant);
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.5rem 0.75rem', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.625rem', opacity: 0.7 }}>
                    <span style={{ fontSize: '0.85rem' }}>✅</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.82rem', textDecoration: 'line-through', color: 'var(--muted)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--dim)' }}>
                        {q?.emoji} {item.completedAt} · +{item.xpGained} XP
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showAdd && <AddTodoModal onSave={handleAdd} onClose={() => setShowAdd(false)} />}
    </div>
  );
}
