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
    number: "01",
    category: "DESEMPENHO",
    title: "Piloto no simulador",
    subtitle: "A corrida começa antes de chegar à pista.",
    icon: "simulator",
    text: "Um habitáculo real. Um circuito virtual. Uma ligação contínua entre o instinto humano e a física do monolugar.",
    heading: "Preparar todos os cenários.",
    details: [
      "As restrições da FIA aos testes em pista tornam as sessões de simulador essenciais para preparar os circuitos e desenvolver a afinação do monolugar.",
      "Os engenheiros podem variar o clima, a aderência e a degradação dos pneus, repetindo depois as mesmas condições para comparar decisões.",
      "O volante, os pedais e os movimentos ligam o habitáculo a um modelo do monolugar em tempo real. Esta resposta melhora tanto a preparação como o próprio modelo.",
    ],
    takeaway: "Condições repetíveis. Aprendizagem mais rápida. Sem tempo em pista.",
  },
  {
    number: "02",
    category: "AERODINÂMICA",
    title: "Aerodinâmica antes do carbono",
    subtitle: "Ver o que o fluxo de ar revela.",
    icon: "aero",
    text: "Analisar um carro virtual à escala real. Explorar fluxos de ar complexos antes de fabricar a primeira peça.",
    heading: "Criar protótipos sem fabricar.",
    details: [
      "Os ambientes CAVE e de RV permitem aos engenheiros analisar a geometria CAD à escala 1:1 e avaliar em conjunto a disposição dos componentes.",
      "Os resultados de CFD podem ser explorados em torno das asas, das extremidades do fundo e das condutas de arrefecimento. A RV apresenta os resultados; o programa de cálculo determina o fluxo.",
      "As avaliações virtuais do projeto ajudam a dar prioridade aos protótipos dentro do teto orçamental da F1. Os túneis de vento físicos e a validação em pista continuam a ser essenciais.",
    ],
    takeaway: "A análise virtual complementa o CFD e o túnel de vento.",
  },
  {
    number: "03",
    category: "OPERAÇÕES",
    title: "Uma equipa ligada",
    subtitle: "A precisão é um trabalho de equipa.",
    icon: "crew",
    text: "Da coreografia das pistolas pneumáticas à colaboração na fábrica, toda a operação partilha o mesmo espaço.",
    heading: "Ensaiar. Colaborar. Reagir.",
    details: [
      "O treino em RV pode ajudar os mecânicos a ensaiar funções, orientação espacial e a coreografia das pistolas pneumáticas sem um carro real.",
      "A prática física continua a ser necessária para sentir o peso das ferramentas, desenvolver a memória muscular e lidar com as forças de uma paragem real nas boxes.",
      "Os ambientes virtuais partilhados podem ligar os engenheiros do circuito e da fábrica através da telemetria e de um modelo comum do monolugar.",
    ],
    takeaway: "Uma visão partilhada, das boxes à fábrica.",
  },
  {
    number: "04",
    category: "EXPERIÊNCIA",
    title: "Para além da transmissão",
    subtitle: "Uma nova perspetiva sobre as corridas.",
    icon: "broadcast",
    text: "Perspetivas ao nível do Halo. Grafismos de realidade aumentada em direto. Uma ligação mais próxima entre o circuito e o público.",
    heading: "Tornar visível o invisível.",
    details: [
      "As vistas em 360° e ao nível do Halo aproximam os fãs da perspetiva do piloto, revelando o circuito a partir do interior do carro.",
      "O Unreal Engine e os grafismos em tempo real permitem sobrepor elementos de realidade aumentada à pista, explicando as trajetórias e o contexto do circuito.",
      "A realidade aumentada sobrepõe grafismos à transmissão em direto; a RV imersiva envolve o utilizador numa experiência virtual. Partilham ferramentas, mas não o mesmo formato.",
    ],
    takeaway: "Mais contexto para o público. Uma nova forma de ver a F1.",
  },
];

export function adjacentSection(current: number, direction: number) {
  return Math.max(0, Math.min(sections.length - 1, current + direction));
}

export const briefing = [
  {
    number: "01",
    title: "Contextualização: Porque é que a Fórmula 1 precisa da Realidade Virtual?",
    summary: "Restrições de testes e teto orçamental tornaram a RV o principal campo de batalha tecnológico.",
    paragraphs: [
      "A Fórmula 1 representa o nível mais avançado da engenharia automóvel mundial, onde diferenças de milésimos de segundo separam a vitória da derrota. No entanto, as equipas enfrentam atualmente dois grandes obstáculos impostos pelos regulamentos da FIA (Federação Internacional do Automóvel):",
      "Restrições rigorosas de testes em pista: Fora dos fins de semana de Grande Prémio e dos poucos dias oficiais de pré-época, é proibido testar os monolugares atuais em circuitos reais.",
      "Teto Orçamental (Budget Cap): Existe um limite financeiro anual máximo que cada equipa pode gastar no desenvolvimento e operação do carro, além de limites às horas de utilização do túnel de vento e de simulações CFD.",
      "Perante estas limitações, a Realidade Virtual (RV) e a simulação de alta fidelidade tornaram-se o principal campo de batalha tecnológico das equipas, permitindo desenvolver carros, treinar humanos e otimizar estratégias de forma ilimitada, segura e sustentável.",
    ],
  },
  {
    number: "02",
    title: "Como Funciona a Tecnologia por Trás dos Bastidores",
    summary: "Gémeos digitais, circuitos digitalizados a laser e sistemas Driver-in-the-Loop.",
    paragraphs: [
      "Para que a RV seja útil ao nível da Fórmula 1, não basta um simples visor comercial. As equipas combinam várias tecnologias num ecossistema integrado:",
      "Digital Twins (Gémeos Digitais): É criada uma réplica virtual exata do monolugar real, com milhões de linhas de código que simulam a aerodinâmica, a temperatura e desgaste dos pneus, a flexibilidade da suspensão, o consumo de combustível e o comportamento da unidade motriz híbrida.",
      "Circuitos Digitalizados a Laser (LiDAR): Todos os circuitos do calendário são digitalizados a laser com precisão milimétrica. O ambiente virtual reproduz cada lomba no asfalto, a inclinação dos corretores (kerbs), a aderência da pista e até a posição exata do sol a determinada hora do dia (para prever encandeamento).",
      "Sistemas Driver-in-the-Loop (DIL): O piloto senta-se num cockpit real montado sobre atuadores hidráulicos ou elétricos de 6 graus de liberdade (6-DOF), rodeado por visores de RV de altíssima resolução ou ecrãs cilíndricos de 360°, sentindo as vibrações do motor, as travagens bruscas e as transferências de peso.",
    ],
  },
  {
    number: "3A",
    title: "Treino e Preparação de Pilotos",
    summary: "Novos circuitos, setup em tempo real e gestão de sistemas complexos.",
    paragraphs: [
      "Adaptação a novos circuitos e condições extremas: Antes de viajar para um circuito citadino exigente (como Mónaco ou Singapura) ou uma pista nova no calendário, o piloto completa centenas de voltas em RV. Os engenheiros podem alterar instantaneamente o clima (simular chuva torrencial ou pista a secar) para treinar os reflexos do piloto.",
      "Afinação do monolugar (Setup) em tempo real: Durante um fim de semana de corrida, enquanto os pilotos titulares estão na pista, os pilotos de reserva permanecem na fábrica (em Inglaterra ou Itália) dentro do simulador RV. Eles testam alterações na altura ao solo, pressão dos pneus e distribuição de travagem, enviando os dados por telemetria para a garagem no circuito em tempo real.",
      "Gestão de sistemas complexos: Um volante de F1 tem dezenas de botões e seletores. A RV permite treinar a memória muscular do piloto para alterar modos de energia da bateria ou equilíbrio de travões a mais de 300 km/h sem tirar os olhos da pista.",
    ],
  },
  {
    number: "3B",
    title: "Engenharia, Aerodinâmica e Design",
    summary: "Entrar no modelo 3D do carro à escala 1:1 e caminhar entre os vórtices de ar.",
    paragraphs: [
      "Visualização imersiva de CFD (Dinâmica de Fluidos Computacional): Tradicionalmente, os engenheiros analisavam o fluxo de ar através de gráficos 2D num monitor. Com óculos de RV, conseguem \"entrar\" dentro do modelo 3D do carro em tamanho real (escala 1:1) e caminhar à volta dos vórtices de ar, observando exatamente onde se perde carga aerodinâmica (downforce) ou onde se cria resistência ao avanço (drag).",
      "Ergonomia e montagem de componentes: Antes de fabricar peças dispendiosas em fibra de carbono, os engenheiros testam em RV se o piloto tem visibilidade adequada (incluindo o impacto do Halo no campo de visão) e se os mecânicos conseguem aceder facilmente a componentes internos do motor durante uma reparação rápida.",
    ],
  },
  {
    number: "3C",
    title: "Treino de Mecânicos e Operações de Pit Stop",
    summary: "Ensaiar a coreografia de 20 mecânicos em menos de 2,5 segundos.",
    paragraphs: [
      "Uma paragem nas boxes na Fórmula 1 dura entre 1,8 e 2,5 segundos e envolve cerca de 20 mecânicos a trabalhar em simultâneo com pistolas pneumáticas e macacos hidráulicos.",
      "Através de ambientes de RV, as equipas treinam a coreografia exata de cada movimento sem necessitar de ter o carro montado na oficina. Além disso, o sistema permite simular falhas críticas — como uma porca de roda presa, um carro que trava demasiado tarde na box ou a aproximação de outro monolugar na via das boxes (pit lane) — treinando a tomada de decisão sob pressão extrema.",
    ],
  },
  {
    number: "3D",
    title: "Segurança e Investigação de Acidentes",
    summary: "Reconstruções em RV para desenvolver novos equipamentos de segurança.",
    paragraphs: [
      "A FIA e as equipas utilizam reconstruções em Realidade Virtual para analisar acidentes graves. Ao recriar a trajetória, os ângulos de impacto e o campo de visão do piloto no momento do incidente, é possível desenvolver novos equipamentos de segurança (como melhorias no capacete, na célula de sobrevivência ou nas barreiras dos circuitos).",
    ],
  },
  {
    number: "3E",
    title: "Experiência dos Fãs e Transmissões Interativas",
    summary: "Câmaras onboard em 360° e paddocks virtuais.",
    paragraphs: [
      "Para aproximar o público do desporto, a Fórmula 1 tem investido em experiências imersivas:",
      "Câmaras Onboard em 360° e RV: Permitem aos espetadores olhar livremente para os espelhos, para o volante ou para os carros rivais durante uma ultrapassagem.",
      "Paddock e Garagens Virtuais: Através de aplicações interativas e plataformas de RV, os fãs podem explorar o interior das garagens, ouvir as comunicações de rádio em direto e visualizar gráficos de telemetria flutuantes em 3D sobre a pista.",
    ],
  },
];

export const analysis = [
  {
    dimension: "Custos e Regulamentos",
    pro: "Permite desenvolvimento contínuo sem violar as proibições de testes em pista e otimiza o teto orçamental.",
    con: "O investimento inicial para construir simuladores de nível F1 e manter supercomputadores ascende a vários milhões de euros.",
  },
  {
    dimension: "Sustentabilidade",
    pro: "Reduz drasticamente a pegada de carbono (zero combustível gasto, zero pneus destruídos e menos viagens de transporte aéreo).",
    con: "Elevado consumo energético dos centros de dados e servidores necessários para processar física em tempo real.",
  },
  {
    dimension: "Segurança",
    pro: "Permite testar limites extremos de aderência e falhas mecânicas sem colocar vidas em risco.",
    con: "O cérebro do piloto sabe que não há perigo real, o que pode levá-lo a arriscar mais no simulador do que faria na pista.",
  },
  {
    dimension: "Realismo Sensorial",
    pro: "Reprodução visual e sonora quase indistinguível da realidade, com resposta imediata aos comandos.",
    con: "Impossibilidade de reproduzir fisicamente forças G sustentadas (como 5G a 6G em travagens e curvas rápidas) ou a fadiga térmica extrema dentro do cockpit.",
  },
];

export const conclusion = [
  "A aplicação da Realidade Virtual na Fórmula 1 demonstra que esta tecnologia vai muito além do entretenimento: hoje, é uma ferramenta científica e industrial decisiva. O que considero mais impressionante é a inversão do processo tradicional de engenharia — antigamente construía-se primeiro o carro para depois o testar na pista; hoje, o carro é testado, afinado e pilotado milhares de quilómetros no mundo virtual antes mesmo de a primeira peça física ser fabricada.",
  "Ainda assim, o caso da Fórmula 1 prova que a tecnologia não existe para eliminar o fator humano, mas para o potenciar. Mesmo com os melhores simuladores de RV do mundo, a imprevisibilidade da pista real, a pressão psicológica de uma corrida e o instinto natural do piloto continuam insubstituíveis. É precisamente este equilíbrio entre precisão digital e talento humano que torna a Fórmula 1 um dos exemplos mais fascinantes da aplicação da Realidade Virtual no mundo moderno.",
];
