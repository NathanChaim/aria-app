import { LEVELS } from '../constants/levels';

export const getLevelInfo = (xp) => {
  let cur = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.xp) cur = l;
    else break;
  }
  const idx = LEVELS.indexOf(cur);
  const next = LEVELS[idx + 1];
  return {
    ...cur,
    next,
    progress: next
      ? Math.min(((xp - cur.xp) / (next.xp - cur.xp)) * 100, 100)
      : 100,
    xpToNext: next ? next.xp - xp : 0,
  };
};

export const daysToABP = () =>
  Math.max(0, Math.ceil((new Date('2026-10-15') - new Date()) / 86400000));
