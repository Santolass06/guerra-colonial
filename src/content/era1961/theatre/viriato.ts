import type { OperationProfile } from '../../../sim/theatre';

export const VIRIATO_PROFILE: OperationProfile = {
  opId: 'op_norte',
  name: 'Operação Viriato',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'deslandes',
      name: 'General Venâncio Deslandes',
      role: 'Governador-Geral e Comandante-Chefe · Angola',
      branch: 'forcaAerea',
      fit: 0.9,
      note: 'Comando histórico da operação; governador-geral desde junho de 1961 e autor da proclamação de 7 de Outubro.',
    },
    {
      id: 'macanita',
      name: 'Tenente-Coronel Armando Maçanita',
      role: 'BCaç 96 · eixo Úcua–Quitexe–Nambuangongo',
      branch: 'exercito',
      fit: 0.86,
      note: 'Comandante histórico do eixo decisivo; entrou em Nambuangongo a 9 de Agosto de 1961.',
    },
    {
      id: 'abrantes',
      name: 'Capitão Rui Abrantes',
      role: 'Esquadrão de Cavalaria 149 · eixo Ambriz–Zala–Onzo',
      branch: 'exercito',
      fit: 0.78,
      note: 'Comandante da coluna de cavalaria que chegou a Nambuangongo em 10 de Agosto, após catorze dias de marcha.',
    },
    {
      id: 'oliveira',
      name: 'Tenente-Coronel Oliveira Rodrigues',
      role: 'BCaç 114 · eixo Caxito–Quissacala',
      branch: 'exercito',
      fit: 0.72,
      note: 'Comandante histórico do eixo oeste; a coluna parou em Quissacala e nunca chegou a Nambuangongo.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'deslandes', intel: 'normal' },
  baselineTurn: 1,
  reference: { controlo: 80, guerrilha: 18, apoio: 52, internacional: 40, fit: 1.09 },
  phases: [
    {
      id: 'viriato_colunas',
      title: 'As colunas para Nambuangongo',
      turnOffset: 0,
      points: ['luanda', 'caxito', 'quissacala', 'ucua', 'quitexe', 'mucondo', 'ambriz', 'zala', 'onzo', 'nambuangongo'],
      routes: [
        'r_v96_ucua_quitexe',
        'r_v96_quitexe_nambuangongo',
        'r_v114_caxito_quissacala',
        'r_v149_ambriz_zala',
        'r_v149_zala_onzo',
        'r_v149_onzo_nambuangongo',
      ],
      sceneId: 'viriato_colunas',
      progress: {
        falha: 'As três colunas foram retidas entre Quicabo e Quissacala; Nambuangongo fica fora de alcance e as baixas portuguesas sobem nas estradas do Dembos.',
        parcial: 'O BCaç 96 chegou a Nambuangongo, mas os eixos laterais ficaram pelo caminho e o Dembos continua por limpar; a estrada do café não reabriu.',
        historico: 'O BCaç 114 parou em Quissacala; o BCaç 96 entrou em Nambuangongo a 9 de Agosto, encontrada deserta; a Cav 149 chegou a 10 e os pára-quedistas saltaram em Quipedro a 11. 21 mortos e 61 feridos portugueses; napalm e deslocações em massa no Dembos.',
        sucesso: 'As três colunas convergiram no prazo: Quissacala caiu, Nambuangongo foi ocupada antes da retirada da UPA e as estradas do Norte reabriram com menos baixas e menos população deslocada.',
        excepcional: 'Nambuangongo foi ocupada com pouca resistência e sem bombardear sanzalas; a UPA retirou-se para o Congo e as populações começaram a regressar antes das chuvas.',
      },
    },
    {
      id: 'viriato_proclamacao',
      title: 'A proclamação e o balanço',
      turnOffset: 1,
      points: ['nambuangongo', 'quipedro', 'pedra_verde', 'sacandica', 'caiongo', 'luanda'],
      routes: [
        'r_v_air_luanda_quipedro',
        'r_v_esmeralda_ucua_pedra_verde',
        'r_v_border_nambuangongo_sacandica',
        'r_v_caiongo_nambuangongo',
      ],
      sceneId: 'viriato_proclamacao',
      progress: {
        falha: 'Sem Nambuangongo segura, as operações arrastaram-se para além de Outubro; a proclamação não veio e a UPA mantém bases no Dembos.',
        parcial: 'Pedra Verde e Sacandica foram limpas, mas Caiongo resistiu; a proclamação de 7 de Outubro soou a vitória incompleta e a UPA refez-se no Congo.',
        historico: 'Pedra Verde (Setembro), Sacandica (15 de Setembro) e Caiongo (3 de Outubro) fecharam o ciclo; a 7 de Outubro Deslandes proclamou a reconquista do Norte. A UPA refugiou-se no Congo e 150 a 300 mil pessoas ficaram deslocadas; a vitória foi sobretudo psicológica e temporária.',
        sucesso: 'Pedra Verde, Sacandica e Caiongo caíram depressa; a proclamação de 7 de Outubro encontrou estradas seguras e parte das populações a regressar. A UPA perdeu bases, mas conservou quadros no Congo.',
        excepcional: 'O Norte ficou reocupado com administração, escolas e colheitas a funcionar antes do fim do ano; a proclamação de 7 de Outubro teve conteúdo real e não apenas propaganda.',
      },
      effects: { flags: { viriatoProclamada: true } },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Viriato falhado: colunas retidas no Dembos',
      outcome:
        'As colunas ficaram presas entre Quicabo e Quissacala e Nambuangongo nunca foi atingida. A UPA mantém o Dembos e a estrada do café continua cortada; o Exército perdeu homens e material sem reconquistar nada, e as populações continuam a fugir.',
      effects: {
        angola: { controlo: -0.8, guerrilha: 0.6, apoio: -0.4 },
        meters: { opiniao: -1.0, exercito: -0.6 },
        flags: { viriatoFeita: true, viriatoFalhou: true },
      },
      press: '«VIRIATO: COLUNAS RETIDAS NO DEMBOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Nambuangongo tomada, Norte por segurar',
      outcome:
        'O BCaç 96 entrou em Nambuangongo a 9 de Agosto, mas encontrou a povoação deserta e os eixos laterais ficaram pelo caminho. A UPA não foi destruída e refugia-se no Congo; a estrada do café não reabriu e o Norte continua longe de estar pacificado.',
      effects: {
        angola: { controlo: 0.4, guerrilha: -0.2, apoio: -0.4 },
        meters: { opiniao: -0.3 },
        flags: { viriatoFeita: true },
      },
      press: '«NAMBUANGONGO TOMADA; DEMBOS AINDA EM ARMAS» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Viriato: Nambuangongo e a proclamação',
      outcome:
        'Entre 10 de Julho e 9 de Agosto, as colunas do BCaç 96, do BCaç 114 e da Cav 149 convergiram sobre Nambuangongo. O BCaç 114 parou em Quissacala; o BCaç 96 entrou na povoação a 9 de Agosto e encontrou-a deserta, com a bandeira hasteada na igreja. A 7 de Outubro, Deslandes proclamou a reconquista do Norte. Vinte e um mortos e sessenta e um feridos portugueses; napalm e aviação sobre o Dembos, entre 150 e 300 mil deslocados e um número de mortos civis nunca apurado. A UPA refez-se no Congo: a vitória foi sobretudo psicológica e temporária.',
      effects: { flags: { viriatoFeita: true } },
      press: '«VIRIATO: NAMBUANGONGO RECUPERADA E NORTE PROCLAMADO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Viriato: o Norte reocupado',
      outcome:
        'As três colunas convergiram no prazo previsto: Quissacala caiu, Nambuangongo foi ocupada antes de a UPA se retirar e a estrada do café reabriu antes das chuvas. Com melhor informação e comando, as baixas portuguesas descem e as populações deslocadas são menos; a UPA perde bases no Dembos, mas conserva quadros no Congo.',
      effects: {
        angola: { controlo: 1.2, guerrilha: -0.6, apoio: 0.3 },
        meters: { opiniao: 0.6, internacional: 0.5 },
        flags: { viriatoFeita: true },
      },
      press: '«VIRIATO: NORTE RECUPERADO ANTES DAS CHUVAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Viriato: o Norte reaberto',
      outcome:
        'História alternativa: a reocupação do Norte foi rápida e poupou as sanzalas. Nambuangongo e o Dembos ficaram sob controlo com administração, escolas e colheitas a funcionar antes do fim do ano; parte das populações deslocadas regressou e a UPA perdeu apoio no interior. A estrada do café voltou a escoar para Luanda — uma vitória política rara, que a História não conheceu.',
      effects: {
        angola: { controlo: 2.0, guerrilha: -1.0, apoio: 0.8 },
        meters: { opiniao: 1.0, internacional: 0.8 },
        flags: { viriatoFeita: true, viriatoExcepcional: true },
      },
      press: '«NORTE DE ANGOLA REABERTO: COLHEITAS E ESCOLAS A FUNCIONAR» — A Hora Nova',
    },
  },
  scenes: {
    viriato_colunas: {
      id: 'viriato_colunas',
      opId: 'op_norte',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Dembos e Nambuangongo',
      dateLabel: '10 de julho — 9 de agosto de 1961',
      title: 'Viriato — as colunas para Nambuangongo',
      mapId: 'angola_norte',
      highlightPoints: ['luanda', 'caxito', 'quissacala', 'ucua', 'quitexe', 'mucondo', 'ambriz', 'zala', 'onzo', 'nambuangongo'],
      highlightRoutes: [
        'r_v96_ucua_quitexe',
        'r_v96_quitexe_nambuangongo',
        'r_v114_caxito_quissacala',
        'r_v149_ambriz_zala',
        'r_v149_zala_onzo',
        'r_v149_onzo_nambuangongo',
      ],
      blocks: [
        {
          kind: 'narrator',
          text: '10 de Julho de 1961. Três colunas partem para o Norte de Angola com um objectivo comum: reocupar Nambuangongo, a povoação que a UPA proclama como capital, e reabrir a estrada do café. O BCaç 114 sobe de Caxito pelo eixo Anapasso–Quicabo–Quissacala; o BCaç 96 avança de Úcua por Quibaxe, Quitexe, Mucondo e Muxaluando; o Esquadrão de Cavalaria 149 sai de Ambriz por Zala e Onzo. São cerca de mil e cem a mil e trezentos homens, com artilharia, engenheiros e aviação — F-84G e PV-2 que desde 1 de Julho bombardeiam e metralham o Dembos, com napalm.',
        },
        {
          kind: 'speech',
          speaker: 'General Venâncio Deslandes',
          role: 'Governador-Geral e Comandante-Chefe · Angola',
          portrait: 'deslandes',
          text: 'As colunas vão convergir sobre Nambuangongo e reabrir a estrada do café. Às populações, prometemos protecção e trabalho; aos que continuarem com armas no Dembos, respondemos com a força que temos.',
        },
        {
          kind: 'narrator',
          text: 'O eixo do BCaç 114 trava em Quicabo: a 15 de Julho, seis mortos e treze feridos portugueses; a coluna de Oliveira Rodrigues não passa de Quissacala e nunca chega a Nambuangongo. No eixo do BCaç 96, os sapadores reconstroem a ponte de Dange sob fogo; em Quitexe e Mucondo as emboscadas sucedem-se. Os pára-quedistas e a aviação abrem caminho, mas as sanzalas vazias mostram que a população já fugiu para o mato.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Vilela',
          role: 'BCaç 96 · personagem ficcional',
          text: 'Meu comandante, a picada está limpa e as cubatas estão vazias. Encontrámos panelas no chão e mandioca por arrancar; a gente que aqui vivia levou o que pôde e meteu-se no mato. Se isto é vitória, é uma vitória sem gente.',
        },
        {
          kind: 'narrator',
          text: 'A 9 de Agosto, o BCaç 96 entra em Nambuangongo e encontra a povoação deserta; a bandeira é hasteada na igreja. A Cav 149 chega no dia seguinte e, a 11, os pára-quedistas saltam em Quipedro para cortar as rotas de fuga. A UPA retira-se para o Congo sem dar batalha decisiva. Do lado português contam-se 21 mortos e 61 feridos; das populações, entre 150 e 300 mil pessoas fugiram de casa, e as baixas civis nunca foram contadas.',
        },
      ],
    },
    viriato_proclamacao: {
      id: 'viriato_proclamacao',
      opId: 'op_norte',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Nambuangongo, Pedra Verde e Luanda',
      dateLabel: '11 de agosto — 7 de outubro de 1961',
      title: 'Viriato — a proclamação e o balanço',
      mapId: 'angola_norte',
      highlightPoints: ['nambuangongo', 'quipedro', 'pedra_verde', 'sacandica', 'caiongo'],
      highlightRoutes: [
        'r_v_air_luanda_quipedro',
        'r_v_esmeralda_ucua_pedra_verde',
        'r_v_border_nambuangongo_sacandica',
        'r_v_caiongo_nambuangongo',
      ],
      blocks: [
        {
          kind: 'narrator',
          text: 'Agosto e Setembro de 1961. Em Nambuangongo ficam guarnições e engenheiros; a estrada do café começa a ser desimpedida. Em meados de Setembro, a Operação Esmeralda limpa o maciço de Pedra Verde; a 15, um pelotão de pára-quedistas ocupa Sacandica e fecha a ligação à fronteira do Congo; a 3 de Outubro cai Caiongo, a última povoação na mão da UPA.',
        },
        {
          kind: 'document',
          text: 'Proclamação do Governador-Geral, 7 de Outubro de 1961: «As operações das Forças Armadas terminaram e deram lugar à actividade de policiamento militar.»',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Vilela',
          role: 'BCaç 96 · personagem ficcional',
          text: 'Meu comandante, Nambuangongo está nossa e o café vai voltar a descer para Luanda. Mas metade das sanzalas está queimada ou vazia, e quem voltar não encontra semente nem telhado. Sem mandioca e sem escola, a estrada do café é só um caminho para os homens passarem.',
        },
        {
          kind: 'narrator',
          text: 'Em Lisboa, o Governo apresenta Viriato como a reconquista do Norte e a imprensa fala de vitória psicológica. O custo ficou nas estradas do Dembos: 21 mortos e 61 feridos portugueses, aldeias queimadas pelo napalm e entre 150 e 300 mil deslocados. A UPA refez-se nas bases do Congo e, em Março de 1962, integra-se na FNLA, com treino argelino.',
        },
        {
          kind: 'narrator',
          text: 'A guerra em Angola não acabou: mudou de ritmo. Nambuangongo foi uma vitória sobretudo psicológica, e temporária — o mesmo padrão de objectivos encontrados vazios que voltará a repetir-se anos mais tarde.',
        },
      ],
    },
  },
};
