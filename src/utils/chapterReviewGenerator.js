import { CHAPTER_LINKS, getGroupForChapter, getGroupChapterIds } from '../constants/chapterLinks';
import { BOOKS_CONFIG }                                         from '../constants/chapters';
import { todayStr }                                             from './dateUtils';

/** Cadências por nível de domínio (dias a partir de hoje) */
const CADENCES = {
  critico:   [1, 3, 7, 14, 30],
  fraco:     [1, 7, 21, 45],
  instavel:  [7, 21, 45],
  default:   [1, 7, 21, 45, 90],
  solido:    [21, 90],
  dominado:  [21, 90],
};

/** Mapeia domínio % → nível */
const dominioLevel = (d) => {
  if (d == null) return 'default';
  if (d < 40)   return 'critico';
  if (d < 56)   return 'fraco';
  if (d < 71)   return 'instavel';
  if (d < 86)   return 'solido';
  return 'dominado';
};

/** Tenta encontrar o domínio DxPsi correspondente ao tema de um grupo */
const getDomainForGroup = (group, dxpsiReports) => {
  if (!group || !dxpsiReports?.length) return null;
  const report = dxpsiReports[0];
  const tema   = group.tema.toLowerCase();
  const topic  = report.topics?.find(t =>
    t.topic?.toLowerCase().includes(tema.split(' ')[0].toLowerCase()) ||
    tema.includes(t.topic?.toLowerCase().split(' ')[0] || '')
  );
  return topic?.dominio ?? null;
};

/** Retorna o título de exibição de um capítulo pelo bookKey + chapterId */
const getChapterLabel = (bookKey, chapterId) => {
  const book = BOOKS_CONFIG.find(b => b.key === bookKey);
  const ch   = book?.chapters.find(c => c.id === chapterId);
  const idx  = book?.chapters.findIndex(c => c.id === chapterId);
  return ch ? `${book.shortLabel} cap.${idx + 1}` : chapterId;
};

/**
 * Gera itens de revisão espaçada quando um capítulo é concluído.
 * Agrupa revisão com os capítulos interconectados (se houver).
 * Ajusta cadência com base no domínio DxPsi do tema correspondente.
 */
export const generateChapterRevisions = (chapterId, bookKey, dxpsiReports = []) => {
  const group   = getGroupForChapter(chapterId);
  const domain  = getDomainForGroup(group, dxpsiReports);
  const level   = dominioLevel(domain);
  const offsets = CADENCES[level] || CADENCES.default;
  const today   = new Date();
  const dateKey = todayStr();

  const tema = group?.tema || (() => {
    const book = BOOKS_CONFIG.find(b => b.key === bookKey);
    const ch   = book?.chapters.find(c => c.id === chapterId);
    return ch?.title || chapterId;
  })();

  // Capítulos cobertos por esta revisão
  const capitulos = group
    ? getGroupChapterIds(group)
    : [chapterId];

  const livros = capitulos.map(id => {
    const bk = id.startsWith('t') ? 'tratado' : id.startsWith('k') ? 'kaplan' : 'dsm';
    return getChapterLabel(bk, id);
  });

  return offsets.map((d, i) => {
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + d);
    return {
      id:            `rev-${chapterId}-${dateKey}-${i}`,
      tema,
      capitulos,
      livros,
      stage:         `D+${d}`,
      dueDate:       dueDate.toISOString(),
      done:          false,
      completedAt:   null,
      dominioAtual:  domain,
      origem:        'capitulo_concluido',
      // compatibilidade com o componente de revisões existente
      theme:         tema,
      origin:        livros.join(' · '),
    };
  });
};
