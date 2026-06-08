const ALPHA = 0.3;

export const updateRhythm = (currentRhythm, newFeedback) => {
  const updated = { ...(currentRhythm || {}) };
  const t = newFeedback.tempoReal || {};

  const ema = (current, newVal) =>
    current ? Math.round(ALPHA * newVal + (1 - ALPHA) * current) : newVal;

  if (t.leitura)  updated.leitura_media_min  = ema(updated.leitura_media_min,  t.leitura);
  if (t.q20)      updated.q20_media_min       = ema(updated.q20_media_min,      t.q20);
  if (t.q50)      updated.q50_media_min       = ema(updated.q50_media_min,      t.q50);
  if (t.q100)     updated.q100_media_min      = ema(updated.q100_media_min,     t.q100);
  if (t.revisao)  updated.revisao_media_min   = ema(updated.revisao_media_min,  t.revisao);

  updated.amostra_dias = (updated.amostra_dias || 0) + 1;
  updated.ultima_atualizacao = new Date().toISOString();
  return updated;
};

export const estimateTime = (rhythm, activity) => {
  const defaults = {
    leitura: 80, q20: 68, q50: 160, q100: 290, revisao: 12,
  };
  return rhythm?.[`${activity}_media_min`] || defaults[activity] || 60;
};
