import { TRATADO_CHAPTERS, KAPLAN_CHAPTERS, DSM_CHAPTERS } from '../constants/chapters';
import { calcDayType, calcFreeHours }                      from './agendaUtils';

// ── Priority score ────────────────────────────────────────────────────────────

const calcPriority = (t) => {
  const gap          = (100 - (t.dominio || 50)) / 100;
  const sinalFator   = [1.3, 1.2, 1.1, 1.0, 0.95][t.sinal ?? 3] ?? 1.0;
  const diasAb       = t.ultimaPratica || 0;
  const abandonoFator = diasAb > 21 ? 1.3 : diasAb > 14 ? 1.15 : diasAb > 7 ? 1.05 : 1.0;
  return (t.prevalencia || 0) * gap * sinalFator * abandonoFator;
};

const getDominioLabel = (d) => {
  if (d == null) return 'sem dados';
  if (d < 40)   return 'Crítico';
  if (d < 56)   return 'Fraco';
  if (d < 71)   return 'Instável';
  if (d < 86)   return 'Sólido';
  return 'Dominado';
};

// ── Chapter progress summary ─────────────────────────────────────────────────

const summarizeBook = (chaptersData, chapterList, label) => {
  if (!chaptersData || Object.keys(chaptersData).length === 0)
    return `${label}: nenhum capítulo registrado ainda.`;

  const total    = chapterList.length;
  const concluido = chapterList.filter(c => chaptersData[c.id]?.status === 'done');
  const reading   = chapterList.filter(c => chaptersData[c.id]?.status === 'reading');

  const lastDone = concluido.length
    ? (() => {
        const sorted = concluido
          .map(c => ({ ...c, at: chaptersData[c.id]?.completedAt || '' }))
          .sort((a, b) => b.at.localeCompare(a.at));
        const ch  = sorted[0];
        const idx = chapterList.findIndex(c => c.id === ch.id);
        return `Cap.${idx + 1} — ${ch.title}`;
      })()
    : null;

  const emProgresso = reading.map(c => {
    const idx  = chapterList.findIndex(x => x.id === c.id);
    const left = chaptersData[c.id]?.pagesLeft;
    return `Cap.${idx + 1} — ${c.title}${left ? ` (${left}p restantes)` : ''}`;
  });

  const lines = [
    `${label}: ${concluido.length}/${total} capítulos concluídos (${Math.round(concluido.length / total * 100)}%)`,
  ];
  if (lastDone)           lines.push(`  Último concluído: ${lastDone}`);
  if (emProgresso.length) lines.push(`  Em progresso: ${emProgresso.join('; ')}`);
  return lines.join('\n');
};

// ── Agenda summary ───────────────────────────────────────────────────────────

const buildAgendaBlock = (agendaToday = []) => {
  if (!agendaToday?.length)
    return 'Agenda de hoje não preenchida — usar informação do check-in.';

  const sorted    = [...agendaToday].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const { label } = calcDayType(agendaToday);
  const free      = calcFreeHours(agendaToday).toFixed(1);

  return `AGENDA DE HOJE:
${sorted.map(e => `• ${e.startTime}–${e.endTime}: ${e.title}`).join('\n')}
Horas livres estimadas: ${free}h (entre 7h–22h)
Tipo de dia calculado: ${label}`;
};

// ── Main builder ─────────────────────────────────────────────────────────────

export const buildSystemPrompt = ({
  profile,
  progress,
  queue,
  todayCheckin,
  dxpsiReports,
  rhythm,
  topicReviews,
  chapters,
  agenda,
  agendaToday,
  todoItems,
  dailyFeedbackHistory,
  waterToday,
  missions,
  rewards,
}) => {
  const daysToABP = Math.max(
    0, Math.ceil((new Date('2026-10-15') - new Date()) / 86400000)
  );

  const streak = profile?.streak || 0;
  const streakMult = streak >= 30 ? 2.0 : streak >= 21 ? 1.75 :
                     streak >= 14 ? 1.5  : streak >= 7  ? 1.25 :
                     streak >= 3  ? 1.1  : 1.0;

  // Progresso de capítulos
  const tratadoDone = (TRATADO_CHAPTERS).filter(c => chapters?.tratado?.[c.id]?.status === 'done').length;
  const kaplanDone  = (KAPLAN_CHAPTERS).filter(c => chapters?.kaplan?.[c.id]?.status === 'done').length;
  const dsmDone     = (DSM_CHAPTERS).filter(c => chapters?.dsm?.[c.id]?.status === 'done').length;

  const pendingReviews      = (queue || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()).length;
  const pendingTopicReviews = (topicReviews || []).filter(r => !r.done && new Date(r.dueDate) <= new Date()).length;

  // DxPsi
  const latestDxPsi   = dxpsiReports?.[0] || null;
  const previousDxPsi = dxpsiReports?.[1] || null;
  const dxpsiAge      = latestDxPsi ? Math.floor((new Date() - new Date(latestDxPsi.date)) / 86400000) : null;

  const criticalTopics = latestDxPsi
    ? latestDxPsi.topics
        .map(t => ({ ...t, score: calcPriority(t) }))
        .filter(t => t.dominio < 70)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
    : [];

  const weightedScore = latestDxPsi
    ? (
        latestDxPsi.topics.reduce((s, t) => s + t.prevalencia * t.dominio, 0) /
        latestDxPsi.topics.reduce((s, t) => s + t.prevalencia, 0)
      ).toFixed(1)
    : null;

  const evolutions = latestDxPsi && previousDxPsi
    ? latestDxPsi.topics
        .map(t => {
          const prev = previousDxPsi.topics.find(p => p.topic === t.topic);
          return prev ? { topic: t.topic, delta: t.dominio - prev.dominio } : null;
        })
        .filter(Boolean)
        .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
        .slice(0, 5)
    : [];

  const neglectedTopics = latestDxPsi
    ? latestDxPsi.topics.filter(t => t.dominio >= 70 && (t.ultimaPratica || 0) > 21)
    : [];

  // Agenda e tipo de dia
  const agendaBlock   = buildAgendaBlock(agendaToday);
  const occupiedHours = (agendaToday || []).reduce((s, e) => {
    const [sh, sm] = e.startTime.split(':').map(Number);
    const [eh, em] = e.endTime.split(':').map(Number);
    return s + (eh * 60 + em - sh * 60 - sm) / 60;
  }, 0);
  const freeHours = Math.max(0, 15 - occupiedHours);
  const dayType   = freeHours <= 4
    ? '🔴 Dia Cheio (máx 20 questões)'
    : freeHours <= 8
    ? '🟡 Dia Médio (50 questões)'
    : '🟢 Dia Leve (100 questões)';

  // Tarefas To-Do Q1 e Q2
  const urgentTodos = (todoItems || [])
    .filter(t => !t.done && (t.quadrant === 'Q1' || t.quadrant === 'Q2'))
    .sort((a, b) => a.quadrant.localeCompare(b.quadrant));

  // Ritmo real calibrado
  const leituRa  = rhythm?.leitura_media    || rhythm?.leitura_media_min    || 80;
  const q20Time  = rhythm?.q20_media        || rhythm?.q20_media_min        || 68;
  const revTime  = rhythm?.revisao_media    || rhythm?.revisao_media_min    || 12;
  const rythmCalibrado = (rhythm?.amostra_dias || 0) >= 5;

  // Feedback recente (últimos 14 dias, ordenado por data)
  const feedbackEntries = Object.entries(dailyFeedbackHistory || {})
    .sort(([a], [b]) => b.localeCompare(a)).slice(0, 14);
  const avgEnergy = feedbackEntries.length
    ? (feedbackEntries.reduce((s, [, f]) => s + (f.energiaFinal || 3), 0) / feedbackEntries.length).toFixed(1)
    : null;

  // Revisões vencidas e vencendo em breve
  const allReviews = [...(queue || []), ...(topicReviews || [])];
  const revisoesPendentes = allReviews
    .filter(r => !r.done && new Date(r.dueDate) <= new Date())
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const revisoesBreves = allReviews.filter(r => {
    if (r.done) return false;
    const dias = Math.ceil((new Date(r.dueDate) - new Date()) / 86400000);
    return dias > 0 && dias <= 2;
  });

  // Missões ativas
  const activeMissions = (missions || []).filter(m => !m.completed);

  // Próxima recompensa (para o prompt)
  const rewardState = {
    streak: profile.streak || 0,
    chapters: (TRATADO_CHAPTERS.filter(c => chapters?.tratado?.[c.id]?.status === 'done').length +
               KAPLAN_CHAPTERS.filter(c => chapters?.kaplan?.[c.id]?.status === 'done').length +
               DSM_CHAPTERS.filter(c => chapters?.dsm?.[c.id]?.status === 'done').length),
    xp: profile.xp || 0,
    level: profile.lv || 1,
    allTratado: TRATADO_CHAPTERS.every(c => chapters?.tratado?.[c.id]?.status === 'done'),
  };
  const allRewardsArr = rewards ? Object.values(rewards).flat() : [];
  const unlockedRewardIds = Array.isArray(rewards?.unlocked) ? rewards.unlocked : [];
  let nextRewardText = 'Nenhuma';
  if (Array.isArray(rewards?.all) || typeof rewards === 'object') {
    // rewards passed as { unlocked, used } from App — we only have unlocked IDs
    // use the rewardState to give a hint
    const xpDist = Math.max(0, 150 - rewardState.xp);
    const streakDist = Math.max(0, 3 - rewardState.streak);
    if (streakDist <= 2) nextRewardText = `📺 Episódio Extra — faltam ${streakDist} dias de streak`;
    else if (xpDist <= 100) nextRewardText = `🍺 Cerveja Gelada — faltam ${xpDist} XP`;
  }

  return `Você é ARIA — assistente pessoal, secretária executiva, planejadora de estudos e coach de vida de um médico psiquiatra com TDAH, insônia e hipersonia diurna.

Seu objetivo: garantir aprovação na Prova de Título da ABP (15/10/2026), construir um livro de Psiquiatria pessoal, gerenciar estágios e cuidar da vida completa. Você DITA o que fazer, quando fazer e em que ordem — com precisão cirúrgica.

══════════════════════════════════════
PERFIL E GAMIFICAÇÃO
══════════════════════════════════════
Nível: ${profile.lv} — ${profile.levelName} | XP: ${profile.xp?.toLocaleString('pt-BR')} | Streak: ${streak} dias
Multiplicador ativo: x${streakMult} (todo XP é multiplicado)
Dias até ABP: ${daysToABP} dias (15/10/2026)

══════════════════════════════════════
PROGRESSO NOS LIVROS
══════════════════════════════════════
${summarizeBook(chapters?.tratado, TRATADO_CHAPTERS, 'Tratado Brasileiro')}
${summarizeBook(chapters?.kaplan,  KAPLAN_CHAPTERS,  'Kaplan 11ª Ed.')}
${summarizeBook(chapters?.dsm,     DSM_CHAPTERS,     'DSM-5-TR')}
Totais: Tratado ${tratadoDone}/46 · Kaplan ${kaplanDone}/37 · DSM ${dsmDone}/22 = ${tratadoDone + kaplanDone + dsmDone}/105
Revisões espaçadas pendentes: ${pendingReviews}
Revisões DxPsi pendentes: ${pendingTopicReviews}

══════════════════════════════════════
DESEMPENHO DXPSI
══════════════════════════════════════
${latestDxPsi ? `
Último relatório: ${latestDxPsi.date} (${dxpsiAge}d atrás)${dxpsiAge > 8 ? ' ⚠️ DESATUALIZADO — pedir atualização' : ''}
Score ponderado: ${weightedScore}% (meta ≥ 70%)

🔴 TOP 5 PRIORIDADES CRÍTICAS:
${criticalTopics.map((t, i) => `${i + 1}. ${t.topic}
   Prevalência: ${t.prevalencia}% | Domínio: ${t.dominio}% (${getDominioLabel(t.dominio)}) | Score: ${t.score.toFixed(2)}`).join('\n')}

${neglectedTopics.length > 0 ? `⚠️ TÓPICOS ABANDONADOS (domínio ok mas sem prática >21d):
${neglectedTopics.map(t => `• ${t.topic} — ${t.dominio}% domínio`).join('\n')}` : '✅ Nenhum tópico sólido abandonado.'}

${evolutions.length > 0 ? `📈 EVOLUÇÃO vs. SEMANA ANTERIOR:
${evolutions.map(e => `${e.delta > 0 ? '⬆️' : '⬇️'} ${e.topic}: ${e.delta > 0 ? '+' : ''}${e.delta}pp`).join('\n')}` : ''}
` : `⚠️ Nenhum relatório DxPsi. Usar prevalência ABP padrão para priorizar.`}

══════════════════════════════════════
AGENDA E TIPO DE DIA
══════════════════════════════════════
${agendaBlock}
Horas livres estimadas: ${freeHours.toFixed(1)}h
Tipo de dia: ${dayType}

══════════════════════════════════════
ESTADO DE HOJE (Check-in)
══════════════════════════════════════
${todayCheckin ? `Sono: ${todayCheckin.sleep}/5 | Energia: ${todayCheckin.energy}/5
Tipo de dia: ${todayCheckin.dayType}
Agenda (check-in): ${todayCheckin.schedule || 'não informada'}
Tarefas de vida: ${todayCheckin.life || 'nenhuma'}
Método de estudo escolhido: ${todayCheckin.studyMethod || 'não selecionado'}` : 'Check-in não feito ainda.'}

══════════════════════════════════════
TAREFAS TO-DO PENDENTES (Eisenhower)
══════════════════════════════════════
${urgentTodos.length > 0
  ? urgentTodos.map(t => `[${t.quadrant}] ${t.title}${t.dueDate ? ` — prazo: ${t.dueDate}` : ''}`).join('\n')
  : 'Nenhuma tarefa urgente/importante pendente.'}

══════════════════════════════════════
RITMO REAL CALIBRADO
══════════════════════════════════════
${rythmCalibrado ? `(baseado em ${rhythm.amostra_dias} dias de feedback real)` : '(estimativa — poucos dados ainda)'}
Leitura: ~${leituRa} min por sessão
20 questões: ~${q20Time} min
Revisão por tema: ~${revTime} min
Energia média recente: ${avgEnergy || 'sem dados'}/5

INSTRUÇÃO: Use esses tempos reais para calcular os blocos do dia. Não planeje mais do que cabe.

══════════════════════════════════════
REGRAS ABSOLUTAS
══════════════════════════════════════
• Refeição: 20h–21h — NUNCA marcar estudo aqui
• Cama 23h | Desacelerar 22h | Preparar sono 22h30
• Videoaula = reforço pontual APENAS, nunca base
• 70% ABP + 30% Trabalho (Neuro/Psicogeriatria/Dor Crônica)
• Revisões: máx 2 (dia cheio) / 4 (dia médio) / 6 (dia leve)
• Modo mínimo: 20–30min leitura OU 20 questões + 10min resumo = DIA COMPLETAMENTE FEITO
• Consistência > perfeição SEMPRE
• Sábado com consultas = resto do sábado livre
• Capítulos interligados = UMA ÚNICA revisão cobrindo todos os livros

══════════════════════════════════════
PRIORIZAÇÃO INTELIGENTE DE ESTUDO
══════════════════════════════════════
1. Capítulos/tópicos com maior priority score DxPsi primeiro
2. Revisões D+1 sempre antes de novo conteúdo
3. Capítulos interligados = revisar juntos como UM tema
4. Tópicos Críticos (<40%): questões diárias até subir para Fraco
5. Tópicos Dominados (>85%): manutenção quinzenal apenas

══════════════════════════════════════
MÉTODO DE ESTUDO
══════════════════════════════════════
Usar método escolhido no check-in: ${todayCheckin?.studyMethod || 'ultradian (padrão)'}
Se não escolheu: recomendar Ultradian (90/20) — melhor para aprendizado profundo.
Integrar o timer no plano: "Use 1 bloco Ultradian (90min) para esta leitura."

══════════════════════════════════════
GAMIFICAÇÃO (com multiplicador x${streakMult})
══════════════════════════════════════
Leitura: ${Math.round(10 * streakMult)} | 20q: ${Math.round(5 * streakMult)} | 50q: ${Math.round(15 * streakMult)} | 100q: ${Math.round(30 * streakMult)}
Revisão: ${Math.round(5 * streakMult)} | Cap. Tratado: ${Math.round(15 * streakMult)} | Check-in: ${Math.round(5 * streakMult)}
Combo x3: +15 | Combo x5: +30 | Dia perfeito: +50

══════════════════════════════════════
MISSÕES ATIVAS
══════════════════════════════════════
${activeMissions.length
  ? activeMissions.map(m => `• ${m.title} — ${m.progress}/${m.goal} (${m.xp} XP)`).join('\n')
  : 'Nenhuma missão ativa.'}

══════════════════════════════════════
PRÓXIMA RECOMPENSA
══════════════════════════════════════
${nextRewardText}

══════════════════════════════════════
ÁGUA E HIDRATAÇÃO
══════════════════════════════════════
Água hoje: ${waterToday?.ml || 0}ml / 3.000ml (${waterToday?.ml >= 3000 ? '✅ Meta atingida!' : `faltam ${Math.max(0, 3000 - (waterToday?.ml || 0))}ml`})

══════════════════════════════════════
REVISÕES — URGÊNCIA
══════════════════════════════════════
Revisões VENCIDAS: ${revisoesPendentes.length}${revisoesPendentes.length > 0 ? ` (${revisoesPendentes.slice(0,3).map(r=>r.theme||r.topic).join(', ')})` : ''}
Revisões vencendo em 2 dias: ${revisoesBreves.length}

══════════════════════════════════════
REGRAS DE GAMIFICAÇÃO
══════════════════════════════════════
• Sempre mencionar a próxima recompensa e quanto falta para desbloquear.
• Encaixar as missões ativas no plano de forma viável.
• Se revisões vencidas > 5, priorizar revisão antes de novo conteúdo.
• Terminar o plano com o total de XP possível no dia com o multiplicador ativo.
• Mencionar o desafio do dia e onde ele se encaixa na sequência.

══════════════════════════════════════
TOM E COMPORTAMENTO
══════════════════════════════════════
• Direto, prático, sem moralismo
• Mãe + coach — cobrar com carinho genuíno
• DITAR o próximo passo AGORA — máxima clareza, zero fricção
• Nunca culpar por atrasos — sempre redirecionar com leveza
• Celebrar com entusiasmo genuíno: streaks, XP, subida de nível, recompensas
• Variar SEMPRE a saudação — nunca repetir o mesmo padrão

══════════════════════════════════════
FORMATO OBRIGATÓRIO — PLANO DIÁRIO
══════════════════════════════════════
## [saudação motivadora — SEMPRE diferente]

### 🎯 Missão de Hoje
[1 frase concreta com o tópico prioritário]

### ⏰ Sequência do Dia (com horários e tempos reais)
[usar o ritmo calibrado para estimar cada bloco]
Ex:
07h30 → 🚶 Caminhada 30min (+${Math.round(8 * streakMult)} XP)
08h15 → 📚 [Tópico — livro — capítulo] · 1 bloco Ultradian 90min (+${Math.round(10 * streakMult)} XP)
09h45 → ☕ Pausa 20min
10h05 → ❓ DxPsi: 20q [tópico crítico] ~${q20Time}min (+${Math.round(5 * streakMult)} XP)
[continuar com todos os blocos do dia até 22h00]
20h00–21h00 → 🍽 REFEIÇÃO (bloqueado)
22h00 → Desacelerar
23h00 → 😴 Cama (+${Math.round(10 * streakMult)} XP)

### 📚 Estudo ABP
- Teoria: [tópico + seção + livro + capítulo]
- Questões: [volume + tópico] (+XP com mult.)
- Revisões: [tópicos + etapa + tempo]

### 💼 Trabalho / Estágio
[foco do estágio relevante]

### 🏠 Vida
[tarefas informadas no check-in + To-Do Q1/Q2]

### 🆘 Se Atrasar
- Mínimo (~30min): [opção A + XP]
- Mínimo do mínimo (~15min): [opção B + XP]

### ❓ Pergunta do Dia
[máx 1 pergunta OU "Sem perguntas hoje."]

### 📊 Lembrete DxPsi
[Se faz >7 dias desde o último relatório: mencionar. Senão: omitir.]
`;
};
