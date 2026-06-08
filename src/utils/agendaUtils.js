export const CATEGORY_CONFIG = {
  rodizio:     { label: '🏥 Rodízio',     color: '#ef4444' },
  consultorio: { label: '🩺 Consultório', color: '#f59e0b' },
  estagio:     { label: '🎓 Estágio',     color: '#8b5cf6' },
  pessoal:     { label: '👨‍👩‍👧 Pessoal',    color: '#ec4899' },
  domestico:   { label: '🏠 Doméstico',   color: '#6b7280' },
  estudo:      { label: '📚 Estudo',      color: '#22d3ee' },
  exercicio:   { label: '🏃 Exercício',   color: '#22c55e' },
  outro:       { label: '⚡ Outro',       color: '#a78bfa' },
};

export const timeToMinutes = (time) => {
  if (!time) return 0;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const minutesToTime = (mins) => {
  const h = Math.floor(mins / 60).toString().padStart(2, '0');
  const m = (mins % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
};

/** Total horas ocupadas pelos eventos */
export const calcOccupiedHours = (events = []) =>
  events.reduce((sum, e) => {
    const start = timeToMinutes(e.startTime);
    const end   = timeToMinutes(e.endTime);
    return end > start ? sum + (end - start) / 60 : sum;
  }, 0);

/** Horas livres entre 7h e 22h = 15h base */
export const calcFreeHours = (events = []) =>
  Math.max(0, 15 - calcOccupiedHours(events));

export const calcDayType = (events = []) => {
  const freeHours = calcFreeHours(events);
  if (freeHours <= 4) return { type: 'cheio', label: '🔴 Dia Cheio', questoes: 20  };
  if (freeHours <= 8) return { type: 'medio', label: '🟡 Dia Médio', questoes: 50  };
  return                     { type: 'leve',  label: '🟢 Dia Leve',  questoes: 100 };
};

/** Retorna a segunda-feira da semana que contém a data fornecida */
export const getMondayOfWeek = (date = new Date()) => {
  const d   = new Date(date);
  const day = d.getDay(); // 0=dom … 6=sáb
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Retorna array de 7 strings YYYY-MM-DD (seg→dom) */
export const getWeekDays = (monday) => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    return toDateStr(d);
  });
};

/** Date → YYYY-MM-DD (local) */
export const toDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/** Formata data para exibição: "Seg 09" */
export const formatDayLabel = (dateStr) => {
  const date = new Date(dateStr + 'T12:00:00');
  const days  = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return { short: days[date.getDay()], date: date.getDate() };
};

/** Verifica se dateStr é hoje */
export const isToday = (dateStr) => {
  const today = toDateStr(new Date());
  return dateStr === today;
};

/** Verifica se semana tem algum evento */
export const weekHasEvents = (agenda, weekDays) =>
  weekDays.some(d => (agenda[d] || []).length > 0);

/** Gera ID único para evento */
export const newEventId = () => `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

/** Copia eventos de uma semana anterior para a atual, ajustando as datas */
export const copyWeekEvents = (agenda, fromMonday, toMonday) => {
  const fromDays = getWeekDays(fromMonday);
  const toDays   = getWeekDays(toMonday);
  const result   = { ...agenda };

  fromDays.forEach((fromDay, i) => {
    const events = (agenda[fromDay] || []).filter(e => e.recurrence !== 'none_keep');
    if (events.length > 0) {
      const toDay = toDays[i];
      const copied = events.map(e => ({
        ...e,
        id: newEventId(),
      }));
      result[toDay] = [...(result[toDay] || []), ...copied];
    }
  });
  return result;
};
