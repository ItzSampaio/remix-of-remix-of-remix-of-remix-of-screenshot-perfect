export const sections = ["overview", "applications", "digital-twin", "briefing", "next-lap"] as const;

export const metrics = [
  {
    value: 200,
    suffix: "+",
    decimals: 0,
    label: "SENSORES DO CARRO",
    detail: "Cada comando. Cada resposta.",
  },
  {
    value: 0.001,
    suffix: "s",
    decimals: 3,
    label: "PRECISÃO DA SIMULAÇÃO",
    detail: "Um mundo medido em milissegundos.",
  },
  {
    value: 100,
    suffix: "%",
    decimals: 0,
    label: "PREPARAÇÃO VIRTUAL DA PISTA",
    detail: "Conhecer o circuito antes da primeira volta.",
  },
  {
    value: 5,
    suffix: "G",
    decimals: 0,
    label: "FORÇA NÃO SIMULADA",
    detail: "O limite do mundo virtual.",
  },
];

export const pillars = [
  {
    "number": "01",
    "category": "DESEMPENHO",
    "title": "Simulador DIL",
    "subtitle": "O Piloto Integrado na Malha de Simulação",
    "icon": "simulator",
    "text": "Cockpit, visibilidade em torno do Halo e apoio da fábrica.",
    "heading": "O Piloto Integrado na Malha de Simulação",
    "details": [
      "Posto de Condução Realista: Cockpit com sistemas de movimento, projeção ou visualização imersiva e indicações no volante.",
      "Visibilidade e Procedimentos: Prática da leitura visual em torno do Halo e execução de comandos de corrida.",
      "Suporte Durante a Etapa: Pilotos de simulador na fábrica testam alterações de afinação em paralelo com a operação em pista."
    ],
    "takeaway": "O piloto integrado na malha de simulação."
  },
  {
    "number": "02",
    "category": "ENGENHARIA",
    "title": "Aerodinâmica CFD 1:1",
    "subtitle": "Inspeção Estrutural e Escoamento em Escala Real",
    "icon": "aero",
    "text": "Revisão em RV, efeito solo, difusor e montagem de componentes.",
    "heading": "Inspeção Estrutural e Escoamento em Escala Real",
    "details": [
      "Revisão 1:1 em RV: Engenheiros analisam campos de escoamento e linhas de fluxo CFD em escala real para detetar ineficiências.",
      "Efeito Solo e Difusor: Observação da aceleração do ar sob o assoalho e da extração aerodinâmica na zona traseira.",
      "Verificação de Montagem: A vista explodida facilita a análise de interferências, encaminhamento interno e acessibilidade."
    ],
    "takeaway": "Analisar em escala real antes de fabricar."
  },
  {
    "number": "03",
    "category": "OPERAÇÕES",
    "title": "Operações de pit stop",
    "subtitle": "Sincronização Operacional e Análise de Incidentes",
    "icon": "crew",
    "text": "Coordenação dos mecânicos, contingências e reconstrução técnica.",
    "heading": "Sincronização Operacional e Análise de Incidentes",
    "details": [
      "Treino de Equipa: Ensaio de posicionamento e coordenação dos mecânicos sem necessidade de mobilizar constantemente o carro real.",
      "Cenários de Contingência: Prática de resposta a imprevistos, como porcas presas ou paragens fora da marca ideal.",
      "Reconstrução Técnica: Modelos tridimensionais apoiam a análise de acidentes e o aperfeiçoamento de estruturas de segurança."
    ],
    "takeaway": "Sincronização operacional e resposta a imprevistos."
  },
  {
    "number": "04",
    "category": "SEGURANÇA",
    "title": "Segurança e investigação",
    "subtitle": "Sincronização Operacional e Análise de Incidentes",
    "icon": "broadcast",
    "text": "Reconstrução Técnica: Modelos tridimensionais apoiam a análise de acidentes e o aperfeiçoamento de estruturas de segurança.",
    "heading": "Sincronização Operacional e Análise de Incidentes",
    "details": [
      "Reconstrução Técnica: Modelos tridimensionais apoiam a análise de acidentes e o aperfeiçoamento de estruturas de segurança.",
      "Modelos tridimensionais permitem estudar trajetórias e estruturas de segurança. A validação física continua a ser essencial."
    ],
    "takeaway": "A análise digital apoia a segurança real."
  }
];

export function adjacentSection(current: number, direction: number) {
  return Math.max(0, Math.min(sections.length - 1, current + direction));
}

export function presentationKeyDirection(key: string) {
  if (key === "ArrowDown" || key === "ArrowRight" || key === "PageDown" || key === " ") return 1;
  if (key === "ArrowUp" || key === "ArrowLeft" || key === "PageUp") return -1;
  return 0;
}

export const briefing = [
  {
    "number": "01",
    "title": "Além do Cockpit: A Realidade Virtual na Fórmula 1",
    "summary": "Restrições da FIA e validação antes da fabricação física.",
    "paragraphs": [
      "O desenvolvimento técnico na Fórmula 1 concentra-se cada vez mais no ambiente digital devido a dois condicionamentos centrais:",
      "Restrições da FIA: Limitação rigorosa dos dias de testes em pista ao longo da temporada.",
      "Teto Orçamental (Budget Cap): Exigência de validar soluções e conceitos antes da fabricação física."
    ]
  },
  {
    "number": "02",
    "title": "Réplicas Matemáticas do Carro e da Pista",
    "summary": "Modelos do monolugar, mapeamento LiDAR e exploração de afinações.",
    "paragraphs": [
      "Gémeo Digital (Digital Twin): Modelo computacional do monolugar usado para simular comportamento aerodinâmico, pneus e dinâmica do veículo.",
      "Mapeamento Laser LiDAR: Levantamento tridimensional de alta precisão da superfície, corretores e altimetria dos circuitos.",
      "Exploração de Afinações: Permite avaliar múltiplas configurações de chassis e suspensão antes das sessões em pista."
    ]
  },
  {
    "number": "03",
    "title": "O Piloto Integrado na Malha de Simulação",
    "summary": "Cockpit, visibilidade em torno do Halo e apoio da fábrica.",
    "paragraphs": [
      "Posto de Condução Realista: Cockpit com sistemas de movimento, projeção ou visualização imersiva e indicações no volante.",
      "Visibilidade e Procedimentos: Prática da leitura visual em torno do Halo e execução de comandos de corrida.",
      "Suporte Durante a Etapa: Pilotos de simulador na fábrica testam alterações de afinação em paralelo com a operação em pista."
    ]
  },
  {
    "number": "04",
    "title": "Inspeção Estrutural e Escoamento em Escala Real",
    "summary": "Revisão em RV, efeito solo, difusor e montagem de componentes.",
    "paragraphs": [
      "Revisão 1:1 em RV: Engenheiros analisam campos de escoamento e linhas de fluxo CFD em escala real para detetar ineficiências.",
      "Efeito Solo e Difusor: Observação da aceleração do ar sob o assoalho e da extração aerodinâmica na zona traseira.",
      "Verificação de Montagem: A vista explodida facilita a análise de interferências, encaminhamento interno e acessibilidade."
    ]
  },
  {
    "number": "05",
    "title": "Sincronização Operacional e Análise de Incidentes",
    "summary": "Coordenação dos mecânicos, contingências e reconstrução técnica.",
    "paragraphs": [
      "Treino de Equipa: Ensaio de posicionamento e coordenação dos mecânicos sem necessidade de mobilizar constantemente o carro real.",
      "Cenários de Contingência: Prática de resposta a imprevistos, como porcas presas ou paragens fora da marca ideal.",
      "Reconstrução Técnica: Modelos tridimensionais apoiam a análise de acidentes e o aperfeiçoamento de estruturas de segurança."
    ]
  }
];

export const analysis = [
  {
    "dimension": "Recursos e solicitações físicas",
    "pro": "Gestão de recursos: Reduz desperdício material ao filtrar conceitos antes da produção física.",
    "con": "Solicitações físicas: Simulações não reproduzem integralmente as acelerações sustentadas nem o desgaste físico prolongado."
  },
  {
    "dimension": "Operação e perceção de risco",
    "pro": "Menor impacto operacional: Diminui deslocações e ensaios físicos repetitivos fora dos fins de semana de corrida.",
    "con": "Contexto psicológico: A ausência de consequências reais pode influenciar a perceção de risco."
  },
  {
    "dimension": "Segurança e fidelidade dos modelos",
    "pro": "Segurança e repetibilidade: Permite repetir situações críticas de forma controlada e reprodutível.",
    "con": "Dependência de modelos: A qualidade dos resultados depende da fidelidade dos dados e do poder de cálculo."
  }
];

export const conclusion = [
  "“Na Fórmula 1, a Realidade Virtual é hoje uma ferramenta essencial de engenharia e preparação: acelera a análise e orienta decisões, mas a confirmação final continua a exigir o confronto com a pista real.”"
];
