import type { OperationProfile } from '../../../sim/theatre';

export const MAROSCA_PROFILE: OperationProfile = {
  opId: 'op_marosca',
  name: 'Operação Marosca',
  theatre: 'mocambique',
  secrecy: 'secreta',
  mapId: 'tete_zambeze',
  fundingAllowed: ['reservados', 'orcamento'],
  commanders: [
    {
      id: 'videira',
      name: 'Coronel Armindo Videira',
      role: 'Comando da Zona Operacional de Tete · ZOT',
      branch: 'exercito',
      fit: 0.86,
      note: 'Comandante histórico da ZOT em Dezembro de 1972; não ordenou nem executou a acção. Foi afastado em Agosto de 1973 por «negligência investigadora». O encobrimento e a fuga de informação pesam sobre o comando.',
    },
    {
      id: 'comando_zot',
      name: 'Comando do Sector F / ZOT',
      role: 'Cadeia de comando · Tete',
      branch: 'exercito',
      fit: 0.7,
      note: 'Comando colectivo sem rosto: menos protecção política e maior risco de fuga de informação.',
    },
  ],
  historicalPlan: { funding: 'reservados', commander: 'videira', intel: 'normal', cover: 'sem_comunicado' },
  baselineTurn: 27,
  leakTurn: 28,
  leakGrades: ['historico', 'parcial'],
  reference: { controlo: 82, guerrilha: 18, apoio: 54, internacional: 38, fit: 1.09 },
  coverStory:
    'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta e não há registo de baixas civis.',
  exposure: {
    baseRisk: 82,
    coverOptions: [
      {
        id: 'sem_comunicado',
        label: 'Sem comunicado público: 20 guerrilheiros mortos',
        note: 'A versão histórica: um relatório interno fala de 20 guerrilheiros abatidos, sem armas nem prisioneiros; nada é publicado.',
        riskDelta: 0,
        scoreDelta: 0,
      },
      {
        id: 'rotina',
        label: 'Acção de rotina: patrulha e bombardeamento às machambas',
        note: 'Uma história de rotina não explica helicópteros, três povoações e missionários no local; o risco de fuga sobe.',
        riskDelta: 10,
        scoreDelta: -2,
      },
      {
        id: 'negacao',
        label: 'Negação total: Lisboa e Tete recusam comentar',
        note: 'O silêncio compra tempo e baixa o risco imediato, mas transforma o encobrimento na notícia quando o caso rebentar.',
        riskDelta: -8,
        scoreDelta: -4,
      },
    ],
    effects: {
      meters: { internacional: -1.2 },
      flags: {
        maroscaExposta: true,
        maroscaSegredo: false,
        escandaloWiriyamu: true,
        bodeExpiatorio: true,
      },
    },
  },
  phases: [
    {
      id: 'marosca_represalia',
      title: 'A madrugada de 16 de Dezembro',
      turnOffset: 0,
      points: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      routes: ['r_marosca_tete_wiriyamu', 'r_marosca_tete_chawola', 'r_marosca_tete_joawo'],
      sceneId: 'marosca_represalia',
      situationPt: 'Na madrugada de 16 de Dezembro de 1972, a 6.ª Companhia de Comandos é helitransportada de Tete para Wiriyamu, Chawola e Joawo, à procura do comandante da FRELIMO Raimundo.',
      situationEn: 'At dawn on 16 December 1972, the 6th Commando Company is helicoptered from Tete to Wiriyamu, Chawola and Joawo, searching for FRELIMO commander Raimundo.',
      progress: {
        falha: 'A acção falhou antes de atingir as povoações: Raimundo não estava lá e não houve massacre, mas a operação foi imediatamente exposta e o encobrimento não se aguentou.',
        parcial: 'A acção atingiu apenas uma das povoações e não encontrou Raimundo; o número de vítimas é menor (63 mortos segundo o futuro inquérito), mas o encobrimento começa a rachar antes do tempo.',
        historico: 'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos atacou Wiriyamu, Chawola e Joawo; não havia guerrilheiros nem armas. O primeiro relatório fala de 20 guerrilheiros mortos; as estimativas de vítimas civis variam entre 63 e cerca de 400. A cobertura oficial mantém-se em Lisboa.',
        sucesso: 'História alternativa: a informação era boa e a operação foi cirúrgica — Raimundo foi capturado num acampamento da FRELIMO, sem baixas civis nas povoações vizinhas. A operação é exposta externamente, mas sem massacre; a cobertura oficial não consegue apagar o facto.',
        excepcional: 'História alternativa: Raimundo é capturado vivo, com mapas e documentação da FRELIMO em Tete, sem um único civil morto. A rede da FRELIMO no distrito fica desarticulada; a operação é exposta e o regime não obtém crédito público.'
      },
      progressHidden: {
        falha: 'A operação é abortada antes de atingir as povoações; Raimundo não é encontrado. O resultado interno regista a falha e mantém a cobertura reservada.',
        parcial: 'A operação atinge apenas uma povoação e não encontra Raimundo; o resultado interno é menor. A cobertura reservada mantém-se por agora, sem crédito público.',
        historico: 'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos ataca Wiriyamu, Chawola e Joawo; os factos e as vítimas são registados na cadeia reservada. A cobertura oficial mantém-se por agora, sem crédito público.',
        sucesso: 'História alternativa: a informação era boa e a operação foi cirúrgica — Raimundo foi capturado sem baixas civis. A cobertura reservada mantém-se e não há crédito público.',
        excepcional: 'História alternativa: Raimundo é capturado vivo e a rede da FRELIMO no distrito é desarticulada, sem vítimas civis. A cobertura reservada mantém-se e não há crédito público.'
      },
    },
    {
      id: 'marosca_exposicao',
      title: 'A exposição e o inquérito',
      hiddenTitle: 'A cobertura reservada',
      turnOffset: 1,
      points: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      routes: [],
      sceneId: 'marosca_exposicao',
      situationPt: 'Em Tete, os factos de Wiriyamu, Chawola e Joawo permanecem na cadeia reservada de comando; a versão oficial e o estado da cobertura serão apresentados na verificação.',
      situationEn: 'In Tete, the Wiriyamu, Chawola and Joawo facts remain in the reserved command chain; the official version and the state of the cover will be presented during verification.',
      progress: {
        falha: 'A exposição é imediata: a acção falhada entra nos relatórios e na imprensa estrangeira; não há crédito público nem cobertura possível.',
        parcial: 'O inquérito interno abre mais cedo e fala de 63 mortos; a 10 de Julho de 1973, The Times publica as denúncias dos missionários. A cobertura oficial cai lá fora e o Internacional recua 1,2.',
        historico: 'A 10 de Julho de 1973, The Times publica «Portuguese massacre reported by priests» (cerca de 400 mortos), dias antes da visita de Caetano a Londres. O escândalo de Wiriyamu domina a imprensa internacional; a ONU cria uma comissão de inquérito em Dezembro; nenhum responsável é julgado. Internacional −1,2.',
        sucesso: 'A captura limpa de Raimundo é conhecida externamente: não há massacre, mas a operação é exposta e a negação oficial não consegue apagar o facto. Não há crédito político.',
        excepcional: 'A captura de Raimundo e a desarticulação da rede são conhecidas externamente, sem vítimas civis; a operação é exposta e o regime não obtém qualquer preço internacional.'
      },
      progressHidden: {
        falha: 'A falha fica registada na cadeia reservada e a cobertura mantém-se por agora.',
        parcial: 'O resultado parcial fica na cadeia reservada; a cobertura mantém-se por agora, sem crédito público.',
        historico: 'Os factos históricos ficam na cadeia reservada; a cobertura oficial mantém-se por agora, sem crédito público.',
        sucesso: 'A captura limpa de Raimundo fica reservada, sem baixas civis; a cobertura mantém-se e não há crédito público.',
        excepcional: 'A desarticulação da rede fica reservada, sem vítimas civis; a cobertura mantém-se e não há crédito público.'
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Marosca falhada',
      outcome: 'História alternativa: a acção é detectada antes de atingir as povoações ou reduz-se a um incidente sem alvo. Raimundo não é encontrado e não há massacre, mas a operação é imediatamente exposta; o comando de Tete e o Exército pagam o escândalo e a cobertura oficial não se aguenta.',
      outcomeHidden: 'História alternativa: a operação é abortada antes de atingir as povoações; Raimundo não é encontrado. O resultado interno regista a falha e a cobertura reservada mantém-se por agora.',
      effects: {
        mocambique: { controlo: -0.5, apoio: -0.8 },
        meters: { exercito: -0.8, autoridade: -0.5 },
        flags: { maroscaFeita: true, maroscaFalhou: true },
      },
    },
    parcial: {
      grade: 'parcial',
      title: 'Marosca parcial: uma povoação, 63 mortos',
      outcome: 'História alternativa: a acção atinge apenas uma das povoações e não encontra Raimundo. O número de vítimas é menor — 63 mortos, segundo o inquérito português — mas o encobrimento racha mais cedo e o caso chega à imprensa estrangeira em Julho de 1973. O ganho local é mínimo e o preço internacional mantém-se.',
      outcomeHidden: 'História alternativa: a operação atinge apenas uma povoação e não encontra Raimundo. O número de vítimas é menor — 63 mortos, segundo o inquérito português — mas a cobertura reservada mantém-se por agora, sem crédito público.',
      effects: {
        mocambique: { controlo: 0.2, apoio: -1.0 },
        meters: { exercito: -0.4, autoridade: -0.3 },
        flags: { maroscaFeita: true, maroscaSegredo: true },
      },
    },
    historico: {
      grade: 'historico',
      title: 'Marosca: Wiriyamu e o encobrimento',
      outcome: 'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos ataca Wiriyamu, Chawola e Joawo à procura de Raimundo. Não encontra guerrilheiros nem armas: os habitantes das três povoações são mortos e o primeiro relatório fala de 20 guerrilheiros abatidos. As estimativas de vítimas variam entre 63 (inquérito português) e cerca de 400 (missionários); Dhada identifica 385 vítimas nomeadas. O encobrimento dura até 10 de Julho de 1973, quando The Times publica as denúncias dos missionários, dias antes da visita de Caetano a Londres. Em Dezembro, a ONU cria uma comissão de inquérito; ninguém é julgado. A operação é secreta: não há crédito público e o escândalo internacional chega em 1973 (Internacional −1,2).',
      outcomeHidden: 'A 16 de Dezembro de 1972, a 6.ª Companhia de Comandos ataca Wiriyamu, Chawola e Joawo à procura de Raimundo. Não encontra guerrilheiros nem armas: os habitantes das três povoações são mortos e os relatórios internos registam as vítimas. A cobertura oficial mantém-se por agora; não há crédito público.',
      effects: {
        mocambique: { controlo: 0.8, apoio: -1.5 },
        flags: { maroscaFeita: true, maroscaSegredo: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Marosca: Raimundo capturado sem massacre',
      outcome: 'História alternativa: a informação da PIDE/DGS estava certa e a operação foi cirúrgica. Raimundo é capturado num acampamento da FRELIMO, sem baixas civis em Wiriyamu, Chawola ou Joawo. A operação é exposta externamente, sem massacre; a cobertura oficial não consegue apagar o facto. A FRELIMO perde um comandante no distrito, mas a guerra em Tete continua.',
      outcomeHidden: 'História alternativa: a informação da PIDE/DGS estava certa e a operação foi cirúrgica. Raimundo é capturado num acampamento da FRELIMO, sem baixas civis em Wiriyamu, Chawola ou Joawo. A cobertura reservada mantém-se e não há crédito público. A FRELIMO perde um comandante no distrito, mas a guerra em Tete continua.',
      effects: {
        mocambique: { controlo: 0.5, guerrilha: -0.5 },
        meters: { exercito: 0.3 },
        flags: { maroscaFeita: true, maroscaLimpa: true },
      },
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Marosca: a rede de Tete desarticulada',
      outcome: 'História alternativa: Raimundo é capturado vivo, com mapas, contactos e documentação da FRELIMO em Tete, e nenhum civil é morto. A rede da FRELIMO no distrito fica desarticulada; a operação é exposta externamente e o regime não obtém crédito público. Uma vitória alternativa que a História não conheceu.',
      outcomeHidden: 'História alternativa: Raimundo é capturado vivo, com mapas, contactos e documentação da FRELIMO em Tete, e nenhum civil é morto. A rede da FRELIMO no distrito fica desarticulada; a cobertura reservada mantém-se e não há crédito público. Uma vitória alternativa que a História não conheceu.',
      effects: {
        mocambique: { controlo: 0.9, guerrilha: -0.9, apoio: 0.1 },
        meters: { exercito: 0.5 },
        flags: { maroscaFeita: true, maroscaLimpa: true, maroscaExcepcional: true },
      },
    },
  },
  scenes: {
    marosca_represalia: {
      id: 'marosca_represalia',
      opId: 'op_marosca',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Moçambique · Tete',
      dateLabel: '16 de dezembro de 1972',
      title: 'Marosca — a madrugada de Tete',
      mapId: 'tete_zambeze',
      calloutsByGrade: { historico: [
        {
          pointId: 'wiriyamu',
          kind: 'data',
          textPt: '16 de Dezembro de 1972: três povoações atacadas sem guerrilheiros nem armas; o 1.º relatório fala de 20 guerrilheiros mortos.',
          textEn: '16 December 1972: three villages attacked with no guerrillas or weapons; the first report claims 20 guerrillas killed.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14',
        },
        {
          routeId: 'r_marosca_tete_wiriyamu',
          kind: 'efectivo',
          textPt: 'Cem a cento e vinte homens da 6.ª Companhia de Comandos, sob alferes interino; missão: capturar ou eliminar Raimundo.',
          textEn: '100–120 men of the 6th Commando Company under an acting second lieutenant; mission: capture or eliminate Raimundo.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14',
        },
      ] },
      callouts: [
        { pointId: 'wiriyamu', kind: 'data', textPt: 'Alvos da missão: Wiriyamu, Chawola e Joawo, na madrugada de 16 de Dezembro de 1972.', textEn: 'Mission targets: Wiriyamu, Chawola and Joawo, on the morning of 16 December 1972.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14' },
        { routeId: 'r_marosca_tete_wiriyamu', kind: 'efectivo', textPt: 'Cem a cento e vinte homens da 6.ª Companhia de Comandos, sob alferes interino; missão: capturar ou eliminar Raimundo.', textEn: '100–120 men of the 6th Commando Company under an acting second lieutenant; mission: capture or eliminate Raimundo.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14' }
      ],
      highlightPoints: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      highlightRoutes: ['r_marosca_tete_wiriyamu', 'r_marosca_tete_chawola', 'r_marosca_tete_joawo'],
      coverStory: 'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta.',
      blocksByGrade: { historico: [
        {
          kind: 'narrator',
          text: '16 de Dezembro de 1972, madrugada. A Zona Operacional de Tete lança uma acção de helicóptero contra três povoações a sul da cidade — Wiriyamu, Chawola e Joawo — depois de informações da PIDE/DGS de que o comandante da FRELIMO Raimundo passaria ali a noite. A missão é confiada à 6.ª Companhia de Comandos, cem a cento e vinte homens sob um alferes miliciano interino. O objectivo escrito é capturar ou eliminar Raimundo e cerca de trezentos guerrilheiros.',
        },
        {
          kind: 'report',
          text: 'Relatório inicial da operação (16 de Dezembro de 1972) — síntese: «20 guerrilheiros mortos»; sem armas apreendidas, sem prisioneiros e sem referência a baixas civis.',
        },
        {
          kind: 'narrator',
          text: 'Não há guerrilheiros nem armas nas povoações. Os habitantes de Wiriyamu, Chawola e Joawo — homens, mulheres e crianças desarmados — são mortos. O número exacto nunca será estabelecido: o inquérito português falará de 63 mortos; a Cruz Vermelha de cerca de 150; missionários e jornalistas estrangeiros de cerca de 400; o historiador Mustafah Dhada identifica 385 vítimas nomeadas, de 216 famílias.',
        },
        {
          kind: 'document',
          text: 'Memorando da delegação da PIDE/DGS em Tete (2 de Janeiro de 1973, síntese): «cerca de 100 civis mortos»; assunto reservado, sem comunicação ao exterior.',
        },
        {
          kind: 'narrator',
          text: 'Os missionários de Burgos recolhem em Tete o testemunho dos sobreviventes — um deles tratado no seu hospital — e fazem-no chegar ao bispo de Tete. Nos meses seguintes, os inquéritos sucedem-se: uma investigação guiada pela PIDE/DGS não encontra corpos; o inquérito do comandante-chefe Kaúlza de Arriaga, concluído em Maio de 1973, fala de 63 mortos e de um «incidente infeliz e corrente na guerra», sem culpados. Em Lisboa nada é publicado: a versão oficial continua a ser a de uma acção de limpeza contra guerrilheiros.',
        },
      ] },
      blocks: [
        {
          kind: 'narrator',
          text: '16 de Dezembro de 1972, madrugada. A Zona Operacional de Tete prepara o helicóptero para Wiriyamu, Chawola e Joawo, depois de informações da PIDE/DGS sobre Raimundo. A missão é confiada à 6.ª Companhia de Comandos, cem a cento e vinte homens sob um alferes interino; os objectivos ficam registados para a verificação.',
        },
        { kind: 'report', text: 'RELATÓRIO DE PLANEAMENTO (16 de Dezembro de 1972) — objectivo de capturar ou eliminar Raimundo; balanço da acção fica reservado ao fecho da operação.' },
        { kind: 'document', text: 'ORDEM OPERACIONAL (texto ilustrativo) — helicóptero de Tete para Wiriyamu, Chawola e Joawo; força da 6.ª Companhia de Comandos e cadeia de comando reservada.' }
      ],
    },
    marosca_exposicao: {
      id: 'marosca_exposicao',
      opId: 'op_marosca',
      phaseIndex: 1,
      kind: 'exposicao',
      eyebrow: 'Londres · Tete · Nova Iorque',
      dateLabel: '10 de julho de 1973 — 22 de novembro de 1974',
      title: 'Marosca — o que se soube em Londres',
      hiddenTitle: 'Marosca — a cobertura reservada',
      mapId: 'tete_zambeze',
      calloutsByGrade: { historico: [
        {
          pointId: 'tete',
          kind: 'fonte',
          textPt: '10 de Julho de 1973: The Times publica as denúncias dos missionários; a Câmara dos Comuns debate o caso de urgência.',
          textEn: '10 July 1973: The Times publishes the missionaries’ reports; the House of Commons debates the case urgently.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14',
        },
        {
          pointId: 'chawola',
          kind: 'data',
          textPt: 'A 12 de Dezembro de 1973 a ONU cria uma comissão de inquérito; o relatório de 1974 conclui que houve atrocidades e ninguém é julgado.',
          textEn: 'On 12 December 1973 the UN creates a commission of inquiry; its 1974 report finds atrocities and no one is tried.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14',
        },
      ] },
      callouts: [
        { pointId: 'tete', kind: 'fonte', textPt: 'Tete e Wiriyamu: factos reservados da operação, sujeitos à verificação da cobertura.', textEn: 'Tete and Wiriyamu: reserved operation facts, subject to verification of the cover.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14' },
        { pointId: 'chawola', kind: 'data', textPt: 'Chawola e Joawo: área dos factos de Dezembro de 1972 e da investigação interna.', textEn: 'Chawola and Joawo: area of the December 1972 facts and the internal inquiry.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.14' }
      ],
      highlightPoints: ['tete', 'wiriyamu', 'chawola', 'joawo'],
      highlightRoutes: [],
      coverStory: 'Sem comunicado público: uma acção de limpeza em Tete teria abatido 20 guerrilheiros da FRELIMO; o Governo não comenta.',
      blocksByGrade: { historico: [
        {
          kind: 'document',
          text: 'The Times (Londres), 10 de Julho de 1973, primeira página: «Portuguese massacre reported by priests». Adrian Hastings, com base nos relatos dos missionários de Burgos, noticia cerca de 400 mortos em Wiriyamu, Chawola e Joawo. As estimativas variam entre 63 (inquérito português) e cerca de 400; Dhada identifica 385 vítimas nomeadas, de 216 famílias. No mesmo dia, a Câmara dos Comuns debate o caso de urgência.',
        },
        {
          kind: 'narrator',
          text: 'Faltam dias para a visita oficial de Marcelo Caetano a Londres, de 16 a 19 de Julho. A imprensa britânica, americana e europeia dá o caso em primeira página; em Londres há manifestações em frente à embaixada portuguesa. Lisboa nega e fala de campanha de descrédito; as autoridades chegam a encenar uma visita a um local alternativo, «Williamo», para jornalistas.',
        },
        {
          kind: 'document',
          text: 'Telegrama da embaixada de Portugal em Londres (síntese): «A imprensa britânica dá grande destaque às acusações de massacre em Tete. A visita do Presidente do Conselho fica marcada por protestos e por perguntas sobre Wiriyamu.»',
        },
        {
          kind: 'narrator',
          text: 'Em Agosto de 1973, o Ministério da Defesa admite «actos reprováveis» de alguns soldados; um novo inquérito é ordenado e fica inconclusivo. O coronel Armindo Videira, comandante da ZOT, é afastado por «negligência investigadora», e Kaúlza de Arriaga é exonerado. A 12 de Dezembro, a Assembleia-Geral da ONU aprova a Resolução 3114 (XXVIII) e cria uma comissão de inquérito de cinco países; o relatório, de 22 de Novembro de 1974, conclui que houve atrocidades em Chawola, Joawo e Wiriyamu, por forças de cujo comportamento o Governo colonial era responsável. Portugal não coopera e ninguém é julgado.',
        },
        {
          kind: 'narrator',
          text: 'A cobertura oficial aguentou em Lisboa, mas caiu lá fora. Wiriyamu torna-se, em poucos meses, o nome que o Estado português nunca conseguirá apagar; nenhum responsável chega a ser julgado.',
        },
      ] },
      blocks: [
        { kind: 'narrator', text: 'A fase de Tete mantém os factos de Wiriyamu, Chawola e Joawo na cadeia reservada de comando. A versão oficial e o estado da cobertura serão apresentados na verificação da operação.' },
        { kind: 'document', text: 'NOTAS DE COBERTURA (texto ilustrativo) — registos internos de Tete e contactos com Lisboa; não há comunicado público assumido neste cenário inicial.' },
        { kind: 'narrator', text: 'Os registos internos de Tete e os contactos com Lisboa são organizados para a verificação; nenhum comunicado público é dado como confirmado.' }
      ],
    },
  },
};
