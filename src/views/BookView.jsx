import { useState, useRef } from 'react';
import { BOOKS_CONFIG } from '../constants/chapters';
import { savePDF, deletePDF, openPDF } from '../utils/pdfStorage';

const XP_BY_BOOK = { tratado: 20, kaplan: 15, dsm: 12 };
const COVERAGE_BONUS = 8;
const FULL_LINK_BONUS = 10;

function UploadModal({ onConfirm, onClose, books }) {
  const [bookKey,    setBookKey]   = useState('tratado');
  const [chapterId,  setChapterId] = useState('');
  const [file,       setFile]      = useState(null);
  const inputRef = useRef();

  const book     = books.find(b => b.key === bookKey);
  const chapters = book?.chapters || [];

  const handleConfirm = () => {
    if (!file || !chapterId) return;
    onConfirm({ file, bookKey, chapterId });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000b', zIndex: 100, display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div style={{ background: 'var(--card)', borderRadius: '1.25rem 1.25rem 0 0', padding: '1.5rem 1rem', width: '100%', maxHeight: '90dvh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>📄 Upload de Resumo</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.3rem', cursor: 'pointer' }}>✕</button>
        </div>

        {/* File picker */}
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            border: '2px dashed var(--border)', borderRadius: '0.75rem',
            padding: '1.5rem', textAlign: 'center', cursor: 'pointer',
            marginBottom: '1rem', background: file ? '#052e16' : 'var(--card2)',
          }}
        >
          {file ? (
            <>
              <div style={{ fontSize: '1.5rem' }}>📄</div>
              <div style={{ fontWeight: 700, color: '#4ade80', fontSize: '0.9rem', marginTop: '0.3rem' }}>{file.name}</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{(file.size / 1024).toFixed(0)} KB · Toque para trocar</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '2rem' }}>📂</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.3rem' }}>Toque para selecionar o PDF</div>
            </>
          )}
          <input ref={inputRef} type="file" accept=".pdf" onChange={e => setFile(e.target.files[0] || null)} style={{ display: 'none' }} />
        </div>

        {/* Book selection */}
        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Livro
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem' }}>
            {books.map(b => (
              <button key={b.key} onClick={() => { setBookKey(b.key); setChapterId(''); }} style={{
                flex: 1, background: bookKey === b.key ? 'var(--primary)' : 'var(--card2)',
                border: `1px solid ${bookKey === b.key ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: '0.5rem', color: bookKey === b.key ? '#fff' : 'var(--muted)',
                padding: '0.4rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.82rem',
              }}>
                {b.icon} {b.shortLabel}
              </button>
            ))}
          </div>
        </label>

        {/* Chapter selection */}
        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
          Capítulo
          <select value={chapterId} onChange={e => setChapterId(e.target.value)} style={{ display: 'block', width: '100%', marginTop: '0.3rem', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.625rem', color: 'var(--text)', fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem' }}>
            <option value="">Selecione o capítulo...</option>
            {chapters.map((ch, i) => (
              <option key={ch.id} value={ch.id}>Cap.{i + 1} — {ch.title}</option>
            ))}
          </select>
        </label>

        <button className="btn-primary" onClick={handleConfirm} disabled={!file || !chapterId}>
          Salvar Resumo
        </button>
      </div>
    </div>
  );
}

export default function BookView({ pdfMeta, onUploadPDF, onDeletePDF, showToast, addXP, unlockAch }) {
  const [showUpload, setShowUpload]     = useState(false);
  const [deleteConf, setDeleteConf]     = useState(null); // meta item to confirm delete

  const handleUpload = async ({ file, bookKey, chapterId }) => {
    setShowUpload(false);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const fileData = e.target.result;
        const id       = `pdf-${Date.now()}`;
        const xp       = XP_BY_BOOK[bookKey] || 12;
        const meta     = {
          id,
          fileName:    file.name,
          bookKey,
          chapterId,
          uploadDate:  new Date().toISOString().slice(0, 10),
          xpGained:    xp,
        };
        await savePDF(id, fileData, { fileName: file.name, bookKey, chapterId });
        onUploadPDF(meta);
        addXP(xp, `Resumo PDF — ${file.name}`);
        showToast(`+${xp} XP — Resumo carregado!`, 'xp');
        if ((pdfMeta?.length || 0) === 0) unlockAch?.('first_resume');
        if ((pdfMeta?.length || 0) + 1 >= 10) unlockAch?.('resumes_10');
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

  const getChapterTitle = (bookKey, chapterId) => {
    const book = BOOKS_CONFIG.find(b => b.key === bookKey);
    const idx  = book?.chapters.findIndex(c => c.id === chapterId) ?? -1;
    const ch   = book?.chapters.find(c => c.id === chapterId);
    return ch ? `Cap.${idx + 1} — ${ch.title}` : chapterId;
  };

  const sorted = [...(pdfMeta || [])].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate));

  return (
    <div className="scroll-area animate-fadeIn" style={{ padding: '1.25rem 1rem 0' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>📄 Resumos</h2>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.15rem' }}>{sorted.length} PDF{sorted.length !== 1 ? 's' : ''} carregados</div>
        </div>
        <button className="btn-primary" style={{ width: 'auto', padding: '0.625rem 1rem' }} onClick={() => setShowUpload(true)}>
          + Upload
        </button>
      </div>

      {/* Stats */}
      {sorted.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          {BOOKS_CONFIG.map(b => {
            const cnt = sorted.filter(m => m.bookKey === b.key).length;
            return (
              <div key={b.key} style={{ flex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '0.625rem', padding: '0.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.1rem' }}>{b.icon}</div>
                <div className="mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: cnt > 0 ? 'var(--cyan)' : 'var(--muted)' }}>{cnt}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{b.shortLabel}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF list */}
      {sorted.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📂</div>
          <p style={{ fontSize: '0.9rem' }}>Nenhum resumo ainda.<br />Carregue seus PDFs de estudo!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {sorted.map(item => {
            const book = BOOKS_CONFIG.find(b => b.key === item.bookKey);
            return (
              <div key={item.id} className="card" style={{ padding: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{book?.icon || '📄'}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.fileName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.2rem', lineHeight: 1.4 }}>
                      {getChapterTitle(item.bookKey, item.chapterId)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                      <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{item.uploadDate}</span>
                      <span style={{ fontSize: '0.65rem', color: '#a78bfa', fontWeight: 700 }}>+{item.xpGained} XP</span>
                    </div>
                  </div>
                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                    <button onClick={() => handleOpen(item)} style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: '0.4rem', color: 'var(--cyan)', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem' }} title="Abrir PDF">
                      ↗
                    </button>
                    <button onClick={() => setDeleteConf(item)} style={{ background: 'var(--card2)', border: '1px solid #ef444444', borderRadius: '0.4rem', color: '#ef4444', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem' }} title="Remover">
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload modal */}
      {showUpload && (
        <UploadModal
          books={BOOKS_CONFIG}
          onConfirm={handleUpload}
          onClose={() => setShowUpload(false)}
        />
      )}

      {/* Delete confirmation */}
      {deleteConf && (
        <div style={{ position: 'fixed', inset: 0, background: '#000b', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'var(--card)', borderRadius: '1rem', padding: '1.5rem', maxWidth: '360px', width: '100%' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem' }}>Remover resumo?</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{deleteConf.fileName}</p>
            <p style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '1.25rem' }}>Você perderá {deleteConf.xpGained} XP.</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => handleDelete(deleteConf)} style={{ flex: 1, background: '#ef4444', border: 'none', borderRadius: '0.625rem', color: '#fff', padding: '0.75rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Remover</button>
              <button onClick={() => setDeleteConf(null)} className="btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
