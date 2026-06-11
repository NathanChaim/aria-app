export const REWARDS = [
  // COMUNS — primeiros dias
  { id:"r01", title:"Episódio Extra 📺",        desc:"1 episódio de série sem culpa alguma.",                    icon:"📺", rarity:"comum",    trigger:{ type:"streak",   value:3    } },
  { id:"r02", title:"Sobremesa Liberada 🍰",    desc:"Aquela sobremesa que você fica evitando? Hoje pode.",      icon:"🍰", rarity:"comum",    trigger:{ type:"chapters", value:3    } },
  { id:"r03", title:"Tarde Livre ☕",           desc:"2h completamente livres, sem culpa, sem trabalho.",        icon:"☕", rarity:"comum",    trigger:{ type:"total_q",  value:100  } },
  { id:"r04", title:"Delivery Especial 🍕",     desc:"Peça aquele delivery que fica adiando. Você mereceu.",     icon:"🍕", rarity:"comum",    trigger:{ type:"streak",   value:5    } },
  { id:"r05", title:"Cerveja Gelada 🍺",        desc:"Aquela cerveja no fim do dia. Saúde!",                     icon:"🍺", rarity:"comum",    trigger:{ type:"xp",       value:150  } },
  { id:"r06", title:"1h de Jogo 🎮",           desc:"1h de jogo sem culpa. Você fez sua parte.",                icon:"🎮", rarity:"comum",    trigger:{ type:"tasks",    value:4    } },

  // INCOMUNS — primeiras semanas
  { id:"r07", title:"Noite de Cinema 🎬",       desc:"Vá ao cinema ou assista em casa com pipoca. Você ganhou.", icon:"🎬", rarity:"incomum",  trigger:{ type:"streak",   value:7    } },
  { id:"r08", title:"Jantar Especial 🍽",       desc:"Aquele restaurante que você está adiando. Vai lá.",        icon:"🍽", rarity:"incomum",  trigger:{ type:"streak",   value:14   } },
  { id:"r09", title:"Compra Liberada 🛍",       desc:"Aquela coisa que você namora há semanas? Pode comprar.",   icon:"🛍", rarity:"incomum",  trigger:{ type:"chapters", value:15   } },
  { id:"r10", title:"Noite com Amigos 🥂",      desc:"Saia, divirta-se, sem pensar em estudo. Celebre.",        icon:"🥂", rarity:"incomum",  trigger:{ type:"level",    value:5    } },

  // RAROS — marcos de 1 mês+
  { id:"r11", title:"Fim de Semana Livre 🏖",   desc:"FDS SEM estudo. Você construiu hábito sólido. Descanse.", icon:"🏖", rarity:"raro",     trigger:{ type:"streak",   value:21   } },
  { id:"r12", title:"Show ou Evento 🎵",        desc:"Aquele show ou peça de teatro que estava adiando.",       icon:"🎵", rarity:"raro",     trigger:{ type:"xp",       value:1000 } },
  { id:"r13", title:"Spa Day 💆",              desc:"Massagem, sauna. Seu corpo e mente merecem.",              icon:"💆", rarity:"raro",     trigger:{ type:"streak",   value:30   } },
  { id:"r14", title:"Presente Especial 🎁",     desc:"Aquele presente caro para si mesmo. 2.000 XP ganhos.",    icon:"🎁", rarity:"raro",     trigger:{ type:"xp",       value:2000 } },

  // ÉPICOS — grandes marcos
  { id:"r15", title:"Viagem de FDS ✈️",         desc:"50 capítulos é enorme. Faça uma viagem curta. Celebre.",  icon:"✈️", rarity:"epico",    trigger:{ type:"chapters", value:50   } },
  { id:"r16", title:"Jantar dos Sonhos 🌟",     desc:"Aquele restaurante incrível. Nível 10 merece isso.",      icon:"🌟", rarity:"epico",    trigger:{ type:"level",    value:10   } },

  // LENDÁRIOS — conquistas máximas
  { id:"r17", title:"Semana de Recarga 🏝",     desc:"Tratado completo. UMA SEMANA sem estudo. Você merece.",   icon:"🏝", rarity:"lendario", trigger:{ type:"all_tratado", value:true } },
  { id:"r18", title:"Dia Zero Total 🛋",        desc:"Um dia inteiro sem fazer NADA. Netflix e comida ruim.",   icon:"🛋", rarity:"lendario", trigger:{ type:"streak",   value:60   } },
];

export const RARITY_CONFIG = {
  comum:    { label: 'Comum',    color: '#6b7280', bg: '#1f2937' },
  incomum:  { label: 'Incomum',  color: '#22c55e', bg: '#052e16' },
  raro:     { label: 'Raro',     color: '#60a5fa', bg: '#1e3a5f' },
  epico:    { label: 'Épico',    color: '#a78bfa', bg: '#2e1065' },
  lendario: { label: 'Lendário', color: '#fbbf24', bg: '#451a03' },
};

/** Verifica se uma recompensa foi desbloqueada com base no estado atual */
export const checkRewardUnlocked = (reward, { streak = 0, chapters = 0, xp = 0, level = 0, tasks = 0, allTratado = false } = {}) => {
  const t = reward.trigger;
  switch (t.type) {
    case 'streak':      return streak >= t.value;
    case 'chapters':    return chapters >= t.value;
    case 'xp':          return xp >= t.value;
    case 'level':       return level >= t.value;
    case 'tasks':       return tasks >= t.value;
    case 'all_tratado': return allTratado;
    default:            return false;
  }
};

/** Retorna a próxima recompensa mais próxima (não desbloqueada) */
export const getNextReward = (rewards, unlockedIds, state) => {
  const locked = rewards.filter(r => !unlockedIds.includes(r.id) && !checkRewardUnlocked(r, state));
  if (!locked.length) return null;

  // Encontrar a que tem menor "distância" para ser desbloqueada
  const withProgress = locked.map(r => {
    const t = r.trigger;
    let current = 0, target = t.value;
    switch (t.type) {
      case 'streak':   current = state.streak || 0;    break;
      case 'chapters': current = state.chapters || 0;  break;
      case 'xp':       current = state.xp || 0;        break;
      case 'level':    current = state.level || 0;     break;
      case 'tasks':    current = state.tasks || 0;     break;
      default:         current = 0;
    }
    const pct = typeof target === 'number' ? Math.min(100, Math.round((current / target) * 100)) : 0;
    return { ...r, current, target, pct };
  });

  return withProgress.sort((a, b) => b.pct - a.pct)[0];
};
