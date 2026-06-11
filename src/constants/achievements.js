export const ACHIEVEMENTS = [
  // STREAK
  { id:"streak_1",     name:"Primeiro Dia",           icon:"🌱", desc:"1 dia de check-in",                  xp:5,   reward:null  },
  { id:"streak_3",     name:"Consistência Nascente",  icon:"🔥", desc:"3 dias seguidos",                    xp:15,  reward:"r01" },
  { id:"streak_7",     name:"Semana Sólida",          icon:"⚡", desc:"7 dias seguidos",                    xp:40,  reward:"r07" },
  { id:"streak_14",    name:"Duas Semanas",           icon:"💫", desc:"14 dias seguidos",                   xp:80,  reward:"r08" },
  { id:"streak_21",    name:"Hábito Formado",         icon:"💎", desc:"21 dias seguidos",                   xp:120, reward:"r11" },
  { id:"streak_30",    name:"Mês Completo",           icon:"👑", desc:"30 dias seguidos",                   xp:200, reward:"r13" },
  { id:"streak_60",    name:"Bimestre Invicto",       icon:"🏆", desc:"60 dias seguidos",                   xp:400, reward:"r18" },
  { id:"streak_90",    name:"Modo Máquina",           icon:"🤖", desc:"90 dias seguidos",                   xp:600, reward:null  },

  // XP E NÍVEIS
  { id:"xp_100",       name:"Primeiros 100",          icon:"💯", desc:"100 XP acumulados",                  xp:10,  reward:null  },
  { id:"xp_500",       name:"Meio Milhar",            icon:"🌟", desc:"500 XP acumulados",                  xp:25,  reward:"r09" },
  { id:"xp_1000",      name:"Milhar",                 icon:"⭐", desc:"1.000 XP acumulados",                xp:50,  reward:"r12" },
  { id:"xp_2000",      name:"Dois Mil",               icon:"🌠", desc:"2.000 XP acumulados",                xp:80,  reward:"r14" },
  { id:"xp_5000",      name:"Cinco Mil",              icon:"🚀", desc:"5.000 XP acumulados",                xp:150, reward:null  },
  { id:"level_3",      name:"R1 Iniciado",            icon:"🔬", desc:"Alcançou nível 3",                   xp:20,  reward:null  },
  { id:"level_5",      name:"R2 Alcançado",           icon:"🎯", desc:"Alcançou nível 5",                   xp:40,  reward:"r10" },
  { id:"level_7",      name:"R3 na Casa",             icon:"🔥", desc:"Alcançou nível 7",                   xp:60,  reward:null  },
  { id:"level_10",     name:"Mestre dos Critérios",   icon:"👑", desc:"Alcançou nível 10",                  xp:100, reward:"r16" },
  { id:"level_14",     name:"Mestre da ABP",          icon:"🏆", desc:"Alcançou nível 14",                  xp:200, reward:null  },
  { id:"level_15",     name:"Lenda",                  icon:"🧠", desc:"Nível máximo alcançado",             xp:500, reward:null  },

  // CAPÍTULOS
  { id:"ch_first",     name:"Primeiro Capítulo",      icon:"📖", desc:"1º capítulo concluído",              xp:20,  reward:null  },
  { id:"ch_5",         name:"Aquecendo",              icon:"🔆", desc:"5 capítulos concluídos",             xp:30,  reward:"r02" },
  { id:"ch_10",        name:"Décimo Capítulo",        icon:"📚", desc:"10 capítulos concluídos",            xp:50,  reward:"r05" },
  { id:"ch_20",        name:"Vinte Capítulos",        icon:"📕", desc:"20 capítulos concluídos",            xp:80,  reward:"r06" },
  { id:"ch_50",        name:"Meio Caminho",           icon:"🏃", desc:"50 capítulos concluídos",            xp:150, reward:"r15" },
  { id:"ch_80",        name:"Reta Final",             icon:"💨", desc:"80 capítulos concluídos",            xp:200, reward:null  },
  { id:"ch_105",       name:"Todos os Capítulos",     icon:"🎓", desc:"105 de 105 capítulos",               xp:500, reward:null  },
  { id:"all_tratado",  name:"Tratado Dominado",       icon:"📕", desc:"46 capítulos do Tratado",            xp:300, reward:"r17" },
  { id:"all_kaplan",   name:"Kaplan Dominado",        icon:"📘", desc:"37 capítulos do Kaplan",             xp:250, reward:null  },
  { id:"all_dsm",      name:"DSM Dominado",           icon:"📗", desc:"22 capítulos do DSM",                xp:200, reward:null  },
  { id:"link_first",   name:"Conexão Feita",          icon:"🔗", desc:"Primeiro grupo interligado",         xp:30,  reward:null  },
  { id:"link_10",      name:"Tudo Conectado",         icon:"🕸",  desc:"10 grupos interligados",             xp:80,  reward:null  },

  // QUESTÕES
  { id:"q_first",      name:"Primeira Questão",       icon:"❓", desc:"Respondeu a primeira questão",       xp:5,   reward:null  },
  { id:"q_100",        name:"Centena",                icon:"💯", desc:"100 questões respondidas",           xp:30,  reward:"r03" },
  { id:"q_500",        name:"Quinhentas",             icon:"📝", desc:"500 questões respondidas",           xp:80,  reward:null  },
  { id:"q_1000",       name:"Milhar de Questões",     icon:"🏅", desc:"1.000 questões respondidas",         xp:150, reward:null  },
  { id:"q_day100",     name:"Dia de Prova",           icon:"🎯", desc:"100 questões em um único dia",       xp:40,  reward:null  },

  // DXPSI
  { id:"dxpsi_first",  name:"Primeiro Mapa",         icon:"📊", desc:"1º relatório DxPsi inserido",        xp:20,  reward:null  },
  { id:"dxpsi_4",      name:"Mês Monitorado",        icon:"📅", desc:"4 relatórios DxPsi inseridos",       xp:60,  reward:null  },
  { id:"dxpsi_dom",    name:"Tópico Dominado!",      icon:"💯", desc:"Um tópico chegou a >85% domínio",    xp:50,  reward:null  },
  { id:"score_70",     name:"Zona de Aprovação",      icon:"🎯", desc:"Score ponderado ABP ≥ 70%",          xp:100, reward:null  },
  { id:"score_80",     name:"Seguro na Prova",        icon:"🏆", desc:"Score ponderado ABP ≥ 80%",          xp:200, reward:null  },
  { id:"no_critical",  name:"Sem Pontos Cegos",       icon:"✨", desc:"Nenhum tópico Crítico no mapa",      xp:80,  reward:null  },

  // REVISÕES
  { id:"rev_first",    name:"Primeira Revisão",       icon:"🔄", desc:"1ª revisão espaçada feita",          xp:5,   reward:null  },
  { id:"rev_10",       name:"10 Revisões",            icon:"🔁", desc:"10 revisões completadas",            xp:20,  reward:null  },
  { id:"rev_50",       name:"Memória de Elefante",    icon:"🐘", desc:"50 revisões completadas",            xp:60,  reward:null  },
  { id:"rev_100",      name:"Centurião das Revisões", icon:"🛡", desc:"100 revisões completadas",           xp:100, reward:null  },
  { id:"rev_perfect",  name:"Fila Zerada",            icon:"✅", desc:"Zerou a fila de revisões pendentes", xp:30,  reward:null  },

  // RESUMOS
  { id:"res_first",    name:"Primeiro Resumo",        icon:"📄", desc:"1º PDF de resumo carregado",         xp:20,  reward:null  },
  { id:"res_5",        name:"Cinco Resumos",          icon:"📑", desc:"5 resumos carregados",               xp:40,  reward:null  },
  { id:"res_10",       name:"Arquivista",             icon:"🗂",  desc:"10 resumos carregados",             xp:70,  reward:null  },
  { id:"res_20",       name:"Autor Prolífico",        icon:"✍️", desc:"20 resumos carregados",              xp:120, reward:null  },

  // AGENDA E ROTINA
  { id:"ag_first",     name:"Semana Planejada",       icon:"📅", desc:"1ª semana da agenda preenchida",     xp:15,  reward:null  },
  { id:"ag_4weeks",    name:"Mês Organizado",         icon:"🗓",  desc:"4 semanas planejadas",              xp:40,  reward:null  },
  { id:"ag_aria",      name:"ARIA no Comando",        icon:"🤖", desc:"ARIA reorganizou sua agenda",        xp:10,  reward:null  },

  // HÁBITOS
  { id:"sleep_7",      name:"Semana Bem Dormida",     icon:"😴", desc:"7 dias dormindo antes das 23h",      xp:40,  reward:null  },
  { id:"walk_7",       name:"Sete Caminhadas",        icon:"🚶", desc:"7 caminhadas registradas",           xp:40,  reward:null  },
  { id:"walk_30",      name:"Caminhante",             icon:"🏃", desc:"30 caminhadas registradas",          xp:100, reward:null  },
  { id:"feed_7",       name:"Autoconhecimento",       icon:"🪞", desc:"7 feedbacks diários registrados",    xp:30,  reward:null  },
  { id:"feed_30",      name:"Dados Sólidos",          icon:"📈", desc:"30 feedbacks registrados",           xp:80,  reward:null  },

  // POMODORO / ESTUDO
  { id:"pomodoro_5",   name:"Tomate Assíduo",         icon:"🍅", desc:"5 sessões Pomodoro completadas",     xp:25,  reward:null  },
  { id:"pomodoro_25",  name:"Mestre do Foco",         icon:"🎯", desc:"25 sessões Pomodoro completadas",    xp:80,  reward:null  },

  // TODO / COMBOS
  { id:"todo_10",      name:"Executor",               icon:"✅", desc:"10 tarefas To-Do concluídas",        xp:20,  reward:null  },
  { id:"todo_50",      name:"Implacável",             icon:"⚡", desc:"50 tarefas To-Do concluídas",        xp:60,  reward:null  },
  { id:"combo_3",      name:"Combo x3",               icon:"🔥", desc:"3 tarefas seguidas no mesmo dia",    xp:15,  reward:null  },
  { id:"combo_5",      name:"Combo x5",               icon:"💥", desc:"5 tarefas seguidas no mesmo dia",    xp:30,  reward:null  },
  { id:"perfect_day",  name:"Dia Perfeito",           icon:"⭐", desc:"Completou todas as tarefas do plano",xp:50,  reward:null  },

  // ÁGUA
  { id:"water_first", name:"Primeira Dose",     icon:"💧", desc:"Registrou água pela 1ª vez",    xp:3   },
  { id:"water_goal",  name:"Meta de Água",      icon:"🌊", desc:"3.000ml em um dia",              xp:8   },
  { id:"water_7",     name:"Hidratado",         icon:"💦", desc:"7 dias batendo meta de água",    xp:20  },
  { id:"water_30",    name:"Fonte Viva",        icon:"🏞", desc:"30 dias batendo meta de água",   xp:60  },

  // VIDEOAULAS
  { id:"video_first", name:"Aula Assistida",    icon:"📹", desc:"1ª videoaula registrada",        xp:15  },
  { id:"video_10",    name:"Aluno Dedicado",    icon:"🎓", desc:"10 videoaulas assistidas",        xp:40  },
  { id:"video_25",    name:"Maratonista EAD",   icon:"🎬", desc:"25 videoaulas assistidas",        xp:80  },

  // DESPERTADOR
  { id:"alarm_used",  name:"Ponto de Controle", icon:"⏰", desc:"Usou o despertador pela 1ª vez",  xp:5   },
  { id:"alarm_30",    name:"Disciplina Total",  icon:"🔔", desc:"30 alarmes disparados no prazo",  xp:50  },

  // DESEMPENHO E PÁGINAS
  { id:"perf_view",   name:"Autoavaliação",     icon:"📊", desc:"Abriu o perfil de desempenho",   xp:5   },
  { id:"pages_200",   name:"200 Páginas",       icon:"📖", desc:"200 páginas lidas no total",      xp:40  },
  { id:"pages_1000",  name:"Mil Páginas",       icon:"📚", desc:"1.000 páginas lidas no total",    xp:200 },

  // ESPECIAIS (aliases para compatibilidade retroativa)
  { id:"first_checkin", name:"Primeiro Passo",        icon:"🌅", desc:"Primeiro check-in feito",            xp:5,   reward:null  },
  { id:"first_chapter", name:"Primeiro Capítulo",     icon:"📖", desc:"(alias) 1º capítulo concluído",      xp:0,   reward:null  },
  { id:"chapters_10",   name:"10 Capítulos",          icon:"📚", desc:"(alias) 10 capítulos concluídos",    xp:0,   reward:null  },
  { id:"chapters_50",   name:"Meio Caminho",          icon:"🏃", desc:"(alias) 50 capítulos concluídos",    xp:0,   reward:null  },
  { id:"first_resume",  name:"Primeiro Resumo",       icon:"📄", desc:"(alias) 1º PDF carregado",           xp:0,   reward:null  },
  { id:"resumes_10",    name:"Arquivista",            icon:"🗂",  desc:"(alias) 10 resumos carregados",      xp:0,   reward:null  },
  { id:"first_dxpsi",   name:"Diagnóstico em Dia",   icon:"📊", desc:"(alias) 1º relatório DxPsi",         xp:0,   reward:null  },
  { id:"dxpsi_4weeks",  name:"Mês Monitorado",        icon:"📅", desc:"(alias) 4 relatórios DxPsi",         xp:0,   reward:null  },
  { id:"topic_dominado",name:"Dominado!",             icon:"💯", desc:"(alias) tópico >85%",                xp:0,   reward:null  },
  { id:"zero_criticos", name:"Sem Pontos Cegos",      icon:"✨", desc:"(alias) nenhum tópico crítico",      xp:0,   reward:null  },
  { id:"feedback_7",    name:"Autoconhecimento",      icon:"🪞", desc:"(alias) 7 feedbacks",                xp:0,   reward:null  },
  { id:"feedback_30",   name:"Dados Sólidos",         icon:"📈", desc:"(alias) 30 feedbacks",               xp:0,   reward:null  },
  { id:"first_link",    name:"Conexão Feita",         icon:"🔗", desc:"(alias) primeiro grupo interligado", xp:0,   reward:null  },
  { id:"agenda_week",   name:"Semana Planejada",      icon:"📅", desc:"(alias) semana planejada",           xp:0,   reward:null  },
  { id:"first_100q",    name:"Dia de Prova",          icon:"📝", desc:"(alias) 100 questões em um dia",     xp:0,   reward:null  },
  { id:"reviews_50",    name:"Memória de Elefante",   icon:"🐘", desc:"(alias) 50 revisões",                xp:0,   reward:null  },
];
