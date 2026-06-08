import { DOMINIO_CONFIG } from '../constants/dxpsiTopics';

export { DOMINIO_CONFIG };

export const getDominioLabel = (dominio) => {
  if (dominio < 40) return 'critico';
  if (dominio < 56) return 'fraco';
  if (dominio < 71) return 'instavel';
  if (dominio < 86) return 'solido';
  return 'dominado';
};

export const calcPriority = (topic) => {
  const dominioGap = (100 - topic.dominio) / 100;

  const sinalFator = {
    0: 1.3,
    1: 1.2,
    2: 1.1,
    3: 1.0,
    4: 0.95,
  }[topic.sinalScore] ?? 1.0;

  const diasAbandono = topic.ultimaPratica || 0;
  const abandonoFator = diasAbandono > 21 ? 1.3
    : diasAbandono > 14 ? 1.15
    : diasAbandono > 7  ? 1.05
    : 1.0;

  return topic.prevalencia * dominioGap * sinalFator * abandonoFator;
};

export const getPrioritizedTopics = (topics) =>
  topics
    .map(t => ({ ...t, priorityScore: calcPriority(t) }))
    .sort((a, b) => b.priorityScore - a.priorityScore);

export const getCriticalTopics = (topics, n = 5) =>
  getPrioritizedTopics(topics)
    .filter(t => t.dominio < 70)
    .slice(0, n);

export const getNeglectedTopics = (topics) =>
  topics.filter(t => t.dominio >= 70 && t.ultimaPratica > 21);

export const getWeeklyDistribution = (topics, totalHoras = 20) => {
  const totalPrevalencia = topics.reduce((s, t) => s + t.prevalencia, 0);
  return topics.map(t => ({
    ...t,
    horasSemana: ((t.prevalencia / totalPrevalencia) * totalHoras).toFixed(1),
    questoesSemana: Math.round((t.prevalencia / totalPrevalencia) * 200),
  }));
};

export const calcWeightedScore = (topics) => {
  if (!topics || topics.length === 0) return null;
  const totalPrev = topics.reduce((s, t) => s + t.prevalencia, 0);
  const weighted = topics.reduce((s, t) => s + t.prevalencia * t.dominio, 0);
  return (weighted / totalPrev).toFixed(1);
};
