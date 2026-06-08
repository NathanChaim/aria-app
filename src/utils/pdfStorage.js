/**
 * IndexedDB storage for PDF files.
 * Metadata (id, fileName, bookKey, chapterId, uploadDate, xpGained) → localStorage (via useStorage)
 * File binary (ArrayBuffer) → IndexedDB
 */

const DB_NAME  = 'aria_pdfs';
const DB_VER   = 1;
const STORE    = 'pdfs';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      e.target.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror   = (e) => reject(e.target.error);
  });
}

export const savePDF = async (id, fileData, metadata) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readwrite');
    const req = tx.objectStore(STORE).put({ id, fileData, ...metadata });
    req.onsuccess = () => resolve();
    req.onerror   = (e) => reject(e.target.error);
  });
};

export const getPDF = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(id);
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror   = (e) => reject(e.target.error);
  });
};

export const deletePDF = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readwrite');
    const req = tx.objectStore(STORE).delete(id);
    req.onsuccess = () => resolve();
    req.onerror   = (e) => reject(e.target.error);
  });
};

export const listPDFs = async () => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror   = (e) => reject(e.target.error);
  });
};

/** Open/download a stored PDF in a new browser tab */
export const openPDF = async (id, fileName) => {
  const record = await getPDF(id);
  if (!record?.fileData) return;
  const blob = new Blob([record.fileData], { type: 'application/pdf' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.target   = '_blank';
  a.download = fileName || 'resumo.pdf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
