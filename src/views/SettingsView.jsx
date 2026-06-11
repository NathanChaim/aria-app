import { useState } from 'react';
import { REWARDS, RARITY_CONFIG, checkRewardUnlocked } from '../constants/rewards';

const AVATARS = ['🧠', '🎯', '🔬', '💊', '🩺', '📚', '⚡', '🏆', '💎', '👑', '🚀', '🌟'];
const STUDY_METHODS = [
  { id: 'pomodoro',  label: '🍅 Pomodoro',  desc: '25+5 min' },
  { id: 'ultradian', label: '🌊 Ultradian', desc: '90+20 min' },
  { id: 'deepwork',  label: '💼 Deep Work', desc: '52+17 min' },
  { id: 'livre',     label: '🔓 Livre',     desc: 'Sem timer'  },
];

const MODAL_OVERLAY = { position: 'fixed', inset: 0, background: '#000c', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' };
const MODAL_BOX     = { background: 'var(--card)', borderRadius: '1rem', padding: '1.5rem', maxWidth: '360px', width: '100%' };

export default function SettingsView({
  profile, onUpdateProfile, rewards = { unlocked: [], used: [] },
  onMarkRewardUsed, onBack, onReset, onNav,
}) {
  const [activeSection, setActiveSection] = useState('perfil');
  const [resetStep,     setResetStep]     = useState(0);
  const [resetInput,    setResetInput]    = useState('');
  const [name, setName] = useState(profile?.name || 'Nathan');
  const [avatar, setAvatar] = useState(profile?.avatar || '🧠');
  const [studyMethod, setStudyMethod] = useState(profile?.defaultStudyMethod || 'ultradian');

  const handleFinalReset = async () => {
    const keysToDelete = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('aria_')) keysToDelete.push(key);
    }
    keysToDelete.forEach(key => localStorage.removeItem(key));

    try {
      await new Promise((resolve, reject) => {
        const req = indexedDB.deleteDatabase('aria_pdfs');
        req.onsuccess = resolve;
        req.onerror   = reject;
        req.onblocked = resolve;
      });
    } catch (e) {
      console.warn('IndexedDB não encontrado ou erro ao deletar:', e);
    }

    window.location.href = '/';
  };

  const handleSaveProfile = () => {
    onUpdateProfile?.({ name, avatar, defaultStudyMethod: studyMethod });
  };

  // Rewards tab
  const rewardState = {
    streak:    profile?.streak || 0,
    chapters:  0,
    xp:        profile?.xp || 0,
    level:     profile?.lv || 1,
  };
  const unlockedIds = rewards?.unlocked || [];
  const usedIds     = rewards?.used || [];

  const allUnlocked = REWARDS.filter(r => unlockedIds.includes(r.id));
  const allUsed     = REWARDS.filter(r => usedIds.includes(r.id));
  const available   = allUnlocked.filter(r => !usedIds.includes(r.id));
  const upcoming    = REWARDS.filter(r => !unlockedIds.includes(r.id) && checkRewardUnlocked(r, rewardState));

  const SECTIONS = [
    { id: 'perfil',     label: '👤 Perfil'        },
    { id: 'rewards',    label: '🎁 Recompensas'   },
    { id: 'sobre',      label: 'ℹ️ Sobre'          },
    { id: 'perigo',     label: '🗑 Perigo'         },
  ];

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.2rem', padding: 0, lineHeight: 1 }}>←</button>
        <h2 style={{ fontWeight: 700, fontSize: '1.3rem' }}>⚙️ Configurações</h2>
      </div>

      {/* Quick nav cards */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button onClick={() => onNav?.('alarm')} style={{ flex:1, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'0.75rem', padding:'0.75rem', cursor:'pointer', textAlign:'center', fontFamily:'Outfit, sans-serif' }}>
          <div style={{ fontSize:'1.5rem' }}>⏰</div>
          <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--muted)', marginTop:'0.2rem' }}>Despertador</div>
        </button>
        <button onClick={() => onNav?.('performance')} style={{ flex:1, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'0.75rem', padding:'0.75rem', cursor:'pointer', textAlign:'center', fontFamily:'Outfit, sans-serif' }}>
          <div style={{ fontSize:'1.5rem' }}>📊</div>
          <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--muted)', marginTop:'0.2rem' }}>Desempenho</div>
        </button>
      </div>

      {/* Section tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            style={{
              background: activeSection === s.id ? 'var(--primary)' : 'var(--card)',
              border: `1px solid ${activeSection === s.id ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: '0.5rem', padding: '0.4rem 0.75rem',
              color: activeSection === s.id ? '#fff' : 'var(--muted)',
              fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem',
              cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ── PERFIL ── */}
      {activeSection === 'perfil' && (
        <div>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem', fontWeight: 700 }}>Nome</div>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" style={{ marginBottom: '1rem' }} />

            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem', fontWeight: 700 }}>Avatar</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              {AVATARS.map(a => (
                <button
                  key={a}
                  onClick={() => setAvatar(a)}
                  style={{
                    fontSize: '1.5rem', padding: '0.35rem',
                    background: avatar === a ? 'var(--primary)' : 'var(--card2)',
                    border: `1px solid ${avatar === a ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: '0.5rem', cursor: 'pointer',
                  }}
                >
                  {a}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem', fontWeight: 700 }}>Método de estudo padrão</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
              {STUDY_METHODS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setStudyMethod(m.id)}
                  style={{
                    background: studyMethod === m.id ? 'var(--card2)' : 'transparent',
                    border: `1px solid ${studyMethod === m.id ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: '0.625rem', padding: '0.5rem 0.875rem',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    cursor: 'pointer', color: 'var(--text)',
                    fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
                  }}
                >
                  <span>{m.label}</span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{m.desc}</span>
                </button>
              ))}
            </div>

            <button className="btn-primary" onClick={handleSaveProfile}>Salvar Perfil</button>
          </div>
        </div>
      )}

      {/* ── RECOMPENSAS ── */}
      {activeSection === 'rewards' && (
        <div>
          {available.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#4ade80', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>✅ DISPONÍVEIS PARA USAR</h3>
              {available.map(r => {
                const rc = RARITY_CONFIG[r.rarity] || RARITY_CONFIG.comum;
                return (
                  <div key={r.id} className="card" style={{ marginBottom: '0.5rem', borderColor: rc.color }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '2rem' }}>{r.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.desc}</div>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, color: rc.color, background: rc.bg, padding: '0.1rem 0.35rem', borderRadius: '999px', marginTop: '0.25rem', display: 'inline-block' }}>
                          {rc.label}
                        </span>
                      </div>
                      <button
                        onClick={() => onMarkRewardUsed?.(r.id)}
                        style={{
                          background: '#052e16', border: '1px solid #22c55e', borderRadius: '0.5rem',
                          color: '#4ade80', padding: '0.35rem 0.75rem', cursor: 'pointer',
                          fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
                        }}
                      >
                        Usar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {upcoming.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f59e0b', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>🎯 PRESTES A DESBLOQUEAR</h3>
              {upcoming.map(r => {
                const rc = RARITY_CONFIG[r.rarity] || RARITY_CONFIG.comum;
                return (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '1.5rem' }}>{r.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{r.title}</div>
                      <span style={{ fontSize: '0.62rem', color: rc.color }}>{rc.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {allUsed.length > 0 && (
            <div>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--muted)', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>✓ UTILIZADAS</h3>
              {allUsed.map(r => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', opacity: 0.6 }}>
                  <span style={{ fontSize: '1.3rem' }}>{r.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', textDecoration: 'line-through' }}>{r.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{r.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {available.length === 0 && upcoming.length === 0 && allUsed.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🎁</div>
              <p style={{ fontSize: '0.85rem' }}>Continue estudando para desbloquear recompensas!</p>
            </div>
          )}
        </div>
      )}

      {/* ── SOBRE ── */}
      {activeSection === 'sobre' && (
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🧠</div>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>ARIA</h3>
            <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>Assistente de Residência e Inteligência Ativa</div>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.7 }}>
            <div style={{ marginBottom: '0.4rem' }}>📱 Versão 2.0.0</div>
            <div style={{ marginBottom: '0.4rem' }}>🎯 Meta: ABP 15/10/2026</div>
            <div style={{ marginBottom: '0.4rem' }}>📚 105 capítulos • 3 livros</div>
            <div style={{ marginBottom: '0.4rem' }}>📊 30 tópicos DxPsi monitorados</div>
            <div style={{ marginBottom: '0.4rem' }}>🏆 {Object.keys(REWARDS).length}+ recompensas disponíveis</div>
          </div>
        </div>
      )}

      {/* ── ZONA DE PERIGO ── */}
      {activeSection === 'perigo' && (
        <div>
          <div className="card" style={{ borderColor: '#ef4444' }}>
            <h3 style={{ fontWeight: 700, color: '#ef4444', marginBottom: '0.75rem' }}>⚠️ Zona de Perigo</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1rem', lineHeight: 1.5 }}>
              Resetar o app apagará TODOS os dados: XP, streak, capítulos, revisões, resumos e histórico. Esta ação é <strong style={{ color: '#ef4444' }}>IRREVERSÍVEL</strong>.
            </p>
            <button
              onClick={() => setResetStep(1)}
              style={{
                width: '100%', background: 'transparent', border: '1px solid #ef4444',
                borderRadius: '0.625rem', padding: '0.75rem', color: '#ef4444',
                fontFamily: 'Outfit, sans-serif', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem',
              }}
            >
              🗑 Resetar Todo o Progresso
            </button>
          </div>
        </div>
      )}

      {/* Reset — modal 1 */}
      {resetStep === 1 && (
        <div style={MODAL_OVERLAY}>
          <div style={MODAL_BOX}>
            <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '0.75rem' }}>⚠️</div>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', textAlign: 'center' }}>Tem certeza?</h3>
            <p style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '1.25rem', textAlign: 'center', lineHeight: 1.5 }}>
              Isso apagará TODO o seu progresso: XP, conquistas, capítulos, resumos, agenda e revisões. Esta ação é <strong>IRREVERSÍVEL</strong>.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setResetStep(2)} style={{ flex: 1, background: '#ef4444', border: 'none', borderRadius: '0.625rem', color: '#fff', padding: '0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                Sim, quero apagar
              </button>
              <button onClick={() => setResetStep(0)} className="btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset — modal 2 */}
      {resetStep === 2 && (
        <div style={MODAL_OVERLAY}>
          <div style={MODAL_BOX}>
            <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '0.75rem' }}>🚨</div>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', textAlign: 'center' }}>Segunda confirmação</h3>
            <div style={{ background: 'var(--card2)', borderRadius: '0.625rem', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.82rem', lineHeight: 1.7 }}>
              <div>💀 {profile?.xp?.toLocaleString('pt-BR') || 0} XP perdidos</div>
              <div>📅 {profile?.streak || 0} dias de streak perdidos</div>
              <div>📚 Todo progresso de capítulos perdido</div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setResetStep(3)} style={{ flex: 1, background: '#ef4444', border: 'none', borderRadius: '0.625rem', color: '#fff', padding: '0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                Sim, tenho certeza
              </button>
              <button onClick={() => setResetStep(0)} className="btn-secondary" style={{ flex: 1 }}>Não, voltar</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset — modal 3 (confirmação final) */}
      {resetStep === 3 && (
        <div style={MODAL_OVERLAY}>
          <div style={MODAL_BOX}>
            <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '0.75rem' }}>💣</div>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', textAlign: 'center' }}>Confirmação final</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
              Digite <strong style={{ color: '#ef4444' }}>APAGAR</strong> para confirmar:
            </p>
            <input
              value={resetInput}
              onChange={e => setResetInput(e.target.value)}
              placeholder="APAGAR"
              style={{ marginBottom: '1rem', fontFamily: 'monospace' }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleFinalReset}
                disabled={resetInput !== 'APAGAR'}
                style={{
                  flex: 1, background: resetInput === 'APAGAR' ? '#ef4444' : 'var(--card2)',
                  border: 'none', borderRadius: '0.625rem', color: '#fff',
                  padding: '0.75rem', cursor: resetInput === 'APAGAR' ? 'pointer' : 'not-allowed',
                  fontFamily: 'Outfit, sans-serif', fontWeight: 700, opacity: resetInput === 'APAGAR' ? 1 : 0.5,
                }}
              >
                APAGAR TUDO
              </button>
              <button onClick={() => { setResetStep(0); setResetInput(''); }} className="btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
