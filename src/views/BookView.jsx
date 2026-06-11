import { useState, useRef } from 'react';
import { BOOKS_CONFIG } from '../constants/chapters';
import { CHAPTER_LINKS } from '../constants/chapterLinks';
import { savePDF, deletePDF, openPDF } from '../utils/pdfStorage';

const XP_BY_BOOK  = { tratado: 20, kaplan: 15, dsm: 12 };
const VIDEO_XP    = 10;
const WATCH_XP    = 15;

const detectPlatform = (url) => {
  if (!url) return null;
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
  if (url.includes('vimeo.com'))    return 'Vimeo';
  if (url.includes('bipp') || url.includes('psiqcurso')) return 'PsiqCurso';
  return 'Link externo';
};

const calcResumoXP = (selectedChapters, existingResumes) => {
  let total = 0;
  for (const ch of selectedChapters) {
    const jaTemResumo = existingResumes.some(r => {
      if (r.chapters) return r.chapters.some(c => c.id === ch.id);
      return r.chapterId === ch.id;
    });
    total += jaTemResumo ? 5 : (XP_BY_BOOK[ch.book] || 12);
  }
  return total;
};

// Check if selectedChapters cover a full CHAPTER_LINKS group
const checkGroupBonus = (selectedChapters) => {
  const ids = selectedChapters.map(c => c.id);
  for (const group of CHAPTER_LINKS) {
    const groupIds = [group.tratado, group.kaplan, group.dsm].filter(Boolean);
    if (groupIds.length >= 2 && groupIds.every(id => ids.includes(id))) return 10;
  }
  return 0;
};

// ── Step 1: file selection ────────────────────────────────────────────────────

function StepFile({ file, onFileSelected, onNext }) {
  const inputRef = useRef();
  return (
    <div>
      <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'1rem' }}>Passo 1 de 3 — Arquivo</div>
      <div
        onClick={() => inputRef.current?.click()}
        style={{
          border:'2px dashed var(--border)', borderRadius:'0.75rem',
          padding:'1.5rem', textAlign:'center', cursor:'pointer',
          marginBottom:'1.25rem', background: file ? '#052e16' : 'var(--card2)',
        }}
      >
        {file ? (
          <>
            <div style={{ fontSize:'1.5rem' }}>📄</div>
            <div style={{ fontWeight:700, color:'#4ade80', fontSize:'0.9rem', marginTop:'0.3rem' }}>{file.name}</div>
            <div style={{ color:'var(--muted)', fontSize:'0.75rem' }}>{(file.size / 1024).toFixed(0)} KB · Toque para trocar</div>
          </>
        ) : (
          <>
            <div style={{ fontSize:'2rem' }}>📂</div>
            <div style={{ color:'var(--muted)', fontSize:'0.85rem', marginTop:'0.3rem' }}>Toque para selecionar o PDF</div>
          </>
        )}
        <input ref={inputRef} type="file" accept=".pdf" onChange={e => onFileSelected(e.target.files[0] || null)} style={{ display:'none' }} />
      </div>
      <button className="btn-primary" onClick={onNext} disabled={!file}>Próximo →</button>
    </div>
  );
}

// ── Step 2: chapter chips ────────────────────────────────────────────────────

function StepChapters({ selectedChapters, onAdd, onRemove, onNext, onBack }) {
  const [bookKey,   setBookKey]   = useState('tratado');
  const [chapterId, setChapterId] = useState('');
  const [expanded,  setExpanded]  = useState(false);

  const book     = BOOKS_CONFIG.find(b => b.key === bookKey);
  const chapters = book?.chapters || [];

  const handleAdd = () => {
    if (!chapterId) return;
    const ch = chapters.find(c => c.id === chapterId);
    if (!ch) return;
    if (selectedChapters.some(s => s.id === chapterId)) return;
    onAdd({ id: chapterId, book: bookKey, title: ch.title });
    setChapterId('');
    setExpanded(false);
  };

  return (
    <div>
      <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'0.75rem' }}>Passo 2 de 3 — Capítulos</div>

      {/* Chips */}
      {selectedChapters.length > 0 && (
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem', marginBottom:'0.75rem' }}>
          {selectedChapters.map(ch => {
            const b = BOOKS_CONFIG.find(b => b.key === ch.book);
            const idx = b?.chapters.findIndex(c => c.id === ch.id) ?? 0;
            const shortTitle = ch.title.length > 24 ? ch.title.slice(0, 23) + '…' : ch.title;
            return (
              <div key={ch.id} style={{
                display:'flex', alignItems:'center', gap:'0.3rem',
                background:'var(--card2)', border:'1px solid var(--primary)44',
                borderRadius:'999px', padding:'0.25rem 0.5rem 0.25rem 0.625rem',
                fontSize:'0.7rem', color:'var(--text)',
              }}>
                {b?.icon} Cap.{idx+1} — {shortTitle}
                <button onClick={() => onRemove(ch.id)} style={{ background:'none', border:'none', color:'var(--muted)', cursor:'pointer', padding:'0 0.1rem', fontSize:'0.9rem', lineHeight:1 }}>×</button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add chapter selector */}
      {expanded ? (
        <div style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.75rem', padding:'0.875rem', marginBottom:'0.75rem' }}>
          <div style={{ display:'flex', gap:'0.35rem', marginBottom:'0.625rem' }}>
            {BOOKS_CONFIG.map(b => (
              <button key={b.key} onClick={() => { setBookKey(b.key); setChapterId(''); }} style={{
                flex:1, background: bookKey===b.key ? 'var(--primary)' : 'var(--bg)',
                border:`1px solid ${bookKey===b.key ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius:'0.4rem', color: bookKey===b.key ? '#fff' : 'var(--muted)',
                padding:'0.35rem', cursor:'pointer', fontFamily:'Outfit, sans-serif', fontWeight:700, fontSize:'0.78rem',
              }}>
                {b.icon} {b.shortLabel}
              </button>
            ))}
          </div>
          <select value={chapterId} onChange={e => setChapterId(e.target.value)}
            style={{ display:'block', width:'100%', marginBottom:'0.625rem', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'0.5rem', padding:'0.5rem', color:'var(--text)', fontFamily:'Outfit, sans-serif', fontSize:'0.82rem' }}>
            <option value="">Selecione o capítulo…</option>
            {chapters.map((ch, i) => (
              <option key={ch.id} value={ch.id} disabled={selectedChapters.some(s => s.id === ch.id)}>
                Cap.{i+1} — {ch.title}
              </option>
            ))}
          </select>
          <div style={{ display:'flex', gap:'0.4rem' }}>
            <button className="btn-primary" style={{ flex:1 }} onClick={handleAdd} disabled={!chapterId}>Adicionar</button>
            <button className="btn-secondary" style={{ flex:0, padding:'0.75rem' }} onClick={() => setExpanded(false)}>Cancelar</button>
          </div>
        </div>
      ) : (
        <button className="btn-secondary" style={{ marginBottom:'0.75rem' }} onClick={() => setExpanded(true)}>
          + Adicionar capítulo
        </button>
      )}

      <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.25rem' }}>
        <button className="btn-secondary" style={{ flex:0, padding:'0.75rem 1rem' }} onClick={onBack}>←</button>
        <button className="btn-primary" onClick={onNext} disabled={selectedChapters.length === 0}>Próximo →</button>
      </div>
    </div>
  );
}

// ── Step 3: video + XP preview ───────────────────────────────────────────────

function StepConfirm({ file, selectedChapters, existingResumes, videoUrl, setVideoUrl, onConfirm, onBack, loading }) {
  const xpBase    = calcResumoXP(selectedChapters, existingResumes);
  const groupBonus = checkGroupBonus(selectedChapters);
  const videoBonus = videoUrl.trim() ? VIDEO_XP : 0;
  const totalXP   = xpBase + groupBonus + videoBonus;
  const platform  = detectPlatform(videoUrl);

  return (
    <div>
      <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:'0.75rem' }}>Passo 3 de 3 — Confirmar</div>

      <div style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.75rem', padding:'0.875rem', marginBottom:'1rem' }}>
        <div style={{ fontSize:'0.78rem', fontWeight:700, marginBottom:'0.5rem' }}>📄 {file.name}</div>
        <div style={{ fontSize:'0.72rem', color:'var(--muted)', marginBottom:'0.25rem' }}>Capítulos vinculados:</div>
        {selectedChapters.map(ch => {
          const b   = BOOKS_CONFIG.find(b => b.key === ch.book);
          const idx = b?.chapters.findIndex(c => c.id === ch.id) ?? 0;
          return (
            <div key={ch.id} style={{ fontSize:'0.75rem', color:'var(--text)', marginBottom:'0.2rem' }}>
              {b?.icon} {b?.shortLabel} cap.{idx+1} — {ch.title.length > 32 ? ch.title.slice(0,31)+'…' : ch.title}
            </div>
          );
        })}
      </div>

      {/* Video URL */}
      <label style={{ display:'block', fontSize:'0.8rem', color:'var(--muted)', marginBottom:'1rem' }}>
        📹 Videoaula relacionada (opcional)
        <input
          type="url"
          value={videoUrl}
          onChange={e => setVideoUrl(e.target.value)}
          placeholder="Cole o link do YouTube, Vimeo ou PsiqCurso…"
          style={{ display:'block', marginTop:'0.3rem' }}
        />
        {platform && <span style={{ fontSize:'0.7rem', color:'var(--cyan)', marginTop:'0.2rem', display:'block' }}>Detectado: {platform}</span>}
      </label>

      {/* XP breakdown */}
      <div style={{ background:'linear-gradient(135deg,#1a0533,#2d1065)', border:'1px solid #4c1d95', borderRadius:'0.75rem', padding:'0.875rem', marginBottom:'1.25rem' }}>
        <div style={{ fontSize:'0.72rem', color:'#a78bfa', fontWeight:800, marginBottom:'0.5rem' }}>⚡ XP que você vai ganhar</div>
        {selectedChapters.map(ch => {
          const b  = BOOKS_CONFIG.find(b => b.key === ch.book);
          const already = existingResumes.some(r => {
            if (r.chapters) return r.chapters.some(c => c.id === ch.id);
            return r.chapterId === ch.id;
          });
          return (
            <div key={ch.id} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem', marginBottom:'0.2rem' }}>
              <span style={{ color:'var(--muted)' }}>{b?.icon} {b?.shortLabel} — {ch.title.length > 20 ? ch.title.slice(0,19)+'…' : ch.title}</span>
              <span className="mono" style={{ color:'#c4b5fd' }}>+{already ? 5 : XP_BY_BOOK[ch.book]} XP{already ? ' (atualiz.)' : ''}</span>
            </div>
          );
        })}
        {groupBonus > 0 && (
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem', marginBottom:'0.2rem' }}>
            <span style={{ color:'#22d3ee' }}>🔗 Bônus grupo completo</span>
            <span className="mono" style={{ color:'#22d3ee' }}>+{groupBonus} XP</span>
          </div>
        )}
        {videoBonus > 0 && (
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem', marginBottom:'0.2rem' }}>
            <span style={{ color:'#22d3ee' }}>📹 Videoaula vinculada</span>
            <span className="mono" style={{ color:'#22d3ee' }}>+{videoBonus} XP</span>
          </div>
        )}
        <div style={{ borderTop:'1px solid #4c1d95', marginTop:'0.5rem', paddingTop:'0.5rem', display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontWeight:700, color:'#e9d5ff' }}>Total</span>
          <span className="mono" style={{ fontWeight:700, color:'#a78bfa', fontSize:'1rem' }}>+{totalXP} XP</span>
        </div>
      </div>

      <div style={{ display:'flex', gap:'0.5rem' }}>
        <button className="btn-secondary" style={{ flex:0, padding:'0.75rem 1rem' }} onClick={onBack} disabled={loading}>←</button>
        <button className="btn-primary" onClick={() => onConfirm({ totalXP, platform })} disabled={loading}>
          {loading ? '⏳ Salvando…' : '✅ Confirmar Upload'}
        </button>
      </div>
    </div>
  );
}

// ── Upload modal wrapper ─────────────────────────────────────────────────────

function UploadModal({ onConfirm, onClose, existingResumes }) {
  const [step,             setStep]             = useState(1);
  const [file,             setFile]             = useState(null);
  const [selectedChapters, setSelectedChapters] = useState([]);
  const [videoUrl,         setVideoUrl]         = useState('');
  const [loading,          setLoading]          = useState(false);

  const handleConfirm = async ({ totalXP, platform }) => {
    setLoading(true);
    await onConfirm({ file, selectedChapters, videoUrl: videoUrl.trim(), videoPlatform: platform, totalXP });
    setLoading(false);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'#000b', zIndex:100, display:'flex', alignItems:'flex-end' }} onClick={onClose}>
      <div style={{ background:'var(--card)', borderRadius:'1.25rem 1.25rem 0 0', padding:'1.5rem 1rem', width:'100%', maxHeight:'92dvh', overflowY:'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <h3 style={{ fontWeight:700, fontSize:'1.1rem' }}>📄 Upload de Resumo</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--muted)', fontSize:'1.3rem', cursor:'pointer' }}>✕</button>
        </div>

        {/* Step dots */}
        <div style={{ display:'flex', gap:'0.35rem', marginBottom:'1.25rem', justifyContent:'center' }}>
          {[1,2,3].map(s => (
            <div key={s} style={{ width: s===step?'1.5rem':'0.5rem', height:'0.5rem', borderRadius:'999px', background: s<=step ? 'var(--primary)' : 'var(--border)', transition:'all 0.2s' }} />
          ))}
        </div>

        {step === 1 && <StepFile file={file} onFileSelected={setFile} onNext={() => setStep(2)} />}
        {step === 2 && (
          <StepChapters
            selectedChapters={selectedChapters}
            onAdd={ch => setSelectedChapters(prev => [...prev, ch])}
            onRemove={id => setSelectedChapters(prev => prev.filter(c => c.id !== id))}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <StepConfirm
            file={file}
            selectedChapters={selectedChapters}
            existingResumes={existingResumes}
            videoUrl={videoUrl}
            setVideoUrl={setVideoUrl}
            onConfirm={handleConfirm}
            onBack={() => setStep(2)}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}

// ── Main BookView ────────────────────────────────────────────────────────────

export default function BookView({ pdfMeta, onUploadPDF, onDeletePDF, showToast, addXP, unlockAch }) {
  const [showUpload, setShowUpload] = useState(false);
  const [deleteConf, setDeleteConf] = useState(null);

  const handleUpload = async ({ file, selectedChapters, videoUrl, videoPlatform, totalXP }) => {
    setShowUpload(false);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const id  = `pdf-${Date.now()}`;
        const meta = {
          id,
          fileName:      file.name,
          chapters:      selectedChapters,
          videoUrl:      videoUrl || null,
          videoPlatform: videoPlatform || null,
          videoWatched:  false,
          uploadDate:    new Date().toISOString().slice(0, 10),
          xpGained:      totalXP,
        };
        await savePDF(id, e.target.result, { fileName: file.name });
        onUploadPDF(meta);
        addXP(totalXP, `Resumo PDF — ${file.name}`);
        showToast(`+${totalXP} XP — Resumo carregado!`, 'xp');
        if ((pdfMeta?.length || 0) === 0) unlockAch?.('res_first');
        if ((pdfMeta?.length || 0) + 1 >= 5)  unlockAch?.('res_5');
        if ((pdfMeta?.length || 0) + 1 >= 10) unlockAch?.('res_10');
        if (videoUrl) unlockAch?.('video_first');
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      showToast('Erro ao salvar PDF: ' + err.message, 'error');
    }
  };

  const handleDelete = async (item) => {
    try {
      await deletePDF(item.id);
      onDeletePDF(item.id, item.xpGained);
      setDeleteConf(null);
      showToast(`PDF removido. -${item.xpGained} XP`, 'info');
    } catch (err) {
      showToast('Erro ao remover: ' + err.message, 'error');
    }
  };

  const handleOpen = async (item) => {
    try {
      await openPDF(item.id, item.fileName);
    } catch {
      showToast('Não foi possível abrir o PDF', 'error');
    }
  };

  const handleMarkWatched = (item) => {
    if (item.videoWatched) return;
    const updated = { ...item, videoWatched: true };
    onDeletePDF(item.id, 0); // remove from list temporarily
    onUploadPDF(updated);    // re-add with updated flag
    addXP(WATCH_XP, `Videoaula assistida — ${item.fileName}`);
    unlockAch?.('video_first');
    showToast(`+${WATCH_XP} XP — Videoaula marcada!`, 'xp');
  };

  const getChapterLabel = (item) => {
    // New format: item.chapters array
    if (item.chapters?.length) {
      return item.chapters.map(ch => {
        const b   = BOOKS_CONFIG.find(b => b.key === ch.book);
        const idx = b?.chapters.findIndex(c => c.id === ch.id) ?? -1;
        return `${b?.icon || ''} Cap.${idx+1}`;
      }).join(' · ');
    }
    // Old format: item.chapterId
    if (item.chapterId) {
      const b   = BOOKS_CONFIG.find(b => b.key === item.bookKey);
      const idx = b?.chapters.findIndex(c => c.id === item.chapterId) ?? -1;
      const ch  = b?.chapters.find(c => c.id === item.chapterId);
      return ch ? `${b?.icon || ''} Cap.${idx+1} — ${ch.title}` : item.chapterId;
    }
    return '—';
  };

  const sorted = [...(pdfMeta || [])].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate));

  return (
    <div className="scroll-area animate-fadeIn" style={{ paddingTop:'1.25rem', paddingLeft:'1rem', paddingRight:'1rem' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem' }}>
        <div>
          <h2 style={{ fontSize:'1.3rem', fontWeight:700 }}>📄 Resumos</h2>
          <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginTop:'0.15rem' }}>{sorted.length} PDF{sorted.length !== 1 ? 's' : ''} carregados</div>
        </div>
        <button className="btn-primary" style={{ width:'auto', padding:'0.625rem 1rem' }} onClick={() => setShowUpload(true)}>
          + Upload
        </button>
      </div>

      {/* Stats by book */}
      {sorted.length > 0 && (
        <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
          {BOOKS_CONFIG.map(b => {
            const cnt = sorted.filter(m => {
              if (m.chapters) return m.chapters.some(c => c.book === b.key);
              return m.bookKey === b.key;
            }).length;
            return (
              <div key={b.key} style={{ flex:1, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'0.625rem', padding:'0.5rem', textAlign:'center' }}>
                <div style={{ fontSize:'1.1rem' }}>{b.icon}</div>
                <div className="mono" style={{ fontSize:'0.9rem', fontWeight:700, color: cnt>0 ? 'var(--cyan)' : 'var(--muted)' }}>{cnt}</div>
                <div style={{ fontSize:'0.62rem', color:'var(--muted)' }}>{b.shortLabel}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF list */}
      {sorted.length === 0 ? (
        <div style={{ textAlign:'center', padding:'3rem 0', color:'var(--muted)' }}>
          <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>📂</div>
          <p style={{ fontSize:'0.9rem' }}>Nenhum resumo ainda.<br />Carregue seus PDFs de estudo!</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
          {sorted.map(item => {
            const primaryBook = item.chapters?.[0]?.book || item.bookKey;
            const book = BOOKS_CONFIG.find(b => b.key === primaryBook);
            return (
              <div key={item.id} className="card" style={{ padding:'0.875rem' }}>
                <div style={{ display:'flex', alignItems:'flex-start', gap:'0.75rem' }}>
                  <span style={{ fontSize:'1.5rem', flexShrink:0 }}>{book?.icon || '📄'}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:'0.9rem', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                      {item.fileName}
                    </div>
                    <div style={{ fontSize:'0.72rem', color:'var(--muted)', marginTop:'0.2rem', lineHeight:1.5 }}>
                      {getChapterLabel(item)}
                    </div>
                    <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.4rem', flexWrap:'wrap', alignItems:'center' }}>
                      <span className="mono" style={{ fontSize:'0.65rem', color:'var(--muted)' }}>{item.uploadDate}</span>
                      <span style={{ fontSize:'0.65rem', color:'#a78bfa', fontWeight:700 }}>+{item.xpGained} XP</span>
                      {item.videoUrl && (
                        <span style={{ fontSize:'0.65rem', color:'var(--cyan)', fontWeight:700 }}>📹 {item.videoPlatform || 'Vídeo'}</span>
                      )}
                    </div>
                    {/* Video actions */}
                    {item.videoUrl && (
                      <div style={{ display:'flex', gap:'0.4rem', marginTop:'0.5rem' }}>
                        <a href={item.videoUrl} target="_blank" rel="noreferrer" style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.4rem', color:'var(--cyan)', padding:'0.3rem 0.6rem', fontSize:'0.72rem', fontWeight:600, textDecoration:'none' }}>
                          ▶ Abrir
                        </a>
                        {!item.videoWatched ? (
                          <button onClick={() => handleMarkWatched(item)} style={{ background:'#052e16', border:'1px solid #166534', borderRadius:'0.4rem', color:'#4ade80', padding:'0.3rem 0.6rem', cursor:'pointer', fontSize:'0.72rem', fontWeight:600, fontFamily:'Outfit, sans-serif' }}>
                            ✓ Assistida (+{WATCH_XP} XP)
                          </button>
                        ) : (
                          <span style={{ fontSize:'0.72rem', color:'#4ade80', fontWeight:600, padding:'0.3rem 0' }}>✅ Assistida</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ display:'flex', gap:'0.4rem', flexShrink:0 }}>
                    <button onClick={() => handleOpen(item)} style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:'0.4rem', color:'var(--cyan)', padding:'0.35rem 0.5rem', cursor:'pointer', fontSize:'0.85rem' }} title="Abrir PDF">↗</button>
                    <button onClick={() => setDeleteConf(item)} style={{ background:'var(--card2)', border:'1px solid #ef444444', borderRadius:'0.4rem', color:'#ef4444', padding:'0.35rem 0.5rem', cursor:'pointer', fontSize:'0.85rem' }} title="Remover">🗑</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showUpload && (
        <UploadModal
          existingResumes={pdfMeta || []}
          onConfirm={handleUpload}
          onClose={() => setShowUpload(false)}
        />
      )}

      {deleteConf && (
        <div style={{ position:'fixed', inset:0, background:'#000b', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
          <div style={{ background:'var(--card)', borderRadius:'1rem', padding:'1.5rem', maxWidth:'360px', width:'100%' }}>
            <h3 style={{ fontWeight:700, fontSize:'1rem', marginBottom:'0.75rem' }}>Remover resumo?</h3>
            <p style={{ color:'var(--muted)', fontSize:'0.85rem', marginBottom:'0.5rem' }}>{deleteConf.fileName}</p>
            <p style={{ color:'#f87171', fontSize:'0.85rem', marginBottom:'1.25rem' }}>Você perderá {deleteConf.xpGained} XP.</p>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              <button onClick={() => handleDelete(deleteConf)} style={{ flex:1, background:'#ef4444', border:'none', borderRadius:'0.625rem', color:'#fff', padding:'0.75rem', cursor:'pointer', fontFamily:'Outfit, sans-serif', fontWeight:700 }}>Remover</button>
              <button onClick={() => setDeleteConf(null)} className="btn-secondary" style={{ flex:1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
