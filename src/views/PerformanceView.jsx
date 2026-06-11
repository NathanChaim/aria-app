import { useMemo, useState } from 'react';
import { ACHIEVEMENTS } from '../constants/achievements';
import { BOOKS_CONFIG } from '../constants/chapters';
import { LEVELS } from '../constants/levels';
import { calcWeightedScore } from '../utils/priorityUtils';

const FILTER_GROUPS = [
  { id: 'all',    label: 'Todas'    },
  { id: 'streak', label: 'Streak'   },
  { id: 'ch',     label: 'Estudo'   },
  { id: 'q',      label: 'Questões' },
  { id: 'water',  label: 'Hábitos'  },
  { id: 'dxpsi',  label: 'DxPsi'    },
  { id: 'video',  label: 'Vídeos'   },
];

const matchesFilter = (ach, filter) => filter === 'all' || ach.id.startsWith(filter);

// ── Helpers ──────────────────────────────────────────────────────────────────

const getDateStr = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

const getDayRange = (start, end) => {
  const days = [];
  for (let i = start; i <= end; i++) days.push(getDateStr(i));
  return days;
};

const heatColor = (xp) => {
  if (!xp || xp === 0) return '#1a1a2e';
  if (xp < 50)  return '#1e3a5f';
  if (xp < 150) return '#166534';
  if (xp < 300) return '#854d0e';
  return '#7f1d1d';
};

// ── Journey Map ───────────────────────────────────────────────────────────────

function JourneyMap({ currentLv }) {
  return (
    <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.875rem' }}>🗺 JORNADA — 15 NÍVEIS</div>
      <div style={{ overflowX: 'auto', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, minWidth: 'max-content' }}>
          {LEVELS.map((lv, i) => {
            const done    = lv.lv < currentLv;
            const current = lv.lv === currentLv;
            const future  = lv.lv > currentLv;
            return (
              <div key={lv.lv} style={{ display: 'flex', alignItems: 'center' }}>
                {/* Node */}
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
                  position: 'relative',
                }}>
                  <div style={{
                    width: current ? '2.6rem' : '2rem',
                    height: current ? '2.6rem' : '2rem',
                    borderRadius: '50%',
                    background: done ? '#7c3aed' : current ? '#1a0533' : '#1a1a2e',
                    border: current ? '2.5px solid #a78bfa' : done ? '2px solid #7c3aed' : '1.5px solid #2d2d4a',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: current ? '1.15rem' : '0.9rem',
                    boxShadow: current ? '0 0 12px #a78bfa88' : 'none',
                    animation: current ? 'lvlPulse 2s ease-in-out infinite' : 'none',
                    transition: 'all 0.3s',
                    flexShrink: 0,
                  }}>
                    {future ? '🔒' : lv.icon}
                  </div>
                  <div style={{
                    fontSize: current ? '0.55rem' : '0.48rem',
                    color: done ? '#a78bfa' : current ? '#e9d5ff' : '#3d3d6a',
                    fontWeight: current ? 700 : 400,
                    textAlign: 'center',
                    maxWidth: '3rem',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}>
                    {current ? `Lv.${lv.lv}` : `${lv.lv}`}
                  </div>
                </div>

                {/* Connector line (not after last) */}
                {i < LEVELS.length - 1 && (
                  <div style={{
                    width: '1.5rem', height: '2px',
                    background: done ? 'linear-gradient(90deg,#7c3aed,#7c3aed88)' : '#1a1a2e',
                    flexShrink: 0,
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
        Nível atual: <span style={{ color: '#a78bfa', fontWeight: 700 }}>
          {LEVELS.find(l => l.lv === currentLv)?.name || ''}
        </span>
      </div>
      <style>{`@keyframes lvlPulse{0%,100%{box-shadow:0 0 10px #a78bfa77}50%{box-shadow:0 0 20px #a78bfacc}}`}</style>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────

export default function PerformanceView({
  profile, achs, chapters, dxpsiReports, pdfMeta, queue, topicReviews, rewards,
  dailyStats,
  onBack, unlockAch,
}) {
  const [achFilter,    setAchFilter]    = useState('all');
  const [selectedAch,  setSelectedAch]  = useState(null);

  const unlockedIds = new Set(achs.map(a => a.id));
  const currentLv   = profile?.lv || 1;

  // Book stats
  const bookStats = useMemo(() => BOOKS_CONFIG.map(b => {
    const data = chapters?.[b.key] || {};
    const done = b.chapters.filter(c => data[c.id]?.status === 'done').length;
    const pagesRead = b.chapters.reduce((s, c) => {
      if (data[c.id]?.status === 'done') return s + (c.pages || 0);
      if (data[c.id]?.status === 'reading') return s + Math.max(0, (c.pages || 0) - (data[c.id].pagesLeft || 0));
      return s;
    }, 0);
    return { ...b, done, pagesRead };
  }), [chapters]);

  const totalChapters  = bookStats.reduce((s, b) => s + b.done, 0);
  const totalPages     = bookStats.reduce((s, b) => s + b.pagesRead, 0);
  const totalReviews   = (queue || []).filter(r => r.done).length + (topicReviews || []).filter(r => r.done).length;
  const memberSince    = achs.find(a => a.id === 'first_checkin' || a.id === 'streak_1')?.at;

  // ── Week comparison ─────────────────────────────────────────────────────
  const { thisWeekXP, lastWeekXP, weekDelta, weekDeltaSign } = useMemo(() => {
    const stats = dailyStats || {};
    const this7  = getDayRange(0, 6).reduce((s, d) => s + (stats[d]?.xp || 0), 0);
    const last7  = getDayRange(7, 13).reduce((s, d) => s + (stats[d]?.xp || 0), 0);
    const delta  = last7 > 0 ? Math.round(((this7 - last7) / last7) * 100) : null;
    return { thisWeekXP: this7, lastWeekXP: last7, weekDelta: delta, weekDeltaSign: delta >= 0 ? '+' : '' };
  }, [dailyStats]);

  const maxWeekXP = Math.max(thisWeekXP, lastWeekXP, 1);

  // ── 30-day heatmap ──────────────────────────────────────────────────────
  const heatmapDays = useMemo(() => {
    const stats = dailyStats || {};
    return getDayRange(0, 29).reverse().map(d => ({
      date: d,
      xp:   stats[d]?.xp || 0,
      day:  new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.',''),
    }));
  }, [dailyStats]);

  // ── Perfect days (14 days) ──────────────────────────────────────────────
  const { perfectCount, perfectDots } = useMemo(() => {
    const stats  = dailyStats || {};
    const days14 = getDayRange(0, 13);
    const dots   = days14.map(d => {
      const s = stats[d];
      return s?.checkin && s?.plan && s?.feedback;
    });
    return { perfectCount: dots.filter(Boolean).length, perfectDots: dots };
  }, [dailyStats]);

  // ── Approval projection ─────────────────────────────────────────────────
  const projection = useMemo(() => {
    const d0 = dxpsiReports?.[0];
    const d1 = dxpsiReports?.[1];
    if (!d0) return null;

    const score0 = parseFloat(calcWeightedScore(d0.topics));
    const daysToABP = Math.max(1, Math.ceil((new Date('2026-10-15') - new Date()) / 86400000));
    const weeksLeft = daysToABP / 7;

    if (d1) {
      const score1    = parseFloat(calcWeightedScore(d1.topics));
      const daysDiff  = Math.max(1, Math.ceil((new Date(d0.date) - new Date(d1.date)) / 86400000));
      const weekGain  = (score0 - score1) / (daysDiff / 7);
      const projected = Math.min(100, score0 + weekGain * weeksLeft);
      return {
        current:   score0.toFixed(1),
        weekGain:  weekGain.toFixed(1),
        projected: projected.toFixed(1),
        ok:        projected >= 70,
      };
    }

    return { current: score0.toFixed(1), weekGain: null, projected: null, ok: score0 >= 70 };
  }, [dxpsiReports]);

  // ── Achievement gallery ─────────────────────────────────────────────────
  const nextAchs       = useMemo(() => ACHIEVEMENTS.filter(a => !unlockedIds.has(a.id) && a.xp > 0).slice(0, 5), [unlockedIds]);
  const filteredAchs   = ACHIEVEMENTS.filter(a => matchesFilter(a, achFilter));

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.3rem', cursor: 'pointer', padding: 0 }}>←</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>📊 Meu Desempenho</h2>
      </div>

      {/* 1. Profile card */}
      <div className="card card-glow" style={{ marginBottom: '1rem', textAlign: 'center', padding: '1.25rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.25rem' }}>{profile?.avatar || '🧠'}</div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{profile?.name || 'Nathan'}</div>
        <div style={{ color: 'var(--primary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
          Nível {profile?.lv || 1} — {profile?.levelName || ''}
        </div>
        {memberSince && (
          <div style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: '0.3rem' }}>
            Membro desde {new Date(memberSince).toLocaleDateString('pt-BR')}
          </div>
        )}
      </div>

      {/* 2. Journey Map */}
      <JourneyMap currentLv={currentLv} />

      {/* 3. Stats grid */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>📈 ESTATÍSTICAS</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
          {[
            { icon: '🔥', label: 'Streak atual',   val: `${profile?.streak || 0} dias`                     },
            { icon: '📚', label: 'Capítulos lidos', val: `${totalChapters}`                                 },
            { icon: '📖', label: 'Páginas lidas',   val: totalPages.toLocaleString('pt-BR')                 },
            { icon: '🔄', label: 'Revisões feitas', val: `${totalReviews}`                                  },
            { icon: '📄', label: 'Resumos PDF',      val: `${pdfMeta?.length || 0}`                         },
            { icon: '⚡', label: 'XP total',         val: `${(profile?.xp || 0).toLocaleString('pt-BR')}`  },
            { icon: '📅', label: 'Dias estudados',   val: `${profile?.totalDays || 0}`                      },
            { icon: '🏅', label: 'Conquistas',       val: `${achs.length}/${ACHIEVEMENTS.filter(a => a.xp > 0).length}` },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', marginBottom: '0.1rem' }}>{s.icon}</div>
              <div className="mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--cyan)' }}>{s.val}</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: '0.1rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Week comparison */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>📅 ESTA SEMANA VS PASSADA</div>
        {[
          { label: 'Esta semana', xp: thisWeekXP, highlight: true },
          { label: 'Semana passada', xp: lastWeekXP, highlight: false },
        ].map(row => (
          <div key={row.label} style={{ marginBottom: '0.625rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '0.78rem', color: row.highlight ? 'var(--text)' : 'var(--muted)' }}>{row.label}</span>
              <span className="mono" style={{ fontSize: '0.75rem', color: row.highlight ? 'var(--cyan)' : 'var(--muted)', fontWeight: 700 }}>
                {row.xp.toLocaleString('pt-BR')} XP
                {row.highlight && weekDelta !== null && (
                  <span style={{ marginLeft: '0.4rem', color: weekDelta >= 0 ? '#22c55e' : '#ef4444', fontSize: '0.7rem' }}>
                    ({weekDeltaSign}{weekDelta}%)
                  </span>
                )}
              </span>
            </div>
            <div style={{ height: '5px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.round((row.xp / maxWeekXP) * 100)}%`,
                background: row.highlight ? 'linear-gradient(90deg, #8b5cf6, #22d3ee)' : '#3d4568',
                borderRadius: '999px',
                transition: 'width 0.5s',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* 5. 30-day heatmap */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>🗓 MAPA DE CALOR — 30 DIAS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '3px' }}>
          {heatmapDays.map(d => (
            <div
              key={d.date}
              title={`${d.date}: ${d.xp} XP`}
              style={{
                height: '1.5rem',
                borderRadius: '3px',
                background: heatColor(d.xp),
                border: '1px solid #ffffff08',
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {[
            { color: '#1a1a2e', label: '0' },
            { color: '#1e3a5f', label: '1–50' },
            { color: '#166534', label: '51–150' },
            { color: '#854d0e', label: '151–300' },
            { color: '#7f1d1d', label: '300+' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: l.color, border: '1px solid #ffffff08' }} />
              <span style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>{l.label} XP</span>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Dias perfeitos */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)' }}>⭐ DIAS PERFEITOS (14 dias)</div>
          <span className="mono" style={{ fontSize: '0.75rem', color: perfectCount >= 10 ? '#22c55e' : perfectCount >= 7 ? '#f59e0b' : '#ef4444', fontWeight: 700 }}>
            {perfectCount}/14
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
          {perfectDots.map((ok, i) => (
            <span key={i} style={{ fontSize: '1rem' }}>{ok ? '✅' : '❌'}</span>
          ))}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.4rem' }}>
          Dia perfeito = check-in + plano + feedback registrado
        </div>
      </div>

      {/* 7. Projeção de aprovação */}
      {projection && (
        <div className="card" style={{ marginBottom: '1rem', background: projection.ok ? 'linear-gradient(135deg, var(--card), #052e16)' : 'linear-gradient(135deg, var(--card), #1a0005)', border: `1px solid ${projection.ok ? '#16a34a' : '#7f1d1d'}` }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: projection.ok ? '#22c55e' : '#f87171', marginBottom: '0.5rem' }}>🎯 PROJEÇÃO DE APROVAÇÃO</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Score atual</div>
              <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: projection.ok ? '#22c55e' : '#f87171', lineHeight: 1 }}>{projection.current}%</div>
            </div>
            {projection.weekGain !== null && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Ritmo</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: parseFloat(projection.weekGain) >= 0 ? '#22c55e' : '#ef4444' }}>
                  {parseFloat(projection.weekGain) >= 0 ? '+' : ''}{projection.weekGain}pp/sem
                </div>
              </div>
            )}
            {projection.projected !== null && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Projeção ABP</div>
                <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: parseFloat(projection.projected) >= 70 ? '#22c55e' : '#ef4444', lineHeight: 1 }}>{projection.projected}%</div>
              </div>
            )}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
            {projection.projected !== null
              ? parseFloat(projection.projected) >= 70
                ? `✅ Ritmo atual sustentado → aprovação projetada em ${projection.projected}%`
                : `⚠️ Precisar acelerar. Meta é 70% — projeção atual: ${projection.projected}%`
              : 'Insira 2 relatórios DxPsi para calcular projeção.'
            }
          </div>
        </div>
      )}

      {/* 8. Achievement gallery */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>🏅 CONQUISTAS</div>
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.75rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {FILTER_GROUPS.map(f => (
            <button key={f.id} onClick={() => setAchFilter(f.id)} style={{
              flexShrink: 0,
              background: achFilter === f.id ? 'var(--primary)' : 'var(--card2)',
              border: `1px solid ${achFilter === f.id ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: '999px', padding: '0.25rem 0.75rem', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif', fontSize: '0.72rem', fontWeight: 600,
              color: achFilter === f.id ? '#fff' : 'var(--muted)',
              whiteSpace: 'nowrap',
            }}>{f.label}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
          {filteredAchs.map(a => {
            const unlocked = unlockedIds.has(a.id);
            const info     = achs.find(x => x.id === a.id);
            return (
              <div key={a.id} onClick={() => setSelectedAch({ ...a, unlockedAt: info?.at })} style={{
                background: unlocked ? 'var(--card2)' : 'var(--bg)',
                border: `1px solid ${unlocked ? 'var(--primary)44' : 'var(--border)'}`,
                borderRadius: '0.625rem', padding: '0.5rem 0.25rem', textAlign: 'center',
                cursor: 'pointer', opacity: unlocked ? 1 : 0.45,
                boxShadow: unlocked ? '0 0 8px var(--primary-glow)' : 'none',
              }}>
                <div style={{ fontSize: '1.4rem', filter: unlocked ? 'none' : 'grayscale(1)' }}>{a.icon}</div>
                <div style={{ fontSize: '0.55rem', color: unlocked ? 'var(--text)' : 'var(--dim)', marginTop: '0.2rem', lineHeight: 1.2, fontWeight: 600 }}>
                  {unlocked ? a.name : '???'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 9. Progress per book */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>📚 PROGRESSO NOS LIVROS</div>
        {bookStats.map(b => {
          const pct = Math.round((b.done / b.chapters.length) * 100);
          return (
            <div key={b.key} style={{ marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.82rem' }}>{b.icon} {b.shortLabel}</span>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--cyan)' }}>{b.done}/{b.chapters.length} ({pct}%)</span>
              </div>
              <div style={{ height: '4px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#8b5cf6,#22d3ee)', borderRadius: '999px', transition: 'width 0.4s' }} />
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                {b.pagesRead.toLocaleString('pt-BR')} páginas lidas
              </div>
            </div>
          );
        })}
      </div>

      {/* 10. Next achievements */}
      {nextAchs.length > 0 && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>🎯 PRÓXIMAS CONQUISTAS</div>
          {nextAchs.map(a => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.625rem' }}>
              <span style={{ fontSize: '1.3rem', filter: 'grayscale(0.7)', opacity: 0.6 }}>{a.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{a.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{a.desc}</div>
              </div>
              <span style={{ fontSize: '0.72rem', color: '#a78bfa', fontWeight: 700 }}>+{a.xp} XP</span>
            </div>
          ))}
        </div>
      )}

      {/* Achievement detail modal */}
      {selectedAch && (
        <div style={{ position: 'fixed', inset: 0, background: '#000b', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedAch(null)}>
          <div style={{ background: 'var(--card)', borderRadius: '1rem', padding: '1.5rem', maxWidth: '320px', width: '100%', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{selectedAch.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{selectedAch.name}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>{selectedAch.desc}</div>
            {selectedAch.xp > 0 && <div style={{ color: '#a78bfa', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>+{selectedAch.xp} XP</div>}
            {selectedAch.unlockedAt && (
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                Desbloqueada em {new Date(selectedAch.unlockedAt).toLocaleDateString('pt-BR')}
              </div>
            )}
            {!unlockedIds.has(selectedAch.id) && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--dim)' }}>🔒 Ainda não desbloqueada</div>
            )}
            <button onClick={() => setSelectedAch(null)} className="btn-secondary" style={{ marginTop: '1rem' }}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}
