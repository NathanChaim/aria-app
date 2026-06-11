/** Retorna o multiplicador de XP baseado no streak */
export const getStreakMultiplier = (streak) => {
  if (streak >= 30) return 2.0;
  if (streak >= 21) return 1.75;
  if (streak >= 14) return 1.5;
  if (streak >= 7)  return 1.25;
  if (streak >= 3)  return 1.1;
  return 1.0;
};

/** Aplica o multiplicador de streak ao XP base */
export const applyMultiplier = (xp, streak) =>
  Math.round(xp * getStreakMultiplier(streak));

/** Texto do multiplicador para exibição */
export const getMultiplierLabel = (streak) => {
  const m = getStreakMultiplier(streak);
  if (m <= 1.0) return null;
  return `🔥 x${m.toFixed(2).replace('.00', '')} ativo`;
};

/** Mensagem motivacional de streak */
export const getStreakMessage = (streak) => {
  if (streak >= 60)  return "Você é lenda. A prova não tem chance. 🏆";
  if (streak >= 30)  return "Um mês. Isso é raro. Muito raro. 👑";
  if (streak >= 21)  return "21 dias. Ciência confirma: hábito formado. 🧠";
  if (streak >= 14)  return "Duas semanas. Isso já é hábito. 💎";
  if (streak >= 7)   return "Uma semana sólida. Você está diferente. ⚡";
  if (streak >= 3)   return "Está pegando o ritmo! 🔥";
  if (streak >= 1)   return "Começou! Não pare agora 💪";
  return "Faça seu check-in e comece sua streak! 🌱";
};
