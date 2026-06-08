import { calcPriority, getDominioLabel } from './priorityUtils';

export const generateTopicReviews = (latestReport) => {
  const reviews = [];
  const now = new Date();

  const cadencias = {
    critico:  [1, 3, 7, 14],
    fraco:    [2, 7, 21],
    instavel: [7, 21],
    solido:   [30],
    dominado: [60],
  };

  for (const topic of latestReport.topics) {
    const dominioKey = getDominioLabel(topic.dominio);
    const offsets = cadencias[dominioKey] || [7];

    for (const d of offsets) {
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + d);

      reviews.push({
        id: `topic-${Date.now()}-${Math.random().toString(36).slice(2)}-${d}`,
        topic: topic.topic,
        motivo: `dominio_${dominioKey}`,
        dominioAtual: topic.dominio,
        dominioLabel: dominioKey,
        prevalencia: topic.prevalencia,
        prioridade: calcPriority(topic),
        tipo: 'questoes',
        quantidadeRecomendada: topic.dominio < 40 ? 20 : 10,
        dueDate: dueDate.toISOString(),
        done: false,
        geradaEm: now.toISOString(),
        reportId: latestReport.id,
      });
    }
  }

  return reviews.sort((a, b) => b.prioridade - a.prioridade);
};
