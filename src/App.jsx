import { useState, useEffect, useCallback, useMemo } from 'react';

import { useStorage } from './hooks/useStorage';
import { useAI }      from './hooks/useAI';

import { getLevelInfo } from './utils/levelUtils';
import { todayStr }     from './utils/dateUtils';
import { ACHIEVEMENTS } from './constants/achievements';
import { XP }           from './constants/xpTable';
import { BOOKS_CONFIG } from './constants/chapters';
import { REWARDS, checkRewardUnlocked } from './constants/rewards';
import { DAILY_MISSIONS } from './constants/missions';

import Toast          from './components/Toast';
import BottomNav      from './components/BottomNav';
import LevelUpScreen  from './components/LevelUpScreen';
import XPFloat        from './components/XPFloat';

import HomeView          from './views/HomeView';
import CheckInView       from './views/CheckInView';
import PlanView          from './views/PlanView';
import ProgressView      from './views/ProgressView';
import BookView          from './views/BookView';
import ChatView          from './views/ChatView';
import AchievementsView  from './views/AchievementsView';
import AgendaView        from './views/AgendaView';
import DxPsiReportView   from './views/DxPsiReportView';
import DxPsiAnalysisView from './views/DxPsiAnalysisView';
import DailyFeedbackView from './views/DailyFeedbackView';
import StudyTimerView    from './views/StudyTimerView';
import SettingsView      from './views/SettingsView';
import AlarmView         from './views/AlarmView';
import PerformanceView   from './views/PerformanceView';

const DEFAULT_PROFILE  = { xp: 0, lv: 1, levelName: 'Interno Curioso', streak: 0, lastCheckin: null, totalDays: 0, reviewsDone: 0, name: 'Nathan', avatar: '🧠', defaultStudyMethod: 'ultradian', shields: 0 };
const DEFAULT_PROGRESS = { tratado: { pages: 0 }, kaplan: { pages: 0 }, dsm: { pages: 0 } };
const DEFAULT_CHAPTERS = { tratado: {}, kaplan: {}, dsm: {} };
const DEFAULT_REWARDS  = { unlocked: [], used: [] };

const getDominioKey = (d) => d < 40 ? 'critico' : d < 56 ? 'fraco' : d < 71 ? 'instavel' : d < 86 ? 'solido' : 'dominado';
const levelOrder    = (k) => ({ critico: 0, fraco: 1, instavel: 2, solido: 3, dominado: 4 }[k] ?? 0);

const countTotalChaptersDone = (chapters) =>
  BOOKS_CONFIG.reduce((sum, b) => {
    const data = chapters?.[b.key] || {};
    return sum + Object.values(data).filter(v => v?.status === 'done').length;
  }, 0);

const checkRewards = (rewards, profile, chapters, setRewards, showToast) => {
  const totalChapters = countTotalChaptersDone(chapters);
  const allTratado    = BOOKS_CONFIG[0].chapters.every(c => chapters?.tratado?.[c.id]?.status === 'done');
  const state = { streak: profile.streak || 0, chapters: totalChapters, xp: profile.xp || 0, level: profile.lv || 1, allTratado };
  const currentUnlocked = rewards?.unlocked || [];
  const newUnlocked = REWARDS
    .filter(r => !currentUnlocked.includes(r.id) && checkRewardUnlocked(r, state))
    .map(r => r.id);
  if (newUnlocked.length > 0) {
    setRewards(prev => ({ ...prev, unlocked: [...(prev.unlocked || []), ...newUnlocked] }));
    newUnlocked.forEach(id => {
      const r = REWARDS.find(r => r.id === id);
      if (r) setTimeout(() => showToast(`🎁 Recompensa desbloqueada: ${r.title}!`, 'ach'), 800);
    });
  }
};

const getWeekKey = () => {
  const d = new Date();
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d - oneJan) / 86400000 + oneJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
};

export default function App() {
  const [view, setView] = useState('home');

  const [profile,         setProfile]        = useStorage('profile',         DEFAULT_PROFILE);
  const [progress,        setProgress]       = useStorage('progress',        DEFAULT_PROGRESS);
  const [queue,           setQueue]          = useStorage('queue',           []);
  const [achs,            setAchs]           = useStorage('achs',            []);
  const [chatHistory,     setChatHistory]    = useStorage('chat_history',    []);
  const [dxpsiReports,    setDxpsiReports]   = useStorage('dxpsi_reports',   []);
  const [topicReviews,    setTopicReviews]   = useStorage('topic_reviews',   []);
  const [rhythm,          setRhythm]         = useStorage('rhythm',          null);
  const [chapters,        setChapters]       = useStorage('chapters',        DEFAULT_CHAPTERS);
  const [agenda,          setAgenda]         = useStorage('agenda',          {});
  const [pdfMeta,         setPdfMeta]        = useStorage('pdf_meta',        []);
  const [rewards,         setRewards]        = useStorage('rewards',         DEFAULT_REWARDS);
  const [todoItems,       setTodoItems]      = useStorage('todo_items',      []);
  const [alarms,          setAlarms]         = useStorage('alarms',          []);
  const [dailyStats,      setDailyStats]     = useStorage('daily_stats',     {});
  const [feedbackHistory, setFeedbackHistory]= useStorage('feedback_history',{});

  const todayKey  = todayStr();
  const [todayData,   setTodayData]  = useStorage(`today_${todayKey}`, null);
  const [waterToday,  setWaterToday] = useStorage(`water_${todayKey}`, { ml: 0, goal: 3000, logs: [] });

  const [toast,        setToast]       = useState(null);
  const [planLoading,  setPlanLoading] = useState(false);
  const [showLevelUp,  setShowLevelUp] = useState(null); // { lv, name, icon }
  const [survivalDays, setSurvivalDays]= useState(null);

  const { call } = useAI();

  // ── Toast ──────────────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, key: Date.now() });
  }, []);

  // ── addXP ──────────────────────────────────────────────────────────────────
  const addXP = useCallback((amount, reason) => {
    window.dispatchEvent(new CustomEvent('xp-gain', { detail: { amount } }));
    const key = todayStr();
    setDailyStats(prev => {
      const today = prev[key] || { xp: 0 };
      return { ...prev, [key]: { ...today, xp: (today.xp || 0) + amount } };
    });
    setProfile(prev => {
      const newXP = prev.xp + amount;
      const info  = getLevelInfo(newXP);
      if (info.lv > prev.lv) {
        setTimeout(() => setShowLevelUp({ lv: info.lv, name: info.name, icon: info.icon }), 300);
      }
      return { ...prev, xp: newXP, lv: info.lv, levelName: info.name };
    });
    showToast(`+${amount} XP${reason ? ` — ${reason}` : ''}`, 'xp');
  }, [setProfile, showToast, setDailyStats]);

  // ── removeXP ───────────────────────────────────────────────────────────────
  const removeXP = useCallback((amount) => {
    setProfile(prev => {
      const newXP = Math.max(0, prev.xp - amount);
      const info  = getLevelInfo(newXP);
      return { ...prev, xp: newXP, lv: info.lv, levelName: info.name };
    });
  }, [setProfile]);

  // ── unlockAch ──────────────────────────────────────────────────────────────
  const unlockAch = useCallback((id) => {
    setAchs(prev => {
      if (prev.some(a => a.id === id)) return prev;
      const def = ACHIEVEMENTS.find(a => a.id === id);
      if (!def) return prev;
      setTimeout(() => showToast(`${def.icon} Conquista: ${def.name}!`, 'ach'), 600);
      return [...prev, { ...def, at: new Date().toISOString() }];
    });
  }, [setAchs, showToast]);

  // ── checkAchs ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const p   = profile;
    const ids = new Set(achs.map(x => x.id));
    const u   = (id) => { if (!ids.has(id)) unlockAch(id); };

    if (p.streak >= 1)        u('streak_1');
    if (p.streak >= 3)        u('streak_3');
    if (p.streak >= 7)        u('streak_7');
    if (p.streak >= 14)       u('streak_14');
    if (p.streak >= 21)       u('streak_21');
    if (p.streak >= 30)       u('streak_30');
    if (p.streak >= 60)       u('streak_60');
    if (p.lv >= 3)            u('level_3');
    if (p.lv >= 5)            u('level_5');
    if (p.lv >= 7)            u('level_7');
    if (p.lv >= 10)           u('level_10');
    if (p.xp >= 100)          u('xp_100');
    if (p.xp >= 500)          u('xp_500');
    if (p.xp >= 1000)         u('xp_1000');
    if (p.xp >= 2000)         u('xp_2000');
    if (p.reviewsDone >= 10)  u('rev_10');
    if (p.reviewsDone >= 50)  u('rev_50');
    if (p.reviewsDone >= 100) u('rev_100');

    const total = countTotalChaptersDone(chapters);
    if (total >= 1)   u('ch_first');
    if (total >= 5)   u('ch_5');
    if (total >= 10)  u('ch_10');
    if (total >= 20)  u('ch_20');
    if (total >= 50)  u('ch_50');
    if (total >= 80)  u('ch_80');
    if (total >= 105) u('ch_105');

    const tratadoDone = BOOKS_CONFIG[0].chapters.filter(c => chapters?.tratado?.[c.id]?.status === 'done').length;
    const kaplanDone  = BOOKS_CONFIG[1].chapters.filter(c => chapters?.kaplan?.[c.id]?.status  === 'done').length;
    const dsmDone     = BOOKS_CONFIG[2].chapters.filter(c => chapters?.dsm?.[c.id]?.status     === 'done').length;
    if (tratadoDone === BOOKS_CONFIG[0].chapters.length) u('all_tratado');
    if (kaplanDone  === BOOKS_CONFIG[1].chapters.length) u('all_kaplan');
    if (dsmDone     === BOOKS_CONFIG[2].chapters.length) u('all_dsm');

    if (pdfMeta.length >= 1)  u('res_first');
    if (pdfMeta.length >= 5)  u('res_5');
    if (pdfMeta.length >= 10) u('res_10');
    if (pdfMeta.length >= 20) u('res_20');

    checkRewards(rewards, p, chapters, setRewards, showToast);
  }, [profile.xp, profile.streak, profile.lv, profile.reviewsDone, chapters, pdfMeta]);

  // ── Shield earning (5 active days in a week) ───────────────────────────────
  useEffect(() => {
    if (!dailyStats) return;
    let activeDays = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      if ((dailyStats[k]?.xp || 0) >= 50) activeDays++;
      else break;
    }
    if (activeDays >= 5 && (profile.shields || 0) < 2) {
      const weekKey = `aria_shield_${getWeekKey()}`;
      if (!localStorage.getItem(weekKey)) {
        localStorage.setItem(weekKey, '1');
        setProfile(prev => ({ ...prev, shields: Math.min(2, (prev.shields || 0) + 1) }));
        showToast('🛡 Protetor de Streak ganho!', 'ach');
      }
    }
  }, [dailyStats]);

  // ── Survival mode detection (on mount) ────────────────────────────────────
  useEffect(() => {
    const seenKey = `aria_survival_seen_${todayStr()}`;
    if (localStorage.getItem(seenKey)) return;
    const lastCheckin = profile?.lastCheckin;
    if (!lastCheckin) return;
    const daysSince = Math.floor((Date.now() - new Date(lastCheckin)) / 86400000);
    if (daysSince >= 2) setSurvivalDays(daysSince);
  }, []);

  const onSurvivalDismiss = useCallback(() => {
    localStorage.setItem(`aria_survival_seen_${todayStr()}`, '1');
    setSurvivalDays(null);
  }, []);

  const onUseShield = useCallback(() => {
    setProfile(prev => {
      if ((prev.shields || 0) <= 0) return prev;
      return { ...prev, shields: prev.shields - 1, streak: (prev.streak || 0) + 1 };
    });
    localStorage.setItem(`aria_survival_seen_${todayStr()}`, '1');
    setSurvivalDays(null);
    showToast('🛡 Protetor de Streak usado! Streak mantida.', 'ach');
  }, [setProfile, showToast]);

  // ── Check-in ───────────────────────────────────────────────────────────────
  const onCheckinComplete = useCallback((checkinData) => {
    const now       = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const lastDate  = profile.lastCheckin ? new Date(profile.lastCheckin).toDateString() : null;
    const todayDate = now.toDateString();
    const alreadyToday = lastDate === todayDate;
    const newStreak = alreadyToday ? profile.streak
      : lastDate === yesterday.toDateString() ? profile.streak + 1 : 1;
    const newXP  = profile.xp + XP.checkin;
    const info   = getLevelInfo(newXP);

    setProfile({ ...profile, streak: newStreak, lastCheckin: now.toISOString(), xp: newXP, lv: info.lv, levelName: info.name, totalDays: (profile.totalDays || 0) + 1 });
    setTodayData({ date: todayKey, checkin: checkinData, plan: null, done: [] });

    const key = todayStr();
    setDailyStats(prev => ({ ...prev, [key]: { ...(prev[key] || { xp: 0 }), checkin: true, xp: (prev[key]?.xp || 0) + XP.checkin } }));

    if (!achs.some(a => a.id === 'first_checkin')) unlockAch('first_checkin');
    showToast('+5 XP — Check-in feito!', 'xp');
    window.dispatchEvent(new CustomEvent('xp-gain', { detail: { amount: XP.checkin } }));
    onSurvivalDismiss();
    setView('plan');
  }, [profile, todayKey, achs, setProfile, setTodayData, unlockAch, showToast, setDailyStats, onSurvivalDismiss]);

  // ── Generate plan ──────────────────────────────────────────────────────────
  const onGeneratePlan = useCallback(async () => {
    if (!todayData?.checkin) return;
    setPlanLoading(true);
    const appState = {
      profile, progress, queue, dxpsiReports, rhythm, topicReviews, chapters,
      agendaToday: agenda[todayKey] || [],
      todayCheckin: todayData.checkin,
      todoItems,
      dailyFeedbackHistory: feedbackHistory,
      waterToday,
      missions: DAILY_MISSIONS.slice(0, 3),
      rewards,
    };
    const plan = await call(appState, [
      { role: 'user', content: 'Gere meu plano do dia completo agora, seguindo exatamente o formato obrigatório.' },
    ]);
    setTodayData(prev => ({ ...(prev || {}), plan }));
    const key = todayStr();
    setDailyStats(prev => ({ ...prev, [key]: { ...(prev[key] || { xp: 0 }), plan: true } }));
    setPlanLoading(false);
  }, [todayData, profile, progress, queue, dxpsiReports, rhythm, topicReviews, chapters, agenda, todayKey, todoItems, feedbackHistory, waterToday, rewards, call, setTodayData, setDailyStats]);

  // ── Mark task done ─────────────────────────────────────────────────────────
  const onMarkDone = useCallback((taskId, xpAmount) => {
    setTodayData(prev => {
      const done = prev?.done || [];
      if (done.includes(taskId)) return prev;
      return { ...prev, done: [...done, taskId] };
    });
    addXP(xpAmount, taskId);
  }, [setTodayData, addXP]);

  // ── Progress (legacy page tracking) ───────────────────────────────────────
  const onUpdateProgress = useCallback((key, pages) => {
    setProgress(prev => ({ ...prev, [key]: { pages } }));
  }, [setProgress]);

  // ── Chapters ───────────────────────────────────────────────────────────────
  const onUpdateChapter = useCallback((book, chapterId, val) => {
    setChapters(prev => {
      const bookData = { ...(prev[book] || {}) };
      if (val === null) delete bookData[chapterId];
      else bookData[chapterId] = val;
      return { ...prev, [book]: bookData };
    });
    if (val?.status === 'done' || val?.status === 'reading') {
      const key = todayStr();
      setDailyStats(prev => ({
        ...prev,
        [key]: { ...(prev[key] || { xp: 0 }), chaptersToday: ((prev[key]?.chaptersToday || 0) + 1) },
      }));
    }
  }, [setChapters, setDailyStats]);

  // ── Revisions ──────────────────────────────────────────────────────────────
  const onAddRevision = useCallback((theme, origin, preGenerated = null) => {
    if (preGenerated && Array.isArray(preGenerated)) {
      setQueue(prev => [...prev, ...preGenerated]);
      return;
    }
    if (!theme) return;
    const now   = new Date();
    const items = [1, 7, 21, 45, 90].map((d, i) => {
      const due = new Date(now);
      due.setDate(due.getDate() + d);
      return { id: `${Date.now()}-${i}`, theme, origin, stage: `D+${d}`, dueDate: due.toISOString(), done: false, completedAt: null };
    });
    setQueue(prev => [...prev, ...items]);
  }, [setQueue]);

  const onMarkRevision = useCallback((rev) => {
    if (rev.topic || rev.origem === 'dxpsi') {
      setTopicReviews(prev => prev.map(r => r.id === rev.id ? { ...r, done: true, completedAt: new Date().toISOString() } : r));
    } else {
      setQueue(prev => prev.map(r => r.id === rev.id ? { ...r, done: true, completedAt: new Date().toISOString() } : r));
    }
    setProfile(p => ({ ...p, reviewsDone: (p.reviewsDone || 0) + 1 }));
    unlockAch('rev_first');
    const key = todayStr();
    setDailyStats(prev => ({
      ...prev,
      [key]: { ...(prev[key] || { xp: 0 }), revisionsToday: ((prev[key]?.revisionsToday || 0) + 1) },
    }));
  }, [setQueue, setTopicReviews, setProfile, unlockAch, setDailyStats]);

  // ── DxPsi ──────────────────────────────────────────────────────────────────
  const onSaveDxPsiReport = useCallback((report, topicRevs) => {
    setDxpsiReports(prev => {
      const updated = [report, ...prev];
      if (updated.length === 1) setTimeout(() => unlockAch('first_dxpsi'), 500);
      if (updated.length >= 4)  setTimeout(() => unlockAch('dxpsi_4weeks'), 500);
      const prevReport = prev[0];
      if (prevReport) {
        report.topics.forEach(t => {
          const p = prevReport.topics.find(x => x.topic === t.topic);
          if (!p) return;
          if (levelOrder(getDominioKey(t.dominio)) > levelOrder(getDominioKey(p.dominio)))
            setTimeout(() => addXP(XP.dxpsi_topico_subiu, `Domínio melhorou: ${t.topic}`), 800);
        });
      }
      return updated;
    });
    setTopicReviews(topicRevs);
    addXP(XP.dxpsi_relatorio, 'Relatório DxPsi');

    const scoreNum = report.topics.length
      ? report.topics.reduce((s, t) => s + t.prevalencia * t.dominio, 0) /
        report.topics.reduce((s, t) => s + t.prevalencia, 0)
      : 0;
    if (scoreNum >= 70) setTimeout(() => unlockAch('score_70'), 600);
    if (scoreNum >= 80) setTimeout(() => unlockAch('score_80'), 600);
    if (report.topics.every(t => t.dominio >= 40)) setTimeout(() => unlockAch('zero_criticos'), 600);
    if (report.topics.some(t => t.dominio > 85))   setTimeout(() => unlockAch('topic_dominado'), 600);
  }, [setDxpsiReports, setTopicReviews, unlockAch, addXP]);

  // ── Daily feedback ─────────────────────────────────────────────────────────
  const onSaveFeedback = useCallback((feedback, newRhythm) => {
    setTodayData(prev => ({ ...(prev || {}), feedback }));
    setRhythm(newRhythm);
    setFeedbackHistory(prev => ({ ...prev, [todayKey]: feedback }));
    const key = todayStr();
    setDailyStats(prev => ({
      ...prev,
      [key]: { ...(prev[key] || { xp: 0 }), feedback: true },
    }));
    addXP(XP.feedback_dia, 'Feedback do dia');
    const cnt = newRhythm?.amostra_dias || 0;
    if (cnt >= 7)  setTimeout(() => unlockAch('feedback_7'), 500);
    if (cnt >= 30) setTimeout(() => unlockAch('feedback_30'), 500);
  }, [setTodayData, setRhythm, setFeedbackHistory, addXP, unlockAch, setDailyStats, todayKey]);

  // ── Chat ───────────────────────────────────────────────────────────────────
  const onUpdateChatHistory = useCallback((history) => {
    setChatHistory(history.slice(-40));
  }, [setChatHistory]);

  // ── Agenda ─────────────────────────────────────────────────────────────────
  const onUpdateAgenda = useCallback((newAgenda) => {
    setAgenda(newAgenda);
  }, [setAgenda]);

  // ── PDF ────────────────────────────────────────────────────────────────────
  const onUploadPDF = useCallback((meta) => {
    setPdfMeta(prev => [...prev, meta]);
  }, [setPdfMeta]);

  const onDeletePDF = useCallback((id, xpGained) => {
    setPdfMeta(prev => prev.filter(m => m.id !== id));
    if (xpGained) removeXP(xpGained);
  }, [setPdfMeta, removeXP]);

  // ── Profile update ─────────────────────────────────────────────────────────
  const onUpdateProfile = useCallback((updates) => {
    setProfile(prev => ({ ...prev, ...updates }));
    showToast('Perfil atualizado!', 'info');
  }, [setProfile, showToast]);

  // ── Rewards ────────────────────────────────────────────────────────────────
  const onMarkRewardUsed = useCallback((rewardId) => {
    setRewards(prev => ({ ...prev, used: [...(prev.used || []), rewardId] }));
    const r = REWARDS.find(x => x.id === rewardId);
    if (r) showToast(`✓ Recompensa usada: ${r.title}!`, 'info');
  }, [setRewards, showToast]);

  // ── Water ──────────────────────────────────────────────────────────────────
  const onAddWater = useCallback((ml) => {
    setWaterToday(prev => {
      const prevMl = prev.ml || 0;
      const newMl  = prevMl + ml;
      const now    = new Date().toTimeString().slice(0, 5);
      if (prevMl === 0) setTimeout(() => unlockAch('water_first'), 300);
      if (prevMl < 1500 && newMl >= 1500) setTimeout(() => addXP(3, 'Hidratação: 1.500ml'), 400);
      if (prevMl < 3000 && newMl >= 3000) {
        setTimeout(() => { addXP(8, 'Meta de água: 3.000ml'); unlockAch('water_goal'); }, 400);
      }
      return { ...prev, ml: newMl, logs: [...(prev.logs || []), now] };
    });
  }, [setWaterToday, addXP, unlockAch]);

  // ── Timer session tracking ─────────────────────────────────────────────────
  const onTimerSession = useCallback(() => {
    const key = todayStr();
    setDailyStats(prev => ({
      ...prev,
      [key]: { ...(prev[key] || { xp: 0 }), timerSessions: ((prev[key]?.timerSessions || 0) + 1) },
    }));
  }, [setDailyStats]);

  // ── Alarms ─────────────────────────────────────────────────────────────────
  const onSaveAlarm = useCallback((alarm) => {
    setAlarms(prev => {
      const exists = prev.find(a => a.id === alarm.id);
      return exists ? prev.map(a => a.id === alarm.id ? alarm : a) : [...prev, alarm];
    });
  }, [setAlarms]);

  const onDeleteAlarm = useCallback((id) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  }, [setAlarms]);

  const onToggleAlarm = useCallback((id) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, active: !a.active } : a));
  }, [setAlarms]);

  // ── Reset ──────────────────────────────────────────────────────────────────
  const onReset = useCallback(() => {
    const keysToRemove = Object.keys(localStorage).filter(k =>
      k.startsWith('profile') || k.startsWith('progress') || k.startsWith('queue') ||
      k.startsWith('achs') || k.startsWith('chat_history') || k.startsWith('dxpsi_reports') ||
      k.startsWith('topic_reviews') || k.startsWith('rhythm') || k.startsWith('chapters') ||
      k.startsWith('agenda') || k.startsWith('pdf_meta') || k.startsWith('rewards') ||
      k.startsWith('today_') || k.startsWith('todo_items') || k.startsWith('alarms') ||
      k.startsWith('water_')
    );
    keysToRemove.forEach(k => localStorage.removeItem(k));
    try { indexedDB.deleteDatabase('aria_pdfs'); } catch {}
    setTimeout(() => window.location.reload(), 300);
  }, []);

  // ── Derived ────────────────────────────────────────────────────────────────
  const levelInfo     = getLevelInfo(profile.xp);
  const pendingReviews = [
    ...(queue || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()),
    ...(topicReviews || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()),
  ].length;
  const totalChaptersDone = countTotalChaptersDone(chapters);
  const agendaToday       = agenda[todayKey] || [];

  const appState = {
    profile, progress, queue, dxpsiReports, rhythm, topicReviews,
    chapters, agendaToday,
    todayCheckin: todayData?.checkin,
    todoItems,
    dailyFeedbackHistory: feedbackHistory,
    waterToday,
    missions: DAILY_MISSIONS.slice(0, 3),
    rewards,
  };

  // ── XP bar percentage for header ───────────────────────────────────────────
  const xpPct = levelInfo.progress || 0;

  // ── Render ─────────────────────────────────────────────────────────────────
  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView
          profile={profile} progress={progress} levelInfo={levelInfo}
          queue={queue} topicReviews={topicReviews} todayData={todayData}
          achs={achs} dxpsiReports={dxpsiReports} rhythm={rhythm}
          chapters={chapters} rewards={rewards} onNav={setView}
          waterToday={waterToday} onAddWater={onAddWater}
          dailyStats={dailyStats}
          survivalDays={survivalDays}
          onSurvivalDismiss={onSurvivalDismiss}
          onUseShield={onUseShield}
        />;
      case 'checkin':
        return <CheckInView onComplete={onCheckinComplete} agendaToday={agendaToday} />;
      case 'plan':
        return <PlanView
          todayData={todayData} loading={planLoading}
          onGeneratePlan={onGeneratePlan} onMarkDone={onMarkDone}
          onNav={setView} addXP={addXP} showToast={showToast} profile={profile}
        />;
      case 'progress':
        return <ProgressView
          chapters={chapters} onUpdateChapter={onUpdateChapter}
          queue={queue} topicReviews={topicReviews} dxpsiReports={dxpsiReports}
          onAddRevision={onAddRevision} onMarkRevision={onMarkRevision}
          onNav={setView} addXP={addXP} showToast={showToast} unlockAch={unlockAch}
          totalChaptersDone={totalChaptersDone}
        />;
      case 'book':
        return <BookView pdfMeta={pdfMeta} onUploadPDF={onUploadPDF} onDeletePDF={onDeletePDF} showToast={showToast} addXP={addXP} unlockAch={unlockAch} />;
      case 'chat':
        return <ChatView appState={appState} history={chatHistory} onUpdateHistory={onUpdateChatHistory} onBack={() => setView('home')} />;
      case 'achievements':
        return <AchievementsView achs={achs} onBack={() => setView('home')} />;
      case 'agenda':
        return <AgendaView agenda={agenda} onUpdateAgenda={onUpdateAgenda} showToast={showToast} unlockAch={unlockAch} todoItems={todoItems} setTodoItems={setTodoItems} addXP={addXP} />;
      case 'dxpsi-report':
        return <DxPsiReportView dxpsiReports={dxpsiReports} onSave={onSaveDxPsiReport} onNav={setView} addXP={addXP} showToast={showToast} />;
      case 'dxpsi-analysis':
        return <DxPsiAnalysisView dxpsiReports={dxpsiReports} onNav={setView} />;
      case 'feedback':
        return <DailyFeedbackView todayData={todayData} rhythm={rhythm} onSave={onSaveFeedback} onBack={() => setView('plan')} addXP={addXP} showToast={showToast} />;
      case 'study-timer':
        return <StudyTimerView
          onBack={() => setView('plan')} addXP={addXP} showToast={showToast}
          onSessionComplete={onTimerSession}
          defaultMethod={todayData?.checkin?.studyMethod || profile.defaultStudyMethod || 'ultradian'}
        />;
      case 'settings':
        return <SettingsView
          profile={profile} onUpdateProfile={onUpdateProfile}
          rewards={rewards} onMarkRewardUsed={onMarkRewardUsed}
          onBack={() => setView('home')} onReset={onReset}
          onNav={setView}
        />;
      case 'alarm':
        return <AlarmView
          alarms={alarms} onSaveAlarm={onSaveAlarm} onDeleteAlarm={onDeleteAlarm}
          onToggleAlarm={onToggleAlarm} showToast={showToast} unlockAch={unlockAch}
          onBack={() => setView('settings')}
        />;
      case 'performance':
        return <PerformanceView
          profile={profile} achs={achs} chapters={chapters}
          dxpsiReports={dxpsiReports} pdfMeta={pdfMeta}
          queue={queue} topicReviews={topicReviews} rewards={rewards}
          dailyStats={dailyStats}
          onBack={() => setView('home')} unlockAch={unlockAch}
        />;
      default:
        return <HomeView
          profile={profile} progress={progress} levelInfo={levelInfo}
          queue={queue} topicReviews={topicReviews} todayData={todayData}
          achs={achs} dxpsiReports={dxpsiReports} rhythm={rhythm}
          chapters={chapters} rewards={rewards} onNav={setView}
          waterToday={waterToday} onAddWater={onAddWater}
          dailyStats={dailyStats}
          survivalDays={survivalDays}
          onSurvivalDismiss={onSurvivalDismiss}
          onUseShield={onUseShield}
        />;
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100dvh' }}>
      {/* Global XP progress bar (3px, fixed at top) */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '3px', zIndex: 500, background: 'var(--card)' }}>
        <div style={{
          height: '100%',
          width: `${xpPct}%`,
          background: 'linear-gradient(90deg, #8b5cf6, #22d3ee)',
          transition: 'width 0.6s ease',
        }} />
      </div>

      {/* Floating XP animations */}
      <XPFloat />

      {/* Level up overlay */}
      {showLevelUp && (
        <LevelUpScreen
          level={showLevelUp.lv}
          name={showLevelUp.name}
          icon={showLevelUp.icon}
          onClose={() => setShowLevelUp(null)}
        />
      )}

      {toast && <Toast key={toast.key} message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
      {renderView()}
      <BottomNav view={view} onNav={setView} hasCheckin={!!todayData?.checkin} pendingReviews={pendingReviews} />
    </div>
  );
}
