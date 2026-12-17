import type { OperationProfile } from '../../../sim/theatre';

export const TETE_PROFILE: OperationProfile = {
  opId: 'op_tete',
  name: 'Sector F — Tete e Cahora Bassa',
  theatre: 'mocambique',
  secrecy: 'publica',
  mapId: 'tete_zambeze',
  fundingAllowed: ['orcamento', 'colonos', 'estrangeiro', 'requisicao'],
  commanders: [
    { id: 'sector_f', name: 'Comando do Sector F', role: 'Tete · sub-sectores de Tete, Fingoé, Bene e Furancungo', branch: 'exercito', fit: 0.86, note: 'Comando genérico, sem comandante nomeado nas fontes; criado em Novembro de 1967 para guarnecer Tete antes da ofensiva da FRELIMO.' },
    { id: 'engenheiros', name: 'Comando de Engenharia · Tete', role: 'Estradas, pontes e ligação a Songo', branch: 'exercito', fit: 0.76, note: 'Os engenheiros abrem estradas e picadas e preparam a ligação ao Zambeze; sem infantaria suficiente, as guarnições ficam isoladas.' },
    { id: 'forca_aerea', name: 'Comando da Força Aérea · Tete', role: 'Aeródromo de Tete e apoio às guarnições', branch: 'forcaAerea', fit: 0.64, note: 'O aeródromo de Tete e os helicópteros ligam os sub-sectores, mas não substituem a presença no terreno.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'sector_f', intel: 'normal' },
  baselineTurn: 21,
  reference: { controlo: 84, guerrilha: 24, apoio: 53, internacional: 16, fit: 1.06 },
  phases: [
    {
      id: 'tete_quartel', title: 'Instalação do Sector F e quartéis', turnOffset: 0,
      points: ['tete', 'fingoe', 'bene', 'furancungo', 'songo'],
      routes: ['r_tete_sector_f_quartel', 'r_tete_sector_f_bene', 'r_tete_sector_f_furancungo', 'r_tete_sector_f_songo'],
      sceneId: 'tete_quartel',
      progress: {
        falha: 'O Sector F instala-se tarde e mal: faltam homens, estradas e ligação entre Tete, Fingoé, Bene e Furancungo, e as guarnições ficam isoladas antes de Março de 1968.',
        parcial: 'O quartel-general de Tete e alguns postos ficam prontos, mas os sub-sectores de Fingoé, Bene e Furancungo ficam incompletos e as estradas por acabar quando a FRELIMO abre a frente.',
        historico: 'Em Novembro de 1967 (8 de Novembro numa cronologia; «final do ano» noutra), nasce o Sector F com quartel-general em Tete e quatro sub-sectores — Tete, Fingoé, Bene e Furancungo; engenheiros e guarnições abrem estradas e vigiam a Zâmbia, o Malawi e a Rodésia. Em 1968 falava-se de seis batalhões. Cahora Bassa ainda é projecto; a FRELIMO prepara a ofensiva.',
        sucesso: 'O Sector F instala-se a tempo: os quatro sub-sectores têm guarnições e estradas, os engenheiros ligam Tete a Furancungo e a Songo e a aviação assegura o reabastecimento.',
        excepcional: 'História alternativa: o Sector F nasce completo, com estradas, guarnições e informação, e fecha as aproximações da Zâmbia e do Malawi antes de a FRELIMO abrir a frente de Tete.',
      },
    },
    {
      id: 'tete_frente', title: 'A abertura da frente de Tete', turnOffset: 1,
      points: ['chofombo', 'furancungo', 'zobue', 'tete', 'songo', 'zambia_arrow', 'malawi_arrow'],
      routes: ['r_tete_frelimo_zambia', 'r_tete_frelimo_chofombo_furancungo', 'r_tete_frelimo_malawi_zobue', 'r_tete_frelimo_zobue_tete', 'r_tete_resposta_capoche'],
      sceneId: 'tete_frente',
      progress: {
        falha: 'A FRELIMO abre a frente a 8 de Março de 1968 e toma a iniciativa no Capoche e em Furancungo; as colunas portuguesas perdem postos e as estradas ficam cortadas.',
        parcial: 'A FRELIMO abre a frente de Tete em Março de 1968 e instala-se em Chofombo e Furancungo; as guarnições portuguesas aguentam Tete e as estradas principais, mas a infiltração pela Zâmbia e pelo Malawi continua.',
        historico: 'A 8 de Março de 1968, a FRELIMO abre a frente de Tete no Capoche, Chofombo e Furancungo, ligada à Zâmbia e à Tanzânia; o Sector F responde com patrulhas e colunas nas estradas. A frente cresce até ao fim da guerra; Cahora Bassa só começa em 1969 (Zamco, acordo com a África do Sul) e o reordenamento das populações do Zambeze — 25 mil previstas, 42 mil no fim de 1973 — vai pesar no apoio.',
        sucesso: 'A FRELIMO abre a frente em Março de 1968, mas as guarnições e colunas do Sector F seguram Tete, Furancungo e as estradas principais; a infiltração torna-se mais lenta e os postos mantêm-se.',
        excepcional: 'História alternativa: as colunas do Sector F contêm a ofensiva da FRELIMO em Março de 1968 e fecham as rotas da Zâmbia e do Malawi; Tete e o corredor do Zambeze ficam seguros, mas a campanha internacional contra Cahora Bassa continua.',
      },
      effectsByGrade: {
        falha: { mocambique: { controlo: -0.4, guerrilha: 0.3, apoio: -0.2 } },
        parcial: { mocambique: { controlo: -0.1, guerrilha: 0.1 } },
        sucesso: { mocambique: { controlo: 0.3, guerrilha: -0.3, apoio: 0.1 } },
        excepcional: { mocambique: { controlo: 0.5, guerrilha: -0.5, apoio: 0.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Sector F falhado: Tete por guarnecer',
      outcome: 'O Sector F não chega a instalar-se: faltam homens, estradas e comando, e as guarnições ficam isoladas em Tete e Furancungo. A FRELIMO entra pela Zâmbia e pelo Capoche sem encontrar resistência organizada e o corredor do Zambeze fica aberto.',
      effects: { mocambique: { controlo: -0.4, guerrilha: 0.3, apoio: -0.3 }, meters: { opiniao: -0.5, exercito: -0.4 }, flags: { sectorF: true, sectorFFalhou: true } },
      press: '«TETE: GUARNIÇÕES ISOLADAS E FRENTE ABERTA» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Sector F: Tete guarnecido a meio',
      outcome: 'Alguns quartéis e estradas do Sector F ficam prontos, mas os sub-sectores de Fingoé, Bene e Furancungo continuam mal guarnecidos. A FRELIMO abre a frente de Tete a 8 de Março de 1968 e instala-se em Chofombo e Furancungo; o corredor do Zambeze fica sob pressão.',
      effects: { mocambique: { controlo: 0.3, guerrilha: 0.1, apoio: 0.1 }, flags: { sectorF: true } },
      press: '«TETE: SECTOR F INSTALA-SE COM DIFICULDADES» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Sector F: Tete antes da FRELIMO',
      outcome: 'Em Novembro de 1967 (8 de Novembro numa cronologia; «final do ano» noutra), o Exército cria o Sector F, com quartel-general em Tete e quatro sub-sectores — Tete, Fingoé, Bene e Furancungo —, e instala guarnições, engenheiros e estradas; em 1968 falava-se de seis batalhões. A 8 de Março de 1968, a FRELIMO abre a frente de Tete no Capoche, Chofombo e Furancungo, ligada à Zâmbia e à Tanzânia; o sector responde com patrulhas e colunas, mas a frente cresce até ao fim da guerra. Cahora Bassa ainda é projecto: o contrato da Zamco é de 1968, o acordo com a África do Sul de 1969, a construção começa em 1969 e o reordenamento das populações do Zambeze (25 mil previstas, 42 mil no fim de 1973) vai pesar no apoio.',
      effects: { mocambique: { controlo: 0.9, apoio: 0.3, guerrilha: -0.2 }, flags: { sectorF: true } },
      press: '«SECTOR F: TETE GUARNECIDO E ESTRADAS ABERTAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Sector F: Tete seguro antes da ofensiva',
      outcome: 'O Sector F instala-se a tempo: Tete, Fingoé, Bene e Furancungo recebem guarnições sólidas, estradas e ligação aérea. Quando a FRELIMO abre a frente a 8 de Março de 1968, as colunas portuguesas respondem sem perder os postos principais e a infiltração a partir da Zâmbia e do Malawi torna-se mais lenta; Cahora Bassa continua por construir e a campanha internacional contra o projecto cresce.',
      effects: { mocambique: { controlo: 1.6, guerrilha: -0.5, apoio: 0.4 }, meters: { opiniao: 0.4, exercito: 0.3 }, flags: { sectorF: true } },
      press: '«SECTOR F: FRENTE DE TETE CONTIDA NAS ESTRADAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Sector F: o Zambeze fechado',
      outcome: 'História alternativa: com guarnições fortes, estradas e informação, o Sector F fecha as aproximações da Zâmbia e do Malawi e contém a ofensiva da FRELIMO em Março de 1968; Tete e o corredor do Zambeze ficam seguros. A barragem de Cahora Bassa começa em 1969 com menos contestação armada, mas o financiamento sul-africano e o reordenamento das populações continuam a alimentar a campanha internacional contra Portugal.',
      effects: { mocambique: { controlo: 2.2, guerrilha: -1.0, apoio: 0.5 }, meters: { opiniao: 0.8, exercito: 0.5, internacional: 0.3 }, flags: { sectorF: true, sectorFExcepcional: true } },
      press: '«TETE: FRENTE DA FRELIMO CONTIDA E ZAMBEZE PROTEGIDO» — A Hora Nova',
    },
  },
  scenes: {
    tete_quartel: {
      id: 'tete_quartel', opId: 'op_tete', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Moçambique · Tete, Fingoé, Bene e Furancungo', dateLabel: '1967', title: 'Sector F — o quartel de Tete', mapId: 'tete_zambeze',
      highlightPoints: ['tete', 'fingoe', 'bene', 'furancungo', 'songo'],
      highlightRoutes: ['r_tete_sector_f_quartel', 'r_tete_sector_f_bene', 'r_tete_sector_f_furancungo', 'r_tete_sector_f_songo'],
      blocks: [
        { kind: 'narrator', text: 'Novembro de 1967. O comando português cria o Sector F, com quartel-general em Tete e quatro sub-sectores de batalhão — Tete, Fingoé, Bene e Furancungo —, para guarnecer a fronteira com a Zâmbia, o Malawi e a Rodésia e proteger o corredor do Zambeze antes de a FRELIMO abrir a frente. A data exacta varia nas fontes (8 de Novembro numa cronologia; «final do ano» noutra). Em Setembro, a PIDE já tinha detectado guerrilheiros na Macanga; em 1968 falava-se de seis batalhões na região. Cahora Bassa ainda é um projecto: o contrato da Zamco e o acordo com a África do Sul só serão assinados em 1968–69 e a construção começa em 1969.' },
        { kind: 'speech', speaker: 'Major Baptista', role: 'Comando do Sector F · personagem ficcional', text: 'Quero estradas entre Tete, Fingoé, Bene e Furancungo antes das chuvas, e uma guarnição em cada pontão do Zambeze. A FRELIMO ainda não está aqui em força, mas quem chegar primeiro fica com os caminhos.' },
        { kind: 'speech', speaker: 'Alferes Neves', role: 'Companhia de caçadores · personagem ficcional', text: 'Meu major, com quatro sub-sectores e seis batalhões não se fecha uma fronteira de centenas de quilómetros. Patrulhamos as estradas e os postos; a mata e o rio ficam para quem conhece o terreno.' },
        { kind: 'document', text: 'ORDEM DE OPERAÇÕES DO SECTOR F (texto ilustrativo) — «Guarnecer Tete, Fingoé, Bene e Furancungo; vigiar as aproximações da Zâmbia, do Malawi e da Rodésia; abrir e reparar estradas e pontes; proteger os trabalhos de estudo do aproveitamento do Zambeze. Não hostilizar a população; atrair os régulos e as populações para a autoridade portuguesa.»' },
        { kind: 'narrator', text: 'O Sector F nasce numa corrida contra o tempo: a FRELIMO prepara há meses a abertura de uma terceira frente em Tete, ligada à Zâmbia e à Tanzânia. A 8 de Março de 1968, com ataques em Chimuala, Cassuende e no vale do Capoche, a frente abre-se — e o sector criado em Novembro de 1967 vai ter de responder.' },
      ],
    },
    tete_frente: {
      id: 'tete_frente', opId: 'op_tete', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Moçambique · Capoche, Furancungo, Zóbuè e Zambeze', dateLabel: '1968', title: 'Sector F — a frente de Tete abre-se', mapId: 'tete_zambeze',
      highlightPoints: ['chofombo', 'furancungo', 'zobue', 'tete', 'songo', 'zambia_arrow', 'malawi_arrow'],
      highlightRoutes: ['r_tete_frelimo_zambia', 'r_tete_frelimo_chofombo_furancungo', 'r_tete_frelimo_malawi_zobue', 'r_tete_frelimo_zobue_tete', 'r_tete_resposta_capoche'],
      blocks: [
        { kind: 'narrator', text: '8 de Março de 1968. A FRELIMO abre a frente de Tete com ataques em Chimuala e Cassuende, no vale do Capoche, e bases em Chofombo e Furancungo, ligadas à Zâmbia e à Tanzânia. As guarnições do Sector F respondem com patrulhas e colunas nas estradas; em Março, o presidente da FRELIMO, Eduardo Mondlane, declara que a organização não deixará o projecto do vale do Zambeze em paz. A frente de Tete vai crescer até ao fim da guerra.' },
        { kind: 'speech', speaker: 'Alferes Neves', role: 'Companhia de caçadores · personagem ficcional', text: 'Os guerrilheiros entraram pela Zâmbia e pelo Capoche sem darem um tiro na fronteira. Agora batem nas estradas entre Furancungo e Tete e desaparecem na mata. Nós seguramos os postos, mas o rio e o planalto são deles à noite.' },
        { kind: 'report', text: 'RELATÓRIO DO SECTOR F (texto ilustrativo) — Ataques da FRELIMO em Março de 1968 no Capoche, Chimuala e Cassuende. Bases detectadas em Chofombo e Furancungo. Patrulhas e colunas de resposta nas estradas Tete–Furancungo e Tete–Zóbuè. Observações: a infiltração a partir da Zâmbia e do Malawi continua; os trabalhos de Cahora Bassa só começarão em 1969 e já são contestados no estrangeiro.' },
        { kind: 'narrator', text: 'Em Lisboa, o sector é apresentado como prova de que Tete foi guarnecido a tempo. No estrangeiro, a campanha contra o financiamento de Cahora Bassa cresce: o consórcio Zamco é liderado pela Anglo American e a África do Sul compra a maior parte da energia futura; empresas italianas e suecas retiram-se sob pressão; a OUA e a Assembleia-Geral da ONU apoiam a FRELIMO. A barragem e o reordenamento das populações do Zambeze — 25 mil pessoas previstas, 42 mil no fim de 1973 — vão pagar-se em coerção e desconfiança.' },
        { kind: 'speech', speaker: 'Régulo Chidzoca', role: 'Autoridade local do Zambeze · personagem ficcional', text: 'Primeiro disseram que a barragem trazia estradas e trabalho. Depois vieram dizer que temos de sair da terra dos nossos antepassados para dar lugar à água e aos colonos. Onde é que ficam as nossas machambas e os nossos mortos?' },
      ],
    },
  },
};
