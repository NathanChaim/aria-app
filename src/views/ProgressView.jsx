import { useState } from 'react';
import { daysFromNow } from '../utils/dateUtils';
import { BOOKS_CONFIG } from '../constants/chapters';
import { CHAPTER_LINKS, getGroupForChapter, getGroupChapterIds, isGroupComplete } from '../constants/chapterLinks';
import { generateChapterRevisions } from '../utils/chapterReviewGenerator';

// ── Domain badge helpers ─────────────────────────────────────────────────────

const DOMINIO_STYLE = {
  critico:  { bg: '#450a0a', border: '#991b1b', color: '#fca5a5', label: 'Crítico'  },
  fraco:    { bg: '#431407', border: '#9a3412', color: '#fdba74', label: 'Fraco'    },
  instavel: { bg: '#422006', border: '#92400e', color: '#fcd34d', label: 'Instável' },
  solido:   { bg: '#052e16', border: '#166534', color: '#86efac', label: 'Sólido'   },
  dominado: { bg: '#022c22', border: '#065f46', color: '#6ee7b7', label: 'Dom.'     },
};

const getDominioLevel = (d) => {
  if (d == null) return null;
  if (d < 40)   return 'critico';
  if (d < 56)   return 'fraco';
  if (d < 71)   return 'instavel';
  if (d < 86)   return 'solido';
  return 'dominado';
};

const getChapterDomain = (chapterId, dxpsiReports) => {
  if (!dxpsiReports?.length) return null;
  const group = getGroupForChapter(chapterId);
  if (!group) return null;
  const report = dxpsiReports[0];
  const tema   = group.tema.toLowerCase();
  const topic  = report.topics?.find(t => {
    const tn = (t.topic || '').toLowerCase();
    const words = tema.split(' ').filter(w => w.length > 4);
    return words.some(w => tn.includes(w));
  });
  return topic?.dominio ?? null;
};

// ── Status display ───────────────────────────────────────────────────────────

const STATUS_INFO = {
  done:    { icon: '✅', label: 'Concluído',    color: '#22c55e' },
  reading: { icon: '📖', label: 'Pela metade',  color: '#f59e0b' },
  pending: { icon: '⬜', label: 'Não lido',     color: '#4b5563' },
};

// ── Chapter Modal ────────────────────────────────────────────────────────────

function ChapterModal({ chapter, bookKey, chapterData, dxpsiReports, chapters, onSave, onClose }) {
  const [pagesLeft, setPagesLeft] = useState(chapterData?.pagesLeft || '');
  const [confirming, setConfirming] = useState(false);

  const group    = getGroupForChapter(chapter.id);
  const domain   = getChapterDomain(chapter.id, dxpsiReports);
  const domLevel = getDominioLevel(domain);
  const domStyle = domLevel ? DOMINIO_STYLE[domLevel] : null;
  const current  = chapterData?.status || 'pending';

  const book    = BOOKS_CONFIG.find(b => b.key === bookKey);
  const chapIdx = book?.chapters.findIndex(c => c.id === chapter.id) ?? 0;
  const xpVal   = book?.xpPerChapter ?? 10;

  const groupComplete = group ? isGroupComplete(group, { ...chapters, [bookKey]: { ...(chapters?.[bookKey] || {}), [chapter.id]: { status: 'done' } } }) : false;
  const bonusXP = groupComplete ? 5 : 0;

  const handleSelect = (status) => {
    if (status === 'done') {
      setConfirming(true);
    } else {
      onSave(chapter.id, bookKey, status === 'pending' ? null : { status, pagesLeft: status === 'reading' ? (parseInt(pagesLeft) || null) : null });
    }
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: '#000c', zIndex: 100, display: 'flex', alignItems: 'flex-end' }}
      onClick={onClose}
    >
      <div
        style={{ background: 'var(--card)', borderRadius: '1.25rem 1.25rem 0 0', padding: '1.5rem 1rem', width: '100%', maxHeight: '92dvh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <div style={{ flex: 1, paddingRight: '0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>
              {book?.shortLabel} — Cap.{chapIdx + 1}
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.35 }}>{chapter.title}</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.3rem', cursor: 'pointer', lineHeight: 1, flexShrink: 0 }}>✕</button>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {domStyle && (
            <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', background: domStyle.bg, border: `1px solid ${domStyle.border}`, color: domStyle.color }}>
              DxPsi: {domain}% — {domStyle.label}
            </span>
          )}
          {group && (
            <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--cyan)' }}>
              🔗 {group.tema}
            </span>
          )}
        </div>

        {/* Status options */}
        {!confirming ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {(['pending', 'reading', 'done']).map(s => {
              const info    = STATUS_INFO[s];
              const isCurr  = current === s || (s === 'pending' && current === undefined);
              return (
                <button
                  key={s}
                  onClick={() => handleSelect(s)}
                  style={{
                    background: isCurr ? `${info.color}22` : 'var(--card2)',
                    border:     `1px solid ${isCurr ? info.color : 'var(--border)'}`,
                    borderRadius: '0.75rem',
                    padding: '0.875rem 1rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>{info.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: isCurr ? info.color : 'var(--text)', fontSize: '0.95rem' }}>{info.label}</div>
                    {s === 'done' && <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>+{xpVal + bonusXP} XP · gera revisões automáticas</div>}
                    {s === 'reading' && <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Indica quantas páginas faltam</div>}
                  </div>
                </button>
              );
            })}

            {/* Pages left input when reading */}
            {(current === 'reading') && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                <input
                  type="number"
                  value={pagesLeft}
                  onChange={e => setPagesLeft(e.target.value)}
                  placeholder="Páginas restantes"
                  style={{ flex: 1 }}
                />
                <button
                  onClick={() => onSave(chapter.id, bookKey, { status: 'reading', pagesLeft: parseInt(pagesLeft) || null })}
                  style={{ background: '#92400e', border: 'none', borderRadius: '0.5rem', color: '#fbbf24', padding: '0 1rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}
                >
                  Salvar
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Confirm completion */
          <div>
            <div style={{ background: '#052e16', border: '1px solid #166534', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, color: '#4ade80', marginBottom: '0.5rem' }}>✅ Confirmar conclusão</div>
              <div style={{ fontSize: '0.85rem', color: '#86efac' }}>+{xpVal} XP pelo capítulo</div>
              {bonusXP > 0 && <div style={{ fontSize: '0.85rem', color: '#86efac' }}>+{bonusXP} XP bônus — grupo completo! 🔗</div>}
              <div style={{ fontSize: '0.8rem', color: '#86efac', marginTop: '0.5rem' }}>Revisões espaçadas serão criadas automaticamente</div>
              {group && (
                <div style={{ fontSize: '0.75rem', color: '#4ade80', marginTop: '0.5rem', opacity: 0.8 }}>
                  Cobre: {[group.tratado, group.kaplan, group.dsm].filter(Boolean).map((id, i) => {
                    const bk = id.startsWith('t') ? 'Tratado' : id.startsWith('k') ? 'Kaplan' : 'DSM';
                    return bk;
                  }).join(' · ')}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-primary" onClick={() => onSave(chapter.id, bookKey, { status: 'done', pagesLeft: 0, completedAt: new Date().toISOString() })}>
                Confirmar
              </button>
              <button className="btn-secondary" style={{ flex: '0 0 auto', width: 'auto', padding: '0.75rem 1rem' }} onClick={() => setConfirming(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Interconnected chapters */}
        {group && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--card2)', borderRadius: '0.625rem', fontSize: '0.78rem', borderLeft: '3px solid var(--cyan)' }}>
            <div style={{ fontWeight: 700, color: 'var(--cyan)', marginBottom: '0.4rem' }}>🔗 Capítulos relacionados em outros livros</div>
            {[{ id: group.tratado, book: 'Tratado' }, { id: group.kaplan, book: 'Kaplan' }, { id: group.dsm, book: 'DSM' }]
              .filter(x => x.id && x.id !== chapter.id)
              .map(x => {
                const bk = x.id.startsWith('t') ? 'tratado' : x.id.startsWith('k') ? 'kaplan' : 'dsm';
                const st = chapters?.[bk]?.[x.id]?.status || 'pending';
                const si = STATUS_INFO[st];
                return (
                  <div key={x.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                    <span>{si.icon}</span>
                    <span style={{ color: 'var(--muted)' }}>{x.book}: {BOOKS_CONFIG.find(b => b.key === bk)?.chapters.find(c => c.id === x.id)?.title}</span>
                  </div>
                );
              })
            }
          </div>
        )}
      </div>
    </div>
  );
}

// ── Progress helpers ─────────────────────────────────────────────────────────

const getChapterProgress = (chapterState, chapterMeta) => {
  if (!chapterState || chapterState.status === 'pending') {
    return { pct: 0, color: '#3d4568', barColor: '#3d4568' };
  }
  if (chapterState.status === 'done') {
    return { pct: 100, color: '#10b981', barColor: '#10b981' };
  }
  if (chapterState.status === 'reading') {
    const totalPages = chapterMeta?.pages || 1;
    const pagesLeft  = chapterState.pagesLeft || 0;
    const pagesRead  = totalPages - pagesLeft;
    const pct        = Math.round((pagesRead / totalPages) * 100);
    return { pct, color: '#f59e0b', barColor: 'linear-gradient(90deg, #f59e0b, #fbbf24)' };
  }
  return { pct: 0, color: '#3d4568', barColor: '#3d4568' };
};

const calcBookProgress = (chaptersData, chaptersMeta) => {
  let totalPages = 0;
  let readPages  = 0;
  for (const meta of chaptersMeta) {
    const state = chaptersData?.[meta.id];
    totalPages += meta.pages;
    if (!state || state.status === 'pending') continue;
    if (state.status === 'done')    readPages += meta.pages;
    if (state.status === 'reading') readPages += (meta.pages - (state.pagesLeft || 0));
  }
  const pct = totalPages > 0 ? Math.round((readPages / totalPages) * 100) : 0;
  return { pct, readPages, totalPages };
};

// ── Book sub-view ────────────────────────────────────────────────────────────

function BookTab({ book, chaptersData, dxpsiReports, chapters, onChapterTap }) {
  const done       = book.chapters.filter(c => chaptersData?.[c.id]?.status === 'done').length;
  const inProgress = book.chapters.filter(c => chaptersData?.[c.id]?.status === 'reading').length;
  const { pct: bookPct, readPages, totalPages } = calcBookProgress(chaptersData, book.chapters);

  return (
    <div>
      {/* Book progress bar */}
      <div className="card" style={{ marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.625rem' }}>
          <span style={{ fontSize: '1.5rem' }}>{book.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>{book.shortLabel}</div>
            <div style={{ display: 'flex', gap: '0.625rem', fontSize: '0.72rem', color: 'var(--muted)', flexWrap: 'wrap' }}>
              <span className="mono" style={{ color: '#4ade80' }}>{done}/{book.chapters.length} concluídos</span>
              {inProgress > 0 && <span className="mono" style={{ color: '#f59e0b' }}>{inProgress} em progresso</span>}
              <span className="mono">{readPages.toLocaleString('pt-BR')}/{totalPages.toLocaleString('pt-BR')} p</span>
            </div>
          </div>
          <span className="mono" style={{ fontWeight: 700, color: bookPct > 0 ? 'var(--cyan)' : 'var(--muted)', fontSize: '1.1rem' }}>{bookPct}%</span>
        </div>
        <div style={{ height: 5, background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: 'linear-gradient(90deg, #8b5cf6, #22d3ee)', width: `${bookPct}%`, transition: 'width 0.4s ease', borderRadius: '999px' }} />
        </div>
      </div>

      {/* Chapter list */}
      <div className="card" style={{ padding: '0.25rem 0', overflow: 'hidden' }}>
        {book.chapters.map((ch, idx) => {
          const data                              = chaptersData?.[ch.id];
          const status                            = data?.status || 'pending';
          const info                              = STATUS_INFO[status];
          const group                             = getGroupForChapter(ch.id);
          const domain                            = getChapterDomain(ch.id, dxpsiReports);
          const domLevel                          = getDominioLevel(domain);
          const domStyle                          = domLevel ? DOMINIO_STYLE[domLevel] : null;
          const { pct, color: pctColor, barColor } = getChapterProgress(data, ch);

          return (
            <div
              key={ch.id}
              onClick={() => onChapterTap(ch, book.key)}
              style={{
                padding: '0.55rem 0.875rem',
                borderBottom: idx < book.chapters.length - 1 ? '1px solid var(--border)' : 'none',
                cursor: 'pointer',
              }}
            >
              {/* Title row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0, lineHeight: 1 }}>{info.icon}</span>
                <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--muted)', flexShrink: 0, minWidth: '1.4rem' }}>{idx + 1}</span>
                <span style={{
                  flex: 1, fontSize: '0.78rem', lineHeight: 1.35,
                  color: status === 'done' ? 'var(--muted)' : 'var(--text)',
                  textDecoration: status === 'done' ? 'line-through' : 'none',
                }}>
                  {ch.title}
                </span>
                <span className="mono" style={{ fontSize: '0.7rem', color: pctColor, flexShrink: 0, minWidth: '2.5rem', textAlign: 'right' }}>
                  {pct}%
                </span>
                <div style={{ display: 'flex', gap: '0.3rem', flexShrink: 0 }}>
                  {group    && <span title={group.tema} style={{ fontSize: '0.75rem' }}>🔗</span>}
                  {domStyle && (
                    <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '0.1rem 0.35rem', borderRadius: '999px', background: domStyle.bg, border: `1px solid ${domStyle.border}`, color: domStyle.color }}>
                      {domain}%
                    </span>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ background: '#111120', borderRadius: 999, height: 3, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 999 }} />
              </div>

              {/* Pages read (reading only) */}
              {status === 'reading' && data?.pagesLeft != null && (
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                  {ch.pages - data.pagesLeft} / {ch.pages} páginas
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────

export default function ProgressView({
  chapters, onUpdateChapter, queue, topicReviews, dxpsiReports,
  onAddRevision, onMarkRevision, onNav, addXP, showToast, unlockAch,
  totalChaptersDone = 0,
}) {
  const [activeTab,    setActiveTab]    = useState('livros');
  const [activeBook,   setActiveBook]   = useState('tratado');
  const [modalChapter, setModalChapter] = useState(null); // { chapter, bookKey }

  const pending      = (queue || []).filter(r => !r.done && new Date(r.dueDate) <= new Date());
  const pendingTopic = (topicReviews || []).filter(r => !r.done && new Date(r.dueDate) <= new Date());
  const allPending   = [...pending, ...pendingTopic].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const upcoming     = (queue || []).filter(r => !r.done && new Date(r.dueDate) > new Date()).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);

  const handleChapterSave = (chapterId, bookKey, val) => {
    onUpdateChapter(bookKey, chapterId, val);
    setModalChapter(null);

    if (val?.status === 'done') {
      const book    = BOOKS_CONFIG.find(b => b.key === bookKey);
      const xp      = book?.xpPerChapter || 10;
      const group   = getGroupForChapter(chapterId);
      const newChs  = { ...chapters, [bookKey]: { ...(chapters?.[bookKey] || {}), [chapterId]: val } };
      const bonus   = (group && isGroupComplete(group, newChs)) ? 5 : 0;
      addXP(xp + bonus, `Cap. concluído${bonus ? ' 🔗 bônus grupo' : ''}`);

      // Auto-generate chapter revisions
      const revisions = generateChapterRevisions(chapterId, bookKey, dxpsiReports);
      revisions.forEach((_, i) => {
        if (i === 0) {
          // Add revisions via onAddRevision passing the array
          // we call parent with multiple items
        }
      });
      // Use the underlying queue to add all revisions at once
      if (typeof onAddRevision === 'function') {
        onAddRevision(null, null, revisions); // signal: pre-generated array
      }
      showToast(`+${xp + bonus} XP — Capítulo concluído! Revisões criadas.`, 'xp');

      // Achievements
      const newTotal = totalChaptersDone + 1;
      if (newTotal === 1)  unlockAch?.('first_chapter');
      if (newTotal >= 10)  unlockAch?.('chapters_10');
      if (newTotal >= 50)  unlockAch?.('chapters_50');
      if (bookKey === 'tratado') {
        const tDone = BOOKS_CONFIG[0].chapters.filter(c =>
          newChs.tratado?.[c.id]?.status === 'done'
        ).length;
        if (tDone === BOOKS_CONFIG[0].chapters.length) unlockAch?.('all_tratado');
      }
      if (group && isGroupComplete(group, newChs)) unlockAch?.('first_link');

    } else if (val?.status === 'reading') {
      showToast('Capítulo em progresso registrado', 'info');
    }
  };

  const handleMarkRevision = (rev) => {
    onMarkRevision(rev);
    addXP(5, 'Revisão feita');
    showToast('+5 XP — Revisão marcada!', 'xp');
  };

  const activeBookConfig = BOOKS_CONFIG.find(b => b.key === activeBook);

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop: '1.25rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
      {/* Main tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {[
          { id: 'livros',   label: '📚 Livros' },
          { id: 'revisoes', label: `🔄 Revisões (${allPending.length})` },
          { id: 'dxpsi',   label: '📊 DxPsi' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            background: activeTab === tab.id ? 'var(--primary)' : 'var(--card)',
            border: `1px solid ${activeTab === tab.id ? 'var(--primary)' : 'var(--border)'}`,
            borderRadius: '0.625rem', padding: '0.5rem 0.875rem',
            color: activeTab === tab.id ? '#fff' : 'var(--muted)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem',
            cursor: 'pointer', whiteSpace: 'nowrap',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── LIVROS TAB ── */}
      {activeTab === 'livros' && (
        <div>
          {/* Book sub-tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem' }}>
            {BOOKS_CONFIG.map(b => (
              <button key={b.key} onClick={() => setActiveBook(b.key)} style={{
                background: activeBook === b.key ? 'var(--card2)' : 'transparent',
                border: `1px solid ${activeBook === b.key ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: '0.5rem', padding: '0.35rem 0.625rem',
                color: activeBook === b.key ? '#fff' : 'var(--muted)',
                fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
              }}>
                {b.icon} {b.shortLabel}
              </button>
            ))}
          </div>

          {activeBookConfig && (
            <BookTab
              book={activeBookConfig}
              chaptersData={chapters?.[activeBook] || {}}
              dxpsiReports={dxpsiReports}
              chapters={chapters}
              onChapterTap={(chapter, bookKey) => setModalChapter({ chapter, bookKey })}
            />
          )}

        </div>
      )}

      {/* ── REVISÕES TAB ── */}
      {activeTab === 'revisoes' && (
        <div>
          {allPending.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--green)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
              <p>Nenhuma revisão pendente hoje</p>
            </div>
          ) : (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--amber)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>PENDENTES HOJE</h3>
              {allPending.map(rev => (
                <div key={rev.id} className="card" style={{ marginBottom: '0.5rem', borderColor: 'var(--amber)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{rev.theme || rev.tema || rev.topic}</div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                        <span style={{ background: 'var(--amber-bg)', color: 'var(--amber)', fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.5rem', borderRadius: '999px' }}>
                          {rev.stage || `D+${rev.motivo?.split('_')[1] || '?'}`}
                        </span>
                        {rev.prevalencia && (
                          <span style={{ background: 'var(--card2)', color: 'var(--muted)', fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: '999px' }}>ABP {rev.prevalencia}%</span>
                        )}
                        {rev.origem === 'capitulo_concluido' && (
                          <span style={{ background: 'var(--card2)', color: 'var(--cyan)', fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: '999px' }}>Auto 📖</span>
                        )}
                      </div>
                      {rev.origin && <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{rev.origin}</div>}
                    </div>
                    <button onClick={() => handleMarkRevision(rev)} style={{ background: 'var(--green-bg)', border: '1px solid var(--green)', borderRadius: '0.5rem', color: 'var(--green)', padding: '0.4rem 0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                      ✓ Feita
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {upcoming.length > 0 && (
            <div>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>PRÓXIMAS</h3>
              {upcoming.map(rev => (
                <div key={rev.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text)' }}>{rev.theme || rev.tema || rev.topic}</span>
                  <span style={{ color: 'var(--muted)', flexShrink: 0, marginLeft: '0.5rem' }}>{rev.stage} · em {daysFromNow(rev.dueDate)}d</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── DXPSI TAB ── */}
      {activeTab === 'dxpsi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button className="btn-primary" onClick={() => onNav('dxpsi-report')}>📊 Inserir Relatório da Semana</button>
          <button className="btn-secondary" onClick={() => onNav('dxpsi-analysis')}>📈 Ver Análise e Mapa de Prioridades</button>
        </div>
      )}

      {/* Chapter Modal */}
      {modalChapter && (
        <ChapterModal
          chapter={modalChapter.chapter}
          bookKey={modalChapter.bookKey}
          chapterData={chapters?.[modalChapter.bookKey]?.[modalChapter.chapter.id]}
          dxpsiReports={dxpsiReports}
          chapters={chapters}
          onSave={handleChapterSave}
          onClose={() => setModalChapter(null)}
        />
      )}
    </div>
  );
}
