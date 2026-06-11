import { useMemo, useState } from 'react';
import XPBar         from '../components/XPBar';
import WaterTracker  from '../components/WaterTracker';
import StreakFlame   from '../components/StreakFlame';
import { formatDatePTBR }         from '../utils/dateUtils';
import { daysToABP }              from '../utils/levelUtils';
import { calcWeightedScore }       from '../utils/priorityUtils';
import { getStreakMultiplier, getStreakMessage } from '../utils/comboUtils';
import { BOOKS_CONFIG }            from '../constants/chapters';
import { REWARDS, getNextReward }  from '../constants/rewards';
import { DAILY_MISSIONS }          from '../constants/missions';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia ☀️';
  if (h < 18) return 'Boa tarde 🌤';
  return 'Boa noite 🌙';
};

const DOMINIO_COLOR = (d) => {
  if (d == null) return 'var(--muted)';
  if (d < 40)   return '#ef4444';
  if (d < 56)   return '#f97316';
  if (d < 71)   return '#eab308';
  if (d < 86)   return '#22c55e';
  return '#10b981';
};

const DOMINIO_LABEL = (d) => {
  if (d == null) return '';
  if (d < 40)   return '🔴';
  if (d < 56)   return '🟠';
  if (d < 71)   return '🟡';
  if (d < 86)   return '🟢';
  return '✅';
};

export default function HomeView({
  profile, progress, levelInfo, queue, topicReviews, todayData, achs,
  dxpsiReports, rhythm, chapters, rewards = { unlocked: [], used: [] }, onNav,
  waterToday, onAddWater,
  dailyStats,
  survivalDays, onSurvivalDismiss, onUseShield,
}) {
  const days = daysToABP();

  const hasCheckin  = !!todayData?.checkin;
  const hasPlan     = !!todayData?.plan;
  const hasFeedback = !!todayData?.feedback;

  const [dismissedNotifs, setDismissedNotifs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aria_dismissed_notifs') || '[]'); }
    catch { return []; }
  });

  const pendingReviews = useMemo(() =>
    [
      ...(queue || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()),
      ...(topicReviews || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()),
    ].length,
  [queue, topicReviews]);

  // DxPsi
  const latestDxPsi   = dxpsiReports?.[0] || null;
  const weightedScore = latestDxPsi ? calcWeightedScore(latestDxPsi.topics) : null;
  const scoreNum      = weightedScore ? parseFloat(weightedScore) : null;
  const scoreColor    = scoreNum == null ? 'var(--muted)' : scoreNum >= 70 ? '#22c55e' : scoreNum >= 50 ? '#f59e0b' : '#ef4444';
  const dxpsiAlert    = latestDxPsi
    ? Math.ceil((new Date() - new Date(latestDxPsi.date)) / 86400000) > 8
    : false;

  const criticalTopics = useMemo(() => {
    if (!latestDxPsi) return [];
    return [...latestDxPsi.topics]
      .filter(t => t.dominio != null)
      .sort((a, b) => b.prevalencia * ((100 - b.dominio) / 100) - a.prevalencia * ((100 - a.dominio) / 100))
      .slice(0, 5);
  }, [latestDxPsi]);

  // Book progress
  const bookStats = useMemo(() => BOOKS_CONFIG.map(b => {
    const data = chapters?.[b.key] || {};
    const done = b.chapters.filter(c => data[c.id]?.status === 'done').length;
    const total = b.chapters.length;
    return { ...b, done, total, pct: Math.round((done / total) * 100) };
  }), [chapters]);

  const totalChapters = bookStats.reduce((s, b) => s + b.done, 0);

  // Streak
  const streak     = profile.streak || 0;
  const multiplier = getStreakMultiplier(streak);
  const streakMsg  = getStreakMessage(streak);
  const shields    = profile.shields || 0;

  // Next reward
  const rewardState = {
    streak,
    chapters:   totalChapters,
    xp:         profile.xp || 0,
    level:      profile.lv || 1,
    tasks:      0,
    allTratado: bookStats[0]?.done === bookStats[0]?.total && bookStats[0]?.total > 0,
  };
  const nextReward = getNextReward(REWARDS, rewards?.unlocked || [], rewardState);

  // Today's mission from plan
  const missionText = useMemo(() => {
    if (!todayData?.plan) return null;
    const lines = todayData.plan.split('\n');
    const missionLine = lines.find(l => l.trim().startsWith('###') && l.includes('Missão'));
    const idx = missionLine ? lines.indexOf(missionLine) : -1;
    if (idx !== -1 && lines[idx + 1]) return lines[idx + 1].trim();
    return null;
  }, [todayData?.plan]);

  // ── Daily missions ──────────────────────────────────────────────────────
  const todayKey2  = new Date().toISOString().slice(0, 10);
  const todayStats = dailyStats?.[todayKey2] || {};

  const missionProgress = useMemo(() => ({
    dm01: hasPlan ? 1 : 0,
    dm02: todayStats.questionsToday || 0,
    dm03: todayStats.chaptersToday > 0 ? 1 : 0,
    dm04: waterToday?.ml || 0,
    dm05: todayStats.timerSessions > 0 ? 1 : 0,
    dm06: todayStats.revisionsToday > 0 ? 1 : 0,
    dm07: hasFeedback ? 1 : 0,
  }), [hasPlan, hasFeedback, todayStats, waterToday]);

  const shownMissions = useMemo(() => {
    const day = new Date().getDate();
    const rotating = DAILY_MISSIONS.filter(m => !['dm04', 'dm07'].includes(m.id));
    const third = rotating[day % rotating.length];
    return [
      DAILY_MISSIONS.find(m => m.id === 'dm04'),
      DAILY_MISSIONS.find(m => m.id === 'dm07'),
      third,
    ].map(m => ({
      ...m,
      progress:  missionProgress[m.id] || 0,
      completed: (missionProgress[m.id] || 0) >= m.goal,
    }));
  }, [missionProgress]);

  // ── Daily challenge ─────────────────────────────────────────────────────
  const dailyChallenge = useMemo(() => {
    if (!latestDxPsi?.topics?.length) return null;
    const worst = [...latestDxPsi.topics].sort((a, b) => (a.dominio || 0) - (b.dominio || 0))[0];
    const dt    = todayData?.checkin?.dayType || 'leve';
    const qMeta = dt === 'cheio' ? 10 : dt === 'medio' ? 30 : 50;
    return {
      topic:    worst.topic,
      dominio:  worst.dominio,
      desc:     `${qMeta} questões · domínio atual: ${worst.dominio}%`,
      xpBonus:  Math.round(qMeta * 1.5),
      goal:     qMeta,
      progress: todayStats.questionsToday || 0,
    };
  }, [latestDxPsi, todayData, todayStats]);

  // ── ARIA notifications ──────────────────────────────────────────────────
  const notifications = useMemo(() => {
    const notes = [];
    if (streak >= 19 && streak < 21)
      notes.push({ id: 'near_21', icon: '💎', text: `Faltam ${21 - streak} dias para "Hábito Formado" e mais 120 XP!` });
    if (streak >= 29 && streak < 30)
      notes.push({ id: 'near_30', icon: '🔥', text: `Amanhã é o Streak 30! Não pare agora.` });

    const worst = latestDxPsi?.topics?.reduce((w, t) => (!w || t.dominio < w.dominio) ? t : w, null);
    if (worst?.dominio < 40)
      notes.push({ id: `crit_${worst.topic?.replace(/\s/g,'_')}`, icon: '⚠️', text: `${worst.topic} está em ${worst.dominio}%. Prioridade máxima hoje.` });

    if (nextReward?.pct >= 70)
      notes.push({ id: `reward_${nextReward.id}`, icon: '🎯', text: `Quase lá! ${nextReward.title} está ${nextReward.pct}% desbloqueada.` });

    return notes.filter(n => !dismissedNotifs.includes(n.id)).slice(0, 2);
  }, [streak, latestDxPsi, nextReward, dismissedNotifs]);

  const dismissNotif = (id) => {
    const updated = [...dismissedNotifs, id];
    setDismissedNotifs(updated);
    localStorage.setItem('aria_dismissed_notifs', JSON.stringify(updated));
  };

  // ── Boss HP ─────────────────────────────────────────────────────────────
  const bossHP = Math.max(0, Math.round(((105 - totalChapters) / 105) * 100));

  const dateLabel = formatDatePTBR(new Date()).replace(/^\w/, c => c.toUpperCase());

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>

      {/* ── Survival Mode Modal ── */}
      {survivalDays >= 2 && (
        <div style={{ position: 'fixed', inset: 0, background: '#000d', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'var(--card)', border: '2px solid #f59e0b', borderRadius: '1rem', padding: '1.5rem', maxWidth: '340px', width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⚠️</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#f59e0b', marginBottom: '0.4rem' }}>MODO SOBREVIVÊNCIA</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1rem', lineHeight: 1.5 }}>
              Você ficou <strong style={{ color: '#fbbf24' }}>{survivalDays} dias</strong> sem estudar.
              Streak perdida. Mas você ainda pode virar o jogo.
            </p>
            <div style={{ background: 'var(--card2)', borderRadius: '0.75rem', padding: '0.875rem', marginBottom: '1rem', textAlign: 'left' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f59e0b', marginBottom: '0.5rem' }}>Meta mínima (25 min):</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text)' }}>• 20 questões DxPsi (~15min)</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text)' }}>• 1 revisão pendente (~10min)</div>
            </div>
            {shields > 0 && (
              <button onClick={onUseShield} className="btn-primary" style={{ marginBottom: '0.75rem', background: 'linear-gradient(135deg, #1e3a5f, #1d4ed8)', borderColor: '#60a5fa' }}>
                🛡 Usar Protetor de Streak (restam {shields})
              </button>
            )}
            <button onClick={onSurvivalDismiss} className="btn-primary">
              Iniciar agora → ganhar XP normalmente
            </button>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div style={{ marginBottom: '1.25rem' }}>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{dateLabel}</p>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.1rem 0 0' }}>{greeting()}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>ARIA — Assistente Pessoal</p>
      </div>

      {/* ── Missão do Dia ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1a0533, #2d1065)',
        border: '2px solid #7c3aed', borderRadius: '1rem',
        padding: '1rem', marginBottom: '1rem',
        boxShadow: '0 0 16px #7c3aed44',
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', color: '#a78bfa', marginBottom: '0.4rem' }}>🎯 MISSÃO DE HOJE</div>
        {missionText ? (
          <>
            <p style={{ fontSize: '0.88rem', color: '#e9d5ff', lineHeight: 1.5, marginBottom: '0.75rem' }}>{missionText}</p>
            <button onClick={() => onNav('plan')} style={{ background: 'none', border: '1px solid #7c3aed', borderRadius: '0.5rem', color: '#a78bfa', padding: '0.3rem 0.75rem', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
              Ver Plano Completo →
            </button>
          </>
        ) : (
          <p onClick={() => onNav(hasCheckin ? 'plan' : 'checkin')} style={{ fontSize: '0.85rem', color: '#c4b5fd', cursor: 'pointer' }}>
            {hasCheckin ? 'Gere seu plano do dia para receber sua missão →' : 'Faça o check-in para receber sua missão de hoje →'}
          </p>
        )}
      </div>

      {/* ── Card do Guerreiro ── */}
      <div className="card card-glow" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '2.5rem' }}>{levelInfo.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>{levelInfo.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                {shields > 0 && (
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#60a5fa', background: '#0c1a33', border: '1px solid #3b82f6', borderRadius: '999px', padding: '0.1rem 0.35rem' }}>
                    🛡 {shields}
                  </span>
                )}
                {streak >= 3 && (
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#f59e0b', background: '#451a03', border: '1px solid #92400e', borderRadius: '999px', padding: '0.1rem 0.4rem' }}>
                    x{multiplier.toFixed(2).replace('.00', '')}
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                  <span className="mono" style={{ fontSize: '0.85rem', color: streak >= 3 ? '#f59e0b' : 'var(--muted)', fontWeight: 700 }}>{streak}</span>
                  <StreakFlame streak={streak} />
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
              <span className="mono" style={{ fontSize: '0.95rem', color: 'var(--primary)', fontWeight: 700 }}>
                {profile.xp?.toLocaleString('pt-BR')} XP
              </span>
              <span style={{ color: 'var(--dim)', fontSize: '0.8rem' }}>· Nível {levelInfo.lv}</span>
            </div>
          </div>
        </div>
        <XPBar levelInfo={levelInfo} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
          <span>⚡ {todayData?.done?.length || 0} tarefa{(todayData?.done?.length || 0) !== 1 ? 's' : ''} hoje</span>
          <span>📅 {days} dias para a ABP</span>
        </div>
        {streak >= 3 && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#f59e0b', fontStyle: 'italic' }}>
            {streakMsg}
          </div>
        )}
      </div>

      {/* ── Water Tracker ── */}
      {onAddWater && <WaterTracker data={waterToday} onAdd={onAddWater} />}

      {/* ── ARIA Notifications ── */}
      {notifications.length > 0 && (
        <div style={{ marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {notifications.map(n => (
            <div key={n.id} style={{
              background: 'var(--card)', border: '1px solid #4c1d95',
              borderRadius: '0.75rem', padding: '0.625rem 0.875rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <span style={{ fontSize: '1.1rem' }}>{n.icon}</span>
              <span style={{ flex: 1, fontSize: '0.78rem', color: 'var(--text)', lineHeight: 1.4 }}>{n.text}</span>
              <button onClick={() => dismissNotif(n.id)} style={{ background: 'none', border: 'none', color: 'var(--dim)', cursor: 'pointer', fontSize: '1rem', padding: '0.1rem', lineHeight: 1 }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {/* ── Missões do Dia ── */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: '#a78bfa', marginBottom: '0.75rem' }}>⚔️ MISSÕES DO DIA</div>
        {shownMissions.map(m => {
          const pct = Math.min(100, Math.round((m.progress / m.goal) * 100));
          return (
            <div key={m.id} style={{ marginBottom: '0.625rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {m.completed && <span style={{ fontSize: '0.7rem' }}>✅</span>}
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: m.completed ? 'var(--muted)' : 'var(--text)' }}>{m.title}</span>
                </div>
                <span className="mono" style={{ fontSize: '0.68rem', color: m.completed ? '#22c55e' : '#a78bfa' }}>
                  {m.completed ? 'Completa!' : `+${m.xp} XP`}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ flex: 1, height: '4px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: m.completed ? '#22c55e' : 'linear-gradient(90deg,#7c3aed,#a78bfa)', borderRadius: '999px', transition: 'width 0.4s' }} />
                </div>
                <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--muted)', minWidth: '2.8rem', textAlign: 'right' }}>
                  {m.id === 'dm04' ? `${m.progress}/${m.goal}ml` : `${m.progress}/${m.goal}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Desafio do Dia ── */}
      {dailyChallenge && (
        <div className="card" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #1a0010, #2d0820)', border: '1px solid #6d28d9' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: '#f97316', marginBottom: '0.5rem' }}>⚔️ DESAFIO DO DIA</div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.15rem', color: 'var(--text)' }}>{dailyChallenge.topic}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>{dailyChallenge.desc}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ flex: 1, height: '5px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(100, Math.round((dailyChallenge.progress / dailyChallenge.goal) * 100))}%`, background: 'linear-gradient(90deg,#f97316,#f59e0b)', borderRadius: '999px', transition: 'width 0.4s' }} />
            </div>
            <span className="mono" style={{ fontSize: '0.68rem', color: '#f97316', whiteSpace: 'nowrap' }}>
              {dailyChallenge.progress}/{dailyChallenge.goal}q · +{dailyChallenge.xpBonus} XP
            </span>
          </div>
        </div>
      )}

      {/* ── Radar DxPsi ── */}
      {latestDxPsi ? (
        <div onClick={() => onNav('dxpsi-analysis')} className="card" style={{ marginBottom: '1rem', cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)' }}>📊 MAPA DE DOMÍNIO</div>
            <span className="mono" style={{ fontSize: '0.8rem', color: scoreColor, fontWeight: 700 }}>{weightedScore}%</span>
          </div>
          {criticalTopics.map(t => {
            const color = DOMINIO_COLOR(t.dominio);
            const shortTopic = t.topic.length > 28 ? t.topic.slice(0, 27) + '…' : t.topic;
            return (
              <div key={t.id || t.topic} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.7rem', minWidth: '0.9rem' }}>{DOMINIO_LABEL(t.dominio)}</span>
                <span style={{ flex: 1, fontSize: '0.72rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{shortTopic}</span>
                <div style={{ width: '4.5rem', height: '5px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ height: '100%', width: `${Math.max(2, t.dominio || 0)}%`, background: color, borderRadius: '999px', transition: 'width 0.4s' }} />
                </div>
                <span className="mono" style={{ fontSize: '0.65rem', color, minWidth: '2rem', textAlign: 'right' }}>{t.dominio}%</span>
              </div>
            );
          })}
          {dxpsiAlert && <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: '#f59e0b' }}>⚠️ Relatório desatualizado — insira novo</div>}
        </div>
      ) : (
        <div onClick={() => onNav('dxpsi-report')} className="card" style={{ marginBottom: '1rem', cursor: 'pointer', textAlign: 'center', padding: '1rem', borderStyle: 'dashed' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>📊</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Insira seu relatório DxPsi para ver seu mapa de domínio →</div>
        </div>
      )}

      {/* ── Progresso dos Livros ── */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '0.75rem' }}>📚 PROGRESSO NOS LIVROS</div>
        {bookStats.map(b => (
          <div key={b.key} style={{ marginBottom: '0.625rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.8rem' }}>{b.icon} {b.shortLabel}</span>
              <span className="mono" style={{ fontSize: '0.72rem', color: b.done > 0 ? 'var(--cyan)' : 'var(--muted)' }}>
                {b.done}/{b.total} ({b.pct}%)
              </span>
            </div>
            <div style={{ height: '4px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${b.pct}%`, background: 'linear-gradient(90deg, #8b5cf6, #22d3ee)', borderRadius: '999px', transition: 'width 0.4s' }} />
            </div>
          </div>
        ))}
        <div onClick={() => onNav('progress')} style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--primary)', cursor: 'pointer', textAlign: 'right' }}>Ver detalhes →</div>
      </div>

      {/* ── Próxima Recompensa ── */}
      {nextReward && (
        <div className="card" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, var(--card), #1a0533)', border: '1px solid #4c1d95' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: '#a78bfa', marginBottom: '0.5rem' }}>🎯 PRÓXIMA RECOMPENSA</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.8rem' }}>{nextReward.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{nextReward.title}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.35rem' }}>{nextReward.desc}</div>
              <div style={{ height: '4px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${nextReward.pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a78bfa)', borderRadius: '999px' }} />
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                {nextReward.current} / {nextReward.target} — faltam {nextReward.target - nextReward.current}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Status do Dia ── */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <Chip done={hasCheckin} label={hasCheckin ? '☀️ Check-in ✓' : '☀️ Check-in'} />
        <Chip done={hasPlan}    label={hasPlan    ? '📋 Plano ✓'    : '📋 Plano'} />
        {pendingReviews > 0 && (
          <Chip done={false} label={`🔄 ${pendingReviews} revisões`} color="#f59e0b" onClick={() => onNav('progress')} />
        )}
        <Chip done={hasFeedback} label={hasFeedback ? '📝 Feedback ✓' : '📝 Feedback'} onClick={() => onNav('feedback')} />
        {dxpsiAlert && <Chip done={false} label="📊 DxPsi" color="#f59e0b" onClick={() => onNav('dxpsi-report')} />}
      </div>

      {/* ── CTA Principal ── */}
      <div style={{ marginBottom: '1.5rem' }}>
        {!hasCheckin ? (
          <button className="btn-primary" onClick={() => onNav('checkin')}>☀️ Fazer Check-in (+5 XP)</button>
        ) : !hasPlan ? (
          <button className="btn-primary" onClick={() => onNav('plan')}>📋 Gerar Plano do Dia 🚀</button>
        ) : (
          <button className="btn-secondary" onClick={() => onNav('plan')}>📋 Ver Plano do Dia</button>
        )}
      </div>

      {/* ── Boss Fight ABP ── */}
      <div
        onClick={() => onNav('dxpsi-analysis')}
        style={{
          background: 'linear-gradient(135deg, #1a0000, #2d0505)',
          border: '1px solid #7f1d1d', borderRadius: '1rem',
          padding: '1rem', marginBottom: '1.5rem', cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: '#f87171' }}>⚔️ BOSS FINAL: PROVA ABP</div>
          <span className="mono" style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 700 }}>{bossHP}% HP</span>
        </div>
        <div style={{ height: '10px', background: '#450a0a', borderRadius: '999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
          <div style={{
            height: '100%', width: `${bossHP}%`,
            background: bossHP > 60 ? '#ef4444' : bossHP > 30 ? '#f97316' : '#22c55e',
            borderRadius: '999px', transition: 'width 0.6s ease',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fca5a5', lineHeight: 1 }}>{days}</div>
            <div style={{ color: '#fca5a5', fontSize: '0.75rem' }}>dias · 15/10/2026</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.72rem', color: '#f87171', marginBottom: '0.15rem' }}>{totalChapters}/105 capítulos</div>
            <div style={{ fontSize: '0.68rem', color: '#7f1d1d' }}>Ele perde vida a cada capítulo.</div>
          </div>
        </div>
        {scoreNum != null && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.78rem' }}>
            <span style={{ color: 'var(--muted)' }}>Score DxPsi: </span>
            <span className="mono" style={{ color: scoreColor, fontWeight: 700 }}>{weightedScore}%</span>
            <span style={{ color: 'var(--muted)' }}> → Meta: 70%</span>
          </div>
        )}
      </div>

    </div>
  );
}

function Chip({ done, label, color, onClick }) {
  const c = color || (done ? '#22c55e' : 'var(--muted)');
  return (
    <div
      onClick={onClick}
      style={{
        background: done ? '#052e16' : 'var(--card)',
        border: `1px solid ${c}`,
        borderRadius: '999px',
        padding: '0.25rem 0.75rem',
        fontSize: '0.72rem',
        color: c,
        fontWeight: 600,
        cursor: onClick ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
}
