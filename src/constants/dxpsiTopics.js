export const DXPSI_TOPICS = [
  // ALTA PREVALÊNCIA
  { id:"dx01", topic:"Diagnóstico, semiologia e psicopatologia",               prevalencia:14.8 },
  { id:"dx02", topic:"Critérios diagnósticos e classificações",                prevalencia:10.8 },
  { id:"dx03", topic:"Psicofarmacologia",                                      prevalencia:7.7  },
  { id:"dx04", topic:"Psiquiatria social e legislação",                        prevalencia:6.5  },
  { id:"dx05", topic:"Neuroanatomia e neuroimagem",                            prevalencia:4.8  },
  { id:"dx06", topic:"Psicopatologia geral",                                   prevalencia:4.8  },
  { id:"dx07", topic:"Transtornos depressivos",                                prevalencia:4.3  },
  { id:"dx08", topic:"Transtornos neurocognitivos e demências",                prevalencia:4.3  },
  { id:"dx09", topic:"Transtornos psicóticos e esquizofrenia",                 prevalencia:3.9  },
  { id:"dx10", topic:"Transtornos do neurodesenvolvimento",                    prevalencia:3.4  },
  { id:"dx11", topic:"Legislação psiquiátrica",                                prevalencia:3.3  },
  { id:"dx12", topic:"Transtorno bipolar",                                     prevalencia:3.2  },
  // MÉDIA-ALTA PREVALÊNCIA
  { id:"dx13", topic:"Ética e psiquiatria forense",                            prevalencia:2.7  },
  { id:"dx14", topic:"Genética psiquiátrica",                                  prevalencia:2.6  },
  { id:"dx15", topic:"Transtornos relacionados a substâncias e aditivos",      prevalencia:2.5  },
  { id:"dx16", topic:"Neurociências",                                          prevalencia:2.2  },
  { id:"dx17", topic:"Neurotransmissores e receptores",                        prevalencia:2.1  },
  { id:"dx18", topic:"Suicídio, autolesão e emergências psiquiátricas",        prevalencia:1.9  },
  { id:"dx19", topic:"Psicoterapias",                                          prevalencia:1.7  },
  { id:"dx20", topic:"Transtornos de ansiedade",                               prevalencia:1.5  },
  { id:"dx21", topic:"TOC e transtornos relacionados",                         prevalencia:1.5  },
  { id:"dx22", topic:"Neuroestimulação",                                       prevalencia:1.3  },
  { id:"dx23", topic:"TEPT e transtornos relacionados ao trauma",              prevalencia:1.2  },
  { id:"dx24", topic:"Transtornos de personalidade",                           prevalencia:1.1  },
  // MÉDIA-BAIXA PREVALÊNCIA
  { id:"dx25", topic:"Transtornos do sono",                                    prevalencia:1.0  },
  { id:"dx26", topic:"Transtornos do controle de impulsos",                    prevalencia:1.0  },
  { id:"dx27", topic:"Entrevista psiquiátrica e exame do estado mental",       prevalencia:1.0  },
  // BAIXA PREVALÊNCIA (<1%)
  { id:"dx28", topic:"Disfunções sexuais, parafilias e disforia de gênero",    prevalencia:0.9  },
  { id:"dx29", topic:"Transtornos alimentares",                                prevalencia:0.8  },
  { id:"dx30", topic:"Transtornos somatoformes e dissociativos",               prevalencia:0.7  },
  { id:"dx31", topic:"Neuropsiquiatria e neurologia comportamental",           prevalencia:0.6  },
  { id:"dx32", topic:"Sistema endocanabinoide",                                prevalencia:0.5  },
  { id:"dx33", topic:"Transtornos mentais secundários a condições médicas",    prevalencia:0.4  },
  { id:"dx34", topic:"São Paulo Megacity Mental Health Survey",                prevalencia:0.3  },
];

// backward-compat alias
export const DXPSI_TOPICS_DEFAULT = DXPSI_TOPICS;

export const DOMINIO_CONFIG = {
  critico:  { label: 'Crítico',   min: 0,  max: 39,  color: '#ef4444', urgencia: 5 },
  fraco:    { label: 'Fraco',     min: 40, max: 55,  color: '#f97316', urgencia: 4 },
  instavel: { label: 'Instável',  min: 55, max: 70,  color: '#eab308', urgencia: 3 },
  solido:   { label: 'Sólido',    min: 70, max: 85,  color: '#22c55e', urgencia: 1 },
  dominado: { label: 'Dominado',  min: 85, max: 100, color: '#10b981', urgencia: 0 },
};
