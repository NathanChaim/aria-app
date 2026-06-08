/**
 * Mapeia temas equivalentes entre os 3 livros.
 * Usado para: sugerir capítulos correlatos, agrupar revisões, buscar domínio DxPsi.
 */
export const CHAPTER_LINKS = [
  { tema: 'Transtornos do Neurodesenvolvimento',          tratado: 't18', kaplan: 'k31', dsm: 'd01' },
  { tema: 'Esquizofrenia e Transtornos Psicóticos',       tratado: 't19', kaplan: 'k07', dsm: 'd02' },
  { tema: 'Transtorno Bipolar',                           tratado: 't20', kaplan: 'k08', dsm: 'd03' },
  { tema: 'Transtornos Depressivos',                      tratado: 't21', kaplan: 'k08', dsm: 'd04' },
  { tema: 'Transtornos de Ansiedade',                     tratado: 't23', kaplan: 'k09', dsm: 'd05' },
  { tema: 'TOC e Transtornos Relacionados',               tratado: 't24', kaplan: 'k10', dsm: 'd06' },
  { tema: 'Trauma e Estressores',                         tratado: 't25', kaplan: 'k11', dsm: 'd07' },
  { tema: 'Transtornos Dissociativos',                    tratado: 't27', kaplan: 'k12', dsm: 'd08' },
  { tema: 'Transtornos Alimentares',                      tratado: 't26', kaplan: 'k15', dsm: 'd10' },
  { tema: 'Transtornos do Sono',                          tratado: 't32', kaplan: 'k16', dsm: 'd12' },
  { tema: 'Disfunções Sexuais e Disforia de Gênero',      tratado: 't31', kaplan: 'k17', dsm: 'd13' },
  { tema: 'Transtornos Disruptivos e Controle de Impulsos', tratado: 't33', kaplan: 'k19', dsm: 'd15' },
  { tema: 'Transtornos por Uso de Substâncias',           tratado: 't30', kaplan: 'k20', dsm: 'd16' },
  { tema: 'Transtornos Neurocognitivos e Demências',      tratado: 't34', kaplan: 'k21', dsm: 'd17' },
  { tema: 'Transtornos da Personalidade',                 tratado: 't36', kaplan: 'k22', dsm: 'd18' },
  { tema: 'Psicofarmacologia',                            tratado: 't39', kaplan: 'k29', dsm: null  },
  { tema: 'Psicoterapias',                                tratado: 't42', kaplan: 'k28', dsm: null  },
  { tema: 'Psiquiatria Forense e Ética',                  tratado: 't46', kaplan: 'k36', dsm: null  },
  { tema: 'Estimulação Cerebral',                         tratado: 't40', kaplan: 'k30', dsm: null  },
  { tema: 'Psiquiatria Geriátrica',                       tratado: 't45', kaplan: 'k33', dsm: null  },
];

/**
 * Retorna o grupo de um capítulo pelo seu ID.
 * Ex: getGroupForChapter('t19') → { tema: 'Esquizofrenia...', tratado: 't19', kaplan: 'k07', dsm: 'd02' }
 */
export const getGroupForChapter = (chapterId) =>
  CHAPTER_LINKS.find(g =>
    g.tratado === chapterId || g.kaplan === chapterId || g.dsm === chapterId
  ) || null;

/**
 * Retorna todos os IDs de capítulos de um grupo (exclui nulls).
 */
export const getGroupChapterIds = (group) =>
  [group.tratado, group.kaplan, group.dsm].filter(Boolean);

/**
 * Verifica se todos os capítulos de um grupo estão concluídos.
 */
export const isGroupComplete = (group, chapters) => {
  const ids = getGroupChapterIds(group);
  return ids.every(id => {
    const bookKey = id.startsWith('t') ? 'tratado' : id.startsWith('k') ? 'kaplan' : 'dsm';
    return chapters?.[bookKey]?.[id]?.status === 'done';
  });
};
