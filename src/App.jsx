import { useState, useEffect, useCallback } from 'react';

import { useStorage } from './hooks/useStorage';
import { useAI }      from './hooks/useAI';

import { getLevelInfo } from './utils/levelUtils';
import { todayStr }     from './utils/dateUtils';
import { ACHIEVEMENTS } from './constants/achievements';
import { XP }           from './constants/xpTable';
import { BOOKS_CONFIG } from './constants/chapters';

import Toast     from './components/Toast';
import BottomNav from './components/BottomNav';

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

const DEFAULT_PROFILE  = { xp: 0, lv: 1, levelName: 'Interno Curioso', streak: 0, lastCheckin: null, totalDays: 0, reviewsDone: 0 };
const DEFAULT_PROGRESS = { tratado: { pages: 0 }, kaplan: { pages: 0 }, dsm: { pages: 0 } };
const DEFAULT_CHAPTERS = { tratado: {}, kaplan: {}, dsm: {} };

const getDominioKey = (d) => d < 40 ? 'critico' : d < 56 ? 'fraco' : d < 71 ? 'instavel' : d < 86 ? 'solido' : 'dominado';
const levelOrder    = (k) => ({ critico: 0, fraco: 1, instavel: 2, solido: 3, dominado: 4 }[k] ?? 0);

/** Total chapters done across all books */
const countTotalChaptersDone = (chapters) =>
  BOOKS_CONFIG.reduce((sum, b) => {
    const data = chapters?.[b.key] || {};
    return sum + Object.values(data).filter(v => v?.status === 'done').length;
  }, 0);

export default function App() {
  const [view, setView] = useState('home');

  const [profile,      setProfile]     = useStorage('profile',      DEFAULT_PROFILE);
  const [progress,     setProgress]    = useStorage('progress',     DEFAULT_PROGRESS);
  const [queue,        setQueue]       = useStorage('queue',        []);
  const [achs,         setAchs]        = useStorage('achs',         []);
  const [chatHistory,  setChatHistory] = useStorage('chat_history', []);
  const [dxpsiReports, setDxpsiReports]= useStorage('dxpsi_reports',[]);
  const [topicReviews, setTopicReviews]= useStorage('topic_reviews',[]);
  const [rhythm,       setRhythm]      = useStorage('rhythm',       null);
  const [chapters,     setChapters]    = useStorage('chapters',     DEFAULT_CHAPTERS);
  const [agenda,       setAgenda]      = useStorage('agenda',       {});
  const [pdfMeta,      setPdfMeta]     = useStorage('pdf_meta',     []);

  const todayKey  = todayStr();
  const [todayData, setTodayData] = useStorage(`today_${todayKey}`, null);

  const [toast,       setToast]       = useState(null);
  const [planLoading, setPlanLoading] = useState(false);

  const { call } = useAI();

  // ── Toast ─────────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, key: Date.now() });
  }, []);

  // ── addXP ─────────────────────────────────────────────
  const addXP = useCallback((amount, reason) => {
    setProfile(prev => {
      const newXP = prev.xp + amount;
      const info  = getLevelInfo(newXP);
      if (info.lv > prev.lv) setTimeout(() => showToast(`🎉 Nível ${info.lv} — ${info.name}!`, 'ach'), 400);
      return { ...prev, xp: newXP, lv: info.lv, levelName: info.name };
    });
    showToast(`+${amount} XP${reason ? ` — ${reason}` : ''}`, 'xp');
  }, [setProfile, showToast]);

  // ── removeXP (PDF delete) ─────────────────────────────
  const removeXP = useCallback((amount) => {
    setProfile(prev => {
      const newXP = Math.max(0, prev.xp - amount);
      const info  = getLevelInfo(newXP);
      return { ...prev, xp: newXP, lv: info.lv, levelName: info.name };
    });
  }, [setProfile]);

  // ── unlockAch ─────────────────────────────────────────
  const unlockAch = useCallback((id) => {
    setAchs(prev => {
      if (prev.some(a => a.id === id)) return prev;
      const def = ACHIEVEMENTS.find(a => a.id === id);
      if (!def) return prev;
      setTimeout(() => showToast(`${def.icon} Conquista: ${def.name}!`, 'ach'), 600);
      return [...prev, { ...def, at: new Date().toISOString() }];
    });
  }, [setAchs, showToast]);

  // ── checkAchs ─────────────────────────────────────────
  useEffect(() => {
    const p = profile, a = achs;
    const ids = new Set(a.map(x => x.id));
    const u   = (id) => { if (!ids.has(id)) unlockAch(id); };

    if (p.streak >= 3)        u('streak_3');
    if (p.streak >= 7)        u('streak_7');
    if (p.streak >= 21)       u('streak_21');
    if (p.streak >= 30)       u('streak_30');
    if (p.lv >= 5)            u('level_5');
    if (p.lv >= 10)           u('level_10');
    if (p.reviewsDone >= 50)  u('reviews_50');

    const total = countTotalChaptersDone(chapters);
    if (total >= 1)   u('first_chapter');
    if (total >= 10)  u('chapters_10');
    if (total >= 50)  u('chapters_50');

    const tratadoDone = BOOKS_CONFIG[0].chapters.filter(c => chapters?.tratado?.[c.id]?.status === 'done').length;
    if (tratadoDone === BOOKS_CONFIG[0].chapters.length) u('all_tratado');

    if (pdfMeta.length >= 1)  u('first_resume');
    if (pdfMeta.length >= 10) u('resumes_10');
  }, [profile.xp, profile.streak, profile.lv, profile.reviewsDone, chapters, pdfMeta]);

  // ── Check-in ──────────────────────────────────────────
  const onCheckinComplete = useCallback((checkinData) => {
    const now       = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const lastDate  = profile.lastCheckin ? new Date(profile.lastCheckin).toDateString() : null;
    const newStreak = lastDate === yesterday.toDateString() ? profile.streak + 1 : 1;
    const newXP     = profile.xp + XP.checkin;
    const info      = getLevelInfo(newXP);

    setProfile({ ...profile, streak: newStreak, lastCheckin: now.toISOString(), xp: newXP, lv: info.lv, levelName: info.name, totalDays: (profile.totalDays || 0) + 1 });
    setTodayData({ date: todayKey, checkin: checkinData, plan: null, done: [] });

    if (!achs.some(a => a.id === 'first_checkin')) unlockAch('first_checkin');
    showToast('+5 XP — Check-in feito!', 'xp');
    setView('plan');
  }, [profile, todayKey, achs, setProfile, setTodayData, unlockAch, showToast]);

  // ── Generate plan ─────────────────────────────────────
  const onGeneratePlan = useCallback(async () => {
    if (!todayData?.checkin) return;
    setPlanLoading(true);
    const appState = {
      profile, progress, queue, dxpsiReports, rhythm, topicReviews, chapters,
      agendaToday: agenda[todayKey] || [],
      todayCheckin: todayData.checkin,
    };
    const plan = await call(appState, [
      { role: 'user', content: 'Gere meu plano do dia completo agora, seguindo exatamente o formato obrigatório.' },
    ]);
    setTodayData(prev => ({ ...(prev || {}), plan }));
    setPlanLoading(false);
  }, [todayData, profile, progress, queue, dxpsiReports, rhythm, topicReviews, chapters, agenda, todayKey, call, setTodayData]);

  // ── Mark task done ────────────────────────────────────
  const onMarkDone = useCallback((taskId, xpAmount) => {
    setTodayData(prev => {
      const done = prev?.done || [];
      if (done.includes(taskId)) return prev;
      return { ...prev, done: [...done, taskId] };
    });
    addXP(xpAmount, taskId);
    if (taskId === 'q100') {
      setProfile(p => ({ ...p, reviewsDone: (p.reviewsDone || 0) + 1 }));
      unlockAch('first_100q');
    }
  }, [setTodayData, addXP, setProfile, unlockAch]);

  // ── Progress (legacy page tracking) ──────────────────
  const onUpdateProgress = useCallback((key, pages) => {
    setProgress(prev => ({ ...prev, [key]: { pages } }));
  }, [setProgress]);

  // ── Chapters ──────────────────────────────────────────
  const onUpdateChapter = useCallback((book, chapterId, val) => {
    setChapters(prev => {
      const bookData = { ...(prev[book] || {}) };
      if (val === null) delete bookData[chapterId];
      else bookData[chapterId] = val;
      return { ...prev, [book]: bookData };
    });
  }, [setChapters]);

  // ── Revisions ─────────────────────────────────────────
  const onAddRevision = useCallback((theme, origin, preGenerated = null) => {
    // preGenerated: array of revision items (from chapter auto-generator)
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
  }, [setQueue, setTopicReviews, setProfile]);

  // ── DxPsi ─────────────────────────────────────────────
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
            setTimeout(() => addXP(XP.dominioBônus, `Domínio melhorou: ${t.topic}`), 800);
        });
      }
      return updated;
    });
    setTopicReviews(topicRevs);

    const scoreNum = report.topics.length
      ? report.topics.reduce((s, t) => s + t.prevalencia * t.dominio, 0) /
        report.topics.reduce((s, t) => s + t.prevalencia, 0)
      : 0;
    if (scoreNum >= 70) setTimeout(() => unlockAch('score_70'), 600);
    if (scoreNum >= 80) setTimeout(() => unlockAch('score_80'), 600);
    if (report.topics.every(t => t.dominio >= 40)) setTimeout(() => unlockAch('zero_criticos'), 600);
    if (report.topics.some(t => t.dominio > 85))   setTimeout(() => unlockAch('topic_dominado'), 600);
  }, [setDxpsiReports, setTopicReviews, unlockAch, addXP]);

  // ── Daily feedback ────────────────────────────────────
  const onSaveFeedback = useCallback((feedback, newRhythm) => {
    setTodayData(prev => ({ ...(prev || {}), feedback }));
    setRhythm(newRhythm);
    const cnt = newRhythm?.amostra_dias || 0;
    if (cnt >= 7)  setTimeout(() => unlockAch('feedback_7'), 500);
    if (cnt >= 30) setTimeout(() => unlockAch('feedback_30'), 500);
  }, [setTodayData, setRhythm, unlockAch]);

  // ── Chat ──────────────────────────────────────────────
  const onUpdateChatHistory = useCallback((history) => {
    setChatHistory(history.slice(-40));
  }, [setChatHistory]);

  // ── Agenda ───────────────────────────────────────────
  const onUpdateAgenda = useCallback((newAgenda) => {
    setAgenda(newAgenda);
  }, [setAgenda]);

  // ── PDF ──────────────────────────────────────────────
  const onUploadPDF = useCallback((meta) => {
    setPdfMeta(prev => [...prev, meta]);
  }, [setPdfMeta]);

  const onDeletePDF = useCallback((id, xpGained) => {
    setPdfMeta(prev => prev.filter(m => m.id !== id));
    if (xpGained) removeXP(xpGained);
  }, [setPdfMeta, removeXP]);

  // ── Derived ───────────────────────────────────────────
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
  };

  // ── Render ────────────────────────────────────────────
  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView profile={profile} progress={progress} levelInfo={levelInfo} queue={queue} todayData={todayData} achs={achs} dxpsiReports={dxpsiReports} rhythm={rhythm} chapters={chapters} onNav={setView} />;
      case 'checkin':
        return <CheckInView onComplete={onCheckinComplete} agendaToday={agendaToday} />;
      case 'plan':
        return <PlanView todayData={todayData} loading={planLoading} onGeneratePlan={onGeneratePlan} onMarkDone={onMarkDone} onNav={setView} addXP={addXP} showToast={showToast} />;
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
        return <AgendaView agenda={agenda} onUpdateAgenda={onUpdateAgenda} showToast={showToast} unlockAch={unlockAch} />;
      case 'dxpsi-report':
        return <DxPsiReportView dxpsiReports={dxpsiReports} onSave={onSaveDxPsiReport} onNav={setView} addXP={addXP} showToast={showToast} />;
      case 'dxpsi-analysis':
        return <DxPsiAnalysisView dxpsiReports={dxpsiReports} onNav={setView} />;
      case 'feedback':
        return <DailyFeedbackView todayData={todayData} rhythm={rhythm} onSave={onSaveFeedback} onBack={() => setView('plan')} addXP={addXP} showToast={showToast} />;
      default:
        return <HomeView profile={profile} progress={progress} levelInfo={levelInfo} queue={queue} todayData={todayData} achs={achs} dxpsiReports={dxpsiReports} rhythm={rhythm} chapters={chapters} onNav={setView} />;
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100dvh' }}>
      {toast && <Toast key={toast.key} message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
      {renderView()}
      <BottomNav view={view} onNav={setView} hasCheckin={!!todayData?.checkin} pendingReviews={pendingReviews} />
    </div>
  );
}
